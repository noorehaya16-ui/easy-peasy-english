<?php
/**
 * Website font: "Plus Jakarta Sans" across the whole website (and the LMS), for a cleaner, premium look.
 * Nothing in Elementor is changed. Switch it off any time: WordPress admin → Easy Peasy LMS → Website font → Original.
 * Kept as they are: icons, Urdu text (right-to-left) and the children's game font.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_site_font() {
	$f = get_option( 'epe_site_font', 'jakarta' );
	return 'off' === $f ? 'off' : 'jakarta';
}

/** The website's own uploaded Jameel Noori Nastaleeq file (Elementor custom font "Urdu"); found once and remembered. */
function epe_urdu_font_url() {
	$url = (string) get_option( 'epe_urdu_font_url', '' );
	if ( $url ) return 'none' === $url ? '' : $url;
	global $wpdb;
	$url = (string) $wpdb->get_var( "SELECT guid FROM {$wpdb->posts} WHERE post_type = 'attachment' AND guid LIKE '%Jameel%Noori%' AND ( guid LIKE '%.ttf' OR guid LIKE '%.woff2' OR guid LIKE '%.woff' OR guid LIKE '%.otf' ) ORDER BY ID DESC LIMIT 1" );
	if ( ! $url ) {
		$up = wp_upload_dir();
		foreach ( (array) glob( $up['basedir'] . '/*/*/*Jameel*Noori*.{ttf,woff2,woff,otf}', GLOB_BRACE ) as $f ) { $url = $up['baseurl'] . substr( $f, strlen( $up['basedir'] ) ); break; }
	}
	$url = $url ? set_url_scheme( $url ) : '';
	update_option( 'epe_urdu_font_url', $url ? $url : 'none', false );
	return $url;
}

/** Urdu letters use Jameel Noori Nastaleeq everywhere (only downloaded on pages that have Urdu). */
function epe_urdu_font_face() {
	$url = epe_urdu_font_url();
	$src = $url ? "url('" . esc_url_raw( $url ) . "')" : "local('Jameel Noori Nastaleeq')";
	return "@font-face{font-family:'EPE Urdu';src:local('Jameel Noori Nastaleeq')," . $src . ";font-display:swap;unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF}"
		. '.epe-ur{line-height:1.9!important;letter-spacing:0!important;word-spacing:normal!important;overflow-wrap:break-word}';
}

function epe_site_font_css() {
	// Everything that has text, except icons, Urdu / right-to-left text and the kids' games (their own playful font).
	$keep = ':not(i):not(svg):not(path):not([class*="eicon"]):not([class*="fa-"]):not(.fa):not(.fas):not(.far):not(.fab):not([class*="dashicons"]):not([class*="icon"]:not([class*="icon-box"]):not([class*="icon-list-text"])):not(#wpadminbar):not(#wpadminbar *)'
		. ':not([dir="rtl"]):not([dir="rtl"] *):not([lang^="ur"]):not([lang^="ur"] *):not([lang^="ar"]):not([lang^="ar"] *)'
		. ':not(.epe-urdu):not(.epe-urdu *):not(.epe-games):not(.epe-games *):not([class*="epg-"]):not([class*="epg-"] *)';
	return 'body,body *' . $keep . '{font-family:"Plus Jakarta Sans","EPE Urdu","Jameel Noori Nastaleeq",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important}'
		. 'h1' . $keep . ',h2' . $keep . ',.elementor-heading-title' . $keep . '{letter-spacing:-0.02em}';
}

add_action( 'wp_enqueue_scripts', function () {
	if ( 'off' === epe_site_font() ) return;
	wp_enqueue_style( 'epe-site-font', 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&display=swap', array(), null );
	wp_add_inline_style( 'epe-site-font', epe_urdu_font_face() . epe_site_font_css() );
}, 999 );

/** Urdu lines written in Nastaleeq need more height; mark them (only on pages that have Urdu). */
add_action( 'wp_footer', function () {
	if ( 'off' === epe_site_font() ) return;
	echo '<script data-no-optimize="1">(function(){var R=/[\u0600-\u06FF]/g;function run(){document.querySelectorAll("h1,h2,h3,h4,h5,h6,p,li,blockquote,.elementor-button-text,.elementor-heading-title").forEach(function(e){if(e.closest(".epe-games,.epe-urdu"))return;var t=e.textContent||"",u=(t.match(R)||[]).length,l=(t.match(/[A-Za-z]/g)||[]).length;if(u>5&&u>l){var a=getComputedStyle(e).textAlign;e.classList.add("epe-ur");if(/^H[1-6]$/.test(e.tagName)||e.classList.contains("elementor-heading-title")){if(a==="end")e.style.textAlign="right";e.style.direction="rtl";e.style.paddingLeft=e.style.paddingRight="10px";e.style.boxSizing="border-box";}}});}if(!/[\u0600-\u06FF]/.test(document.body.textContent))return;run();})();</script>';
}, 99 );

add_filter( 'wp_resource_hints', function ( $urls, $type ) {
	if ( 'off' === epe_site_font() || 'preconnect' !== $type ) return $urls;
	$urls[] = 'https://fonts.googleapis.com';
	$urls[] = array( 'href' => 'https://fonts.gstatic.com', 'crossorigin' );
	return $urls;
}, 10, 2 );

/** Switch in WordPress admin → Easy Peasy LMS. */
add_action( 'admin_post_epe_site_font', function () {
	if ( ! current_user_can( 'manage_options' ) || ! check_admin_referer( 'epe_site_font' ) ) wp_die( 'Not allowed.' );
	update_option( 'epe_site_font', 'off' === sanitize_key( wp_unslash( $_POST['epe_site_font'] ?? '' ) ) ? 'off' : 'jakarta' );
	do_action( 'litespeed_purge_all' ); // show the change at once
	wp_safe_redirect( admin_url( 'admin.php?page=epe-lms&epe_font_saved=1' ) );
	exit;
} );

function epe_site_font_admin_box() {
	$f  = epe_site_font();
	$h  = '<div class="card" style="max-width:640px;margin-top:20px"><h2>Website font</h2>';
	$h .= isset( $_GET['epe_font_saved'] ) ? '<div class="notice notice-success inline"><p>Saved. The website cache was cleared.</p></div>' : '';
	$h .= '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '"><input type="hidden" name="action" value="epe_site_font">' . wp_nonce_field( 'epe_site_font', '_wpnonce', true, false );
	$h .= '<p><label><input type="radio" name="epe_site_font" value="jakarta"' . checked( $f, 'jakarta', false ) . '> <strong>Plus Jakarta Sans</strong> — new premium font (whole website + LMS)</label></p>';
	$h .= '<p><label><input type="radio" name="epe_site_font" value="off"' . checked( $f, 'off', false ) . '> <strong>Original</strong> — the fonts set in Elementor (Catamaran + Montserrat)</label></p>';
	$h .= '<p class="description">Icons, Urdu text and the children\'s game font are not changed.</p>';
	$h .= '<p><button class="button button-primary">Save font</button></p></form></div>';
	return $h;
}
