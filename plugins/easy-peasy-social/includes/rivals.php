<?php
/**
 * Competitors: the same numbers as Research, but by account and with the post itself to look at.
 * Pictures and players come from the platform in the visitor's browser; nothing of them is saved on this website.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epso_middle( $l ) { sort( $l ); return $l ? $l[ (int) floor( ( count( $l ) - 1 ) / 2 ) ] : 0; }

function epso_r_rivals() {
	$seen = get_option( 'epso_seen', array() );
	$fans = (array) get_option( 'epso_followers', array() );
	$by   = array();
	foreach ( epso_research_items( 0 ) as $x ) $by[ $x['key'] ][] = $x;
	$people = array();
	$posts  = array();
	foreach ( epso_watch() as $s ) {
		$key = epso_watch_key( $s );
		$all = $by[ $key ] ?? array();
		$new = array_filter( $all, function ( $x ) { return $x['at'] > time() - 30 * DAY_IN_SECONDS; } );
		$p   = array( 'key' => $key, 'place' => $s['place'], 'id' => $s['id'], 'name' => $s['name'], 'at' => $seen[ $key ]['at'] ?? 0, 'note' => $seen[ $key ]['note'] ?? '', 'followers' => $fans[ $key ] ?? 0, 'month' => count( $new ), 'usual' => array(), 'topics' => array(), 'hour' => null );
		$kinds = array();
		$topic = array();
		$hours = array();
		foreach ( $all as $x ) {
			// "usual" is worked out in Research: number divided by times.
			if ( $x['times'] && 'views' === $x['what'] ) $kinds[ $x['kind'] ] = (int) round( $x['n'] / $x['times'] );
			if ( $x['times'] && 'Other' !== $x['topic'] ) $topic[ $x['topic'] ][] = $x['times'];
		}
		foreach ( $new as $x ) $hours[] = (int) wp_date( 'G', $x['at'] );
		$p['usual'] = $kinds;
		$topic      = array_filter( $topic, function ( $l ) { return count( $l ) > 1; } );
		$topic      = array_map( 'epso_middle', $topic );
		arsort( $topic );
		$p['topics'] = array_slice( array_keys( $topic ), 0, 2 );
		if ( count( $hours ) > 3 ) { $n = array_count_values( $hours ); arsort( $n ); if ( reset( $n ) > 1 ) $p['hour'] = key( $n ); }
		// The newest 30 and the 30 most seen.
		$a = $all;
		usort( $a, function ( $x, $y ) { return $y['at'] <=> $x['at']; } );
		$b = $all;
		usort( $b, function ( $x, $y ) { return $y['n'] <=> $x['n']; } );
		foreach ( array_merge( array_slice( $a, 0, 30 ), array_slice( $b, 0, 30 ) ) as $x ) $posts[ $x['url'] ] = $x;
		$people[] = $p;
	}
	foreach ( (array) get_option( 'epso_found', array() ) as $x ) {
		$key = '';
		if ( preg_match( '#(?:tiktok|facebook)\.com/@?([\w.\-]+)#i', $x['url'], $m ) ) $key = $x['place'] . ':' . strtolower( $m[1] );
		$posts[ $x['url'] ] = array( 'place' => $x['place'], 'who' => $x['who'], 'title' => $x['title'], 'url' => $x['url'], 'kind' => 'Video', 'at' => 0, 'n' => $x['n'], 'what' => $x['what'], 'gain' => null, 'times' => null, 'topic' => $x['topic'], 'key' => $key, 'pic' => '', 'best' => true, 'why' => $x['why'] );
	}
	return array( 'people' => $people, 'posts' => array_values( $posts ) );
}
