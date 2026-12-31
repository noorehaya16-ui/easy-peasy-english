<?php
/** Settings, statuses, small helpers and database access. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epta_table( $n ) { global $wpdb; return $wpdb->prefix . 'epta_' . $n; }

function epta_defaults() {
	return array(
		'open'        => 1,
		'open_since'  => '',
		'closed_msg'  => 'We are not taking new applications right now. Please visit this page again later.',
		'notify'      => '',
		'whatsapp'    => '923162138218',
		'email'       => 'info@easypeasyeng.net',
		'meeting'     => '',
		'quiz'        => 1,
		'speaking'    => 1,
		'courses'     => array_keys( epta_courses() ),
		'auto_update' => 1,
	);
}
function epta_opts() {
	$o = get_option( 'epta_settings', array() );
	return array_merge( epta_defaults(), is_array( $o ) ? $o : array() );
}
function epta_opt( $k ) { $o = epta_opts(); return isset( $o[ $k ] ) ? $o[ $k ] : ''; }

/** key => name in the admin, name for the applicant, what the applicant reads. */
function epta_statuses() {
	return array(
		'new'       => array( 'New', 'Application Received', 'We have your application. Our team will read it and contact you by email or WhatsApp.' ),
		'review'    => array( 'Under Review', 'Under Review', 'Our team is reading your application and watching your video.' ),
		'info'      => array( 'Documents Needed', 'We Need Something From You', 'Please read our message below and add what is missing.' ),
		'speaking'  => array( 'Speaking Test', 'Speaking Test', 'Please take your speaking test below.' ),
		'interview' => array( 'Interview', 'Interview', 'We would like to meet you online.' ),
		'lesson'    => array( 'Sample Lesson', 'Sample Lesson', 'Please teach a short sample lesson for our team.' ),
		'waiting'   => array( 'Waiting List', 'Waiting List', 'We liked your application. We do not have a class for you right now, and we have kept your name on our list.' ),
		'hired'     => array( 'Hired', 'Welcome To The Team', 'Congratulations! We will contact you with the next steps.' ),
		'rejected'  => array( 'Not Selected', 'Not Selected', 'Thank you for your time and interest. We cannot offer you a place this time.' ),
		'withdrawn' => array( 'Withdrawn', 'Withdrawn', 'You have taken back this application.' ),
	);
}
function epta_status_name( $s ) { $a = epta_statuses(); return isset( $a[ $s ] ) ? $a[ $s ][0] : $s; }
function epta_is_open_status( $s ) { return in_array( $s, array( 'new', 'review', 'info', 'speaking', 'interview', 'lesson', 'waiting' ), true ); }
/** Steps with a live meeting, where the applicant books a time. */
function epta_meet_steps() { return array( 'interview', 'lesson' ); }

function epta_page_id() { return (int) get_option( 'epta_page' ); }
function epta_page_url( $args = array() ) {
	$id  = epta_page_id();
	$url = $id && 'publish' === get_post_status( $id ) ? get_permalink( $id ) : home_url( '/become-a-teacher/' );
	return $args ? add_query_arg( $args, $url ) : $url;
}
function epta_status_url( $app ) { return epta_page_url( array( 'application' => $app->token ) ); }
function epta_admin_url( $args = array() ) { return add_query_arg( array_merge( array( 'page' => 'epta' ), $args ), admin_url( 'admin.php' ) ); }

/* ---------- Time (stored in UTC seconds, shown in Pakistan time) ---------- */
function epta_tz() { return new DateTimeZone( 'Asia/Karachi' ); }
function epta_when( $ts, $fmt = 'D, j M Y, g:i A' ) {
	return $ts ? wp_date( $fmt, (int) $ts, epta_tz() ) : '';
}
/** "2027-01-05T17:30" (Pakistan time) to UTC seconds, or 0. */
function epta_parse_local( $s ) {
	$s = trim( (string) $s );
	if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/', $s ) ) return 0;
	$d = DateTime::createFromFormat( 'Y-m-d\TH:i', substr( $s, 0, 16 ), epta_tz() );
	return $d ? $d->getTimestamp() : 0;
}

/* ---------- Phone ---------- */
/** Pakistani mobile number as 923xxxxxxxxx, or '' when it is not one. */
function epta_clean_mobile( $p ) {
	$d = preg_replace( '/\D+/', '', (string) $p );
	if ( 0 === strpos( $d, '00' ) ) $d = substr( $d, 2 );
	if ( 0 === strpos( $d, '920' ) ) $d = '92' . substr( $d, 3 );
	if ( 11 === strlen( $d ) && 0 === strpos( $d, '03' ) ) $d = '92' . substr( $d, 1 );
	if ( 10 === strlen( $d ) && '3' === $d[0] ) $d = '92' . $d;
	return preg_match( '/^923\d{9}$/', $d ) ? $d : '';
}
function epta_wa_url( $num, $text = '' ) {
	return 'https://wa.me/' . preg_replace( '/\D+/', '', (string) $num ) . ( '' !== $text ? '?text=' . rawurlencode( $text ) : '' );
}

/* ---------- Applications ---------- */
function epta_row( $r ) {
	if ( ! $r ) return null;
	foreach ( array( 'data', 'scores', 'meet', 'test' ) as $k ) {
		$v = json_decode( (string) ( $r->$k ?? '' ), true );
		$r->$k = is_array( $v ) ? $v : array();
	}
	$r->id = (int) $r->id;
	return $r;
}
function epta_get( $id ) {
	global $wpdb;
	return epta_row( $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epta_table( 'apps' ) . ' WHERE id = %d', $id ) ) );
}
function epta_get_by_token( $t ) {
	global $wpdb;
	if ( ! is_string( $t ) || ! preg_match( '/^[A-Za-z0-9]{40}$/', $t ) ) return null;
	$r = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epta_table( 'apps' ) . ' WHERE token = %s', $t ) );
	return $r && hash_equals( $r->token, $t ) ? epta_row( $r ) : null;
}
function epta_update( $id, $set ) {
	global $wpdb;
	foreach ( array( 'data', 'scores', 'meet', 'test' ) as $k ) if ( isset( $set[ $k ] ) && is_array( $set[ $k ] ) ) $set[ $k ] = wp_json_encode( $set[ $k ] );
	$set['updated'] = time();
	return false !== $wpdb->update( epta_table( 'apps' ), $set, array( 'id' => (int) $id ) );
}
/** who: applicant, team or system. */
function epta_log( $app_id, $who, $text, $kind = 'event' ) {
	global $wpdb;
	$wpdb->insert( epta_table( 'log' ), array( 'app_id' => (int) $app_id, 'at' => time(), 'who' => $who, 'kind' => $kind, 'body' => $text, 'user_id' => get_current_user_id() ) );
}
function epta_logs( $app_id ) {
	global $wpdb;
	return $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . epta_table( 'log' ) . ' WHERE app_id = %d ORDER BY id DESC LIMIT 200', $app_id ) );
}
function epta_ref( $id ) { return 'EPT-' . ( 1000 + (int) $id ); }

/* ---------- Draft keys: signed, so no database row is needed before something is sent ---------- */
function epta_sign( $s ) { return substr( hash_hmac( 'sha256', 'epta|' . $s, wp_salt( 'auth' ) ), 0, 32 ); }
function epta_new_key() {
	$s = wp_generate_password( 20, false ) . '.' . time();
	return $s . '.' . epta_sign( $s );
}
/** Seconds since the key was made, or false for a wrong or old key. */
function epta_key_age( $key ) {
	if ( ! is_string( $key ) || ! preg_match( '/^([A-Za-z0-9]{20}\.(\d{9,11}))\.([a-f0-9]{32})$/', $key, $m ) ) return false;
	if ( ! hash_equals( epta_sign( $m[1] ), $m[3] ) ) return false;
	$age = time() - (int) $m[2];
	return $age >= 0 && $age <= 10 * DAY_IN_SECONDS ? $age : false;
}
function epta_draft_id( $key ) { return hash( 'sha256', $key ); }

/** True while this visitor is under the limit. Many people share one mobile IP in Pakistan, so limits are wide. */
function epta_allow( $what, $max, $add = 1, $ttl = DAY_IN_SECONDS ) {
	$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? (string) $_SERVER['REMOTE_ADDR'] : '';
	if ( isset( $_SERVER['HTTP_X_FORWARDED_FOR'] ) ) $ip .= '|' . substr( (string) $_SERVER['HTTP_X_FORWARDED_FOR'], 0, 100 ); // behind a CDN many visitors can share one address
	$k  = 'epta_rl_' . substr( hash_hmac( 'sha256', $what . '|' . $ip . '|' . floor( time() / $ttl ), wp_salt( 'nonce' ) ), 0, 32 );
	$n  = (int) get_transient( $k );
	// The forwarded address can be faked, so the whole website has a wide limit too.
	$g  = 'epta_ra_' . $what . floor( time() / $ttl );
	$all = (int) get_transient( $g );
	if ( $all + $add > $max * 20 ) return false;
	if ( $n + $add > $max ) return false;
	set_transient( $k, $n + $add, $ttl );
	set_transient( $g, $all + $add, $ttl );
	return true;
}

/** One request at a time for the same thing. */
function epta_lock( $name, $wait = 8 ) {
	global $wpdb;
	return '1' === (string) $wpdb->get_var( $wpdb->prepare( 'SELECT GET_LOCK(%s, %d)', 'epta_' . substr( md5( $wpdb->prefix . $name ), 0, 24 ), $wait ) );
}
function epta_unlock( $name ) {
	global $wpdb;
	$wpdb->query( $wpdb->prepare( 'SELECT RELEASE_LOCK(%s)', 'epta_' . substr( md5( $wpdb->prefix . $name ), 0, 24 ) ) );
}

/** Interviews: is this time already taken by another applicant? */
function epta_time_taken( $ts, $mins, $not_app ) {
	global $wpdb;
	$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT meet, meet_at FROM ' . epta_table( 'apps' ) . " WHERE id <> %d AND status IN ('interview','lesson') AND meet_at BETWEEN %d AND %d", $not_app, $ts - 4 * HOUR_IN_SECONDS, $ts + 4 * HOUR_IN_SECONDS ) );
	foreach ( $rows as $r ) {
		$m   = json_decode( (string) $r->meet, true );
		$len = 60 * ( isset( $m['mins'] ) ? (int) $m['mins'] : 30 );
		if ( $ts < (int) $r->meet_at + $len && (int) $r->meet_at < $ts + 60 * $mins ) return true;
	}
	return false;
}
function epta_gcal_url( $title, $ts, $mins, $details ) {
	return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' . rawurlencode( $title )
		. '&dates=' . gmdate( 'Ymd\THis\Z', $ts ) . '/' . gmdate( 'Ymd\THis\Z', $ts + 60 * $mins ) . '&details=' . rawurlencode( $details );
}
