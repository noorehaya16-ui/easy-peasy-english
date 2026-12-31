<?php
/** REST: unit content (locked after the sample), code check, progress backup. */
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'rest_api_init', function () {
	$any = '__return_true';
	register_rest_route( 'epp/v1', '/verify', array( 'methods' => 'POST', 'permission_callback' => $any, 'callback' => 'epp_rest_verify' ) );
	register_rest_route( 'epp/v1', '/unit', array( 'methods' => 'GET', 'permission_callback' => $any, 'callback' => 'epp_rest_unit' ) );
	register_rest_route( 'epp/v1', '/state', array( 'methods' => 'GET,POST', 'permission_callback' => $any, 'callback' => 'epp_rest_state' ) );
	register_rest_route( 'epp/v1', '/pics', array( array( 'methods' => 'GET', 'permission_callback' => $any, 'callback' => function () { $p = epp_pics(); $miss = array_values( array_diff( epp_kid_words(), array_keys( $p ) ) ); return array( 'have' => $p, 'missing' => $miss ); } ),
		array( 'methods' => 'POST', 'permission_callback' => function () { return current_user_can( 'manage_options' ); }, 'callback' => 'epp_rest_pic_set' ) ) );
	register_rest_route( 'epp/v1', '/chars', array( array( 'methods' => 'GET', 'permission_callback' => $any, 'callback' => function () { return array( 'slots' => epp_char_slots(), 'characters' => epp_char_names(), 'places' => epp_char_slot_defs() ); } ),
		array( 'methods' => 'POST', 'permission_callback' => function () { return current_user_can( 'manage_options' ); }, 'callback' => function ( $r ) { $ok = epp_char_set( sanitize_key( $r->get_param( 'slot' ) ), (string) $r->get_param( 'value' ) ); return $ok ? array( 'ok' => true ) : new WP_REST_Response( array( 'ok' => false ), 400 ); } ) ) );
	register_rest_route( 'epp/v1', '/audio', array( array( 'methods' => 'GET', 'permission_callback' => $any, 'callback' => function () { return array( 'have' => epp_audio() ); } ),
		array( 'methods' => 'POST', 'permission_callback' => function () { return current_user_can( 'manage_options' ); }, 'callback' => function ( $r ) { $k = sanitize_text_field( $r->get_param( 'key' ) ); $u = esc_url_raw( $r->get_param( 'url' ) ); if ( ! epp_audio_key_ok( $k ) ) return new WP_REST_Response( array( 'ok' => false ), 400 ); $m = get_option( 'epp_audio', array() ); $m = is_array( $m ) ? $m : array(); if ( ! $u ) unset( $m[ $k ] ); elseif ( wp_parse_url( $u, PHP_URL_HOST ) === wp_parse_url( home_url(), PHP_URL_HOST ) ) $m[ $k ] = $u; else return new WP_REST_Response( array( 'ok' => false ), 400 ); update_option( 'epp_audio', $m, false ); return array( 'ok' => true ); } ) ) );
	register_rest_route( 'epp/v1', '/extras', array( array( 'methods' => 'GET', 'permission_callback' => function () { return current_user_can( 'manage_options' ); }, 'callback' => function ( $r ) { return array( 'extras' => epp_extras_all(), 'kinds' => epp_extra_kinds(), 'scopes' => 'all | type:<daytype> | unit:<n> | unit:<n>:type:<daytype> | day:<n>' ); } ),
		array( 'methods' => 'POST', 'permission_callback' => function () { return current_user_can( 'manage_options' ); }, 'callback' => function ( $r ) { $x = epp_extras_apply( sanitize_key( $r->get_param( 'type' ) ), (string) $r->get_param( 'scope' ), (string) $r->get_param( 'op' ), (array) $r->get_json_params() ); return true === $x ? array( 'ok' => true ) : new WP_REST_Response( array( 'ok' => false, 'msg' => $x ), 400 ); } ) ) );
	register_rest_route( 'epp/v1', '/stickers', array( array( 'methods' => 'GET', 'permission_callback' => $any, 'callback' => function () { return array( 'stickers' => epp_stickers() ); } ),
		array( 'methods' => 'POST', 'permission_callback' => function () { return current_user_can( 'manage_options' ); }, 'callback' => function ( $r ) { $m = epp_stickers(); $rm = $r->get_param( 'remove' ); if ( null !== $rm && '' !== $rm ) { unset( $m[ (int) $rm ] ); } else { $u = esc_url_raw( (string) $r->get_param( 'url' ) ); if ( wp_parse_url( $u, PHP_URL_HOST ) !== wp_parse_url( home_url(), PHP_URL_HOST ) ) return new WP_REST_Response( array( 'ok' => false, 'msg' => 'Sticker must be on this website' ), 400 ); $m[] = $u; } update_option( 'epp_stickers', array_values( $m ), false ); return array( 'ok' => true, 'count' => count( $m ) ); } ) ) );
} );

function epp_rest_pic_set( $r ) {
	$word = strtolower( sanitize_text_field( $r->get_param( 'word' ) ) ); $url = esc_url_raw( $r->get_param( 'url' ) );
	if ( ! in_array( $word, epp_kid_words(), true ) ) return new WP_REST_Response( array( 'ok' => false, 'msg' => 'Unknown word' ), 400 );
	$m = get_option( 'epp_pics', array() ); $m = is_array( $m ) ? $m : array();
	if ( ! $url ) { unset( $m[ $word ] ); } else { if ( wp_parse_url( $url, PHP_URL_HOST ) !== wp_parse_url( home_url(), PHP_URL_HOST ) ) return new WP_REST_Response( array( 'ok' => false, 'msg' => 'Picture must be on this website' ), 400 ); $m[ $word ] = $url; }
	update_option( 'epp_pics', $m, false ); return array( 'ok' => true );
}

function epp_throttle( $key, $max ) {
	$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? $_SERVER['REMOTE_ADDR'] : 'x';
	$k = 'epp_t_' . md5( $key . $ip ); $n = (int) get_transient( $k );
	if ( $n >= $max ) return false;
	set_transient( $k, $n + 1, MINUTE_IN_SECONDS );
	return true;
}
function epp_req_type( $r ) { $t = sanitize_key( $r->get_param( 'type' ) ); return isset( epp_types()[ $t ] ) ? $t : 'adults'; }
function epp_req_dev( $r ) { $d = $r->get_header( 'x-epp-dev' ); $d = $d ? $d : $r->get_param( 'dev' ); return preg_match( '/^[A-Za-z0-9]{8,40}$/', (string) $d ) ? $d : ''; }
function epp_req_code( $r ) { $c = $r->get_header( 'x-epp-code' ); return $c ? $c : $r->get_param( 'code' ); }

function epp_rest_verify( $r ) {
	if ( ! epp_throttle( 'verify', 10 ) ) return new WP_REST_Response( array( 'ok' => false, 'msg' => 'Too many attempts. Please wait a minute.' ), 429 );
	$t = epp_req_type( $r ); $code = strtoupper( trim( (string) $r->get_param( 'code' ) ) );
	$rec = epp_check_code( $code, $t );
	if ( ! $rec ) return array( 'ok' => false, 'msg' => 'This code is not valid for this planner.' );
	$dev = epp_req_dev( $r ); if ( ! $dev ) return array( 'ok' => false, 'msg' => 'This device could not be recognised. Please reload the page.' );
	$all = epp_codes(); $devs = isset( $all[ $code ]['devices'] ) ? $all[ $code ]['devices'] : array(); $max = max( 1, (int) ( $all[ $code ]['max'] ?? 2 ) );
	if ( ! in_array( $dev, $devs, true ) ) { if ( count( $devs ) >= $max ) return array( 'ok' => false, 'msg' => 'This code is already used on the maximum number of devices. Please contact Easy Peasy English.' ); $devs[] = $dev; $all[ $code ]['devices'] = $devs; }
	$all[ $code ]['uses'] = (int) ( $all[ $code ]['uses'] ?? 0 ) + 1; $all[ $code ]['last'] = gmdate( 'Y-m-d' ); update_option( 'epp_codes', $all, false );
	return array( 'ok' => true, 'code' => $code, 'expires' => $rec['expires'] ?? '' );
}

function epp_rest_unit( $r ) {
	$t = epp_req_type( $r ); $n = (int) $r->get_param( 'n' ); $track = in_array( $r->get_param( 'track' ), array( 'pre', 'a1', 'a2' ), true ) ? $r->get_param( 'track' ) : 'a1';
	if ( $n < 1 || $n > 6 ) return new WP_REST_Response( array( 'ok' => false ), 404 );
	if ( $n > 1 && ! epp_check_code( epp_req_code( $r ), $t, epp_req_dev( $r ) ) ) return new WP_REST_Response( array( 'ok' => false, 'locked' => true ), 403 );
	$d = $t === 'kids' ? epp_data( "kids-$track-u$n" ) : epp_data( "adults-u$n" );
	if ( ! $d ) return new WP_REST_Response( array( 'ok' => false ), 404 );
	$ud = (int) ( epp_data( $t . '-meta' )['unit_days'] ?? 30 );
	foreach ( $d['days'] as $i => $day ) {
		$x = epp_extras_for_day( $t, ( $n - 1 ) * $ud + $day['n'], $n, $day['type'] );
		if ( ! empty( $x['links'] ) ) $d['days'][ $i ]['links'] = $x['links'];
		foreach ( array( 'audio', 'image', 'note', 'task', 'task_ur' ) as $f ) if ( isset( $x[ $f ] ) ) $d['days'][ $i ][ $f ] = $x[ $f ];
	}
	$ul = epp_extras_unit_links( $t, $n ); if ( $ul ) $d['links'] = $ul;
	return array( 'ok' => true, 'unit' => $d );
}

/** Library and baseline lists are part of the paid planner. */
function epp_rest_meta( $t, $code ) {
	$m = epp_data( $t . '-meta' ); if ( ! $m ) return null;
	if ( $t === 'adults' && epp_check_code( $code, 'adults' ) ) $m['library'] = epp_data( 'adults-library' );
	elseif ( $t === 'adults' ) { $l = epp_data( 'adults-library' ); $m['library'] = array( 'cando' => $l['cando'], 'baseline' => $l['baseline'], 'voice_passage' => $l['voice_passage'], 'how_to' => $l['how_to'], 'systems' => $l['systems'] ); }
	return $m;
}

function epp_rest_state( $r ) {
	$t = epp_req_type( $r ); $code = strtoupper( trim( (string) epp_req_code( $r ) ) );
	if ( ! epp_check_code( $code, $t, epp_req_dev( $r ) ) ) return new WP_REST_Response( array( 'ok' => false ), 403 );
	if ( ! epp_throttle( 'state' . $code, 60 ) ) return new WP_REST_Response( array( 'ok' => false ), 429 );
	$key = 'epp_state_' . $t . '_' . md5( $code );
	if ( $r->get_method() === 'POST' ) {
		$body = json_decode( $r->get_body() ); $st = isset( $body->state ) ? $body->state : null; // kept as objects: an empty group must not become a list
		$json = wp_json_encode( $st );
		if ( ! is_object( $st ) || strlen( $json ) > 600000 ) return new WP_REST_Response( array( 'ok' => false, 'msg' => 'Too large' ), 413 );
		$old = get_option( $key ); $at = time();
		if ( isset( $body->base ) && $old && (int) $old['at'] > (int) $body->base ) return array( 'ok' => false, 'conflict' => true, 'at' => (int) $old['at'], 'state' => json_decode( $old['json'] ) ); // another device saved first
		if ( $old && (int) $old['at'] >= $at ) $at = (int) $old['at'] + 1;
		update_option( $key, array( 'at' => $at, 'json' => $json ), false );
		return array( 'ok' => true, 'at' => $at );
	}
	$s = get_option( $key );
	return array( 'ok' => true, 'at' => $s ? $s['at'] : 0, 'state' => $s ? json_decode( $s['json'] ) : null );
}
