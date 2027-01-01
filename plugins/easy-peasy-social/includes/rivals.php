<?php
/**
 * Competitors: the posts of all watched accounts with a player, what works now, our plan from it, and a corner of websites.
 * Pictures and players come from the platform in the visitor's browser; nothing of them is saved on this website.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epso_middle( $l ) { sort( $l ); return $l ? $l[ (int) floor( ( count( $l ) - 1 ) / 2 ) ] : 0; }

/** Shapes of titles that can be used for any topic. */
const EPSO_SHAPES = array(
	'A Number In The Title' => '\d{2,}|\btop \d|\b\d (?:words|sentences|phrases|tips|mistakes|ways)',
	'A Question'            => '\?|^(?:how|what|why|when|can|do|which|kya|kaise)\b',
	'This Or That'          => '\bvs\b|versus|difference|farq',
	'Stop Or Don\'t Say'    => 'stop saying|don.t say|never say|instead of|mat bol|mistake|ghalti|galti',
	'Daily Use'             => 'daily|rozmarra|roz\b|everyday|every day',
	'For Beginners'         => 'beginner|zero|basic|from scratch|shuru',
	'With Translation'      => 'translation|meaning|in urdu|in hindi|in bangla|urdu se|hindi se|with urdu',
	'Practice With Me'      => 'practice|speak with|repeat|conversation|listen',
	'In One Minute'         => '\bminutes?\b|seconds|quick|trick|fast',
	'A Story'               => '\bstor(?:y|ies)\b|podcast|kahani|cartoon',
);

/** What works now: how many of 100 posts got at least 1.5 times the usual number of their own account. */
function epso_trends( $days = 30 ) {
	static $done = array();
	if ( isset( $done[ $days ] ) ) return $done[ $days ];
	$posts = array_filter( epso_research_items( $days ), function ( $x ) { return $x['times'] && $x['at'] < time() - DAY_IN_SECONDS; } );
	$sort  = function ( $g, $least ) {
		$out = array();
		foreach ( $g as $name => $l ) if ( count( $l ) >= $least ) $out[] = array( 'name' => (string) $name, 'posts' => count( $l ), 'hit' => (int) round( 100 * count( array_filter( $l, function ( $t ) { return $t >= 1.5; } ) ) / count( $l ) ) );
		usort( $out, function ( $a, $b ) { return array( $b['hit'], $b['posts'] ) <=> array( $a['hit'], $a['posts'] ); } );
		return $out;
	};
	$topic = $shape = $hour = $kind = array();
	foreach ( $posts as $x ) {
		if ( 'Other' !== $x['topic'] ) $topic[ $x['topic'] ][] = $x['times'];
		foreach ( EPSO_SHAPES as $name => $re ) if ( preg_match( '/' . $re . '/iu', $x['title'] ) ) $shape[ $name ][] = $x['times'];
		$h = (int) wp_date( 'G', $x['at'] );
		$hour[ $h - $h % 2 ][] = $x['times'];
		$kind[ $x['kind'] ][] = $x['n'];
	}
	$hits  = count( array_filter( $posts, function ( $x ) { return $x['times'] >= 1.5; } ) );
	$kinds = array();
	foreach ( $kind as $k => $l ) if ( count( $l ) > 4 ) $kinds[] = array( 'name' => $k, 'posts' => count( $l ), 'seen' => epso_middle( $l ) );
	$least = count( $posts ) > 400 ? 12 : 5;
	return $done[ $days ] = array( 'days' => $days, 'posts' => count( $posts ), 'hit' => $posts ? (int) round( 100 * $hits / count( $posts ) ) : 0, 'topics' => $sort( $topic, $least ), 'shapes' => $sort( $shape, $least ), 'hours' => $sort( $hour, $least ), 'kinds' => $kinds );
}

/** The plan that Auto Pilot follows: topics, shapes of titles and the time of day that do well now. */
function epso_trend_plan() {
	$t    = epso_trends();
	// Only what does at least as well as all posts together.
	$good = function ( $l, $n ) use ( $t ) { return array_slice( array_values( array_filter( $l, function ( $x ) use ( $t ) { return $x['hit'] >= $t['hit']; } ) ), 0, $n ); };
	if ( $t['posts'] < 40 ) return array( 'ready' => false, 'posts' => $t['posts'] );
	return array( 'ready' => true, 'posts' => $t['posts'], 'days' => $t['days'], 'topics' => array_column( $good( $t['topics'], 4 ), 'name' ), 'title_shapes' => array_column( $good( $t['shapes'], 3 ), 'name' ), 'hours' => array_map( 'intval', array_column( $good( $t['hours'], 2 ), 'name' ) ) );
}

/* ---------- Websites ---------- */

/** The list is in data/websites.json. The rank is from Tranco, a public list of the most visited websites of the world: 1 is the first. */
function epso_sites() {
	$list = (array) json_decode( (string) file_get_contents( EPSO_DIR . 'data/websites.json' ), true );
	$rank = (array) get_option( 'epso_ranks', array() );
	foreach ( $list as &$x ) {
		// Until the first look: the rank of the day in the file.
		$r = $rank[ $x['host'] ] ?? null;
		if ( $r && $r[0] ) { $x['rank'] = $r[0]; $x['was'] = $r[2] ?? 0; $x['day'] = $r[1]; }
	}
	unset( $x );
	usort( $list, function ( $a, $b ) { return ( $a['rank'] ?? PHP_INT_MAX ) <=> ( $b['rank'] ?? PHP_INT_MAX ); } );
	return $list;
}
/** Two websites at each tick, each one once a week. */
function epso_sites_tick( $max = 2 ) {
	$rank = (array) get_option( 'epso_ranks', array() );
	foreach ( (array) json_decode( (string) file_get_contents( EPSO_DIR . 'data/websites.json' ), true ) as $x ) {
		if ( time() - ( $rank[ $x['host'] ][3] ?? 0 ) < WEEK_IN_SECONDS ) continue;
		if ( $max-- < 1 ) break;
		$r = wp_remote_get( 'https://tranco-list.eu/api/ranks/domain/' . rawurlencode( $x['host'] ), array( 'timeout' => 8 ) );
		$b = is_wp_error( $r ) ? null : json_decode( wp_remote_retrieve_body( $r ), true );
		$l = is_array( $b['ranks'] ?? null ) ? $b['ranks'] : array();
		usort( $l, function ( $p, $q ) { return strcmp( $q['date'] ?? '', $p['date'] ?? '' ); } );
		// No answer: the old rank stays and it is asked again tomorrow.
		$old = $rank[ $x['host'] ] ?? array( 0, '', 0 );
		$rank[ $x['host'] ] = $l ? array( (int) $l[0]['rank'], sanitize_text_field( $l[0]['date'] ), (int) end( $l )['rank'], time() ) : array( $old[0], $old[1], $old[2], time() - 6 * DAY_IN_SECONDS );
	}
	update_option( 'epso_ranks', $rank, false );
}

/* ---------- REST ---------- */

function epso_r_rivals() {
	$seen   = epso_seen_all();
	$fans   = (array) get_option( 'epso_followers', array() );
	$by     = array();
	$people = array();
	foreach ( epso_research_items( 0 ) as $x ) $by[ $x['key'] ][] = $x;
	foreach ( epso_watch() as $s ) {
		$key = epso_watch_key( $s );
		$all = $by[ $key ] ?? array();
		$p   = array( 'key' => $key, 'place' => $s['place'], 'id' => $s['id'], 'name' => $s['name'], 'land' => $s['land'] ?? '', 'at' => $seen[ $key ]['at'] ?? 0, 'note' => $seen[ $key ]['note'] ?? '', 'fans' => ( $fans[ $key ] ?? 0 ) ?: ( $s['fans'] ?? 0 ), 'month' => 0, 'usual' => array(), 'topics' => array() );
		$topic = array();
		foreach ( $all as $x ) {
			if ( $x['at'] > time() - 30 * DAY_IN_SECONDS ) $p['month']++;
			// "usual" is worked out in Research: number divided by times.
			if ( $x['times'] && 'views' === $x['what'] ) $p['usual'][ $x['kind'] ] = (int) round( $x['n'] / $x['times'] );
			if ( $x['times'] && 'Other' !== $x['topic'] ) $topic[ $x['topic'] ][] = $x['times'];
		}
		$topic = array_map( 'epso_middle', array_filter( $topic, function ( $l ) { return count( $l ) > 1; } ) );
		arsort( $topic );
		$p['topics'] = array_slice( array_keys( $topic ), 0, 2 );
		$people[]    = $p;
	}
	usort( $people, function ( $a, $b ) { return $b['fans'] <=> $a['fans']; } );
	$looked = count( array_filter( $people, function ( $p ) { return $p['at']; } ) );
	return array( 'people' => $people, 'looked' => $looked, 'trends' => epso_trends(), 'plan' => epso_trend_plan(), 'sites' => epso_sites() );
}

/** The posts, 24 at a time. */
function epso_r_rival_posts( $req ) {
	$q    = function ( $k ) use ( $req ) { return (string) $req->get_param( $k ); };
	$days = min( 3650, max( 0, (int) $q( 'days' ) ) );
	$all  = epso_research_items( $days );
	$land = array_column( array_map( function ( $s ) { return array( epso_watch_key( $s ), $s['land'] ?? '' ); }, epso_watch() ), 1, 0 );
	// These findings have no day, so they are shown for All Time, and always for TikTok and Facebook alone.
	if ( ! $days || in_array( $q( 'place' ), array( 'tiktok', 'facebook' ), true ) ) foreach ( (array) get_option( 'epso_found', array() ) as $x ) {
		$key   = preg_match( '#(?:tiktok|facebook)\.com/@?([\w.\-]+)#i', $x['url'], $m ) ? $x['place'] . ':' . strtolower( $m[1] ) : '';
		$all[] = array( 'place' => $x['place'], 'who' => $x['who'], 'title' => $x['title'], 'url' => $x['url'], 'kind' => 'Video', 'at' => 0, 'n' => $x['n'], 'what' => $x['what'], 'gain' => null, 'times' => null, 'topic' => $x['topic'], 'key' => $key, 'land' => $land[ $key ] ?? '', 'pic' => '', 'why' => $x['why'] );
	}
	// s: short videos, v: long videos, p: pictures.
	$kind = function ( $x ) { return 'Picture' === $x['kind'] ? 'p' : ( 'Video' === $x['kind'] && 'tiktok' !== $x['place'] ? 'v' : 's' ); };
	$sort = in_array( $q( 'sort' ), array( 'n', 'times', 'gain', 'at' ), true ) ? $q( 'sort' ) : 'n';
	$word = mb_strtolower( $q( 'word' ) );
	$all  = array_filter( $all, function ( $x ) use ( $q, $kind, $sort, $word ) {
		return ( ! $q( 'place' ) || $x['place'] === $q( 'place' ) ) && ( ! $q( 'land' ) || $x['land'] === $q( 'land' ) ) && ( ! $q( 'who' ) || $x['key'] === $q( 'who' ) ) && ( ! $q( 'kind' ) || $kind( $x ) === $q( 'kind' ) )
			&& ( ! $q( 'topic' ) || $x['topic'] === $q( 'topic' ) ) && ( '' === $word || false !== mb_strpos( mb_strtolower( $x['title'] . ' ' . $x['who'] ), $word ) ) && ( 'times' !== $sort || ( $x['times'] >= 1.5 && $x['n'] >= 100 ) ) && ( 'gain' !== $sort || $x['gain'] > 0 );
	} );
	usort( $all, function ( $a, $b ) use ( $sort ) { return ( $b[ $sort ] ?? 0 ) <=> ( $a[ $sort ] ?? 0 ); } );
	$from = max( 0, (int) $q( 'from' ) );
	return array( 'all' => count( $all ), 'posts' => array_map( function ( $x ) use ( $kind ) { return $x + array( 'form' => $kind( $x ) ); }, array_slice( $all, $from, 24 ) ) );
}
