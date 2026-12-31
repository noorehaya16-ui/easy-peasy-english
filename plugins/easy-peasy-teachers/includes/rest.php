<?php
/** What the page talks to: draft keys, files, sending the form, and the applicant's own status page. */
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'rest_api_init', function () {
	$r = function ( $path, $cb ) {
		register_rest_route( 'epta/v1', $path, array( 'methods' => 'POST', 'callback' => function ( $req ) use ( $cb ) {
			foreach ( array( 'key', 'id', 'website', 'video_link', 'email', 'token', 'ts', 'text', 'kind', 'uid', 'name', 'total', 'at', 'q' ) as $k ) if ( null !== $req[ $k ] && ! is_scalar( $req[ $k ] ) ) return epta_err( 'The form could not be read. Please refresh the page.' );
			nocache_headers();
			do_action( 'litespeed_control_set_nocache', 'teacher application' );
			return call_user_func( $cb, $req );
		}, 'permission_callback' => '__return_true' ) ); // public form: checked by a signed key or the private token
	};
	$r( '/start', 'epta_rest_start' );
	$r( '/file', 'epta_rest_file' );
	$r( '/file-remove', 'epta_rest_file_remove' );
	$r( '/send', 'epta_rest_send' );
	$r( '/find', 'epta_rest_find' );
	$r( '/pick', 'epta_rest_pick' );
	$r( '/no-time', 'epta_rest_no_time' );
	$r( '/extra', 'epta_rest_extra' );
	$r( '/extra-done', 'epta_rest_extra_done' );
	$r( '/test-next', 'epta_rest_test_next' );
	$r( '/test-file', 'epta_rest_test_file' );
	$r( '/withdraw', 'epta_rest_withdraw' );
} );

/** A new draft key, or the saved files of the key this phone already has. */
function epta_rest_start( $req ) {
	$key = (string) $req['key'];
	if ( $key && false !== epta_key_age( $key ) && epta_key_age( $key ) < 9 * DAY_IN_SECONDS ) {
		global $wpdb;
		$sent = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . epta_table( 'apps' ) . ' WHERE draft = %s', epta_draft_id( $key ) ) );
		if ( ! $sent ) return array( 'key' => $key, 'old' => true, 'files' => array_map( 'epta_file_public', epta_files_of_draft( epta_draft_id( $key ) ) ), 'chunk' => epta_chunk_size() );
	}
	return array( 'key' => epta_new_key(), 'old' => false, 'files' => array(), 'chunk' => epta_chunk_size() );
}
function epta_rest_draft( $req ) {
	$key = (string) $req['key'];
	if ( false === epta_key_age( $key ) ) return epta_err( 'This page was open for too long. Please refresh it. Your answers are saved on this device.', 403, 'old_key' );
	return epta_draft_id( $key );
}
function epta_rest_file( $req ) {
	$d = epta_rest_draft( $req );
	if ( is_wp_error( $d ) ) return $d;
	if ( ! epta_opt( 'open' ) ) return epta_err( epta_opt( 'closed_msg' ), 403 );
	global $wpdb;
	if ( $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . epta_table( 'apps' ) . ' WHERE draft = %s', $d ) ) ) return epta_err( 'This application is already sent.', 409 );
	return epta_take_chunk( array( 'draft' => $d ), $req );
}
function epta_rest_file_remove( $req ) {
	$d = epta_rest_draft( $req );
	if ( is_wp_error( $d ) ) return $d;
	foreach ( epta_files_of_draft( $d ) as $f ) if ( (int) $f->id === (int) $req['id'] ) epta_delete_file( $f );
	return array( 'ok' => true );
}

function epta_video_link( $u ) {
	$u = trim( (string) $u );
	if ( '' === $u ) return '';
	if ( ! preg_match( '#^https?://#i', $u ) ) $u = 'https://' . $u;
	$u = esc_url_raw( $u, array( 'http', 'https' ) );
	$h = (string) wp_parse_url( $u, PHP_URL_HOST );
	return strlen( $u ) <= 490 && preg_match( '/^[a-z0-9.-]+\.[a-z]{2,}$/i', $h ) ? $u : false;
}

function epta_rest_send( $req ) {
	global $wpdb;
	$d = epta_rest_draft( $req );
	if ( is_wp_error( $d ) ) return $d;
	if ( ! epta_opt( 'open' ) ) return epta_err( epta_opt( 'closed_msg' ), 403 );
	if ( ! epta_lock( 'send' . $d ) ) return epta_err( 'Please wait a moment and try again.', 409 );
	$out = epta_send_locked( $req, $d );
	epta_unlock( 'send' . $d );
	return $out;
}
function epta_send_locked( $req, $d ) {
	global $wpdb;
	$t   = epta_table( 'apps' );
	$old = $wpdb->get_row( $wpdb->prepare( "SELECT id, token FROM $t WHERE draft = %s", $d ) );
	if ( $old ) return array( 'ok' => true, 'ref' => epta_ref( $old->id ), 'url' => epta_status_url( $old ) ); // tapped twice, or the answer got lost
	// Robots: a hidden box people never see, and a form sent faster than a person can read it.
	if ( '' !== trim( (string) $req['website'] ) || epta_key_age( (string) $req['key'] ) < 25 ) return epta_err( 'The form could not be sent. Please wait half a minute and try again.' );
	if ( strlen( (string) $req->get_body() ) > 200000 ) return epta_err( 'The form is too big.' );
	list( $data, $err ) = epta_check_data( $req['data'] );

	$files = epta_files_of_draft( $d );
	$has   = array();
	foreach ( $files as $f ) if ( epta_real( $f->path ) ) $has[ $f->kind ] = true;
	foreach ( epta_file_kinds() as $k => $x ) if ( $x['r'] && empty( $has[ $k ] ) ) $err[ 'file_' . $k ] = 'Please add this document.';
	if ( 'yes' === $data['tefl'] && empty( $has['tefl'] ) ) $err['file_tefl'] = 'You wrote that you have a certificate. Please add it.';
	$link = epta_video_link( $req['video_link'] );
	if ( false === $link ) $err['video'] = 'This video link does not look right. Please copy the full link.';
	elseif ( '' === $link && empty( $has['video'] ) ) $err['video'] = 'Please record a video, choose one, or paste a link.';

	$quiz = -1;
	if ( epta_opt( 'quiz' ) ) {
		$quiz = 0; $ans = is_array( $req['quiz'] ) ? $req['quiz'] : array(); $saved = array();
		foreach ( epta_quiz() as $k => $q ) {
			$a = isset( $ans[ $k ] ) && is_numeric( $ans[ $k ] ) ? (int) $ans[ $k ] : -1;
			if ( ! isset( $q[1][ $a ] ) ) { $err[ $k ] = 'Please choose an answer.'; continue; }
			$saved[ $k ] = $a;
			if ( $a === $q[2] ) $quiz++;
		}
		$data['quiz'] = $saved;
	}
	if ( $err ) return new WP_Error( 'check', 'Some answers need a second look.', array( 'status' => 422, 'fields' => $err ) );

	// The same person already has an application: send the link to that email, never show it here.
	if ( ! epta_lock( 'mail' . strtolower( $data['email'] ) ) ) return epta_err( 'Please wait a moment and try again.', 409 );
	$open = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t WHERE email = %s AND status IN ('new','review','info','speaking','interview','lesson','waiting') ORDER BY id DESC LIMIT 1", $data['email'] ) );
	if ( $open ) {
		epta_unlock( 'mail' . strtolower( $data['email'] ) );
		epta_send_link_again( epta_row( $open ) );
		return epta_err( 'There is already an application with this email address. We have sent its private link to that email. If you want to change something, message us on WhatsApp.', 409, 'exists' );
	}
	if ( ! epta_allow( 'send', 25 ) ) { epta_unlock( 'mail' . strtolower( $data['email'] ) ); return epta_err( 'Too many forms were sent from this connection today. Please try again tomorrow, or message us on WhatsApp.', 429 ); }

	$now = time();
	$ok  = $wpdb->insert( $t, array(
		'token' => wp_generate_password( 40, false ), 'draft' => $d, 'status' => 'new', 'name' => $data['name'], 'email' => $data['email'], 'phone' => $data['phone'], 'city' => $data['city'],
		'data' => wp_json_encode( $data ), 'video_link' => $link, 'quiz' => $quiz, 'created' => $now, 'updated' => $now,
	) );
	$id = (int) $wpdb->insert_id;
	epta_unlock( 'mail' . strtolower( $data['email'] ) );
	if ( ! $ok || ! $id ) return epta_err( 'We could not save your application. Your answers are still here. Please try again in a minute.', 500 );
	$wpdb->query( $wpdb->prepare( 'UPDATE ' . epta_table( 'files' ) . ' SET app_id = %d WHERE draft = %s AND app_id = 0', $id, $d ) );
	epta_log( $id, 'applicant', 'Sent the application.' );
	$app    = epta_get( $id );
	$mailed = epta_mail_received( $app );
	epta_mail_new( $app );
	return array( 'ok' => true, 'ref' => epta_ref( $id ), 'url' => epta_status_url( $app ), 'mailed' => $mailed, 'test' => epta_speaking_open( $app ) );
}

function epta_send_link_again( $app ) {
	$k = 'epta_link_' . $app->id;
	if ( get_transient( $k ) ) return;
	set_transient( $k, 1, 10 * MINUTE_IN_SECONDS );
	epta_mail( $app->email, 'Your Application Link (' . epta_ref( $app->id ) . ')', 'Your Application Link', 'Assalam o Alaikum ' . epta_first( $app ) . ",\n\nHere is the private link to your application. Please do not share it.", 'See My Application', epta_status_url( $app ), epta_opt( 'email' ), $app->id );
}
/** "I lost my link": the answer is the same whether the email is known or not. */
function epta_rest_find( $req ) {
	global $wpdb;
	$e = sanitize_email( (string) $req['email'] );
	if ( ! is_email( $e ) ) return epta_err( 'This email address does not look right.' );
	if ( ! epta_allow( 'find', 20 ) ) return epta_err( 'Please try again tomorrow, or message us on WhatsApp.', 429 );
	$a = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epta_table( 'apps' ) . ' WHERE email = %s ORDER BY id DESC LIMIT 1', $e ) );
	if ( $a ) epta_send_link_again( epta_row( $a ) );
	return array( 'ok' => true, 'msg' => 'If we have an application with this email, its link is on the way. Please check your spam folder too.' );
}

/* ---------- The applicant's own page ---------- */
function epta_rest_app( $req, $statuses = null ) {
	$a = epta_get_by_token( (string) $req['token'] );
	if ( ! $a ) return epta_err( 'We could not find this application.', 404 );
	if ( $statuses && ! in_array( $a->status, $statuses, true ) ) return epta_err( 'This step has changed. Please refresh the page.', 409 );
	return $a;
}
function epta_rest_pick( $req ) {
	if ( ! epta_lock( 'pick', 10 ) ) return epta_err( 'Please try again.', 409 );
	$r = epta_pick_locked( $req );
	epta_unlock( 'pick' );
	if ( is_wp_error( $r ) ) return $r;
	$a    = epta_get( $r );
	$what = epta_status_name( $a->status );
	$when = epta_when( $a->meet_at ) . ' (Pakistan time)';
	$link = ! empty( $a->meet['link'] ) ? "\n\nMeeting link: " . $a->meet['link'] : "\n\nWe will send you the meeting link before the time.";
	epta_mail( $a->email, 'Your ' . $what . ' Time Is Booked', 'Your ' . $what . ' Time Is Booked', 'Assalam o Alaikum ' . epta_first( $a ) . ",\n\nYour " . strtolower( $what ) . ' is on ' . $when . '.' . $link, 'See My Application', epta_status_url( $a ), epta_opt( 'email' ), $a->id );
	epta_team_mail( $a, $what . ' Booked: ' . $a->name . ', ' . epta_when( $a->meet_at ), $what . ' Booked', $a->name . ' chose this time: ' . $when . $link );
	return array( 'ok' => true );
}
function epta_pick_locked( $req ) {
	$a = epta_rest_app( $req, epta_meet_steps() );
	if ( is_wp_error( $a ) ) return $a;
	$ts = (int) $req['ts'];
	if ( $a->meet_at ) return epta_err( 'You have already chosen a time. To change it, message us on WhatsApp.', 409 );
	if ( empty( $a->meet['slots'] ) || ! in_array( $ts, array_map( 'intval', $a->meet['slots'] ), true ) || $ts < time() + 300 ) return epta_err( 'This time is not open any more. Please choose another one.', 409 );
	if ( epta_time_taken( $ts, (int) $a->meet['mins'], $a->id ) ) return epta_err( 'Someone has just taken this time. Please choose another one.', 409 );
	if ( ! epta_update( $a->id, array( 'meet_at' => $ts, 'seen' => 0 ) ) ) return epta_err( 'We could not save this. Please try again.', 500 );
	epta_log( $a->id, 'applicant', 'Chose this time: ' . epta_when( $ts ) . '.' );
	return $a->id;
}
function epta_rest_no_time( $req ) {
	$a = epta_rest_app( $req, epta_meet_steps() );
	if ( is_wp_error( $a ) ) return $a;
	$t = trim( sanitize_textarea_field( (string) $req['text'] ) );
	if ( epta_len( $t ) < 5 || epta_len( $t ) > 600 ) return epta_err( 'Please write which days and times suit you.' );
	if ( ! epta_allow( 'note', 20 ) ) return epta_err( 'Please message us on WhatsApp.', 429 );
	epta_log( $a->id, 'applicant', 'Asked for another time: ' . $t );
	epta_update( $a->id, array( 'seen' => 0 ) );
	epta_team_mail( $a, 'Another Time Needed: ' . $a->name, 'Another Time Needed', $a->name . " cannot come at these times and wrote:\n\n" . $t );
	return array( 'ok' => true, 'msg' => 'Thank you. We will send you new times.' );
}
function epta_rest_extra( $req ) {
	$a = epta_rest_app( $req, array( 'info' ) );
	if ( 'extra' !== (string) $req['kind'] ) return epta_err( 'This file cannot be added here.' );
	return is_wp_error( $a ) ? $a : epta_take_chunk( array( 'app' => $a ), $req );
}
function epta_rest_extra_done( $req ) {
	$a = epta_rest_app( $req, array( 'info' ) );
	if ( is_wp_error( $a ) ) return $a;
	$t = trim( sanitize_textarea_field( (string) $req['text'] ) );
	if ( epta_len( $t ) > 1200 ) return epta_err( 'Please make your message shorter.' );
	$n = 0;
	$since = (int) ( $a->meet['info_at'] ?? 0 );
	foreach ( epta_files_of( $a->id ) as $f ) if ( 'extra' === $f->kind && (int) $f->created >= $since ) $n++;
	if ( '' === $t && ! $n ) return epta_err( 'Please add a document or write a message.' );
	epta_update( $a->id, array( 'status' => 'review', 'seen' => 0, 'msg' => '' ) );
	epta_log( $a->id, 'applicant', 'Answered our message' . ( $n ? ' and sent ' . $n . ( 1 === $n ? ' document' : ' documents' ) : '' ) . '.' . ( $t ? ' "' . $t . '"' : '' ) );
	epta_team_mail( $a, $a->name . ' Sent What You Asked For', 'New Reply From ' . $a->name, ( $t ? $t . "\n\n" : '' ) . ( $n ? 'New documents: ' . $n : '' ) );
	return array( 'ok' => true );
}
function epta_rest_withdraw( $req ) {
	$a = epta_rest_app( $req, array( 'new', 'review', 'info', 'speaking', 'interview', 'lesson', 'waiting' ) );
	if ( is_wp_error( $a ) ) return $a;
	epta_update( $a->id, array( 'status' => 'withdrawn', 'seen' => 0, 'meet_at' => 0, 'msg' => '' ) );
	epta_log( $a->id, 'applicant', 'Took back the application.' );
	epta_team_mail( $a, $a->name . ' Took Back The Application', 'Application Withdrawn', $a->name . ' does not want to go on with the application.' );
	return array( 'ok' => true );
}
