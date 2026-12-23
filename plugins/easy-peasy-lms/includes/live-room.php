<?php
/**
 * Live Class Room: video classes inside the portal, free, with no video server.
 *
 * How it works (WebRTC "teacher hub"):
 *   - every student's browser connects only to the teacher's browser;
 *   - the teacher's browser sends each student the teacher's camera (or screen), the voices of
 *     everyone else mixed into one sound, and the student the teacher puts "on stage";
 *   - this site only passes the short "connect" messages between browsers (REST below),
 *     so no paid server is needed. Works well for a teacher and up to about 10 students.
 *   - Recording is made in the teacher's browser and uploaded here in small pieces while the class runs.
 *     Only the group's teacher, admins, the group's students and their parents can watch it.
 *
 *   - Guest links (trial classes): the teacher makes a link for one class date; a guest opens it without an
 *     account, types a name and joins like a student. The link stops working when that class ends.
 *
 * Tables: epe_rooms (one row per class), epe_signals (connect messages, deleted after a few hours),
 *         epe_room_guests (guest links).
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPE_ROOM_DB', '2' );
define( 'EPE_GUEST_BASE', 4000000000 ); // guest ids in signals: EPE_GUEST_BASE + guest link id

add_action( 'init', function () {
	if ( get_option( 'epe_room_db' ) === EPE_ROOM_DB ) return;
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$c = $wpdb->get_charset_collate();
	dbDelta( 'CREATE TABLE ' . epe_table( 'rooms' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		group_id bigint(20) unsigned NOT NULL,
		teacher_id bigint(20) unsigned NOT NULL,
		status varchar(10) NOT NULL DEFAULT 'live',
		started_at datetime NOT NULL,
		ended_at datetime DEFAULT NULL,
		seen_at datetime NOT NULL,
		rec_path varchar(255) NOT NULL DEFAULT '',
		rec_seq int(10) unsigned NOT NULL DEFAULT 0,
		rec_bytes bigint(20) unsigned NOT NULL DEFAULT 0,
		rec_secs int(10) unsigned NOT NULL DEFAULT 0,
		PRIMARY KEY  (id),
		KEY group_status (group_id,status)
	) $c;" );
	dbDelta( 'CREATE TABLE ' . epe_table( 'signals' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		room_id bigint(20) unsigned NOT NULL,
		from_uid bigint(20) unsigned NOT NULL,
		to_uid bigint(20) unsigned NOT NULL,
		kind varchar(12) NOT NULL,
		body mediumtext NULL,
		created_at datetime NOT NULL,
		PRIMARY KEY  (id),
		KEY room_to (room_id,to_uid,id)
	) $c;" );
	dbDelta( 'CREATE TABLE ' . epe_table( 'room_guests' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		group_id bigint(20) unsigned NOT NULL,
		token varchar(40) NOT NULL,
		label varchar(60) NOT NULL DEFAULT '',
		guest_name varchar(60) NOT NULL DEFAULT '',
		class_date date NOT NULL,
		room_id bigint(20) unsigned NOT NULL DEFAULT 0,
		status varchar(10) NOT NULL DEFAULT 'open',
		created_by bigint(20) unsigned NOT NULL DEFAULT 0,
		created_at datetime NOT NULL,
		PRIMARY KEY  (id),
		KEY token (token),
		KEY group_id (group_id)
	) $c;" );
	update_option( 'epe_room_db', EPE_ROOM_DB );
}, 6 );

function epe_room_settings() {
	return wp_parse_args( get_option( 'epe_room', array() ), array(
		'keep_days' => 30,   // recordings are deleted after this many days (0 = keep)
		'turn_url'  => '',   // optional TURN relay, e.g. turn:relay.example.com:443?transport=tcp
		'turn_user' => '',
		'turn_pass' => '',
	) );
}

function epe_room_ice() {
	$s   = epe_room_settings();
	$ice = array( array( 'urls' => array( 'stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478' ) ) );
	if ( $s['turn_url'] ) $ice[] = array( 'urls' => array_map( 'trim', explode( ',', $s['turn_url'] ) ), 'username' => $s['turn_user'], 'credential' => $s['turn_pass'] );
	return $ice;
}

/** The class that is live now for a group (a class with no teacher signal for 2 minutes counts as ended). */
function epe_room_live( $gid ) {
	global $wpdb;
	$r = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'rooms' ) . " WHERE group_id = %d AND status = 'live' ORDER BY id DESC LIMIT 1", $gid ) );
	if ( $r && strtotime( $r->seen_at ) < strtotime( epe_now() ) - 120 ) {
		epe_room_close( $r->id );
		return null;
	}
	return $r;
}

function epe_room_get( $id ) {
	global $wpdb;
	return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'rooms' ) . ' WHERE id = %d', $id ) );
}

function epe_room_close( $id ) {
	global $wpdb;
	$wpdb->update( epe_table( 'rooms' ), array( 'status' => 'ended', 'ended_at' => epe_now() ), array( 'id' => $id, 'status' => 'live' ) );
	$wpdb->delete( epe_table( 'signals' ), array( 'room_id' => $id ) );
	$wpdb->update( epe_table( 'room_guests' ), array( 'status' => 'closed' ), array( 'room_id' => $id, 'status' => 'open' ) ); // guest links end with the class
}

/* ---------- guest links (trial classes) ---------- */

/** An open guest link for today, or null. A link whose class has ended is closed. */
function epe_guest_get( $token ) {
	global $wpdb;
	$token = preg_replace( '/[^A-Za-z0-9]/', '', (string) $token );
	if ( strlen( $token ) < 20 ) return null;
	$x = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'room_guests' ) . " WHERE token = %s AND status = 'open'", $token ) );
	if ( ! $x || $x->class_date !== epe_today() ) return null;
	if ( $x->room_id ) {
		$r = epe_room_get( $x->room_id );
		if ( ! $r || 'live' !== $r->status ) {
			$wpdb->update( epe_table( 'room_guests' ), array( 'status' => 'closed' ), array( 'id' => $x->id ) );
			return null;
		}
	}
	$g = epe_get_group( $x->group_id );
	return ( $g && 'active' === $g->status ) ? $x : null;
}
function epe_guest_uid( $x ) { return EPE_GUEST_BASE + (int) $x->id; }
function epe_guest_url( $x ) { return add_query_arg( 'epe_guest', $x->token, epe_portal_url() ); }

/** May the teacher of room $r send to $to? Students of the group, or a guest who joined this class. */
function epe_room_may_reach( $r, $g, $to ) {
	global $wpdb;
	if ( in_array( $to, epe_group_student_ids( $g->id ), true ) ) return true;
	if ( $to <= EPE_GUEST_BASE ) return false;
	return (bool) $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . epe_table( 'room_guests' ) . " WHERE id = %d AND group_id = %d AND room_id = %d AND status = 'open'", $to - EPE_GUEST_BASE, $g->id, $r->id ) );
}

/** teacher, student or '' for this user and group. */
function epe_room_role( $g, $uid = 0 ) {
	$uid = $uid ? $uid : get_current_user_id();
	if ( ! $g || 'active' !== $g->status ) return '';
	if ( epe_teacher_owns_group( $g->id, $uid ) ) return 'teacher';
	if ( epe_is_student( $uid ) && 'active' === epe_student_state( $uid ) && in_array( (int) $uid, epe_group_student_ids( $g->id ), true ) ) return 'student';
	return '';
}

/** May this user watch this group's recordings? */
function epe_room_can_watch( $g, $uid = 0 ) {
	$uid = $uid ? $uid : get_current_user_id();
	if ( ! $g ) return false;
	if ( epe_teacher_owns_group( $g->id, $uid ) ) return true;
	$ids = epe_group_student_ids( $g->id );
	if ( epe_is_student( $uid ) ) return in_array( (int) $uid, $ids, true );
	if ( epe_is_parent( $uid ) ) return (bool) array_intersect( $ids, epe_parent_child_ids( $uid ) );
	return false;
}

/* ---------- REST: connect messages, attendance and recording ---------- */

add_action( 'rest_api_init', function () {
	$ns = 'epe/v1';
	$in = function ( $q ) { return is_user_logged_in() || '' !== (string) $q['g']; }; // a guest link token is checked in each route
	register_rest_route( $ns, '/room/start', array( 'methods' => 'POST', 'callback' => 'epe_room_rest_start', 'permission_callback' => $in ) );
	register_rest_route( $ns, '/room/state', array( 'methods' => 'GET', 'callback' => 'epe_room_rest_state', 'permission_callback' => $in ) );
	register_rest_route( $ns, '/room/join', array( 'methods' => 'POST', 'callback' => 'epe_room_rest_join', 'permission_callback' => $in ) );
	register_rest_route( $ns, '/room/send', array( 'methods' => 'POST', 'callback' => 'epe_room_rest_send', 'permission_callback' => $in ) );
	register_rest_route( $ns, '/room/poll', array( 'methods' => 'GET', 'callback' => 'epe_room_rest_poll', 'permission_callback' => $in ) );
	register_rest_route( $ns, '/room/end', array( 'methods' => 'POST', 'callback' => 'epe_room_rest_end', 'permission_callback' => $in ) );
	register_rest_route( $ns, '/room/rec', array( 'methods' => 'POST', 'callback' => 'epe_room_rest_rec', 'permission_callback' => $in ) );
} );

function epe_room_err( $msg, $code = 403 ) { return new WP_Error( 'epe_room', $msg, array( 'status' => $code ) ); }

/** Room + role check shared by the routes. Returns array( room, group, role, my id ) or WP_Error. */
function epe_room_ctx( $q ) {
	$r = epe_room_get( (int) $q['room'] );
	if ( ! $r ) return epe_room_err( 'Class not found.', 404 );
	$g = epe_get_group( $r->group_id );
	if ( '' !== (string) $q['g'] ) {
		$x = epe_guest_get( $q['g'] );
		if ( ! $x || (int) $x->group_id !== (int) $r->group_id || ( $x->room_id && (int) $x->room_id !== (int) $r->id ) ) return epe_room_err( 'This guest link is not active any more.' );
		return array( $r, $g, 'guest', epe_guest_uid( $x ), $x );
	}
	$role = epe_room_role( $g );
	if ( ! $role ) return epe_room_err( 'You are not in this class.' );
	return array( $r, $g, $role, get_current_user_id(), null );
}

function epe_room_rest_start( WP_REST_Request $q ) {
	global $wpdb;
	$g = epe_get_group( (int) $q['group'] );
	if ( 'teacher' !== epe_room_role( $g ) ) return epe_room_err( 'Only the class teacher can start the class.' );
	$r = epe_room_live( $g->id );
	if ( $r ) {
		$wpdb->delete( epe_table( 'signals' ), array( 'room_id' => $r->id ) ); // the teacher reloaded: everyone connects again
		$wpdb->update( epe_table( 'rooms' ), array( 'seen_at' => epe_now(), 'teacher_id' => get_current_user_id() ), array( 'id' => $r->id ) );
		$id = (int) $r->id;
	} else {
		$wpdb->insert( epe_table( 'rooms' ), array( 'group_id' => $g->id, 'teacher_id' => get_current_user_id(), 'status' => 'live', 'started_at' => epe_now(), 'seen_at' => epe_now() ) );
		$id = (int) $wpdb->insert_id;
	}
	// tell students who are already waiting
	foreach ( epe_group_student_ids( $g->id ) as $sid ) epe_room_signal( $id, get_current_user_id(), $sid, 'hello', '' );
	foreach ( (array) $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . epe_table( 'room_guests' ) . " WHERE room_id = %d AND status = 'open'", $id ) ) as $gid ) epe_room_signal( $id, get_current_user_id(), EPE_GUEST_BASE + (int) $gid, 'hello', '' );
	return array( 'room' => $id );
}

function epe_room_rest_state( WP_REST_Request $q ) {
	if ( '' !== (string) $q['g'] ) {
		$x = epe_guest_get( $q['g'] );
		if ( ! $x ) return epe_room_err( 'This guest link is not active any more.' );
		$g = epe_get_group( $x->group_id );
	} else {
		$g = epe_get_group( (int) $q['group'] );
		if ( ! epe_room_role( $g ) ) return epe_room_err( 'You are not in this class.' );
	}
	$r = epe_room_live( $g->id );
	return array( 'room' => $r ? (int) $r->id : 0, 'teacher' => $r ? (int) $r->teacher_id : 0 );
}

/** A student comes in: attendance "present" for today (a teacher's own mark is kept), and the teacher is told. */
function epe_room_rest_join( WP_REST_Request $q ) {
	global $wpdb;
	$c = epe_room_ctx( $q );
	if ( is_wp_error( $c ) ) return $c;
	list( $r, $g, $role, $uid, $x ) = $c;
	if ( 'live' !== $r->status ) return epe_room_err( 'This class has ended.', 410 );
	if ( 'guest' === $role ) {
		$name = substr( trim( sanitize_text_field( (string) $q['name'] ) ), 0, 40 );
		if ( '' === $name ) return epe_room_err( 'Please write your name.', 400 );
		$wpdb->update( epe_table( 'room_guests' ), array( 'guest_name' => $name, 'room_id' => $r->id ), array( 'id' => $x->id ) );
		epe_room_signal( $r->id, $uid, (int) $r->teacher_id, 'join', wp_json_encode( array( 'name' => $name . ' (Guest)' ) ) );
	}
	if ( 'student' === $role ) {
		$have = epe_attendance_for( $g->id, epe_today() );
		if ( ! isset( $have[ $uid ] ) ) {
			$wpdb->replace( epe_table( 'attendance' ), array( 'group_id' => $g->id, 'student_id' => $uid, 'class_date' => epe_today(), 'status' => 'present', 'remark' => 'Joined the live class', 'marked_by' => 0, 'marked_at' => epe_now() ) );
		}
		epe_room_signal( $r->id, $uid, (int) $r->teacher_id, 'join', wp_json_encode( array( 'name' => epe_name( $uid ) ) ) );
	}
	return array( 'ok' => true, 'teacher' => (int) $r->teacher_id );
}

function epe_room_signal( $room, $from, $to, $kind, $body ) {
	global $wpdb;
	$wpdb->insert( epe_table( 'signals' ), array( 'room_id' => $room, 'from_uid' => $from, 'to_uid' => $to, 'kind' => $kind, 'body' => $body, 'created_at' => epe_now() ) );
}

/** offer / answer / bye between a student and the teacher. A student may only write to the teacher. */
function epe_room_rest_send( WP_REST_Request $q ) {
	$c = epe_room_ctx( $q );
	if ( is_wp_error( $c ) ) return $c;
	list( $r, $g, $role, $uid ) = $c;
	if ( 'live' !== $r->status ) return epe_room_err( 'This class has ended.', 410 );
	$kind = sanitize_key( (string) $q['kind'] );
	if ( ! in_array( $kind, array( 'offer', 'answer', 'bye', 'hello' ), true ) ) return epe_room_err( 'Unknown message.', 400 );
	$to = (int) $q['to'];
	if ( 'teacher' !== $role && $to !== (int) $r->teacher_id ) return epe_room_err( 'Students talk to the teacher only.' );
	if ( 'teacher' === $role && ! epe_room_may_reach( $r, $g, $to ) ) return epe_room_err( 'Not a student of this class.' );
	$body = (string) $q['body'];
	if ( strlen( $body ) > 60000 ) return epe_room_err( 'Message too long.', 400 );
	epe_room_signal( $r->id, $uid, $to, $kind, $body );
	return array( 'ok' => true );
}

/** New messages for me. The teacher's polling also keeps the class "live". */
function epe_room_rest_poll( WP_REST_Request $q ) {
	global $wpdb;
	$c = epe_room_ctx( $q );
	if ( is_wp_error( $c ) ) return $c;
	list( $r, $g, $role, $uid ) = $c;
	if ( 'teacher' === $role && 'live' === $r->status ) $wpdb->update( epe_table( 'rooms' ), array( 'seen_at' => epe_now() ), array( 'id' => $r->id ) );
	$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT id, from_uid, kind, body FROM ' . epe_table( 'signals' ) . ' WHERE room_id = %d AND to_uid = %d AND id > %d ORDER BY id LIMIT 50', $r->id, $uid, (int) $q['after'] ) );
	if ( $rows ) {
		$last = end( $rows )->id;
		$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . epe_table( 'signals' ) . ' WHERE room_id = %d AND to_uid = %d AND id <= %d', $r->id, $uid, $last ) );
	}
	if ( 1 === wp_rand( 1, 200 ) ) $wpdb->query( $wpdb->prepare( 'DELETE FROM ' . epe_table( 'signals' ) . ' WHERE created_at < %s', gmdate( 'Y-m-d H:i:s', strtotime( epe_now() ) - 6 * HOUR_IN_SECONDS ) ) );
	$live = 'live' === $r->status && ( 'teacher' === $role || strtotime( $r->seen_at ) >= strtotime( epe_now() ) - 120 );
	return array( 'live' => $live, 'msgs' => array_map( function ( $m ) {
		return array( 'id' => (int) $m->id, 'from' => (int) $m->from_uid, 'kind' => $m->kind, 'body' => $m->body );
	}, (array) $rows ) );
}

function epe_room_rest_end( WP_REST_Request $q ) {
	global $wpdb;
	$c = epe_room_ctx( $q );
	if ( is_wp_error( $c ) ) return $c;
	list( $r, $g, $role ) = $c;
	if ( 'teacher' !== $role ) return epe_room_err( 'Only the teacher can end the class.' );
	epe_room_close( $r->id );
	if ( (int) $q['secs'] ) $wpdb->update( epe_table( 'rooms' ), array( 'rec_secs' => min( 6 * 3600, (int) $q['secs'] ) ), array( 'id' => $r->id ) );
	return array( 'ok' => true );
}

/**
 * One piece of the recording (raw WebM bytes in the request body). Pieces must come in order:
 * ?room=&seq=0,1,2... A repeated piece is ignored; a gap returns the piece that is expected.
 */
function epe_room_rest_rec( WP_REST_Request $q ) {
	global $wpdb;
	$c = epe_room_ctx( $q );
	if ( is_wp_error( $c ) ) return $c;
	list( $r, $g, $role ) = $c;
	if ( 'teacher' !== $role ) return epe_room_err( 'Only the teacher records.' );
	$seq  = (int) $q['seq'];
	$data = $q->get_body();
	if ( '' === $data || strlen( $data ) > 12 * MB_IN_BYTES ) return epe_room_err( 'Bad piece.', 400 );
	if ( $r->rec_bytes > 3 * GB_IN_BYTES ) return epe_room_err( 'The recording is too big.', 413 );
	if ( $seq < (int) $r->rec_seq ) return array( 'next' => (int) $r->rec_seq ); // already have it
	if ( $seq > (int) $r->rec_seq ) return new WP_Error( 'epe_gap', 'Missing piece.', array( 'status' => 409, 'next' => (int) $r->rec_seq ) );
	if ( 0 === $seq && 0 !== strncmp( $data, "\x1A\x45\xDF\xA3", 4 ) ) return epe_room_err( 'Not a WebM video.', 400 );
	$rel = $r->rec_path;
	if ( ! $rel ) {
		epe_protect_upload_dir();
		$sub = 'class/' . gmdate( 'Y/m' );
		wp_mkdir_p( epe_private_dir() . '/' . $sub );
		foreach ( array( 'class', $sub ) as $d ) {
			$f = epe_private_dir() . '/' . $d . '/index.php';
			if ( ! file_exists( $f ) ) file_put_contents( $f, "<?php // Silence.\n" );
		}
		$rel = $sub . '/' . wp_generate_password( 20, false ) . '.webm';
	}
	if ( false === file_put_contents( epe_private_dir() . '/' . $rel, $data, FILE_APPEND | LOCK_EX ) ) return epe_room_err( 'Could not save. The website may be out of space.', 507 );
	$wpdb->update( epe_table( 'rooms' ), array( 'rec_path' => $rel, 'rec_seq' => $seq + 1, 'rec_bytes' => (int) $r->rec_bytes + strlen( $data ) ), array( 'id' => $r->id ) );
	return array( 'next' => $seq + 1 );
}

/** For the private file server (files.php): path and name of a class recording, if this user may watch it. */
function epe_room_rec_file( $id ) {
	$r = epe_room_get( $id );
	if ( ! $r || ! $r->rec_path || ! epe_room_can_watch( epe_get_group( $r->group_id ) ) ) return array( '', '' );
	return array( $r->rec_path, 'class-' . substr( $r->started_at, 0, 10 ) . '.webm' );
}

/* ---------- old recordings are deleted ---------- */

add_action( 'init', function () {
	if ( ! wp_next_scheduled( 'epe_room_cleanup' ) ) wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', 'epe_room_cleanup' );
} );
add_action( 'epe_room_cleanup', 'epe_room_cleanup' );
function epe_room_cleanup() {
	global $wpdb;
	$days = (int) epe_room_settings()['keep_days'];
	if ( $days > 0 ) {
		$old = $wpdb->get_results( $wpdb->prepare( 'SELECT id, rec_path FROM ' . epe_table( 'rooms' ) . " WHERE rec_path <> '' AND started_at < %s", gmdate( 'Y-m-d H:i:s', strtotime( epe_now() ) - $days * DAY_IN_SECONDS ) ) );
		foreach ( $old as $o ) {
			epe_delete_private_file( $o->rec_path );
			$wpdb->update( epe_table( 'rooms' ), array( 'rec_path' => '', 'rec_bytes' => 0 ), array( 'id' => $o->id ) );
		}
	}
	$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . epe_table( 'signals' ) . ' WHERE created_at < %s', gmdate( 'Y-m-d H:i:s', strtotime( epe_now() ) - DAY_IN_SECONDS ) ) );
}

epe_handler( 'epe_room_delete_rec', 'staff', function () {
	global $wpdb;
	$r = epe_room_get( (int) epe_post( 'room' ) );
	if ( ! $r || ! epe_teacher_owns_group( $r->group_id ) ) epe_fail( 'This is not your class.' );
	if ( $r->rec_path && ! epe_trash_add( 'recording', 'Class recording: ' . epe_group_label( epe_get_group( $r->group_id ) ) . ' (' . mysql2date( 'j M Y', $r->started_at ) . ')', array(), array( $r->rec_path ), array( 'room' => (int) $r->id, 'bytes' => (int) $r->rec_bytes, 'name' => 'class-recording.' . pathinfo( $r->rec_path, PATHINFO_EXTENSION ) ) ) ) epe_fail( 'Could not move the recording to the Trash, so nothing was deleted.' );
	$wpdb->update( epe_table( 'rooms' ), array( 'rec_path' => '', 'rec_bytes' => 0 ), array( 'id' => $r->id ) );
	epe_done( 'Recording deleted. ' . epe_trash_moved_note() );
} );

epe_handler( 'epe_room_guest_new', 'staff', function () {
	global $wpdb;
	$g = epe_get_group( (int) epe_post( 'group_id' ) );
	if ( ! $g || ! epe_teacher_owns_group( $g->id ) ) epe_fail( 'This is not your class.' );
	$d = epe_clean_date( epe_post( 'class_date' ) );
	if ( ! $d ) $d = epe_today();
	if ( $d < epe_today() || $d > gmdate( 'Y-m-d', strtotime( epe_today() ) + 30 * DAY_IN_SECONDS ) ) epe_fail( 'Choose a class date from today to 30 days ahead.' );
	$open = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . epe_table( 'room_guests' ) . " WHERE group_id = %d AND status = 'open' AND class_date >= %s", $g->id, epe_today() ) );
	if ( $open >= 10 ) epe_fail( 'This class already has 10 open guest links. Close some first.' );
	$wpdb->insert( epe_table( 'room_guests' ), array( 'group_id' => $g->id, 'token' => wp_generate_password( 24, false ), 'label' => substr( epe_post_text( 'label' ), 0, 60 ), 'class_date' => $d, 'created_by' => get_current_user_id(), 'created_at' => epe_now() ) );
	epe_done( 'Guest link made for ' . epe_fmt_date( $d ) . '. Copy it or send it on WhatsApp from the class card.' );
} );

epe_handler( 'epe_room_guest_close', 'staff', function () {
	global $wpdb;
	$x = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'room_guests' ) . ' WHERE id = %d', (int) epe_post( 'id' ) ) );
	if ( ! $x || ! epe_teacher_owns_group( $x->group_id ) ) epe_fail( 'This is not your class.' );
	$wpdb->update( epe_table( 'room_guests' ), array( 'status' => 'closed' ), array( 'id' => $x->id ) );
	epe_done( 'Guest link closed. It does not work any more.' );
} );

epe_handler( 'epe_room_settings', 'admin', function () {
	update_option( 'epe_room', array(
		'keep_days' => max( 0, min( 365, (int) epe_post( 'keep_days' ) ) ),
		'turn_url'  => sanitize_text_field( epe_post( 'turn_url' ) ),
		'turn_user' => sanitize_text_field( epe_post( 'turn_user' ) ),
		'turn_pass' => sanitize_text_field( epe_post( 'turn_pass' ) ),
	) );
	epe_done( 'Live class settings saved.' );
} );

/* ---------- pages and cards ---------- */

function epe_room_url( $gid ) { return add_query_arg( 'epe_room', (int) $gid, epe_portal_url() ); }

/** The class room page (?epe_room=<group id> on the portal page). */
function epe_room_page( $gid ) {
	$g    = epe_get_group( $gid );
	$role = epe_room_role( $g );
	$back = '<p><a href="' . esc_url( epe_portal_url() ) . '">&larr; Back to my portal</a></p>';
	if ( ! $role ) return $back . '<div class="epe-notice epe-notice-error">You are not in this class.</div>';
	wp_enqueue_style( 'epe-room', EPE_URL . 'assets/room.css', array(), EPE_VERSION );
	wp_add_inline_style( 'epe-room', epe_portal_font_css() );
	wp_enqueue_script( 'epe-room', EPE_URL . 'assets/room.js', array(), EPE_VERSION, true );
	$students = array();
	foreach ( epe_group_student_ids( $g->id ) as $sid ) $students[ $sid ] = epe_name( $sid );
	$live = epe_room_live( $g->id );
	wp_localize_script( 'epe-room', 'EPE_ROOM', array(
		'rest'     => esc_url_raw( rest_url( 'epe/v1/room/' ) ),
		'nonce'    => wp_create_nonce( 'wp_rest' ),
		'group'    => (int) $g->id,
		'room'     => $live ? (int) $live->id : 0,
		'role'     => $role,
		'me'       => get_current_user_id(),
		'myName'   => epe_name( get_current_user_id() ),
		'teacher'  => (int) ( $live ? $live->teacher_id : $g->teacher_id ),
		'teacherName' => $g->teacher_id ? epe_name( $g->teacher_id ) : 'Teacher',
		'students' => $students,
		'ice'      => epe_room_ice(),
		'portal'   => esc_url_raw( epe_portal_url() ),
		'meet'     => esc_url_raw( $g->meet_link ),
	) );
	return $back . '<div id="epe-room" class="epe-room" data-role="' . esc_attr( $role ) . '"><h2 class="epe-room-title">' . esc_html( epe_group_label( $g ) ) . '</h2><div class="epe-room-body"><p class="epe-muted">Loading the class room...</p></div></div>';
}

/** "Start class" for the teacher's group card. */
function epe_room_teacher_box( $g ) {
	$live = epe_room_live( $g->id );
	return '<div class="epe-room-start"><a class="epe-btn" href="' . esc_url( epe_room_url( $g->id ) ) . '">' . ( $live ? 'Go back to the live class' : 'Start class in the portal' ) . '</a>'
		. ' <small class="epe-muted">Free video class with recording, for up to about 10 students. Students join from their portal.</small></div>' . epe_room_guest_box( $g ) . epe_room_recordings_html( $g, true );
}

/** Guest links for trial classes, on the teacher's class card. */
function epe_room_guest_box( $g ) {
	global $wpdb;
	$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'room_guests' ) . " WHERE group_id = %d AND status = 'open' AND class_date >= %s ORDER BY class_date, id", $g->id, epe_today() ) );
	$h = '<p class="epe-muted">For a trial class: the guest opens the link, writes a name and joins without an account. The link works only on the class date and stops when that class ends. Guests cannot see recordings or the portal.</p>';
	foreach ( $rows as $x ) {
		$url = epe_guest_url( $x );
		$msg = "Assalam o Alaikum! Here is the link for your Easy Peasy English trial class on " . epe_fmt_date( $x->class_date ) . ":\n" . $url . "\n\nPlease open it at class time in Google Chrome (Android or computer) or Safari (iPhone), and allow the camera and microphone.";
		$h .= '<div class="epe-guest-link"><strong>' . esc_html( epe_fmt_date( $x->class_date ) ) . ( $x->label ? ' &middot; ' . esc_html( $x->label ) : '' ) . ( $x->guest_name ? ' &middot; joined as ' . esc_html( $x->guest_name ) : '' ) . '</strong>'
			. '<input type="text" readonly value="' . esc_attr( $url ) . '" onclick="this.select()" aria-label="Guest link">'
			. '<a class="epe-btn epe-btn-small epe-btn-wa" target="_blank" rel="noopener" href="' . esc_attr( epe_whatsapp_url( '', $msg ) ) . '">Send On WhatsApp</a> '
			. epe_button_form( 'epe_room_guest_close', array( 'id' => $x->id ), 'Close Link', 'Close this guest link?' ) . '</div>';
	}
	$h .= epe_form( 'epe_room_guest_new', false, 'epe-inline-form' ) . '<input type="hidden" name="group_id" value="' . (int) $g->id . '">'
		. '<label>Class date ' . epe_input( 'class_date', epe_today(), 'date' ) . '</label> '
		. '<label>For (optional) ' . epe_input( 'label', '', 'text', 'maxlength="60" placeholder="e.g. Ali, trial"' ) . '</label> '
		. '<button class="epe-btn epe-btn-small">Make Guest Link</button></form>';
	return epe_details( 'Guest Links (Trial Class)' . ( $rows ? ' (' . count( $rows ) . ')' : '' ), $h, (bool) $rows );
}

/** The class room page for a guest (?epe_guest=<token> on the portal page, no login). */
function epe_room_guest_page( $token ) {
	$x = epe_guest_get( $token );
	if ( ! $x ) return '<div class="epe-notice epe-notice-error">This class link is not active. It works only on the class date and stops when the class ends. Please contact Easy Peasy English on WhatsApp for a new link.</div>';
	$g = epe_get_group( $x->group_id );
	wp_enqueue_style( 'epe-room', EPE_URL . 'assets/room.css', array(), EPE_VERSION );
	wp_add_inline_style( 'epe-room', epe_portal_font_css() );
	wp_enqueue_script( 'epe-room', EPE_URL . 'assets/room.js', array(), EPE_VERSION, true );
	$live = epe_room_live( $g->id );
	wp_localize_script( 'epe-room', 'EPE_ROOM', array(
		'rest'        => esc_url_raw( rest_url( 'epe/v1/room/' ) ),
		'nonce'       => '',
		'guest'       => $x->token,
		'guestName'   => $x->guest_name,
		'group'       => (int) $g->id,
		'room'        => $live ? (int) $live->id : 0,
		'role'        => 'student',
		'me'          => epe_guest_uid( $x ),
		'myName'      => $x->guest_name,
		'teacher'     => (int) ( $live ? $live->teacher_id : $g->teacher_id ),
		'teacherName' => $g->teacher_id ? epe_name( $g->teacher_id ) : 'Teacher',
		'students'    => new stdClass(),
		'ice'         => epe_room_ice(),
		'portal'      => esc_url_raw( home_url( '/' ) ),
		'meet'        => '',
	) );
	return '<div id="epe-room" class="epe-room" data-role="guest"><h2 class="epe-room-title">Easy Peasy English Trial Class</h2><div class="epe-room-body"><p class="epe-muted">Loading the class room...</p></div></div>';
}

/* A guest page is never cached (each link is private and stops working after the class). */
add_action( 'template_redirect', function () {
	if ( empty( $_GET['epe_guest'] ) ) return;
	if ( ! defined( 'DONOTCACHEPAGE' ) ) define( 'DONOTCACHEPAGE', true );
	do_action( 'litespeed_control_set_nocache', 'epe guest class link' );
	nocache_headers();
} );

/** Banner on student dashboards when the teacher has started a class. */
function epe_room_banner( $groups, $who = '', $can_join = true ) {
	$h = '';
	foreach ( (array) $groups as $g ) {
		if ( ! $g || 'active' !== $g->status || ! epe_room_live( $g->id ) ) continue;
		$h .= '<div class="epe-live epe-live-on"><div><p class="epe-kicker">' . ( $who ? esc_html( $who ) . '&rsquo;s class &middot; ' : '' ) . 'Live now in the portal</p><h3>' . esc_html( epe_group_label( $g ) ) . '</h3><p>Your teacher has started the class.</p></div>'
			. ( $can_join ? '<a class="epe-btn epe-btn-big epe-btn-live" href="' . esc_url( epe_room_url( $g->id ) ) . '">Join the class</a>' : '' ) . '</div>';
	}
	return $h;
}

/** List of a group's recordings (players). */
function epe_room_recordings_html( $g, $staff = false ) {
	global $wpdb;
	if ( ! $g || ! epe_room_can_watch( $g ) ) return '';
	$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'rooms' ) . " WHERE group_id = %d AND rec_path <> '' AND status = 'ended' ORDER BY id DESC LIMIT 20", $g->id ) );
	if ( ! $rows ) return '';
	$days = (int) epe_room_settings()['keep_days'];
	$h = '<div class="epe-recs"><p class="epe-part-title">' . epe_icon( 'video', 17 ) . ' Class recordings' . ( $days ? ' <small class="epe-muted">(kept for ' . $days . ' days)</small>' : '' ) . '</p>';
	foreach ( $rows as $r ) {
		$h .= '<details class="epe-rec"><summary><strong>' . esc_html( epe_fmt_date( $r->started_at ) ) . '</strong> &middot; ' . esc_html( mysql2date( 'g:i a', $r->started_at ) )
			. ( $r->rec_secs ? ' &middot; ' . (int) round( $r->rec_secs / 60 ) . ' min' : '' ) . ' &middot; ' . esc_html( size_format( $r->rec_bytes ) ) . '</summary>'
			. '<video controls preload="none" playsinline src="' . esc_url( epe_file_url( 'classrec', $r->id ) ) . '"></video>'
			. ( $staff ? epe_button_form( 'epe_room_delete_rec', array( 'room' => $r->id ), 'Delete recording', 'Delete this recording?' ) : '' ) . '</details>';
	}
	return $h . '</div>';
}

/** Recordings for a student (all their groups) - student home and parent view. */
function epe_room_student_recordings( $sid ) {
	$h = '';
	foreach ( epe_student_groups( $sid ) as $g ) $h .= epe_room_recordings_html( $g );
	return $h ? epe_card( 'Class recordings', $h ) : '';
}

function epe_room_settings_card() {
	$s = epe_room_settings();
	$b = epe_form( 'epe_room_settings' )
		. '<p>Live classes run in the portal for free: video goes straight between the browsers. Some mobile networks block a direct connection; a TURN relay fixes that. It is optional (leave empty), for example a free plan from a TURN provider.</p>'
		. '<label>Keep recordings for (days, 0 = always)' . epe_input( 'keep_days', (string) $s['keep_days'], 'number', 'min="0" max="365"' ) . '</label>'
		. '<label>TURN address(es), comma separated (optional)' . epe_input( 'turn_url', $s['turn_url'], 'text', 'placeholder="turn:relay.example.com:443?transport=tcp"' ) . '</label>'
		. '<label>TURN username' . epe_input( 'turn_user', $s['turn_user'] ) . '</label>'
		. '<label>TURN password' . epe_input( 'turn_pass', $s['turn_pass'], 'password', 'autocomplete="new-password"' ) . '</label>'
		. '<button class="epe-btn">Save</button></form>';
	return epe_details( 'Live class settings (portal video classes)', $b );
}
