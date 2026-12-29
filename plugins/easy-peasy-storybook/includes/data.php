<?php
/** Settings, limits and who may write full books. */
if ( ! defined( 'ABSPATH' ) ) exit;

const EPSB_MAX_PAGES = 200;
const EPSB_MAX_BOOKS = 60;

function epsb_t( $name ) { global $wpdb; return $wpdb->prefix . 'epsb_' . $name; }

function epsb_settings() {
	return wp_parse_args( get_option( 'epsb_settings', array() ), array(
		'free_pages' => 3,
		'free_books' => 1,
		'students'   => 0,   // 1 = course students (LMS) write full books without a code
		'price'      => '',  // shown on the unlock screen; empty = "ask on WhatsApp"
		'whatsapp'   => '923162138218',
	) );
}

/**
 * The writer's access: 'full' => bool, 'until' => 'Y-m-d' or '' (no end), 'why' => staff|student|paid|''.
 * Paid access is stored in the user meta epsb_until ('forever' or a date).
 */
function epsb_access( $uid ) {
	$uid = (int) $uid;
	$out = array( 'full' => false, 'until' => '', 'why' => '' );
	if ( ! $uid ) return $out;
	$until = (string) get_user_meta( $uid, 'epsb_until', true );
	if ( epsb_is_staff( $uid ) ) $out = array( 'full' => true, 'until' => '', 'why' => 'staff' );
	elseif ( 'forever' === $until || ( $until && $until >= current_time( 'Y-m-d' ) ) ) $out = array( 'full' => true, 'until' => 'forever' === $until ? '' : $until, 'why' => 'paid' );
	elseif ( epsb_settings()['students'] && function_exists( 'epe_is_student' ) && epe_is_student( $uid ) ) $out = array( 'full' => true, 'until' => '', 'why' => 'student' );
	return apply_filters( 'epsb_access', $out, $uid );
}

/** Admins, editors and active LMS teachers. */
function epsb_is_staff( $uid ) {
	return $uid && ( user_can( $uid, 'edit_others_posts' ) || ( function_exists( 'epe_is_staff' ) && epe_is_staff( $uid ) ) );
}

function epsb_page_limit( $uid ) {
	return epsb_access( $uid )['full'] ? EPSB_MAX_PAGES : max( 1, min( EPSB_MAX_PAGES, (int) epsb_settings()['free_pages'] ) );
}

function epsb_book_limit( $uid ) {
	return epsb_access( $uid )['full'] ? EPSB_MAX_BOOKS : max( 1, min( EPSB_MAX_BOOKS, (int) epsb_settings()['free_books'] ) );
}

/** Books on the writer's shelf (deleted books do not count). With $before: only books made before that one. */
function epsb_book_count( $uid, $before = 0 ) {
	global $wpdb; $t = epsb_t( 'books' );
	return (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM $t WHERE user_id=%d AND deleted IS NULL AND (%d=0 OR id<%d)", $uid, $before, $before ) );
}

/** Opens full books for a user. $days 0 = no end date. Extra days are added after the current end date. */
function epsb_grant( $uid, $days ) {
	$days = absint( $days );
	$now  = (string) get_user_meta( $uid, 'epsb_until', true );
	if ( ! $days || 'forever' === $now ) { update_user_meta( $uid, 'epsb_until', 'forever' ); return 'forever'; }
	$from  = max( current_time( 'Y-m-d' ), $now );
	$until = gmdate( 'Y-m-d', strtotime( $from . ' +' . $days . ' day' ) );
	update_user_meta( $uid, 'epsb_until', $until );
	return $until;
}

/** The app page. Its address is also the scope of the installed app. */
function epsb_app_url() {
	$id = (int) get_option( 'epsb_page' );
	$u  = $id && 'publish' === get_post_status( $id ) ? get_permalink( $id ) : home_url( '/story-book/' );
	return trailingslashit( strtok( $u, '?' ) );
}
