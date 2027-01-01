<?php
/**
 * Team: the school admin can give other people the Social Studio, without giving them the website.
 *   owner  > a WordPress administrator: everything, also Accounts and Team
 *   manage > makes posts, approves, publishes, answers comments
 *   make   > makes posts and sends them for approval; cannot publish, or touch an approved post
 * Kept as two capabilities on the person: epso_make and epso_manage.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epso_role( $uid = 0 ) {
	$u = $uid ? get_userdata( $uid ) : wp_get_current_user();
	if ( ! $u || ! $u->ID ) return '';
	if ( user_can( $u, 'manage_options' ) ) return 'owner';
	return user_can( $u, 'epso_manage' ) ? 'manage' : ( user_can( $u, 'epso_make' ) ? 'make' : '' );
}
function epso_can() { return '' !== epso_role(); }
function epso_can_manage() { return in_array( epso_role(), array( 'owner', 'manage' ), true ); }
function epso_is_owner() { return 'owner' === epso_role(); }

/** Pictures and videos are uploaded to Media. Team members may do that, but only with pictures, videos and sound. */
add_filter( 'user_has_cap', 'epso_team_caps' );
function epso_team_caps( $all ) {
	if ( ! empty( $all['epso_make'] ) || ! empty( $all['epso_manage'] ) ) $all['upload_files'] = true;
	return $all;
}
add_filter( 'wp_handle_upload_prefilter', 'epso_team_upload' );
add_filter( 'wp_handle_sideload_prefilter', 'epso_team_upload' );
function epso_team_upload( $file ) {
	if ( ! in_array( epso_role(), array( 'make', 'manage' ), true ) || current_user_can( 'edit_posts' ) ) return $file;
	$t = wp_check_filetype( (string) ( $file['name'] ?? '' ) );
	if ( ! preg_match( '#^(image|video|audio)/#', (string) $t['type'] ) ) $file['error'] = 'Only pictures, videos and sound files can be uploaded here.';
	return $file;
}

/* ---------- Logging in: straight to the studio, never into wp-admin ---------- */

/** A person who has nothing but the studio (not a teacher, author or admin). */
function epso_only_team( $u ) { return $u instanceof WP_User && in_array( 'epso_team', (array) $u->roles, true ) && ! user_can( $u, 'edit_posts' ); }

add_filter( 'login_redirect', 'epso_team_login', 20, 3 );
function epso_team_login( $to, $asked, $user ) {
	if ( ! $user instanceof WP_User || ! epso_role( $user->ID ) ) return $to;
	$plain = ! array_diff( (array) $user->roles, array( 'subscriber', 'epso_team' ) ); // no job at the school besides the studio
	return $plain || 0 === strpos( (string) $asked, epso_studio_url() ) ? epso_studio_url() : $to;
}
/** The team stays logged in for 90 days on its own phone or computer, like in an app. Admins keep the usual time. */
add_filter( 'auth_cookie_expiration', 'epso_team_stay', 20, 3 );
function epso_team_stay( $time, $uid, $remember ) {
	return $remember && in_array( epso_role( $uid ), array( 'make', 'manage' ), true ) ? max( $time, 90 * DAY_IN_SECONDS ) : $time;
}
add_action( 'admin_init', 'epso_team_admin', 5 );
function epso_team_admin() {
	if ( wp_doing_ajax() || ! epso_only_team( wp_get_current_user() ) || false !== strpos( (string) ( $_SERVER['SCRIPT_NAME'] ?? '' ), 'admin-post.php' ) ) return;
	wp_safe_redirect( epso_can() ? epso_studio_url() : home_url( '/' ) );
	exit;
}
add_filter( 'show_admin_bar', 'epso_team_bar' );
function epso_team_bar( $show ) { return epso_only_team( wp_get_current_user() ) ? false : $show; }

/* ---------- REST (owner only) ---------- */

function epso_team_list() {
	$out = array();
	foreach ( get_users( array( 'meta_key' => 'epso_team', 'orderby' => 'display_name', 'number' => 100 ) ) as $u ) {
		$role = epso_role( $u->ID );
		if ( '' === $role || 'owner' === $role ) continue;
		$out[] = array( 'id' => $u->ID, 'name' => $u->display_name, 'email' => $u->user_email, 'role' => $role, 'own' => epso_only_team( $u ) );
	}
	return $out;
}
function epso_r_team() { return array( 'team' => epso_team_list() ); }

function epso_team_give( $u, $role ) {
	$u->remove_cap( 'epso_make' );
	$u->remove_cap( 'epso_manage' );
	$u->add_cap( 'manage' === $role ? 'epso_manage' : 'epso_make' );
	update_user_meta( $u->ID, 'epso_team', 1 );
}

/** A link to choose a password. WordPress makes it: it works once and ends after a day. */
function epso_team_link( $u ) {
	$key = get_password_reset_key( $u );
	return is_wp_error( $key ) ? $key : network_site_url( 'wp-login.php?action=rp&key=' . $key . '&login=' . rawurlencode( $u->user_login ), 'login' );
}

function epso_r_team_add( $req ) {
	$b     = epso_body( $req );
	$email = sanitize_email( (string) ( $b['email'] ?? '' ) );
	$name  = trim( sanitize_text_field( (string) ( $b['name'] ?? '' ) ) );
	$role  = 'manage' === ( $b['role'] ?? '' ) ? 'manage' : 'make';
	if ( ! is_email( $email ) ) return new WP_Error( 'epso_bad', 'Write the email address of the person.', array( 'status' => 400 ) );
	$u = get_user_by( 'email', $email );
	if ( $u ) {
		if ( user_can( $u, 'manage_options' ) ) return new WP_Error( 'epso_admin', 'This person is already an admin of the website and can use everything here.', array( 'status' => 409 ) );
		if ( epso_role( $u->ID ) ) return new WP_Error( 'epso_twice', 'This person is already in the team.', array( 'status' => 409 ) );
		// Someone who was in the team before and was removed has no role left.
		if ( ! $u->roles ) { epso_team_role(); $u->add_role( 'epso_team' ); }
		epso_team_give( $u, $role );
		$own = epso_only_team( $u );
		$link = $own ? epso_team_link( $u ) : '';
		return array( 'team' => epso_team_list(), 'who' => $u->display_name, 'link' => is_wp_error( $link ) ? '' : $link, 'old' => ! $own );
	}
	if ( '' === $name ) return new WP_Error( 'epso_bad', 'Write the name of the person.', array( 'status' => 400 ) );
	$base  = sanitize_user( strtolower( preg_replace( '/[^A-Za-z0-9]+/', '-', $name ) ), true );
	$base  = trim( mb_substr( $base, 0, 30 ), '-' ) ?: 'studio';
	$login = $base;
	for ( $i = 2; username_exists( $login ); $i++ ) $login = $base . '-' . $i;
	epso_team_role();
	$id = wp_insert_user( array( 'user_login' => $login, 'user_email' => $email, 'display_name' => $name, 'first_name' => $name, 'user_pass' => wp_generate_password( 32, true, true ), 'role' => 'epso_team' ) );
	if ( is_wp_error( $id ) ) return new WP_Error( 'epso_bad', $id->get_error_message(), array( 'status' => 400 ) );
	$u = get_userdata( $id );
	epso_team_give( $u, $role );
	$link = epso_team_link( $u );
	return array( 'team' => epso_team_list(), 'who' => $name, 'link' => is_wp_error( $link ) ? '' : $link, 'old' => false );
}
/** The role itself gives nothing but logging in; what a person may do is on the person. */
function epso_team_role() { if ( ! get_role( 'epso_team' ) ) add_role( 'epso_team', 'Social Media Team', array( 'read' => true ) ); }

function epso_team_one( $req ) {
	$u = get_userdata( (int) $req['id'] );
	return $u && in_array( epso_role( $u->ID ), array( 'make', 'manage' ), true ) ? $u : new WP_Error( 'epso_missing', 'This person is not in the team.', array( 'status' => 404 ) );
}
function epso_r_team_change( $req ) {
	$u = epso_team_one( $req );
	if ( is_wp_error( $u ) ) return $u;
	epso_team_give( $u, 'manage' === ( epso_body( $req )['role'] ?? '' ) ? 'manage' : 'make' );
	return epso_r_team();
}
function epso_r_team_link( $req ) {
	$u = epso_team_one( $req );
	if ( is_wp_error( $u ) ) return $u;
	if ( ! epso_only_team( $u ) ) return new WP_Error( 'epso_old', 'This person has an account of the school already and logs in with its usual password.', array( 'status' => 409 ) );
	$link = epso_team_link( $u );
	return is_wp_error( $link ) ? $link : array( 'team' => epso_team_list(), 'who' => $u->display_name, 'link' => $link, 'old' => false );
}
/** Takes the studio away at once. The account stays, but without a role it can do nothing. */
function epso_r_team_remove( $req ) {
	$u = epso_team_one( $req );
	if ( is_wp_error( $u ) ) return $u;
	$own = epso_only_team( $u );
	$u->remove_cap( 'epso_make' );
	$u->remove_cap( 'epso_manage' );
	delete_user_meta( $u->ID, 'epso_team' );
	if ( $own ) {
		$u->remove_role( 'epso_team' );
		WP_Session_Tokens::get_instance( $u->ID )->destroy_all();
	}
	return epso_r_team();
}

/** A maker sends a finished draft: it gets its day and waits on the Approve page. */
function epso_r_ask( $req ) {
	$id = (int) $req['id'];
	$p  = epso_get( $id );
	if ( ! $p ) return epso_missing();
	if ( 'draft' !== $p['state'] ) return new WP_Error( 'epso_locked', 'This post is already approved.', array( 'status' => 409 ) );
	$at = (int) ( epso_body( $req )['at'] ?? 0 );
	if ( $at < time() + 300 ) return new WP_Error( 'epso_past', 'Choose a time in the future.', array( 'status' => 400 ) );
	update_post_meta( $id, '_epso_plan', $at );
	return epso_full( $id );
}
/** Makers may change and delete drafts only: an approved post stays as it was approved. */
function epso_maker_stop( $id ) {
	if ( epso_can_manage() ) return null;
	$p = epso_get( $id );
	return $p && 'draft' !== $p['state'] ? new WP_Error( 'epso_approved', 'This post is already approved. Ask the school admin to move it back to drafts.', array( 'status' => 403 ) ) : null;
}
