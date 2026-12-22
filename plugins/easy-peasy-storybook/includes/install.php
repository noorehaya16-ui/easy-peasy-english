<?php
/**
 * Tables and the /story-book page.
 *   epsb_books   one row per book (cover, plan and page order as JSON)
 *   epsb_pages   one row per page, so a 200 page book saves only the pages that changed
 *   epsb_images  uploaded photos and drawings
 *   epsb_codes   unlock codes
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epsb_activate() {
	epsb_install();
	$id = (int) get_option( 'epsb_page' );
	if ( ! $id || ! in_array( get_post_status( $id ), array( 'publish', 'draft', 'private' ), true ) ) {
		$page = get_page_by_path( 'story-book' );
		$id   = $page ? $page->ID : wp_insert_post( array(
			'post_type' => 'page', 'post_status' => 'publish', 'post_name' => 'story-book',
			'post_title' => 'Story Book Maker', 'post_content' => '[easy_peasy_storybook]',
		) );
		if ( $id && ! is_wp_error( $id ) ) update_option( 'epsb_page', (int) $id );
	}
}

function epsb_maybe_upgrade() {
	if ( get_option( 'epsb_db' ) !== EPSB_VERSION ) epsb_install();
}

function epsb_install() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$c = $wpdb->get_charset_collate();
	dbDelta( "CREATE TABLE " . epsb_t( 'books' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		uid varchar(40) NOT NULL,
		user_id bigint(20) unsigned NOT NULL,
		title varchar(200) NOT NULL DEFAULT '',
		author varchar(120) NOT NULL DEFAULT '',
		level varchar(8) NOT NULL DEFAULT '',
		genre varchar(24) NOT NULL DEFAULT '',
		meta longtext NOT NULL,
		page_order longtext NOT NULL,
		pages smallint(5) unsigned NOT NULL DEFAULT 0,
		words int(10) unsigned NOT NULL DEFAULT 0,
		share varchar(40) NOT NULL DEFAULT '',
		created datetime NOT NULL,
		updated datetime NOT NULL,
		deleted datetime DEFAULT NULL,
		PRIMARY KEY  (id),
		UNIQUE KEY uid (uid),
		KEY user_id (user_id),
		KEY share (share)
	) $c;" );
	dbDelta( "CREATE TABLE " . epsb_t( 'pages' ) . " (
		book_id bigint(20) unsigned NOT NULL,
		pid varchar(24) NOT NULL,
		data longtext NOT NULL,
		rev int(10) unsigned NOT NULL DEFAULT 1,
		updated datetime NOT NULL,
		PRIMARY KEY  (book_id,pid)
	) $c;" );
	dbDelta( "CREATE TABLE " . epsb_t( 'images' ) . " (
		id varchar(40) NOT NULL,
		user_id bigint(20) unsigned NOT NULL,
		book varchar(40) NOT NULL,
		file varchar(80) NOT NULL,
		mime varchar(24) NOT NULL,
		bytes int(10) unsigned NOT NULL DEFAULT 0,
		created datetime NOT NULL,
		PRIMARY KEY  (id),
		KEY user_id (user_id),
		KEY book (book)
	) $c;" );
	dbDelta( "CREATE TABLE " . epsb_t( 'codes' ) . " (
		code varchar(24) NOT NULL,
		days smallint(5) unsigned NOT NULL DEFAULT 0,
		note varchar(120) NOT NULL DEFAULT '',
		created datetime NOT NULL,
		used_by bigint(20) unsigned NOT NULL DEFAULT 0,
		used_at datetime DEFAULT NULL,
		PRIMARY KEY  (code)
	) $c;" );
	epsb_img_dir();
	update_option( 'epsb_db', EPSB_VERSION );
}

/** Folder for pictures. Files are only sent out by PHP after a permission check. */
function epsb_img_dir() {
	$u = wp_upload_dir( null, false );
	$d = $u['basedir'] . '/easy-peasy-storybook';
	if ( ! is_dir( $d ) ) {
		wp_mkdir_p( $d );
		@file_put_contents( $d . '/index.html', '' );
		@file_put_contents( $d . '/.htaccess', "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n" );
	}
	return $d;
}

/** Books deleted more than 30 days ago go for good, with their pages and pictures. Runs once a day when the app is used. */
function epsb_cleanup() {
	if ( get_transient( 'epsb_cleaned' ) ) return;
	set_transient( 'epsb_cleaned', 1, DAY_IN_SECONDS );
	global $wpdb;
	$old = $wpdb->get_results( $wpdb->prepare( "SELECT id, uid FROM " . epsb_t( 'books' ) . " WHERE deleted IS NOT NULL AND deleted < %s LIMIT 50", gmdate( 'Y-m-d H:i:s', strtotime( current_time( 'mysql' ) ) - 30 * DAY_IN_SECONDS ) ) );
	foreach ( (array) $old as $b ) epsb_purge_book( $b );
}

function epsb_purge_book( $b ) {
	global $wpdb;
	foreach ( (array) $wpdb->get_col( $wpdb->prepare( "SELECT file FROM " . epsb_t( 'images' ) . " WHERE book=%s", $b->uid ) ) as $f ) wp_delete_file( epsb_img_dir() . '/' . basename( $f ) );
	$wpdb->delete( epsb_t( 'images' ), array( 'book' => $b->uid ) );
	$wpdb->delete( epsb_t( 'pages' ), array( 'book_id' => $b->id ) );
	$wpdb->delete( epsb_t( 'books' ), array( 'id' => $b->id ) );
}

/** When a WordPress user is deleted, the books of that user go too. */
add_action( 'deleted_user', function ( $uid ) {
	global $wpdb;
	foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT id, uid FROM " . epsb_t( 'books' ) . " WHERE user_id=%d", $uid ) ) as $b ) epsb_purge_book( $b );
} );
