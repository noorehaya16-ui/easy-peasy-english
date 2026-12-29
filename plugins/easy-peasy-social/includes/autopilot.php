<?php
/**
 * Auto Pilot: a weekly Claude task writes the posts, this file gives each one a free day,
 * and the owner approves them all with one button. Nothing is published without her approval.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

const EPSO_AHEAD = 8; // days that are kept filled
const EPSO_BATCH = 7; // most posts in one go

function epso_auto() {
	$a = get_option( 'epso_auto', array() );
	return array( 'on' => ! isset( $a['on'] ) || (bool) $a['on'], 'time' => $a['time'] ?? '18:00' );
}

/** Free days (site time zone) as timestamps, starting tomorrow. One post a day: a day with any planned or sent post is taken. */
function epso_free_slots( $days, $skip = 0 ) {
	$tz    = wp_timezone();
	$taken = array();
	foreach ( get_posts( array( 'post_type' => 'epso_post', 'post_status' => 'publish', 'fields' => 'ids', 'posts_per_page' => 500 ) ) as $id ) {
		if ( $id === $skip ) continue;
		$state = get_post_meta( $id, '_epso_state', true );
		$at    = (int) get_post_meta( $id, 'draft' === $state ? '_epso_plan' : '_epso_at', true );
		if ( $at ) $taken[ wp_date( 'Y-m-d', $at ) ] = true;
	}
	$out = array();
	for ( $i = 1; $i <= $days; $i++ ) {
		$d = new DateTime( "today +$i days " . epso_auto()['time'], $tz );
		if ( ! isset( $taken[ $d->format( 'Y-m-d' ) ] ) ) $out[] = $d->getTimestamp();
	}
	return $out;
}

/** Turn written posts (from Claude) into drafts. With slots, each one also gets a planned time. */
function epso_store_written( $posts, $source, $slots = null ) {
	$colors = array( 'purple', 'blush', 'pink', 'cream' );
	$out    = array();
	foreach ( array_values( $posts ) as $i => $x ) {
		if ( null !== $slots && ! isset( $slots[ $i ] ) ) break;
		if ( ! is_array( $x ) || empty( $x['headline'] ) || empty( $x['caption'] ) || ! is_string( $x['headline'] ) || ! is_string( $x['caption'] ) ) {
			return new WP_Error( 'epso_bad', 'Post ' . ( $i + 1 ) . ' needs a headline and a caption.', array( 'status' => 400, 'saved' => wp_list_pluck( $out, 'id' ) ) );
		}
		$tags = array();
		foreach ( (array) ( $x['hashtags'] ?? array() ) as $h ) {
			$h = preg_replace( '/[^\p{L}\p{N}_]/u', '', is_string( $h ) ? $h : '' );
			if ( $h ) $tags[] = "#$h";
		}
		$id = epso_save( array(
			'title' => $x['title'] ?? $x['headline'], 'caption' => trim( $x['caption'] . "\n\n" . implode( ' ', $tags ) ), 'source' => $source,
			'card' => array( 'color' => $colors[ $i % 4 ], 'size' => 'portrait', 'on' => true, 'media' => 0 ) + $x,
		) );
		if ( is_wp_error( $id ) ) return $id;
		if ( null !== $slots ) update_post_meta( $id, '_epso_plan', $slots[ $i ] );
		$out[] = epso_full( $id );
	}
	return $out;
}

/** What the weekly task has to write. */
function epso_r_auto_get() {
	$slots  = epso_auto()['on'] ? array_slice( epso_free_slots( EPSO_AHEAD ), 0, EPSO_BATCH ) : array();
	// Deleted posts count too, so an idea the owner threw away does not come back.
	$recent = get_posts( array( 'post_type' => 'epso_post', 'post_status' => array( 'publish', 'trash' ), 'posts_per_page' => 90 ) );
	return array(
		'on' => epso_auto()['on'], 'needed' => count( $slots ), 'days' => array_map( function ( $t ) { return wp_date( 'l j F Y', $t ); }, $slots ),
		'rules' => epso_ai_rules(), 'used_titles' => wp_list_pluck( $recent, 'post_title' ),
	);
}

function epso_r_auto_post( $req ) {
	if ( ! epso_auto()['on'] ) return new WP_Error( 'epso_off', 'Auto Pilot is switched off by the owner.', array( 'status' => 409 ) );
	$posts = epso_body( $req )['posts'] ?? null;
	if ( ! is_array( $posts ) || ! $posts ) return new WP_Error( 'epso_bad', 'Send {"posts":[...]}.', array( 'status' => 400 ) );
	$slots = array_slice( epso_free_slots( EPSO_AHEAD ), 0, EPSO_BATCH );
	if ( ! $slots ) return new WP_Error( 'epso_full', 'Every day is already planned.', array( 'status' => 409 ) );
	$made = epso_store_written( $posts, 'autopilot', $slots );
	if ( is_wp_error( $made ) ) return $made;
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
	if ( isset( $b['time'] ) ) {
		if ( ! is_string( $b['time'] ) || ! preg_match( '/^([01]\d|2[0-3]):[0-5]\d$/', $b['time'] ) ) return new WP_Error( 'epso_bad', 'Choose a time.', array( 'status' => 400 ) );
		if ( $b['time'] !== $a['time'] ) {
			$a['time'] = $b['time'];
			// Posts still waiting for approval move to the new time on the same day.
			foreach ( get_posts( array( 'post_type' => 'epso_post', 'post_status' => 'publish', 'fields' => 'ids', 'posts_per_page' => 200, 'meta_key' => '_epso_plan' ) ) as $id ) {
				if ( 'draft' !== get_post_meta( $id, '_epso_state', true ) ) continue;
				$d = new DateTime( wp_date( 'Y-m-d', (int) get_post_meta( $id, '_epso_plan', true ) ) . ' ' . $a['time'], wp_timezone() );
				update_post_meta( $id, '_epso_plan', $d->getTimestamp() );
			}
		}
	}
	update_option( 'epso_auto', $a, false );
	return epso_state();
}
