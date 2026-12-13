<?php
/**
 * [easy_peasy_wordpower] - the whole app on one page (/wordpower).
 * The page itself has no words in it; the app asks the REST API after load,
 * so guests and search engines never get the word lists.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

add_shortcode( 'easy_peasy_wordpower', 'epw_shortcode' );

function epw_shortcode( $atts ) {
	$a = shortcode_atts( array( 'start' => '' ), $atts );
	do_action( 'litespeed_control_set_nocache', 'wordpower is personal' );
	wp_enqueue_style( 'epw', EPW_URL . 'assets/wordpower.css', array(), EPW_VERSION );
	wp_enqueue_style( 'epw-urdu', 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600&display=swap', array(), null );
	wp_enqueue_script( 'epw', EPW_URL . 'assets/wordpower.js', array(), EPW_VERSION, true );
	$s = epw_settings();
	wp_localize_script( 'epw', 'EPW_CFG', array(
		'rest'    => esc_url_raw( rest_url( 'epw/v1/' ) ),
		'nonce'   => is_user_logged_in() ? wp_create_nonce( 'wp_rest' ) : '',
		'premium' => esc_url_raw( $s['premium_url'] ),
		'lost'    => esc_url_raw( wp_lostpassword_url() ),
		'start'   => sanitize_key( $a['start'] ),
	) );
	return '<div id="epw-app" class="epw" data-v="' . esc_attr( EPW_VERSION ) . '"><div class="epw-loading">Loading WordPower...</div>'
		. '<noscript>Please turn on JavaScript to use WordPower.</noscript></div>'
		. '<p class="epw-credit">Word order by frequency: <a href="https://github.com/rspeer/wordfreq" rel="nofollow noopener" target="_blank">wordfreq</a> by Robyn Speer, CC BY-SA 4.0.</p>';
}
