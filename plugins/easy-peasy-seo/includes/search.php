<?php
/**
 * What people search: numbers of Google Search Console, through Site Kit (the person who presses the button must be signed in there).
 * Claude can also send the same numbers with POST /search.
 * Kept as rows: words  = search words, page path, country code, clicks, times seen, position
 *               pages  = page path, country code, clicks, times seen, position
 *               months = 2026-12, country code, clicks, times seen, position
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epseo_kit( $dims, $days, $limit ) {
	$q = new WP_REST_Request( 'GET', '/google-site-kit/v1/modules/search-console/data/searchanalytics' );
	$q->set_query_params( array( 'startDate' => gmdate( 'Y-m-d', time() - ( $days + 2 ) * DAY_IN_SECONDS ), 'endDate' => gmdate( 'Y-m-d', time() - 2 * DAY_IN_SECONDS ), 'dimensions' => $dims, 'limit' => $limit ) );
	$r = rest_do_request( $q );
	if ( $r->is_error() ) {
		$e = $r->as_error();
		if ( 404 === $r->get_status() ) return new WP_Error( 'epseo_kit', 'Site Kit is not active, or Search Console is not set up in it.', array( 'status' => 400 ) );
		return new WP_Error( 'epseo_kit', 'Google did not give the numbers. Open Site Kit, sign in with Google and tick every permission. Google said: ' . wp_strip_all_tags( $e->get_error_message() ), array( 'status' => 400 ) );
	}
	$rows = json_decode( (string) wp_json_encode( $r->get_data() ), true );
	return is_array( $rows ) ? ( $rows['rows'] ?? $rows ) : array();
}

function epseo_pull() {
	if ( function_exists( 'set_time_limit' ) ) @set_time_limit( 120 );
	$words = epseo_kit( 'query,page,country', 90, 5000 );
	if ( is_wp_error( $words ) ) return $words;
	$pages = epseo_kit( 'page,country', 90, 5000 );
	if ( is_wp_error( $pages ) ) return $pages;
	$dates = epseo_kit( 'date,country', 365, 25000 );
	if ( is_wp_error( $dates ) ) return $dates;
	$row = function ( $x, $n ) { return array_merge( array_slice( array_pad( (array) ( $x['keys'] ?? array() ), $n, '' ), 0, $n ), array( (int) ( $x['clicks'] ?? 0 ), (int) ( $x['impressions'] ?? 0 ), round( (float) ( $x['position'] ?? 0 ), 1 ) ) ); };
	$d   = array( 'words' => array(), 'pages' => array(), 'months' => array() );
	foreach ( $words as $x ) $d['words'][] = $row( $x, 3 );
	foreach ( $pages as $x ) $d['pages'][] = $row( $x, 2 );
	$sum = array();
	foreach ( $dates as $x ) {
		$r = $row( $x, 2 );
		$k = substr( $r[0], 0, 7 ) . '|' . $r[1];
		$s = $sum[ $k ] ?? array( 0, 0, 0 );
		$sum[ $k ] = array( $s[0] + $r[2], $s[1] + $r[3], $s[2] + $r[4] * $r[3] );
	}
	foreach ( $sum as $k => $s ) $d['months'][] = array_merge( explode( '|', $k ), array( $s[0], $s[1], $s[1] ? round( $s[2] / $s[1], 1 ) : 0 ) );
	return epseo_keep( $d, 'Site Kit' );
}

/** Cleans and saves the numbers, and writes down where the target words are today. */
function epseo_keep( $d, $from ) {
	$clean = function ( $rows, $n, $max ) {
		$out = array();
		foreach ( (array) $rows as $r ) {
			if ( ! is_array( $r ) || count( $r ) !== $n + 3 ) continue;
			$r = array_values( $r );
			for ( $i = 0; $i < $n; $i++ ) $r[ $i ] = mb_substr( sanitize_text_field( (string) $r[ $i ] ), 0, 300 );
			$out[] = array_merge( array_slice( $r, 0, $n ), array( max( 0, (int) $r[ $n ] ), max( 0, (int) $r[ $n + 1 ] ), round( (float) $r[ $n + 2 ], 1 ) ) );
		}
		usort( $out, function ( $a, $b ) use ( $n ) { return $b[ $n + 1 ] <=> $a[ $n + 1 ]; } );
		return array_slice( $out, 0, $max );
	};
	$new = array( 'at' => time(), 'from' => $from, 'words' => $clean( $d['words'] ?? array(), 3, 3000 ), 'pages' => $clean( $d['pages'] ?? array(), 2, 2000 ), 'months' => $clean( $d['months'] ?? array(), 2, 3000 ) );
	if ( ! $new['words'] && ! $new['months'] ) return new WP_Error( 'epseo_empty', 'Google has no numbers for this website yet.', array( 'status' => 400 ) );
	foreach ( $new['words'] as &$w ) $w[1] = epseo_path( $w[1] );
	unset( $w );
	foreach ( $new['pages'] as &$w ) $w[0] = epseo_path( $w[0] );
	unset( $w );
	epseo_set( 'search', $new );
	$list = epseo_targets();
	foreach ( $list as &$t ) {
		$best = epseo_place( $t, $new['words'] );
		$t['was'] = array_slice( array_merge( array_values( array_filter( (array) ( $t['was'] ?? array() ), function ( $x ) { return $x[0] !== gmdate( 'Y-m-d' ); } ) ), array( array( gmdate( 'Y-m-d' ), $best ) ) ), -60 );
	}
	unset( $t );
	epseo_set( 'targets', $list );
	return $new;
}

/** The best position of a target word in its country, or 0 when Google did not show us for it. */
function epseo_place( $t, $words ) {
	$best = 0;
	foreach ( $words as $w ) if ( mb_strtolower( $w[0] ) === mb_strtolower( $t['word'] ) && ( '' === $t['country'] || $w[2] === $t['country'] ) && ( ! $best || $w[5] < $best ) ) $best = $w[5];
	return $best;
}

function epseo_targets() {
	$l = get_option( 'epseo_targets' );
	return is_array( $l ) ? $l : (array) json_decode( (string) file_get_contents( EPSEO_DIR . 'data/targets.json' ), true );
}
