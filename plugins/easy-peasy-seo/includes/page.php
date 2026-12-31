<?php
/** The page /social-studio/seo/, and its button inside the Social Studio. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epseo_url() { return home_url( '/social-studio/seo/' ); }
function epseo_here() {
	$path = trim( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ), '/' ); // phpcs:ignore -- only compared
	$home = trim( (string) wp_parse_url( home_url(), PHP_URL_PATH ), '/' );
	return '' === $home ? $path : ltrim( substr( $path, strlen( $home ) ), '/' );
}

/** An "SEO" button in the menu of the studio. The studio itself is not changed. */
add_action( 'template_redirect', function () {
	if ( 'social-studio' !== epseo_here() || ! epseo_owner() ) return;
	ob_start( function ( $html ) {
		$tag = '<script src="' . esc_url( EPSEO_URL . 'assets/tab.js?v=' . EPSEO_VERSION ) . '" data-to="' . esc_url( epseo_url() ) . '"></script>';
		$at  = strripos( $html, '</body>' );
		return false === $at ? $html : substr_replace( $html, $tag, $at, 0 );
	} );
}, -5 );

add_action( 'template_redirect', function () {
	if ( 'social-studio/seo' !== epseo_here() ) return;
	if ( ! defined( 'DONOTCACHEPAGE' ) ) define( 'DONOTCACHEPAGE', true );
	do_action( 'litespeed_control_set_nocache', 'seo studio' );
	nocache_headers();
	header( 'X-Robots-Tag: noindex, nofollow' );
	header( 'X-Frame-Options: SAMEORIGIN' );
	if ( ! is_user_logged_in() ) { wp_safe_redirect( wp_login_url( epseo_url() ) ); exit; }
	if ( ! epseo_owner() ) wp_die( 'This page is only for the school admin.', 'SEO', array( 'response' => 403 ) );
	status_header( 200 );
	header( 'Content-Type: text/html; charset=utf-8' );
	$v    = EPSEO_VERSION;
	$boot = array( 'api' => esc_url_raw( rest_url( 'epseo/v1' ) ), 'nonce' => wp_create_nonce( 'wp_rest' ), 'state' => epseo_state(), 'kinds' => epseo_kinds(), 'plan' => json_decode( (string) file_get_contents( EPSEO_DIR . 'data/plan.json' ), true ),
		'home' => untrailingslashit( home_url() ), 'studio' => home_url( '/social-studio/' ), 'kit' => admin_url( 'admin.php?page=googlesitekit-dashboard' ) );
	?><!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>SEO | Social Studio</title>
<link rel="stylesheet" href="<?php echo esc_url( EPSEO_URL . "assets/seo.css?v=$v" ); ?>">
</head><body><div id="app"></div>
<script>window.EPSEO=<?php echo wp_json_encode( $boot, JSON_HEX_TAG | JSON_HEX_AMP ); ?></script>
<script src="<?php echo esc_url( EPSEO_URL . "assets/seo.js?v=$v" ); ?>"></script>
</body></html><?php
	exit;
}, 0 );
