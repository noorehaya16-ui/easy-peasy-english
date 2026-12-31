<?php
/**
 * Old addresses. A redirect works only when WordPress has no page at that address (404), so it can never hide a real page.
 * Lost visitors: addresses that did not open for somebody who came through a link. No personal data is kept.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epseo_clean_path( $url ) {
	$url = trim( (string) $url );
	if ( preg_match( '#^https?://#i', $url ) && epseo_host( $url ) !== epseo_host( home_url() ) ) return '';
	$p = '/' . trim( rawurldecode( (string) wp_parse_url( $url, PHP_URL_PATH ) ), '/' );
	return '/' === $p || preg_match( '#[<>"\'\s\\\\]|\.\.#u', $p ) ? '' : mb_strtolower( mb_substr( $p, 0, 200 ) );
}

add_action( 'template_redirect', 'epseo_old_link', 2 );
function epseo_old_link() {
	if ( ! is_404() || 'GET' !== ( $_SERVER['REQUEST_METHOD'] ?? '' ) ) return;
	$path = epseo_clean_path( wp_unslash( $_SERVER['REQUEST_URI'] ?? '' ) ); // phpcs:ignore -- cleaned there
	if ( '' === $path ) return;
	$to = epseo_get( 'redirects' )[ $path ] ?? '';
	if ( $to ) { wp_safe_redirect( home_url( $to ), 301 ); exit; }
	if ( empty( $_SERVER['HTTP_REFERER'] ) || preg_match( '#^/(wp-|\.|xmlrpc|social-studio)|\.[a-z0-9]{2,5}$#', $path ) ) return;
	$lost = epseo_get( 'lost' );
	if ( ! isset( $lost[ $path ] ) && count( $lost ) >= 100 ) return;
	$lost[ $path ] = array( min( 99999, ( $lost[ $path ][0] ?? 0 ) + 1 ), time() );
	epseo_set( 'lost', $lost );
}

function epseo_add_redirect( $from, $to ) {
	$f = epseo_clean_path( $from );
	if ( '' === $f ) return new WP_Error( 'epseo_from', 'Write the old address, for example /old-page/.', array( 'status' => 400 ) );
	$to = trim( (string) $to );
	if ( preg_match( '#^https?://#i', $to ) && epseo_host( $to ) !== epseo_host( home_url() ) ) return new WP_Error( 'epseo_to', 'The new address must be on our own website.', array( 'status' => 400 ) );
	$path = '/' . ltrim( epseo_path( home_url( '/' . ltrim( preg_replace( '#^https?://[^/]+#i', '', $to ), '/' ) ) ), '/' );
	if ( '' === $to || preg_match( '#[<>"\'\s\\\\]#', $path ) ) return new WP_Error( 'epseo_to', 'Write the new address, for example /courses/.', array( 'status' => 400 ) );
	if ( epseo_clean_path( $path ) === $f ) return new WP_Error( 'epseo_same', 'Both addresses are the same.', array( 'status' => 400 ) );
	$old = home_url( $f . '/' );
	$new = home_url( $path );
	$r   = epseo_open( array( $old, $new ), true );
	if ( 200 === ( $r[ $old ][0] ?? 0 ) ) return new WP_Error( 'epseo_real', 'The old address is a real page that opens, so it stays as it is.', array( 'status' => 400 ) );
	if ( 200 !== ( $r[ $new ][0] ?? 0 ) ) return new WP_Error( 'epseo_to', 'The new address does not open. Please check it.', array( 'status' => 400 ) );
	$all = epseo_get( 'redirects' );
	$all[ $f ] = $path;
	epseo_set( 'redirects', $all );
	$lost = epseo_get( 'lost' );
	unset( $lost[ $f ] );
	epseo_set( 'lost', $lost );
	do_action( 'litespeed_purge_url', $f . '/' );
	do_action( 'litespeed_purge_url', $f );
	return true;
}
