<?php
/**
 * Always-current copyright year in the website footer.
 * The Elementor footer says "Copyrights © 2024 Easy Peasy English…". Instead of editing it every year,
 * we change only that line, as the page is shown: the year becomes the current year.
 * Nothing in Elementor or the database is changed; switching the plugin off shows the original text again.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_fix_copyright_year( $html ) {
	// Only touch text that really has the copyright line; everything else is returned exactly as it came.
	if ( ! is_string( $html ) || false === stripos( $html, 'Copyright' ) || false === stripos( $html, 'Easy Peasy' ) ) return $html;
	$year = wp_date( 'Y' );
	// "Copyrights © 2024 Easy Peasy English" → "Copyright © <this year> Easy Peasy English".
	// No /u flag: a cut-off Urdu letter in a blog excerpt must never make the whole widget disappear.
	$out = preg_replace(
		'/\bCopyrights?(\s*(?:\xC2\xA9|&copy;|&#169;|\(c\))\s*)(?:19|20)\d\d(\s*(?:<[^>]{0,80}>\s*){0,3}Easy\s+Peasy)/i',
		'Copyright${1}' . $year . '${2}',
		$html
	);
	return is_string( $out ) ? $out : $html; // on any error show the original
}
// Elementor Theme Builder parts (header/footer) and pages.
add_filter( 'elementor/frontend/the_content', 'epe_fix_copyright_year', 99 );
add_filter( 'elementor/widget/render_content', 'epe_fix_copyright_year', 99 );

/** [epe_year] shortcode — prints the current year anywhere. */
add_shortcode( 'epe_year', function () { return esc_html( wp_date( 'Y' ) ); } );
