<?php
/** Data loading, access codes and settings. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epp_types() { return array( 'adults' => 'Adults', 'kids' => 'Kids' ); }

function epp_data( $name ) {
	static $cache = array();
	if ( ! preg_match( '/^[a-z0-9-]+$/', $name ) ) return null;
	if ( isset( $cache[ $name ] ) ) return $cache[ $name ];
	$f = EPP_DIR . 'data/' . $name . '.php';
	return $cache[ $name ] = is_readable( $f ) ? include $f : null;
}

function epp_settings() {
	return wp_parse_args( get_option( 'epp_settings', array() ), array(
		'whatsapp' => '923162138218',
		'adults_page' => 0, 'kids_page' => 0,
	) );
}

function epp_codes() { $c = get_option( 'epp_codes', array() ); return is_array( $c ) ? $c : array(); }

function epp_make_code() {
	$a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; $s = '';
	for ( $i = 0; $i < 10; $i++ ) $s .= $a[ random_int( 0, strlen( $a ) - 1 ) ];
	return 'EP-' . substr( $s, 0, 5 ) . '-' . substr( $s, 5 );
}

/** Returns the code record if the code is valid for this edition, else false. */
function epp_check_code( $code, $type, $dev = false ) {
	$code = strtoupper( trim( (string) $code ) );
	if ( ! $code ) return false;
	$all = epp_codes();
	if ( empty( $all[ $code ] ) ) return false;
	$r = $all[ $code ];
	if ( ! empty( $r['revoked'] ) ) return false;
	if ( ! empty( $r['expires'] ) && $r['expires'] < gmdate( 'Y-m-d' ) ) return false;
	if ( ! in_array( $r['type'], array( $type, 'both' ), true ) ) return false;
	if ( $dev !== false ) {
		$devs = isset( $r['devices'] ) && is_array( $r['devices'] ) ? $r['devices'] : array();
		if ( ! in_array( $dev, $devs, true ) ) return false;
	}
	return $r;
}

function epp_activate() {
	foreach ( array( 'adults' => 'English Planner For Adults', 'kids' => 'English Planner For Kids' ) as $t => $title ) {
		$slug = 'planner-' . $t;
		if ( get_page_by_path( $slug ) ) continue;
		$id = wp_insert_post( array( 'post_title' => $title, 'post_name' => $slug, 'post_status' => 'draft', 'post_type' => 'page', 'post_content' => '[easy_peasy_planner type="' . $t . '"]' ) );
		if ( $id && ! is_wp_error( $id ) ) { $s = epp_settings(); $s[ $t . '_page' ] = $id; update_option( 'epp_settings', $s ); }
	}
}
