<?php
/** The page: /social-studio/ (admins and their team, never cached, not in search engines). */
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'admin_menu', 'epso_menu' );
function epso_menu() {
	add_menu_page( 'Social Studio', 'Social Studio', 'manage_options', 'epso-open', '__return_null', 'dashicons-share', 58 );
}
add_action( 'admin_init', 'epso_open' );
function epso_open() {
	if ( 'epso-open' === ( $_GET['page'] ?? '' ) && epso_can() ) { wp_safe_redirect( epso_studio_url() ); exit; }
}

/** A button in the black bar on top of the website, for the admin and the team only. It comes right after the name of the website: a full bar hides what is last. */
add_action( 'admin_bar_menu', 'epso_bar', 32 );
add_action( 'wp_head', 'epso_bar_css' );
add_action( 'admin_head', 'epso_bar_css' );
/** WordPress hides added buttons on phones; this one stays. */
function epso_bar_css() {
	if ( is_admin_bar_showing() && epso_can() ) echo '<style>#wpadminbar #wp-admin-bar-epso>.ab-item{background:#bc3265;color:#fff;font-weight:600}@media(max-width:782px){#wpadminbar li#wp-admin-bar-epso{display:block}#wpadminbar #wp-admin-bar-epso>.ab-item{padding:0 10px}}</style>';
}
function epso_bar( $bar ) {
	if ( ! epso_can() ) return;
	$n = epso_can_manage() ? epso_waiting() : 0;
	$bar->add_node( array( 'id' => 'epso', 'title' => 'Social Studio' . ( $n ? ' (' . $n . ')' : '' ), 'href' => epso_studio_url() ) );
}

/** The short address /studio/ goes to the studio, unless the website has its own page with this name. */
add_action( 'template_redirect', 'epso_short', 1 );
function epso_short() {
	if ( ! is_404() ) return;
	$path = trim( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ), '/' );
	$home = trim( (string) wp_parse_url( home_url(), PHP_URL_PATH ), '/' );
	if ( trim( $home . '/studio', '/' ) !== $path ) return;
	do_action( 'litespeed_control_set_nocache', 'social studio' );
	nocache_headers();
	wp_safe_redirect( epso_studio_url(), 302 );
	exit;
}

add_action( 'template_redirect', 'epso_page', 0 );
function epso_page() {
	$path = trim( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ), '/' );
	$home = trim( (string) wp_parse_url( home_url(), PHP_URL_PATH ), '/' );
	if ( trim( $home . '/social-studio', '/' ) !== $path ) return;
	if ( ! defined( 'DONOTCACHEPAGE' ) ) define( 'DONOTCACHEPAGE', true );
	do_action( 'litespeed_control_set_nocache', 'social studio' );
	nocache_headers();
	header( 'X-Robots-Tag: noindex, nofollow' );
	header( 'Referrer-Policy: same-origin' );
	header( 'X-Frame-Options: SAMEORIGIN' );
	if ( ! is_user_logged_in() ) { wp_safe_redirect( wp_login_url( epso_studio_url() ) ); exit; }
	if ( ! epso_can() ) wp_die( 'This page is only for the school admin and the social media team.', 'Social Studio', array( 'response' => 403 ) );

	if ( epso_is_owner() && ( isset( $_GET['code'], $_GET['state'] ) || isset( $_GET['error'] ) ) ) {
		$yt = 0 === strpos( sanitize_text_field( wp_unslash( $_GET['state'] ?? '' ) ), 'yt' );
		if ( isset( $_GET['code'] ) ) $ok = call_user_func( $yt ? 'epso_yt_finish' : 'epso_finish_login', sanitize_text_field( wp_unslash( $_GET['code'] ) ), sanitize_text_field( wp_unslash( $_GET['state'] ) ) );
		else $ok = new WP_Error( 'epso_no', ( $yt ? 'YouTube' : 'Facebook' ) . ' was not connected: the window was closed or permission was not given.' );
		set_transient( 'epso_note_' . get_current_user_id(), is_wp_error( $ok ) ? array( 'bad', $ok->get_error_message() ) : array( 'good', 'Connected.' ), 300 );
		wp_safe_redirect( epso_studio_url() . '#accounts' );
		exit;
	}
	status_header( 200 );
	$note = get_transient( 'epso_note_' . get_current_user_id() );
	delete_transient( 'epso_note_' . get_current_user_id() );
	$boot = array(
		'api' => esc_url_raw( rest_url() ), 'nonce' => wp_create_nonce( 'wp_rest' ), 'state' => epso_state(), 'note' => $note ?: null, 'admin' => admin_url(), 'out' => html_entity_decode( wp_logout_url( epso_studio_url() ) ), 'login' => epso_studio_url(),
		'assets' => EPSO_URL . 'assets/', 'days' => epso_days( 400 ), 'targets' => array_map( function ( $t ) { return $t[0]; }, epso_link_targets() ), 'home' => home_url( '/' ),
		'maxUpload' => wp_max_upload_size(), 'plan' => epso_plan_view(), 'ideas' => json_decode( file_get_contents( EPSO_DIR . 'data/ideas.json' ), true ),
		'site' => preg_replace( '/^www\./', '', (string) wp_parse_url( home_url(), PHP_URL_HOST ) ),
	);
	$v = EPSO_VERSION;
	header( 'Content-Type: text/html; charset=utf-8' );
	?><!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Social Studio | Easy Peasy English</title>
<link rel="manifest" href="<?php echo esc_url( EPSO_URL . "assets/app.json?v=$v" ); ?>"><meta name="theme-color" content="#682872">
<link rel="icon" href="<?php echo esc_url( EPSO_URL . 'assets/icon-192.png' ); ?>"><link rel="apple-touch-icon" href="<?php echo esc_url( EPSO_URL . 'assets/icon-192.png' ); ?>"><meta name="apple-mobile-web-app-title" content="Social Studio">
<link rel="stylesheet" href="<?php echo esc_url( EPSO_URL . "assets/studio.css?v=$v" ); ?>">
</head><body><div id="app"></div>
<script>window.EPSO=<?php echo wp_json_encode( $boot, JSON_HEX_TAG | JSON_HEX_AMP ); ?></script>
<script src="<?php echo esc_url( EPSO_URL . "assets/card.js?v=$v" ); ?>"></script>
<script src="<?php echo esc_url( EPSO_URL . "assets/reel.js?v=$v" ); ?>"></script>
<script src="<?php echo esc_url( EPSO_URL . "assets/more.js?v=$v" ); ?>"></script>
<script src="<?php echo esc_url( EPSO_URL . "assets/research.js?v=$v" ); ?>"></script>
<script src="<?php echo esc_url( EPSO_URL . "assets/studio.js?v=$v" ); ?>"></script>
</body></html><?php
	exit;
}
