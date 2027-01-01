<?php
/**
 * Auto Pilot: a weekly Claude task writes the posts, this file gives each one a free day,
 * and the owner approves them all with one button. Nothing is published without her approval.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

const EPSO_AHEAD = 8; // days that are kept filled
const EPSO_BATCH = 7; // most posts in one go

/** The time of day for a date. */
function epso_time_for( $ymd ) {
	$a = epso_auto();
	return $a['spread'] ? array( '13:00', '18:00', '21:00' )[ (int) floor( strtotime( $ymd . ' UTC' ) / DAY_IN_SECONDS ) % 3 ] : $a['time'];
}

/** Reels first and spread out: 3 reels and 1 carousel in 7 days give reel, picture, reel, carousel, reel, picture, picture. */
function epso_mix( $n ) {
	$a     = epso_auto();
	$reels = min( $n, (int) round( $a['reels'] * $n / 7 ) );
	$cars  = min( $n - $reels, (int) round( $a['carousels'] * $n / 7 ) );
	$rest  = array_merge( array_fill( 0, $cars, 'carousel' ), array_fill( 0, $n - $reels - $cars, 'picture' ) );
	if ( count( $rest ) > 1 && $cars ) array_push( $rest, array_shift( $rest ) );
	$out = array();
	while ( $reels || $rest ) {
		if ( $reels ) { $out[] = 'reel'; $reels--; }
		if ( $rest ) $out[] = array_shift( $rest );
	}
	return $out;
}

/** The next day number of the running series, or null when there is none or it is finished. */
function epso_series_next() {
	$a = epso_auto();
	if ( '' === $a['series'] ) return null;
	$top = 0;
	foreach ( get_posts( array( 'post_type' => 'epso_post', 'post_status' => 'publish', 'fields' => 'ids', 'posts_per_page' => 400, 'meta_key' => '_epso_series' ) ) as $id ) {
		$x = explode( '|', get_post_meta( $id, '_epso_series', true ) );
		if ( ( $x[1] ?? '' ) === $a['series'] ) $top = max( $top, (int) $x[0] );
	}
	return $top < $a['series_total'] ? $top + 1 : null;
}

/** A long video has its own weekly place: the coming Saturday that has none yet. */
function epso_video_slot() {
	$a = epso_auto();
	if ( ! $a['video'] || ! epso_yt_on() ) return 0;
	foreach ( get_posts( array( 'post_type' => 'epso_post', 'post_status' => 'publish', 'fields' => 'ids', 'posts_per_page' => 100 ) ) as $id ) {
		$p = epso_get( $id );
		if ( 'video' === $p['kind'] && 'autopilot' === $p['source'] && ( 'draft' === $p['state'] || $p['at'] > time() - 5 * DAY_IN_SECONDS ) ) return 0; // one at a time
	}
	$d = new DateTime( 'next saturday 16:00', wp_timezone() );
	return $d->getTimestamp();
}

function epso_auto() {
	$a = get_option( 'epso_auto', array() );
	return array(
		'on' => ! isset( $a['on'] ) || (bool) $a['on'], 'time' => $a['time'] ?? '18:00',
		'spread' => ! empty( $a['spread'] ), // try 1 pm, 6 pm and 9 pm in turn, to find the best time
		'reels' => (int) ( $a['reels'] ?? 3 ), 'carousels' => (int) ( $a['carousels'] ?? 1 ), 'video' => ! isset( $a['video'] ) || (bool) $a['video'],
		'series' => (string) ( $a['series'] ?? '' ), 'series_total' => (int) ( $a['series_total'] ?? 30 ),
	);
}

/** Free days (site time zone) as timestamps, starting tomorrow. One post a day: a day with any planned or sent post is taken. */
function epso_free_slots( $days, $skip = 0 ) {
	$tz    = wp_timezone();
	$taken = array();
	foreach ( get_posts( array( 'post_type' => 'epso_post', 'post_status' => 'publish', 'fields' => 'ids', 'posts_per_page' => 500 ) ) as $id ) {
		if ( $id === $skip || 'video' === epso_get( $id )['kind'] ) continue;
		$state = get_post_meta( $id, '_epso_state', true );
		$at    = (int) get_post_meta( $id, 'draft' === $state ? '_epso_plan' : '_epso_at', true );
		if ( $at ) $taken[ wp_date( 'Y-m-d', $at ) ] = true;
	}
	$out = array();
	for ( $i = 1; $i <= $days; $i++ ) {
		$d = new DateTime( "today +$i days", $tz );
		$d = new DateTime( $d->format( 'Y-m-d' ) . ' ' . epso_time_for( $d->format( 'Y-m-d' ) ), $tz );
		if ( ! isset( $taken[ $d->format( 'Y-m-d' ) ] ) ) $out[] = $d->getTimestamp();
	}
	return $out;
}

/** Turn written posts (from Claude) into drafts. With slots, each one also gets a planned time. */
function epso_store_written( $posts, $source, $slots = null ) {
	$colors = array( 'purple', 'blush', 'pink', 'cream' );
	$out    = array();
	foreach ( array_values( $posts ) as $i => $x ) {
		$long = is_array( $x ) && 'video' === ( $x['kind'] ?? '' );
		$plan = 0;
		if ( null !== $slots ) {
			$plan = $long ? epso_video_slot() : ( $slots[0] ?? 0 );
			if ( ! $plan ) continue;
			if ( ! $long ) array_shift( $slots );
		}
		if ( is_array( $x ) && empty( $x['headline'] ) ) $x['headline'] = $x['slides'][0]['headline'] ?? '';
		if ( ! is_array( $x ) || empty( $x['headline'] ) || empty( $x['caption'] ) || ! is_string( $x['headline'] ) || ! is_string( $x['caption'] ) ) {
			return new WP_Error( 'epso_bad', 'Post ' . ( $i + 1 ) . ' needs a headline and a caption.', array( 'status' => 400, 'saved' => wp_list_pluck( $out, 'id' ) ) );
		}
		$tags = array();
		foreach ( (array) ( $x['hashtags'] ?? array() ) as $h ) {
			$h = preg_replace( '/[^\p{L}\p{N}_]/u', '', is_string( $h ) ? $h : '' );
			if ( $h ) $tags[] = "#$h";
		}
		$kind   = isset( EPSO_KINDS[ $x['kind'] ?? '' ] ) ? $x['kind'] : 'picture';
		$slides = array();
		foreach ( 'picture' === $kind ? array() : (array) ( $x['slides'] ?? array() ) as $n => $s ) if ( is_array( $s ) && ! empty( $s['headline'] ) ) $slides[] = array( 'color' => $colors[ ( $i + $n ) % 4 ] ) + $s;
		if ( 'picture' !== $kind && count( $slides ) < 2 ) return new WP_Error( 'epso_bad', 'Post ' . ( $i + 1 ) . " is a $kind, so it needs slides with headlines.", array( 'status' => 400, 'saved' => wp_list_pluck( $out, 'id' ) ) );
		$day = null !== $slots && ! $long && ! empty( $x['series'] ) ? epso_series_next() : null;
		if ( $day ) {
			$x['title'] = epso_auto()['series'] . ": Day $day";
			$x['tag']   = "Day $day Of " . epso_auto()['series_total'];
			if ( $slides ) $slides[0]['tag'] = $x['tag'];
		}
		$targets = 'video' === $kind ? array( 'youtube' ) : array( 'facebook', 'instagram' );
		if ( 'reel' === $kind && epso_yt_on() ) $targets[] = 'youtube';
		$line = implode( ' ', $tags );
		$id   = epso_save( array(
			'kind' => $kind, 'slides' => $slides, 'targets' => $targets, 'yt' => array( 'title' => $x['yt_title'] ?? '', 'tags' => $x['yt_tags'] ?? '' ),
			'caption_ig' => ! empty( $x['caption_ig'] ) && is_string( $x['caption_ig'] ) ? trim( $x['caption_ig'] . "\n\n" . $line ) : '',
			'title' => $x['title'] ?? $x['headline'], 'caption' => trim( $x['caption'] . "\n\n" . $line ), 'source' => $source,
			'card' => array( 'color' => $colors[ $i % 4 ], 'size' => 'portrait', 'on' => 'picture' === $kind, 'media' => 0 ) + $x,
		) );
		if ( is_wp_error( $id ) ) return $id;
		if ( $plan ) update_post_meta( $id, '_epso_plan', $plan );
		if ( $day ) update_post_meta( $id, '_epso_series', wp_slash( $day . '|' . epso_auto()['series'] ) );
		$out[] = epso_full( $id );
	}
	return $out;
}

/** What the weekly task has to write. */
function epso_r_auto_get() {
	$slots  = epso_auto()['on'] ? array_slice( epso_free_slots( EPSO_AHEAD ), 0, EPSO_BATCH ) : array();
	// Deleted posts count too, so an idea the owner threw away does not come back.
	$mix    = epso_mix( count( $slots ) );
	$next   = epso_series_next();
	$old    = array_values( array_filter( epso_scored(), function ( $x ) { return $x['has'] && $x['at'] < time() - 90 * DAY_IN_SECONDS; } ) );
	$recent = get_posts( array( 'post_type' => 'epso_post', 'post_status' => array( 'publish', 'trash' ), 'posts_per_page' => 90 ) );
	return array(
		'on' => epso_auto()['on'], 'needed' => count( $slots ), 'days' => array_map( function ( $t ) { return wp_date( 'l j F Y', $t ); }, $slots ),
		'kinds' => $mix, // what each day should be
		'long_video' => epso_auto()['on'] && epso_video_slot() ? 1 : 0, // one extra post of the kind "video"
		'series' => $next && $slots ? array( 'name' => epso_auto()['series'], 'total' => epso_auto()['series_total'], 'next_day' => $next ) : null,
		'learn' => epso_learn(), 'research' => epso_research_brief(), 'days_ahead' => epso_days( EPSO_AHEAD + 1 ), 'blog' => epso_blog( 3 ),
		'worth_repeating' => $old ? $old[0]['title'] : '', // a post that did well more than 3 months ago
		'rules' => epso_ai_rules() . "\n\nThe field \"research\" shows which topics work for other English teachers now. The field \"trend_plan\" is made from the posts of all watched accounts: follow its topics and its title shapes for about half of the posts, unless the day, the series or \"learn\" (our own results, which are always more important) says something else. " . epso_research_brief()['rule'], 'trend_plan' => epso_trend_plan(), 'used_titles' => wp_list_pluck( $recent, 'post_title' ),
	);
}

function epso_r_auto_post( $req ) {
	if ( ! epso_auto()['on'] ) return new WP_Error( 'epso_off', 'Auto Pilot is switched off by the owner.', array( 'status' => 409 ) );
	$posts = epso_body( $req )['posts'] ?? null;
	if ( ! is_array( $posts ) || ! $posts ) return new WP_Error( 'epso_bad', 'Send {"posts":[...]}.', array( 'status' => 400 ) );
	$slots = array_slice( epso_free_slots( EPSO_AHEAD ), 0, EPSO_BATCH );
	if ( ! $slots && ! epso_video_slot() ) return new WP_Error( 'epso_full', 'Every day is already planned.', array( 'status' => 409 ) );
	$made = epso_store_written( $posts, 'autopilot', $slots );
	if ( is_wp_error( $made ) ) return $made;
	if ( ! $made ) return new WP_Error( 'epso_full', 'There is no free day for these posts.', array( 'status' => 409 ) );
	wp_mail( get_option( 'admin_email' ), 'New Social Posts Are Ready: ' . count( $made ), 'Open the studio, look at the posts and press Approve All. Nothing is published before that.' . "\n\n" . epso_studio_url() . '#approve' );
	return $made;
}

/** The owner says yes: schedule for the planned time, or the next free day when that time has passed. */
function epso_r_approve( $req ) {
	$id   = (int) $req['id'];
	$plan = (int) get_post_meta( $id, '_epso_plan', true );
	if ( ! epso_get( $id ) || ! $plan ) return epso_missing();
	if ( $plan < time() + 300 ) {
		$free = epso_free_slots( 60, $id );
		if ( ! $free ) return new WP_Error( 'epso_full', 'There is no free day in the next 60 days.', array( 'status' => 409 ) );
		$plan = $free[0];
	}
	return epso_schedule( $id, $plan );
}

function epso_r_auto_set( $req ) {
	$b = epso_body( $req );
	$a = epso_auto();
	if ( isset( $b['on'] ) ) $a['on'] = (bool) $b['on'];
	foreach ( array( 'spread', 'video' ) as $k ) if ( isset( $b[ $k ] ) ) $a[ $k ] = (bool) $b[ $k ];
	foreach ( array( 'reels' => 7, 'carousels' => 7 ) as $k => $max ) if ( isset( $b[ $k ] ) ) $a[ $k ] = max( 0, min( $max, (int) $b[ $k ] ) );
	if ( isset( $b['series'] ) ) $a['series'] = str_replace( '|', ' ', mb_substr( sanitize_text_field( $b['series'] ), 0, 60 ) );
	if ( isset( $b['series_total'] ) ) $a['series_total'] = max( 3, min( 100, (int) $b['series_total'] ) );
	if ( isset( $b['time'] ) ) {
		if ( ! is_string( $b['time'] ) || ! preg_match( '/^([01]\d|2[0-3]):[0-5]\d$/', $b['time'] ) ) return new WP_Error( 'epso_bad', 'Choose a time.', array( 'status' => 400 ) );
		if ( $b['time'] !== $a['time'] ) {
			$a['time'] = $b['time'];
			// Posts still waiting for approval move to the new time on the same day.
			foreach ( get_posts( array( 'post_type' => 'epso_post', 'post_status' => 'publish', 'fields' => 'ids', 'posts_per_page' => 200, 'meta_key' => '_epso_plan' ) ) as $id ) {
				if ( $a['spread'] || 'draft' !== get_post_meta( $id, '_epso_state', true ) || 'video' === epso_get( $id )['kind'] ) continue;
				$d = new DateTime( wp_date( 'Y-m-d', (int) get_post_meta( $id, '_epso_plan', true ) ) . ' ' . $a['time'], wp_timezone() );
				update_post_meta( $id, '_epso_plan', $d->getTimestamp() );
			}
		}
	}
	update_option( 'epso_auto', $a, false );
	return epso_state();
}
