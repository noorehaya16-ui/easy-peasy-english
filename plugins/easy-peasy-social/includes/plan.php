<?php
/**
 * My Plan: the owner's approved video scripts (data/plan.json, and later ones added by a Claude task).
 * "Put In The Calendar" makes one draft for each script on its day. The finished video is added to that draft.
 * Without a video a draft cannot be approved, and nothing is published without the owner's approval.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** All scripts: number => day, series, title, hook, say, caption. */
function epso_plan_scripts() {
	$out = array();
	foreach ( (array) json_decode( (string) file_get_contents( EPSO_DIR . 'data/plan.json' ), true ) as $x ) $out[ (int) $x['no'] ] = $x;
	foreach ( (array) get_option( 'epso_plan_more', array() ) as $x ) $out[ (int) $x['no'] ] = $x;
	ksort( $out );
	return $out;
}

/** Drafts and posts already made from the plan: script number => post id. A deleted post can be made again. */
function epso_plan_posts() {
	$out = array();
	foreach ( get_posts( array( 'post_type' => 'epso_post', 'post_status' => 'publish', 'fields' => 'ids', 'posts_per_page' => -1, 'meta_key' => '_epso_script', 'orderby' => 'ID', 'order' => 'DESC' ) ) as $id ) $out[ (int) get_post_meta( $id, '_epso_script', true ) ] = $id;
	return $out;
}

function epso_plan_view() {
	$made = epso_plan_posts();
	$list = array();
	foreach ( epso_plan_scripts() as $no => $x ) $list[] = $x + array( 'post' => $made[ $no ] ?? 0 );
	return array( 'start' => (string) get_option( 'epso_plan_start', '' ), 'scripts' => $list );
}

function epso_r_plan_get() { return epso_plan_view(); }

/** Put the plan in the calendar, or move the drafts that still wait to a new first day. */
function epso_r_plan_start( $req ) {
	$start = (string) ( epso_body( $req )['start'] ?? '' );
	$tz    = wp_timezone();
	$first = DateTime::createFromFormat( '!Y-m-d', $start, $tz );
	if ( ! $first || $first->format( 'Y-m-d' ) !== $start ) return new WP_Error( 'epso_bad', 'Choose the first day.', array( 'status' => 400 ) );
	if ( $start <= wp_date( 'Y-m-d' ) ) return new WP_Error( 'epso_past', 'The first day must be tomorrow or later.', array( 'status' => 400 ) );
	$made = epso_plan_posts();
	foreach ( epso_plan_scripts() as $no => $x ) {
		$ymd = ( clone $first )->modify( '+' . ( (int) $x['day'] - 1 ) . ' days' )->format( 'Y-m-d' );
		$at  = ( new DateTime( $ymd . ' ' . epso_time_for( $ymd ), $tz ) )->getTimestamp();
		$id  = $made[ $no ] ?? 0;
		if ( ! $id ) {
			$id = epso_save( array(
				'title' => $x['title'], 'caption' => $x['caption'], 'source' => 'plan', 'kind' => 'picture', 'yt' => array( 'title' => $x['title'] ),
				'targets' => array_merge( array( 'facebook', 'instagram' ), epso_yt_on() ? array( 'youtube' ) : array() ),
				'card' => array( 'on' => false ),
			) );
			if ( is_wp_error( $id ) ) return $id;
			update_post_meta( $id, '_epso_script', $no );
		} elseif ( 'draft' !== get_post_meta( $id, '_epso_state', true ) ) {
			continue; // approved or published: it keeps its own time
		}
		update_post_meta( $id, '_epso_plan', $at );
	}
	update_option( 'epso_plan_start', $start, false );
	return array( 'plan' => epso_plan_view(), 'posts' => array_map( 'epso_full', array_values( epso_plan_posts() ) ) );
}

/** A Claude task adds a new script after the owner said yes to it. Numbers of the first scripts are not changed. */
function epso_r_plan_add( $req ) {
	$b = epso_body( $req );
	foreach ( array( 'title', 'say', 'caption' ) as $k ) if ( empty( $b[ $k ] ) || ! is_string( $b[ $k ] ) ) return new WP_Error( 'epso_bad', 'A script needs a title, say, caption and day.', array( 'status' => 400 ) );
	$day = (int) ( $b['day'] ?? 0 );
	if ( $day < 1 || $day > 365 ) return new WP_Error( 'epso_bad', 'The day must be from 1 to 365.', array( 'status' => 400 ) );
	$all  = epso_plan_scripts();
	foreach ( $all as $x ) if ( (int) $x['day'] === $day ) return new WP_Error( 'epso_taken', 'This day already has a script.', array( 'status' => 409 ) );
	$more = (array) get_option( 'epso_plan_more', array() );
	$more[] = array(
		'day' => $day, 'no' => max( array_keys( $all ) ) + 1, 'series' => sanitize_text_field( $b['series'] ?? '' ), 'title' => sanitize_text_field( $b['title'] ),
		'hook' => sanitize_text_field( $b['hook'] ?? '' ), 'say' => sanitize_textarea_field( $b['say'] ), 'caption' => sanitize_textarea_field( $b['caption'] ),
	);
	update_option( 'epso_plan_more', $more, false );
	return epso_plan_view();
}
