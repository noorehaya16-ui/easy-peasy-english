<?php
/** Tables, the page, the menu link and the hourly job. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epta_activate() {
	epta_install();
	epta_make_page();
	epta_menu_add();
	flush_rewrite_rules( false );
	do_action( 'litespeed_purge_all' ); // saved copies of pages do not have the new menu link yet
}
function epta_deactivate() {
	wp_clear_scheduled_hook( 'epta_hourly' );
	epta_menu_remove(); // no menu link to a page that no longer works
	$id = epta_page_id();
	if ( $id && 'publish' === get_post_status( $id ) ) {
		wp_update_post( array( 'ID' => $id, 'post_status' => 'draft' ) );
		update_option( 'epta_page_hidden', 1 );
	}
	do_action( 'litespeed_purge_all' );
}
function epta_maybe_upgrade() {
	if ( get_option( 'epta_db' ) !== EPTA_VERSION ) epta_install();
	if ( ! wp_next_scheduled( 'epta_hourly' ) ) wp_schedule_event( time() + 300, 'hourly', 'epta_hourly' );
}

function epta_install() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$c = $wpdb->get_charset_collate();
	dbDelta( 'CREATE TABLE ' . epta_table( 'apps' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		token varchar(40) NOT NULL,
		draft varchar(64) NOT NULL,
		status varchar(20) NOT NULL DEFAULT 'new',
		name varchar(120) NOT NULL DEFAULT '',
		email varchar(190) NOT NULL DEFAULT '',
		phone varchar(20) NOT NULL DEFAULT '',
		city varchar(80) NOT NULL DEFAULT '',
		data longtext NULL,
		video_link varchar(500) NOT NULL DEFAULT '',
		quiz tinyint(3) NOT NULL DEFAULT -1,
		scores text NULL,
		score decimal(3,1) NOT NULL DEFAULT 0,
		meet longtext NULL,
		test longtext NULL,
		meet_at bigint(20) NOT NULL DEFAULT 0,
		reminded bigint(20) NOT NULL DEFAULT 0,
		msg longtext NULL,
		seen tinyint(1) NOT NULL DEFAULT 0,
		user_id bigint(20) unsigned NOT NULL DEFAULT 0,
		created bigint(20) NOT NULL DEFAULT 0,
		updated bigint(20) NOT NULL DEFAULT 0,
		PRIMARY KEY  (id),
		UNIQUE KEY token (token),
		UNIQUE KEY draft (draft),
		KEY status (status),
		KEY email (email),
		KEY meet_at (meet_at)
	) $c;" );
	dbDelta( 'CREATE TABLE ' . epta_table( 'files' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		app_id bigint(20) unsigned NOT NULL DEFAULT 0,
		draft varchar(64) NOT NULL DEFAULT '',
		uid varchar(64) NOT NULL DEFAULT '',
		kind varchar(20) NOT NULL DEFAULT '',
		path varchar(255) NOT NULL DEFAULT '',
		name varchar(255) NOT NULL DEFAULT '',
		mime varchar(100) NOT NULL DEFAULT '',
		size bigint(20) unsigned NOT NULL DEFAULT 0,
		created bigint(20) NOT NULL DEFAULT 0,
		PRIMARY KEY  (id),
		UNIQUE KEY uid (uid),
		KEY app_id (app_id),
		KEY draft (draft)
	) $c;" );
	dbDelta( 'CREATE TABLE ' . epta_table( 'log' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		app_id bigint(20) unsigned NOT NULL DEFAULT 0,
		user_id bigint(20) unsigned NOT NULL DEFAULT 0,
		at bigint(20) NOT NULL DEFAULT 0,
		who varchar(20) NOT NULL DEFAULT '',
		kind varchar(20) NOT NULL DEFAULT 'event',
		body text NULL,
		PRIMARY KEY  (id),
		KEY app_id (app_id)
	) $c;" );
	epta_private_dir( true );
	$o = get_option( 'epta_settings' );
	if ( ! is_array( $o ) ) update_option( 'epta_settings', array( 'open' => 1, 'open_since' => wp_date( 'Y-m-d', null, epta_tz() ) ) );
	$ok = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( epta_table( 'log' ) ) ) );
	if ( $ok ) update_option( 'epta_db', EPTA_VERSION );
}

/** Makes the page once. If the owner deletes it, it is not made again until the plugin is turned off and on. */
function epta_make_page() {
	$id = epta_page_id();
	if ( $id && get_post( $id ) && 'trash' !== get_post_status( $id ) ) {
		if ( get_option( 'epta_page_hidden' ) ) wp_update_post( array( 'ID' => $id, 'post_status' => 'publish' ) );
		delete_option( 'epta_page_hidden' );
		return;
	}
	delete_option( 'epta_page_hidden' );
	$id = wp_insert_post( array( 'post_title' => 'Become A Teacher', 'post_name' => 'become-a-teacher', 'post_content' => '[easy_peasy_teacher_apply]', 'post_status' => 'publish', 'post_type' => 'page', 'comment_status' => 'closed', 'ping_status' => 'closed' ) );
	if ( $id && ! is_wp_error( $id ) ) update_option( 'epta_page', (int) $id );
}

/** "Become A Teacher" under "About Us" in the main menu (the top row is already full). */
function epta_menu_add() {
	$page = epta_page_id();
	if ( ! $page ) return;
	$loc  = get_nav_menu_locations();
	$menu = ! empty( $loc['menu-1'] ) ? (int) $loc['menu-1'] : 0;
	if ( ! $menu ) { $m = wp_get_nav_menu_object( 'main-menu' ); $menu = $m ? (int) $m->term_id : 0; }
	if ( ! $menu ) return;
	$items = wp_get_nav_menu_items( $menu );
	if ( ! $items ) return;
	$parent = 0; $top = 0;
	foreach ( $items as $i ) {
		if ( 'page' === $i->object && (int) $i->object_id === $page ) return; // already there
		if ( 0 === (int) $i->menu_item_parent && 'about us' === strtolower( trim( str_replace( "\xc2\xa0", ' ', html_entity_decode( $i->title ) ) ) ) ) { $parent = (int) $i->ID; $top = (int) $i->menu_order; }
	}
	if ( ! $parent ) return;
	$id = wp_update_nav_menu_item( $menu, 0, array( 'menu-item-title' => 'Become A Teacher', 'menu-item-object' => 'page', 'menu-item-object-id' => $page, 'menu-item-type' => 'post_type', 'menu-item-parent-id' => $parent, 'menu-item-status' => 'publish', 'menu-item-position' => count( $items ) + 1 ) );
	if ( $id && ! is_wp_error( $id ) ) update_option( 'epta_menu_item', (int) $id );
}
function epta_menu_remove() {
	$id = (int) get_option( 'epta_menu_item' );
	if ( $id && 'nav_menu_item' === get_post_type( $id ) ) wp_delete_post( $id, true );
	delete_option( 'epta_menu_item' );
}

/* ---------- Every hour: reminders, and files of people who never sent the form ---------- */
add_action( 'epta_hourly', function () {
	global $wpdb;
	$t    = epta_table( 'apps' );
	$now  = time();
	$rows = $wpdb->get_col( $wpdb->prepare( "SELECT id FROM $t WHERE status IN ('interview','lesson') AND meet_at > %d AND meet_at <= %d AND reminded <> meet_at LIMIT 50", $now + 600, $now + 20 * HOUR_IN_SECONDS ) );
	foreach ( $rows as $id ) {
		$app = epta_get( $id );
		if ( ! $app ) continue;
		$wpdb->update( $t, array( 'reminded' => $app->meet_at ), array( 'id' => $app->id ) );
		epta_mail_reminder( $app );
	}
	$old = $wpdb->get_results( $wpdb->prepare( 'SELECT id, path FROM ' . epta_table( 'files' ) . ' WHERE app_id = 0 AND created < %d LIMIT 200', $now - 10 * DAY_IN_SECONDS ) );
	foreach ( $old as $f ) epta_delete_file( $f );
	foreach ( (array) glob( epta_private_dir() . '/parts/*.part' ) as $p ) if ( is_file( $p ) && filemtime( $p ) < $now - DAY_IN_SECONDS ) @unlink( $p );
} );
