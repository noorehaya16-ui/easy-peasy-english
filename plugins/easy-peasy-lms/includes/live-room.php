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
 *   - Class link: one link per class that never changes (kind "class"). Any number of children open the same link,
 *     type a name and join without an account; every device gets its own seat (kind "seat"). It works for every class
 *     until the teacher makes a new one. One-day links (kind "day") work the whole class date.
 *   - Relay (TURN): many mobile networks block a direct connection. Then there is no picture and no sound.
 *     With a Cloudflare TURN key in the settings the site makes short-lived relay passwords by itself.
 *
 * Tables: epe_rooms (one row per class), epe_signals (connect messages, deleted after a few hours),
 *         epe_room_guests (guest links).
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPE_ROOM_DB', '4' );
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
		rec_fix tinyint(1) unsigned NOT NULL DEFAULT 0,
		rec_edit varchar(255) NOT NULL DEFAULT '',
		rec_len int(10) unsigned NOT NULL DEFAULT 0,
		rec_marks mediumtext NULL,
		rec_cuts mediumtext NULL,
		rec_title varchar(160) NOT NULL DEFAULT '',
		rec_hide tinyint(1) unsigned NOT NULL DEFAULT 0,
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
		kind varchar(8) NOT NULL DEFAULT 'day',
		parent_id bigint(20) unsigned NOT NULL DEFAULT 0,
		device varchar(40) NOT NULL DEFAULT '',
		created_by bigint(20) unsigned NOT NULL DEFAULT 0,
		created_at datetime NOT NULL,
		PRIMARY KEY  (id),
		KEY token (token),
		KEY seat (parent_id,device),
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
		'cf_key'    => '',   // Cloudflare Realtime TURN key id and API token
		'cf_token'  => '',
	) );
}

function epe_room_ice() {
	$s   = epe_room_settings();
	$ice = array( array( 'urls' => array( 'stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478' ) ) );
	$own = epe_room_turn_urls( $s['turn_url'] );
	if ( $own && $s['turn_user'] && $s['turn_pass'] ) $ice[] = array( 'urls' => $own, 'username' => $s['turn_user'], 'credential' => $s['turn_pass'] );
	foreach ( epe_room_cf_ice() as $x ) $ice[] = $x;
	return $ice;
}

/** Relay addresses as the browser needs them. "relay.example.com:3478" is enough; anything wrong is left out, because one bad address stops the whole class. */
function epe_room_turn_urls( $text ) {
	$out = array();
	foreach ( preg_split( '/[\s,]+/', (string) $text, -1, PREG_SPLIT_NO_EMPTY ) as $u ) {
		$u = preg_replace( '#^(https?|stuns?)://|^stuns?:#i', '', $u );
		if ( ! preg_match( '/^(turns?):/i', $u ) ) $u = 'turn:' . $u;
		if ( ! preg_match( '/^(turns?):(?:\/\/)?([a-z0-9.-]+)(:\d{1,5})?(\?transport=(?:udp|tcp))?$/i', $u, $m ) ) continue;
		$base = strtolower( $m[1] ) . ':' . $m[2] . ( $m[3] ?? '' );
		if ( ! empty( $m[4] ) ) $out[] = $base . strtolower( $m[4] );
		elseif ( 'turns' === strtolower( $m[1] ) ) $out[] = $base . '?transport=tcp';
		else { $out[] = $base . '?transport=udp'; $out[] = $base . '?transport=tcp'; }
	}
	return array_values( array_unique( $out ) );
}

/** Relay servers with a 24-hour password from Cloudflare (kept for 6 hours, so a password always outlives the class). */
function epe_room_cf_ice( $fresh = false ) {
	$s = epe_room_settings();
	if ( ! $s['cf_key'] || ! $s['cf_token'] ) return array();
	$have = get_transient( 'epe_room_cf' );
	if ( ! $fresh && is_array( $have ) ) return $have;
	$res  = wp_remote_post( 'https://rtc.live.cloudflare.com/v1/turn/keys/' . rawurlencode( $s['cf_key'] ) . '/credentials/generate-ice-servers', array(
		'timeout' => 8,
		'headers' => array( 'Authorization' => 'Bearer ' . $s['cf_token'], 'Content-Type' => 'application/json' ),
		'body'    => wp_json_encode( array( 'ttl' => DAY_IN_SECONDS ) ),
	) );
	$code = is_wp_error( $res ) ? 0 : (int) wp_remote_retrieve_response_code( $res );
	$j    = is_wp_error( $res ) ? null : json_decode( wp_remote_retrieve_body( $res ), true );
	$list = isset( $j['iceServers'] ) && is_array( $j['iceServers'] ) ? $j['iceServers'] : array();
	if ( isset( $list['urls'] ) ) $list = array( $list );
	$out  = array();
	foreach ( $list as $x ) {
		if ( empty( $x['username'] ) || empty( $x['credential'] ) || empty( $x['urls'] ) ) continue;
		$urls = array_values( array_filter( (array) $x['urls'], function ( $u ) { return is_string( $u ) && preg_match( '/^turns?:/', $u ) && ! preg_match( '/:53(\?|$)/', $u ); } ) ); // browsers block port 53
		if ( $urls ) $out[] = array( 'urls' => $urls, 'username' => (string) $x['username'], 'credential' => (string) $x['credential'] );
	}
	update_option( 'epe_room_cf_state', $out ? 'ok' : ( $code ? 'Cloudflare answered with error ' . $code . '. Please check the key ID and the token.' : 'Cloudflare could not be reached from the website.' ), false );
	set_transient( 'epe_room_cf', $out, $out ? 6 * HOUR_IN_SECONDS : MINUTE_IN_SECONDS );
	return $out;
}

/** The open class of a group, also when the teacher's internet is away for a while. After 15 silent minutes it is closed. */
function epe_room_open( $gid ) {
	global $wpdb;
	$r = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'rooms' ) . " WHERE group_id = %d AND status = 'live' ORDER BY id DESC LIMIT 1", $gid ) );
	if ( $r && strtotime( $r->seen_at ) < strtotime( epe_now() ) - 15 * MINUTE_IN_SECONDS ) {
		epe_room_close( $r->id );
		return null;
	}
	return $r;
}

/** Is the teacher away (no signal for 2 minutes)? The class stays open and goes on when the teacher is back. */
function epe_room_away( $r ) { return strtotime( $r->seen_at ) < strtotime( epe_now() ) - 120; }

/** The class that is live now for a group (the teacher is there). */
function epe_room_live( $gid ) {
	$r = epe_room_open( $gid );
	return $r && ! epe_room_away( $r ) ? $r : null;
}

function epe_room_get( $id ) {
	global $wpdb;
	return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'rooms' ) . ' WHERE id = %d', $id ) );
}

function epe_room_close( $id ) {
	global $wpdb;
	$wpdb->update( epe_table( 'rooms' ), array( 'status' => 'ended', 'ended_at' => epe_now() ), array( 'id' => $id, 'status' => 'live' ) );
	$wpdb->delete( epe_table( 'signals' ), array( 'room_id' => $id ) );
}

/* ---------- guest links (trial classes) ---------- */

/** A class link (works for every class) or a one-day link for today, or null. */
function epe_guest_get( $token ) {
	global $wpdb;
	$token = preg_replace( '/[^A-Za-z0-9]/', '', (string) $token );
	if ( strlen( $token ) < 20 ) return null;
	$x = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'room_guests' ) . " WHERE token = %s AND status = 'open' AND kind IN ('class','day')", $token ) );
	if ( ! $x || ( 'day' === $x->kind && $x->class_date !== epe_today() ) ) return null;
	$g = epe_get_group( $x->group_id );
	return ( $g && 'active' === $g->status ) ? $x : null;
}

/** The seat of one device on a link, so many children can use the same link together. Made when they join. */
function epe_guest_seat( $x, $device, $make = false ) {
	global $wpdb;
	$t      = epe_table( 'room_guests' );
	$device = substr( preg_replace( '/[^A-Za-z0-9]/', '', (string) $device ), 0, 40 );
	if ( strlen( $device ) < 12 ) return epe_room_err( 'Please reload the page and try again.', 400 );
	$seat = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t WHERE parent_id = %d AND device = %s AND kind = 'seat'", $x->id, $device ) );
	if ( $seat && 'blocked' === $seat->status ) { // before 1.29.0; now see epe_room_out()
		$wpdb->update( $t, array( 'status' => 'open' ), array( 'id' => $seat->id ) );
		$seat->status = 'open';
	}
	if ( ! $seat && $make ) {
		$today = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM $t WHERE parent_id = %d AND kind = 'seat' AND class_date = %s", $x->id, epe_today() ) );
		if ( $today >= 60 ) return epe_room_err( 'Too many people have joined with this link today. Please tell your teacher.', 429 );
		$wpdb->insert( $t, array( 'group_id' => $x->group_id, 'token' => wp_generate_password( 32, false ), 'kind' => 'seat', 'parent_id' => $x->id, 'device' => $device, 'class_date' => epe_today(), 'created_at' => epe_now() ) );
		$seat = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t WHERE id = %d", $wpdb->insert_id ) );
	}
	return $seat ? $seat : epe_room_err( 'Please join the class first.', 409 );
}

/** The one link of a class that never changes. Made the first time it is needed. */
function epe_class_link( $g ) {
	global $wpdb;
	$q = $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'room_guests' ) . " WHERE group_id = %d AND kind = 'class' AND status = 'open' ORDER BY id DESC LIMIT 1", $g->id );
	$x = $wpdb->get_row( $q );
	if ( $x ) return $x;
	$wpdb->insert( epe_table( 'room_guests' ), array( 'group_id' => $g->id, 'token' => wp_generate_password( 24, false ), 'kind' => 'class', 'class_date' => epe_today(), 'created_by' => get_current_user_id(), 'created_at' => epe_now() ) );
	return $wpdb->get_row( $q );
}
function epe_guest_uid( $x ) { return EPE_GUEST_BASE + (int) $x->id; }
function epe_guest_url( $x ) { return add_query_arg( 'epe_guest', $x->token, epe_portal_url() ); }

/** May the teacher of room $r send to $to? Students of the group, or a guest who joined this class. */
function epe_room_may_reach( $r, $g, $to ) {
	global $wpdb;
	if ( in_array( $to, epe_group_student_ids( $g->id ), true ) ) return true;
	if ( $to < EPE_GUEST_BASE && epe_teacher_owns_group( $g->id, $to ) ) return true; // the school is watching the class
	if ( $to <= EPE_GUEST_BASE ) return false;
	return (bool) $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . epe_table( 'room_guests' ) . " WHERE id = %d AND group_id = %d AND room_id = %d AND kind = 'seat'", $to - EPE_GUEST_BASE, $g->id, $r->id ) );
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
	if ( false !== strpos( (string) ( $_SERVER['REQUEST_URI'] ?? '' ), 'epe/v1/room/' ) || false !== strpos( (string) ( $_GET['rest_route'] ?? '' ), 'epe/v1/room/' ) ) {
		// connect messages must never come from a cache (LiteSpeed also keeps REST answers of visitors without login)
		if ( ! defined( 'DONOTCACHEPAGE' ) ) define( 'DONOTCACHEPAGE', true );
		do_action( 'litespeed_control_set_nocache', 'epe live class' );
		add_filter( 'rest_send_nocache_headers', '__return_true' );
		if ( ! headers_sent() ) header( 'X-LiteSpeed-Cache-Control: no-cache' );
	}
	$in = function ( $q ) { return is_user_logged_in() || '' !== (string) $q['g']; }; // a guest link token is checked in each route
	register_rest_route( $ns, '/room/start', array( 'methods' => 'POST', 'callback' => 'epe_room_rest_start', 'permission_callback' => $in ) );
	register_rest_route( $ns, '/room/live', array( 'methods' => 'GET', 'callback' => 'epe_room_rest_live', 'permission_callback' => function () { return epe_is_staff(); } ) );
	register_rest_route( $ns, '/room/state', array( 'methods' => 'GET', 'callback' => 'epe_room_rest_state', 'permission_callback' => $in ) );
	register_rest_route( $ns, '/room/join', array( 'methods' => 'POST', 'callback' => 'epe_room_rest_join', 'permission_callback' => $in ) );
	register_rest_route( $ns, '/room/send', array( 'methods' => 'POST', 'callback' => 'epe_room_rest_send', 'permission_callback' => $in ) );
	register_rest_route( $ns, '/room/ask', array( 'methods' => 'POST', 'callback' => 'epe_room_rest_ask', 'permission_callback' => $in ) );
	register_rest_route( $ns, '/room/poll', array( 'methods' => 'GET', 'callback' => 'epe_room_rest_poll', 'permission_callback' => $in ) );
	register_rest_route( $ns, '/room/end', array( 'methods' => 'POST', 'callback' => 'epe_room_rest_end', 'permission_callback' => $in ) );
	register_rest_route( $ns, '/room/rec', array( 'methods' => 'POST', 'callback' => 'epe_room_rest_rec', 'permission_callback' => $in ) );
} );

function epe_room_err( $msg, $code = 403 ) { return new WP_Error( 'epe_room', $msg, array( 'status' => $code ) ); }

/* ---------- 1.29.0: a student the teacher removed can ask to come back ---------- */

/** Removed today from this class: user id => array( name, last asked ). Empty again when the teacher ends the class. */
function epe_room_out( $gid ) {
	$o = get_transient( 'epe_out_' . (int) $gid );
	return is_array( $o ) && isset( $o['day'], $o['list'] ) && epe_today() === $o['day'] ? $o['list'] : array();
}
function epe_room_out_save( $gid, $list ) {
	if ( $list ) set_transient( 'epe_out_' . (int) $gid, array( 'day' => epe_today(), 'list' => $list ), 12 * HOUR_IN_SECONDS );
	else delete_transient( 'epe_out_' . (int) $gid );
}
/** For the teacher's page: id => name. */
function epe_room_out_names( $gid ) { return (object) array_map( function ( $x ) { return $x[0]; }, epe_room_out( $gid ) ); }

/** The removed student's page: am I in again? With ask=1 the teacher sees "wants to join again". */
function epe_room_rest_ask( WP_REST_Request $q ) {
	if ( '' !== (string) $q['g'] ) {
		$x = epe_guest_get( $q['g'] );
		if ( ! $x ) return epe_room_err( 'This class link is not active any more. Please ask your teacher for the new link.' );
		$g    = epe_get_group( $x->group_id );
		$seat = epe_guest_seat( $x, $q['d'] );
		if ( is_wp_error( $seat ) ) return $seat;
		$uid = epe_guest_uid( $seat );
	} else {
		$g = epe_get_group( (int) $q['group'] );
		if ( 'student' !== epe_room_role( $g ) ) return epe_room_err( 'You are not in this class.' );
		$uid = get_current_user_id();
	}
	$list = epe_room_out( $g->id );
	if ( ! isset( $list[ $uid ] ) ) return array( 'in' => true );
	$r = epe_room_live( $g->id );
	if ( $r && $q['ask'] && time() - (int) $list[ $uid ][1] > 15 ) {
		$list[ $uid ][1] = time();
		epe_room_out_save( $g->id, $list );
		epe_room_signal( $r->id, $uid, (int) $r->teacher_id, 'ask', wp_json_encode( array( 'name' => $list[ $uid ][0] ) ) );
	}
	return array( 'in' => false, 'live' => (bool) $r );
}

/** Room + role check shared by the routes. Returns array( room, group, role, my id ) or WP_Error. */
function epe_room_ctx( $q, $join = false ) {
	$r = epe_room_get( (int) $q['room'] );
	if ( ! $r ) return epe_room_err( 'Class not found.', 404 );
	$g = epe_get_group( $r->group_id );
	if ( '' !== (string) $q['g'] ) {
		$x = epe_guest_get( $q['g'] );
		if ( ! $x || (int) $x->group_id !== (int) $r->group_id ) return epe_room_err( 'This class link is not active any more. Please ask your teacher for the new link.' );
		$seat = epe_guest_seat( $x, $q['d'], $join );
		if ( is_wp_error( $seat ) ) return $seat;
		if ( isset( epe_room_out( $g->id )[ epe_guest_uid( $seat ) ] ) ) return new WP_Error( 'epe_out', 'Your teacher removed you from this class.', array( 'status' => 403, 'removed' => true ) );
		return array( $r, $g, 'guest', epe_guest_uid( $seat ), $seat );
	}
	$role = epe_room_role( $g );
	if ( ! $role ) return epe_room_err( 'You are not in this class.' );
	if ( 'student' === $role && isset( epe_room_out( $g->id )[ get_current_user_id() ] ) ) return new WP_Error( 'epe_out', 'Your teacher removed you from this class.', array( 'status' => 403, 'removed' => true ) );
	if ( 'teacher' === $role && ( $q['w'] || ( 'live' === $r->status && (int) $r->teacher_id !== get_current_user_id() ) ) ) $role = 'watch'; // only the person who teaches now can lead the class
	return array( $r, $g, $role, get_current_user_id(), null );
}

/** The page that joined last holds the seat. The same person on a second device would otherwise cut the first one off again and again. */
function epe_room_seat_key( $room, $uid ) { return 'epe_rc_' . (int) $room . '_' . (float) $uid; }
function epe_room_seat_take( $room, $uid, $q ) { $c = substr( sanitize_key( (string) $q['cid'] ), 0, 30 ); if ( '' !== $c ) set_transient( epe_room_seat_key( $room, $uid ), $c, 6 * HOUR_IN_SECONDS ); }
function epe_room_seat_other( $room, $uid, $q ) {
	$c = substr( sanitize_key( (string) $q['cid'] ), 0, 30 );
	$h = '' === $c ? false : get_transient( epe_room_seat_key( $room, $uid ) );
	return $h && $h !== $c;
}

function epe_room_rest_start( WP_REST_Request $q ) {
	global $wpdb;
	$g = epe_get_group( (int) $q['group'] );
	if ( 'teacher' !== epe_room_role( $g ) ) return epe_room_err( 'Only the class teacher can start the class.' );
	$r = epe_room_live( $g->id );
	if ( $r && (int) $r->teacher_id !== get_current_user_id() && ! $q['take'] ) return new WP_Error( 'epe_busy', epe_name( $r->teacher_id ) . ' is teaching this class now.', array( 'status' => 409, 'busy' => true ) );
	if ( $r && $q['again'] && epe_room_seat_other( $r->id, get_current_user_id(), $q ) ) return new WP_Error( 'epe_busy', 'This class is open in another window or on another device.', array( 'status' => 409, 'busy' => true ) );
	$r = epe_room_open( $g->id );
	if ( $r && (int) $r->rec_seq > 0 ) { // a recording cannot go on after a reload: keep it and open a new class; the students follow by themselves
		epe_room_close( $r->id );
		$r = null;
	}
	if ( $r ) {
		$wpdb->delete( epe_table( 'signals' ), array( 'room_id' => $r->id ) ); // the teacher reloaded: everyone connects again
		$wpdb->update( epe_table( 'rooms' ), array( 'seen_at' => epe_now(), 'teacher_id' => get_current_user_id() ), array( 'id' => $r->id ) );
		$id = (int) $r->id;
	} else {
		$wpdb->insert( epe_table( 'rooms' ), array( 'group_id' => $g->id, 'teacher_id' => get_current_user_id(), 'status' => 'live', 'started_at' => epe_now(), 'seen_at' => epe_now() ) );
		$id = (int) $wpdb->insert_id;
	}
	epe_room_seat_take( $id, get_current_user_id(), $q );
	// tell students who are already waiting
	foreach ( epe_group_student_ids( $g->id ) as $sid ) epe_room_signal( $id, get_current_user_id(), $sid, 'hello', '' );
	foreach ( (array) $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . epe_table( 'room_guests' ) . " WHERE room_id = %d AND kind = 'seat' AND status = 'open'", $id ) ) as $gid ) epe_room_signal( $id, get_current_user_id(), EPE_GUEST_BASE + (int) $gid, 'hello', '' );
	return array( 'room' => $id, 'out' => epe_room_out_names( $g->id ) );
}

/** Classes that are live now, for the class cards of the school and the teacher: group id => who teaches. */
function epe_room_rest_live() {
	$out = array();
	foreach ( epe_get_groups( epe_is_admin() ? 0 : get_current_user_id() ) as $g ) {
		if ( 'active' !== $g->status || ! epe_teacher_owns_group( $g->id ) ) continue;
		$r = epe_room_live( $g->id );
		if ( $r ) $out[ (int) $g->id ] = array( 'name' => epe_name( $r->teacher_id ), 'me' => (int) $r->teacher_id === get_current_user_id() );
	}
	return array( 'live' => (object) $out );
}

function epe_room_rest_state( WP_REST_Request $q ) {
	if ( '' !== (string) $q['g'] ) {
		$x = epe_guest_get( $q['g'] );
		if ( ! $x ) return epe_room_err( 'This class link is not active any more. Please ask your teacher for the new link.' );
		$g = epe_get_group( $x->group_id );
	} else {
		$g = epe_get_group( (int) $q['group'] );
		if ( ! epe_room_role( $g ) ) return epe_room_err( 'You are not in this class.' );
	}
	$r   = epe_room_live( $g->id );
	$out = array( 'room' => $r ? (int) $r->id : 0, 'teacher' => $r ? (int) $r->teacher_id : 0 );
	$guest = '' !== (string) $q['g'];
	$lead  = ! $guest && 'teacher' === epe_room_role( $g );
	if ( $q['wait'] && ! $r && ! $lead ) { // a child sits in the waiting room; only the teacher is told who, never another child
		$key  = $guest ? 'g' . md5( substr( (string) $q['d'], 0, 40 ) ) : 'u' . get_current_user_id();
		$name = $guest ? substr( trim( sanitize_text_field( (string) $q['name'] ) ), 0, 40 ) : epe_name( get_current_user_id() );
		$list = epe_room_waiting( $g->id );
		if ( '' !== $name && ( isset( $list[ $key ] ) || count( $list ) < 30 ) ) { $list[ $key ] = array( $name, time() ); set_transient( 'epe_rw_' . (int) $g->id, $list, 120 ); }
	}
	if ( $lead ) $out['waiting'] = array_values( array_map( function ( $w ) { return $w[0]; }, epe_room_waiting( $g->id ) ) );
	return $out;
}

/** Children in the waiting room now: key => array( name, last seen ). */
function epe_room_waiting( $gid ) {
	return array_filter( (array) get_transient( 'epe_rw_' . (int) $gid ), function ( $w ) { return is_array( $w ) && $w[1] > time() - 45; } );
}

/** A student comes in: attendance "present" for today (a teacher's own mark is kept), and the teacher is told. */
function epe_room_rest_join( WP_REST_Request $q ) {
	global $wpdb;
	$c = epe_room_ctx( $q, true );
	if ( is_wp_error( $c ) ) return $c;
	list( $r, $g, $role, $uid, $x ) = $c;
	if ( 'live' !== $r->status ) $r = epe_room_live( $g->id ); // the teacher started again: come to the new class
	if ( ! $r ) return epe_room_err( 'The class is not open now. Please wait for your teacher and try again.', 410 );
	if ( $q['again'] && epe_room_seat_other( $r->id, $uid, $q ) ) return new WP_Error( 'epe_else', 'You opened the class in another window or on another device.', array( 'status' => 409, 'elsewhere' => true ) );
	if ( 'guest' === $role ) {
		$name = substr( trim( sanitize_text_field( (string) $q['name'] ) ), 0, 40 );
		if ( '' === $name ) return epe_room_err( 'Please write your name.', 400 );
		$wpdb->update( epe_table( 'room_guests' ), array( 'guest_name' => $name, 'room_id' => $r->id, 'class_date' => epe_today() ), array( 'id' => $x->id ) );
		epe_room_signal( $r->id, $uid, (int) $r->teacher_id, 'join', wp_json_encode( array( 'name' => $name . ' (Guest)', 'low' => (int) $q['low'] ) ) );
	}
	if ( 'watch' === $role ) epe_room_signal( $r->id, $uid, (int) $r->teacher_id, 'join', wp_json_encode( array( 'name' => epe_name( $uid ) . ' (School)', 'watch' => true, 'low' => (int) $q['low'] ) ) );
	if ( 'student' === $role ) {
		$have = epe_attendance_for( $g->id, epe_today() );
		if ( ! isset( $have[ $uid ] ) ) {
			$wpdb->replace( epe_table( 'attendance' ), array( 'group_id' => $g->id, 'student_id' => $uid, 'class_date' => epe_today(), 'status' => 'present', 'remark' => 'Joined the live class', 'marked_by' => 0, 'marked_at' => epe_now() ) );
		}
		epe_room_signal( $r->id, $uid, (int) $r->teacher_id, 'join', wp_json_encode( array( 'name' => epe_name( $uid ), 'low' => (int) $q['low'] ) ) );
	}
	epe_room_seat_take( $r->id, $uid, $q );
	return array( 'ok' => true, 'me' => $uid, 'room' => (int) $r->id, 'teacher' => (int) $r->teacher_id );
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
	if ( ! in_array( $kind, array( 'offer', 'answer', 'ice', 'bye', 'hello', 'kick', 'allow' ), true ) ) return epe_room_err( 'Unknown message.', 400 );
	$to = (int) $q['to'];
	if ( 'teacher' !== $role && $to !== (int) $r->teacher_id ) return epe_room_err( 'Students talk to the teacher only.' );
	if ( 'allow' === $kind ) { // let a removed student come back
		if ( 'teacher' !== $role ) return epe_room_err( 'Only the teacher can do this.' );
		$list = epe_room_out( $g->id );
		unset( $list[ $to ] );
		epe_room_out_save( $g->id, $list );
		return array( 'ok' => true );
	}
	if ( 'teacher' === $role && ! epe_room_may_reach( $r, $g, $to ) ) return epe_room_err( 'Not a student of this class.' );
	if ( 'kick' === $kind ) { // out until the teacher lets the student in again or ends the class
		global $wpdb;
		if ( 'teacher' !== $role ) return epe_room_err( 'Only the teacher can do this.' );
		$list = epe_room_out( $g->id );
		$list[ $to ] = array( $to > EPE_GUEST_BASE ? (string) $wpdb->get_var( $wpdb->prepare( 'SELECT guest_name FROM ' . epe_table( 'room_guests' ) . ' WHERE id = %d', $to - EPE_GUEST_BASE ) ) . ' (Guest)' : epe_name( $to ), 0 );
		epe_room_out_save( $g->id, $list );
		return array( 'ok' => true );
	}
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
	if ( epe_room_seat_other( $r->id, $uid, $q ) && 'live' === $r->status ) return array( 'elsewhere' => true, 'live' => true, 'room' => (int) $r->id, 'msgs' => array() );
	if ( 'teacher' === $role && 'live' === $r->status ) $wpdb->update( epe_table( 'rooms' ), array( 'seen_at' => epe_now() ), array( 'id' => $r->id ) );
	$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT id, from_uid, kind, body FROM ' . epe_table( 'signals' ) . ' WHERE room_id = %d AND to_uid = %d AND id > %d ORDER BY id LIMIT 50', $r->id, $uid, (int) $q['after'] ) );
	if ( $rows ) {
		$last = end( $rows )->id;
		$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . epe_table( 'signals' ) . ' WHERE room_id = %d AND to_uid = %d AND id <= %d', $r->id, $uid, $last ) );
	}
	if ( 1 === wp_rand( 1, 200 ) ) $wpdb->query( $wpdb->prepare( 'DELETE FROM ' . epe_table( 'signals' ) . ' WHERE created_at < %s', gmdate( 'Y-m-d H:i:s', strtotime( epe_now() ) - 6 * HOUR_IN_SECONDS ) ) );
	$live = 'live' === $r->status;
	$room = (int) $r->id;
	if ( ! $live && 'teacher' !== $role ) {
		$now = epe_room_live( $g->id );
		if ( $now ) { $live = true; $room = (int) $now->id; }
	}
	$taken = 'watch' === $role && ! $q['w'] ? epe_name( $r->teacher_id ) . ' is teaching this class now.' : ''; // I was teaching, someone else took over
	return array( 'taken' => $taken, 'live' => $live, 'room' => $room, 'away' => $live && 'teacher' !== $role && $room === (int) $r->id && epe_room_away( $r ), 'msgs' => array_map( function ( $m ) {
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
	epe_room_out_save( $g->id, array() ); // everyone may come to the next class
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
	$mine = epe_teacher_owns_group( $r->group_id );
	if ( $r->rec_hide && ! $mine ) return array( '', '' );
	$rel = $r->rec_edit && ! ( $mine && ! empty( $_GET['orig'] ) ) ? $r->rec_edit : $r->rec_path; // students get the edited version only
	return array( $rel, 'class-' . substr( $r->started_at, 0, 10 ) . '.webm' );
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
		$old = $wpdb->get_results( $wpdb->prepare( 'SELECT id, rec_path, rec_edit FROM ' . epe_table( 'rooms' ) . " WHERE rec_path <> '' AND started_at < %s", gmdate( 'Y-m-d H:i:s', strtotime( epe_now() ) - $days * DAY_IN_SECONDS ) ) );
		foreach ( $old as $o ) {
			epe_delete_private_file( $o->rec_path );
			if ( $o->rec_edit ) epe_delete_private_file( $o->rec_edit );
			$wpdb->update( epe_table( 'rooms' ), array( 'rec_path' => '', 'rec_edit' => '', 'rec_bytes' => 0 ), array( 'id' => $o->id ) );
		}
	}
	foreach ( (array) $wpdb->get_col( 'SELECT id FROM ' . epe_table( 'rooms' ) . " WHERE rec_path <> '' AND rec_fix = 0 AND status = 'ended' ORDER BY id DESC LIMIT 4" ) as $id ) epe_rec_prepare( epe_room_get( $id ) ); // older recordings: a few each night
	$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . epe_table( 'signals' ) . ' WHERE created_at < %s', gmdate( 'Y-m-d H:i:s', strtotime( epe_now() ) - DAY_IN_SECONDS ) ) );
	$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . epe_table( 'room_guests' ) . " WHERE kind = 'seat' AND class_date < %s", gmdate( 'Y-m-d', strtotime( epe_today() ) - 30 * DAY_IN_SECONDS ) ) );
}

epe_handler( 'epe_room_delete_rec', 'staff', function () {
	global $wpdb;
	$r = epe_room_get( (int) epe_post( 'room' ) );
	if ( ! $r || ! epe_teacher_owns_group( $r->group_id ) ) epe_fail( 'This is not your class.' );
	if ( $r->rec_path && ! epe_trash_add( 'recording', 'Class recording: ' . epe_group_label( epe_get_group( $r->group_id ) ) . ' (' . mysql2date( 'j M Y', $r->started_at ) . ')', array(), array( $r->rec_path ), array( 'room' => (int) $r->id, 'bytes' => (int) $r->rec_bytes, 'name' => 'class-recording.' . pathinfo( $r->rec_path, PATHINFO_EXTENSION ) ) ) ) epe_fail( 'Could not move the recording to the Trash, so nothing was deleted.' );
	if ( $r->rec_edit ) epe_delete_private_file( $r->rec_edit ); // only the original goes to the trash; the edited copy can be made again
	$wpdb->update( epe_table( 'rooms' ), array( 'rec_path' => '', 'rec_edit' => '', 'rec_cuts' => null, 'rec_len' => 0, 'rec_bytes' => 0 ), array( 'id' => $r->id ) );
	epe_done( 'Recording deleted. ' . epe_trash_moved_note() );
} );

epe_handler( 'epe_room_guest_new', 'staff', function () {
	global $wpdb;
	$g = epe_get_group( (int) epe_post( 'group_id' ) );
	if ( ! $g || ! epe_teacher_owns_group( $g->id ) ) epe_fail( 'This is not your class.' );
	$d = epe_clean_date( epe_post( 'class_date' ) );
	if ( ! $d ) $d = epe_today();
	if ( $d < epe_today() || $d > gmdate( 'Y-m-d', strtotime( epe_today() ) + 30 * DAY_IN_SECONDS ) ) epe_fail( 'Choose a class date from today to 30 days ahead.' );
	$open = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . epe_table( 'room_guests' ) . " WHERE group_id = %d AND kind = 'day' AND status = 'open' AND class_date >= %s", $g->id, epe_today() ) );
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

epe_handler( 'epe_room_link_new', 'staff', function () {
	global $wpdb;
	$g = epe_get_group( (int) epe_post( 'group_id' ) );
	if ( ! $g || ! epe_teacher_owns_group( $g->id ) ) epe_fail( 'This is not your class.' );
	$wpdb->update( epe_table( 'room_guests' ), array( 'status' => 'closed' ), array( 'group_id' => $g->id, 'kind' => 'class', 'status' => 'open' ) );
	epe_class_link( $g );
	epe_done( 'New class link made. The old link does not work any more. Please send the new link to the class.' );
} );

epe_handler( 'epe_room_settings', 'admin', function () {
	delete_transient( 'epe_room_cf' );
	$old = epe_room_settings();
	$tok = trim( sanitize_text_field( epe_post( 'cf_token' ) ) );
	$key = trim( sanitize_text_field( epe_post( 'cf_key' ) ) );
	update_option( 'epe_room', array(
		'cf_key'    => $key,
		'cf_token'  => $key ? ( '' !== $tok ? $tok : $old['cf_token'] ) : '', // empty = keep the saved token
		'keep_days' => max( 0, min( 365, (int) epe_post( 'keep_days' ) ) ),
		'turn_url'  => sanitize_text_field( epe_post( 'turn_url' ) ),
		'turn_user' => sanitize_text_field( epe_post( 'turn_user' ) ),
		'turn_pass' => sanitize_text_field( epe_post( 'turn_pass' ) ),
	) );
	$now = epe_room_settings();
	if ( $now['turn_url'] && ( ! epe_room_turn_urls( $now['turn_url'] ) || ! $now['turn_user'] || ! $now['turn_pass'] ) ) epe_fail( 'Saved, but the relay is not complete. Please check the relay address, username and password.' );
	if ( epe_room_settings()['cf_key'] && ! epe_room_cf_ice( true ) ) epe_fail( 'Saved, but the relay is not working: ' . get_option( 'epe_room_cf_state' ) );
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
	$take = 'teacher' === $role && ! empty( $_GET['take'] );
	$watch = 'teacher' === $role && $live && ! $take && (int) $live->teacher_id !== get_current_user_id();
	wp_localize_script( 'epe-room', 'EPE_ROOM', array(
		'watch'    => $watch ? '1' : '',
		'take'     => $take ? '1' : '',
		'takeUrl'  => $watch ? esc_url_raw( add_query_arg( 'take', 1, epe_room_url( $g->id ) ) ) : '',
		'rest'     => esc_url_raw( rest_url( 'epe/v1/room/' ) ),
		'nonce'    => wp_create_nonce( 'wp_rest' ),
		'ajax'     => esc_url_raw( admin_url( 'admin-ajax.php' ) ),
		'group'    => (int) $g->id,
		'room'     => $live ? (int) $live->id : 0,
		'role'     => $watch ? 'student' : $role,
		'me'       => get_current_user_id(),
		'myName'   => epe_name( get_current_user_id() ),
		'teacher'  => (int) ( $live ? $live->teacher_id : $g->teacher_id ),
		'teacherName' => $live ? epe_name( $live->teacher_id ) : ( $g->teacher_id ? epe_name( $g->teacher_id ) : 'Teacher' ),
		'students' => $students,
		'ice'      => epe_room_ice(),
		'portal'   => esc_url_raw( epe_portal_url() ),
		'meet'     => esc_url_raw( $g->meet_link ),
		'next'     => epe_class_next( $g ),
	) );
	return $back . '<div id="epe-room" class="epe-room" data-role="' . esc_attr( $role ) . '"><h2 class="epe-room-title">' . esc_html( epe_group_label( $g ) ) . '</h2><div class="epe-room-body"><p class="epe-muted">Loading the class room...</p></div></div>' . epe_room_slow_script();
}

/** "Start class" for the teacher's group card. */
function epe_room_teacher_box( $g ) {
	static $script = false;
	$live  = epe_room_live( $g->id );
	$other = $live && (int) $live->teacher_id !== get_current_user_id();
	$h = '<div class="epe-room-start' . ( $live ? ' is-live' : '' ) . '" data-group="' . (int) $g->id . '"><p class="epe-room-now"' . ( $live ? '' : ' hidden' ) . '>Live Now: <span>' . esc_html( $live ? epe_name( $live->teacher_id ) : '' ) . '</span></p>'
		. '<a class="epe-btn" href="' . esc_url( epe_room_url( $g->id ) ) . '">' . ( $other ? 'Watch The Live Class' : ( $live ? 'Go back to the live class' : 'Start class in the portal' ) ) . '</a>'
		. ' <small class="epe-muted">Free video class with recording, for up to about 10 students. Students join from their portal.</small></div>';
	if ( ! $script ) { // the cards change by themselves when a class starts or ends; no reload needed
		$script = true;
		$h .= '<script>(function(){var u=' . wp_json_encode( esc_url_raw( rest_url( 'epe/v1/room/live' ) ) ) . ',n=' . wp_json_encode( wp_create_nonce( 'wp_rest' ) ) . ';function go(){if(document.hidden)return;fetch(u+(u.indexOf("?")<0?"?":"&")+"_="+Date.now(),{credentials:"same-origin",cache:"no-store",headers:{"X-WP-Nonce":n}}).then(function(r){return r.ok?r.json():null}).then(function(j){if(!j||!j.live)return;document.querySelectorAll(".epe-room-start[data-group]").forEach(function(d){var x=j.live[d.dataset.group],p=d.querySelector(".epe-room-now");d.classList.toggle("is-live",!!x);p.hidden=!x;p.querySelector("span").textContent=x?x.name:"";d.querySelector("a").textContent=!x?"Start class in the portal":x.me?"Go back to the live class":"Watch The Live Class"})}).catch(function(){})}setInterval(go,20000);document.addEventListener("visibilitychange",go);window.addEventListener("load",go)})();</script>';
	}
	return $h . epe_room_guest_box( $g ) . epe_room_recordings_html( $g, true );
}

/** Guest links for trial classes, on the teacher's class card. */
function epe_room_guest_box( $g ) {
	global $wpdb;
	$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'room_guests' ) . " WHERE group_id = %d AND kind = 'day' AND status = 'open' AND class_date >= %s ORDER BY class_date, id", $g->id, epe_today() ) );
	$c   = epe_class_link( $g );
	$cu  = epe_guest_url( $c );
	$cm  = "Assalam o Alaikum! This is our Easy Peasy English class link. Please save it, it is the same link for every class:\n" . $cu . "\n\nAt class time open it in Google Chrome (Android or computer) or Safari (iPhone), write the child's name and allow the camera and microphone.";
	$top = '<div class="epe-guest-link epe-class-link"><strong>Class Link (Same Link For Every Class)</strong>'
		. '<p class="epe-muted">Send it once. All children of this class can join with it, together and in every class, without an account. Only make a new link if this one reaches someone who should not have it.</p>'
		. '<input type="text" readonly value="' . esc_attr( $cu ) . '" onclick="this.select()" aria-label="Class link">'
		. '<a class="epe-btn epe-btn-small epe-btn-wa" target="_blank" rel="noopener" href="' . esc_attr( epe_whatsapp_url( '', $cm ) ) . '">Send On WhatsApp</a> '
		. '<button type="button" class="epe-btn epe-btn-small epe-btn-light epe-copy" data-copy="' . esc_attr( $cu ) . '">Copy Link</button> '
		. epe_button_form( 'epe_room_link_new', array( 'group_id' => $g->id ), 'Make A New Link', 'The old class link will stop working for everyone. Continue?', 'epe-btn epe-btn-small epe-btn-light' ) . '</div>';
	$h = '<p class="epe-muted">For a trial student: this link works only on the class date, the whole day. Guests cannot see recordings or the portal.</p>';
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
		. '<button class="epe-btn epe-btn-small">Make One-Day Link</button></form>';
	return $top . epe_details( 'One-Day Links (Trial Class)' . ( $rows ? ' (' . count( $rows ) . ')' : '' ), $h, (bool) $rows );
}

/** The class room page for a guest (?epe_guest=<token> on the portal page, no login). */
function epe_room_guest_page( $token ) {
	$x = epe_guest_get( $token );
	if ( ! $x ) return '<div class="epe-notice epe-notice-error">This class link is not active now. Please ask your teacher or Easy Peasy English on WhatsApp for the new link.</div>';
	$g = epe_get_group( $x->group_id );
	if ( is_user_logged_in() && epe_room_role( $g ) ) return epe_room_page( $g->id ); // a student or teacher of this class who is logged in: the normal class room, with attendance
	wp_enqueue_style( 'epe-room', EPE_URL . 'assets/room.css', array(), EPE_VERSION );
	wp_add_inline_style( 'epe-room', epe_portal_font_css() );
	wp_enqueue_script( 'epe-room', EPE_URL . 'assets/room.js', array(), EPE_VERSION, true );
	$live = epe_room_live( $g->id );
	$next = epe_class_next( $g );
	if ( 'day' === $x->kind && $next && 'Today' !== $next['day'] ) $next = null; // a one-day link is for today, not for the next normal class
	wp_localize_script( 'epe-room', 'EPE_ROOM', array(
		'rest'        => esc_url_raw( rest_url( 'epe/v1/room/' ) ),
		'nonce'       => '',
		'guest'       => $x->token,
		'guestName'   => '',
		'group'       => (int) $g->id,
		'room'        => $live ? (int) $live->id : 0,
		'role'        => 'student',
		'me'          => 0,
		'myName'      => '',
		'teacher'     => (int) ( $live ? $live->teacher_id : $g->teacher_id ),
		'teacherName' => $g->teacher_id ? epe_name( $g->teacher_id ) : 'Teacher',
		'students'    => new stdClass(),
		'ice'         => epe_room_ice(),
		'portal'      => esc_url_raw( home_url( '/' ) ),
		'meet'        => '',
		'next'        => $next,
	) );
	return '<div id="epe-room" class="epe-room" data-role="guest"><h2 class="epe-room-title">' . ( 'class' === $x->kind ? 'Easy Peasy English Class' : 'Easy Peasy English Trial Class' ) . '</h2><div class="epe-room-body"><p class="epe-muted">Loading the class room...</p></div></div>' . epe_room_slow_script();
}

/* A guest page is never cached (each link is private and stops working after the class). */
add_action( 'template_redirect', function () {
	if ( empty( $_GET['epe_guest'] ) ) return;
	if ( ! defined( 'DONOTCACHEPAGE' ) ) define( 'DONOTCACHEPAGE', true );
	do_action( 'litespeed_control_set_nocache', 'epe guest class link' );
	nocache_headers();
} );

/** 1.27.0: when slow internet keeps the class room from opening, the family gets a button instead of an endless "Loading". */
function epe_room_slow_script() {
	return '<script>setTimeout(function(){var b=document.querySelector("#epe-room .epe-room-body");if(!b||b.textContent.indexOf("Loading the class room")<0)return;b.innerHTML=\'<div class="epe-count"><p class="epe-count-t">Your Internet Is Slow</p><p class="epe-count-s">The class room is still loading. Tap the button. If it does not help, change from Wi-Fi to mobile data, or from mobile data to Wi-Fi.</p><p class="epe-count-u epe-urdu" lang="ur" dir="rtl">انٹرنیٹ آہستہ ہے۔ بٹن دبائیں۔ پھر بھی نہ کھلے تو Wi-Fi کی جگہ موبائل ڈیٹا، یا موبائل ڈیٹا کی جگہ Wi-Fi استعمال کریں۔</p><p><button type="button" class="epe-btn epe-btn-big" onclick="location.reload()">Try Again</button></p></div>\'},15000)</script>';
}

/** 1.27.0: a clock that counts down to the start of the class (dashboards of students and parents). */
function epe_count_html( $secs ) {
	static $script = false;
	$h = '<div class="epe-count is-small" role="timer" data-secs="' . (int) $secs . '"><p class="epe-count-t">Starts In</p><div class="epe-count-n"></div></div>';
	if ( ! $script ) {
		$script = true;
		$h .= '<script>(function(){var t0=Date.now();function go(){document.querySelectorAll(".epe-count[data-secs]").forEach(function(d){var s=Math.ceil(+d.dataset.secs-(Date.now()-t0)/1000),n=d.querySelector(".epe-count-n");n.hidden=s<=0;if(s<=0){d.querySelector(".epe-count-t").textContent="Your Teacher Is Coming. Please Wait.";return}n.innerHTML=[[Math.floor(s/3600),"Hours"],[Math.floor(s%3600/60),"Minutes"],[s%60,"Seconds"]].map(function(x){return"<span><b>"+(x[0]<10?"0":"")+x[0]+"</b><i>"+x[1]+"</i></span>"}).join("")})}document.addEventListener("DOMContentLoaded",go);go();setInterval(go,1000)})();</script>';
	}
	return $h;
}

/** Banner on student dashboards when the teacher has started a class. */
function epe_room_banner( $groups, $who = '', $can_join = true ) {
	$h = '';
	foreach ( (array) $groups as $g ) {
		if ( ! $g || 'active' !== $g->status ) continue;
		if ( ! epe_room_live( $g->id ) ) { // the teacher is not here yet: the child can already come in and check the microphone
			$n = epe_class_next( $g );
			if ( ! $n || 'Today' !== $n['day'] ) continue;
			$h .= '<div class="epe-live"><div><p class="epe-kicker">' . ( $who ? esc_html( $who ) . '&rsquo;s class &middot; ' : '' ) . 'Class Today At ' . esc_html( $n['label'] ) . '</p><h3>' . esc_html( $g->name ) . '</h3><p>Your teacher has not started yet. ' . ( $can_join ? 'Come in early, check your microphone and camera, and wait for your teacher.' : 'Your child can come in early and check the microphone and camera.' ) . '</p></div>' . epe_count_html( $n['secs'] )
				. ( $can_join ? '<a class="epe-btn epe-btn-big epe-btn-light" href="' . esc_url( epe_room_url( $g->id ) ) . '">Go To The Waiting Room</a>' : '' ) . '</div>';
			continue;
		}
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
		if ( $r->rec_hide && ! $staff ) continue;
		$secs = $r->rec_edit ? (int) $r->rec_len : (int) $r->rec_secs; $src = add_query_arg( 'v', substr( md5( $r->rec_edit . $r->rec_path ), 0, 8 ), epe_file_url( 'classrec', $r->id ) );
		$h .= '<details class="epe-rec"><summary><strong>' . esc_html( $r->rec_title ? $r->rec_title : epe_fmt_date( $r->started_at ) ) . '</strong> &middot; ' . esc_html( ( $r->rec_title ? epe_fmt_date( $r->started_at ) . ', ' : '' ) . mysql2date( 'g:i a', $r->started_at ) )
			. ( $secs ? ' &middot; ' . max( 1, (int) round( $secs / 60 ) ) . ' min' : '' ) . ( $staff ? ' &middot; ' . esc_html( size_format( $r->rec_bytes ) ) . ( $r->rec_edit ? ' &middot; Edited' : '' ) . ( $r->rec_hide ? ' &middot; Hidden From Students' : '' ) : '' ) . '</summary>'
			. '<video controls preload="none" playsinline src="' . esc_url( $src ) . '"></video>'
			. ( $staff ? '<p><a class="epe-btn epe-btn-small" href="' . esc_url( epe_rec_edit_url( $r->id ) ) . '">Edit Recording</a></p>' . epe_button_form( 'epe_room_delete_rec', array( 'room' => $r->id ), 'Delete recording', 'Delete this recording?' ) : '' ) . '</details>';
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
		. '<p>Live classes run in the portal for free: video goes straight between the browsers. Many mobile networks block a direct connection: then students see and hear nothing. The relay fixes that, so please set it up.</p>'
		. '<p><strong>Relay: ' . ( $s['cf_key'] ? ( 'ok' === get_option( 'epe_room_cf_state' ) ? 'Connected' : 'Not working. ' . esc_html( (string) get_option( 'epe_room_cf_state' ) ) ) : ( $s['turn_url'] ? 'Set. Tap Test Relay to check it' : 'Not set up yet' ) ) . '</strong></p>'
		. '<label>Keep recordings for (days, 0 = always)' . epe_input( 'keep_days', (string) $s['keep_days'], 'number', 'min="0" max="365"' ) . '</label>'
		. '<label>Relay address (for example from ExpressTURN)' . epe_input( 'turn_url', $s['turn_url'], 'text', 'placeholder="relay.example.com:3478"' ) . '</label>'
		. '<label>Relay username' . epe_input( 'turn_user', $s['turn_user'] ) . '</label>'
		. '<label>Relay password' . epe_input( 'turn_pass', $s['turn_pass'], 'password', 'autocomplete="new-password"' ) . '</label>'
		. '<label>Or Cloudflare TURN key ID (optional)' . epe_input( 'cf_key', $s['cf_key'], 'text', 'autocomplete="off"' ) . '</label>'
		. '<label>Cloudflare TURN API token (optional)' . ( $s['cf_token'] ? ' (saved; leave empty to keep it)' : '' ) . epe_input( 'cf_token', '', 'password', 'autocomplete="new-password"' ) . '</label>'
		. '<button class="epe-btn">Save</button></form>'
		. '<p><button type="button" class="epe-btn epe-btn-light epe-relay-test" data-ice="' . esc_attr( wp_json_encode( array_slice( epe_room_ice(), 1 ) ) ) . '">Test Relay</button> <strong class="epe-relay-say" role="status"></strong></p>'
		. '<script>document.addEventListener("click",function(e){var b=e.target.closest(".epe-relay-test");if(!b)return;var o=document.querySelector(".epe-relay-say"),s=JSON.parse(b.dataset.ice||"[]");if(!s.length){o.textContent="No relay is saved yet.";return}o.textContent="Testing...";var p,d=0;function end(t){if(d)return;d=1;o.textContent=t;try{p.close()}catch(x){}}try{p=new RTCPeerConnection({iceServers:s,iceTransportPolicy:"relay"});p.createDataChannel("t");p.onicecandidate=function(c){if(c.candidate&&/ relay /.test(c.candidate.candidate+" "))end("The relay is working.")};p.createOffer().then(function(x){return p.setLocalDescription(x)});setTimeout(function(){end("The relay did not answer. Please check the address, username and password.")},12000)}catch(x){end("The relay address is not right.")}});</script>';
	return epe_details( 'Live class settings (portal video classes)', $b );
}
