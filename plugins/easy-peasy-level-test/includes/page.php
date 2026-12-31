<?php
/**
 * The page /level-test/. It is a normal WordPress page (menu, draft to hide it), shown full screen with its own design.
 * Nothing the visitor answers is saved or sent to the website.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** Makes the page once. A page the owner deletes for good is not made again. */
function eplt_create_page() {
	if ( get_option( 'eplt_page' ) ) return;
	$old = get_page_by_path( 'level-test' );
	$id  = $old ? $old->ID : wp_insert_post( array( 'post_title' => 'English Level Test', 'post_name' => 'level-test', 'post_content' => '[easy_peasy_level_test]', 'post_status' => 'publish', 'post_type' => 'page', 'comment_status' => 'closed' ) );
	if ( $id && ! is_wp_error( $id ) ) update_option( 'eplt_page', (int) $id );
}

/** Address of a page of the website if it is published, otherwise the Courses page (never a dead link). */
function eplt_link( $slug ) {
	$p = get_page_by_path( $slug );
	return $p && 'publish' === $p->post_status ? (string) get_permalink( $p ) : home_url( '/courses/' );
}

function eplt_html() {
	$self  = (string) get_permalink( (int) get_option( 'eplt_page' ) );
	$title = 'English Level Test: Find Your Level from A1 to C1 | Easy Peasy English';
	$desc  = 'Take our online English level test for children, teenagers and adults. See your level from Pre A1 to C1, review your mistakes and find the right course.';
	$courses = array();
	foreach ( array( 'pre' => 'pre-a1-course', 'a1' => 'a1-course', 'a2' => 'a2-course', 'basic' => 'basic-english-course', 'spoken' => 'spoken-english-course', 'business' => 'business-english-course', 'ielts' => 'ielts-preparation-course', 'one' => 'one-on-one-session' ) as $k => $slug ) $courses[ $k ] = eplt_link( $slug );
	$icon   = get_site_icon_url( 192 );
	$pic    = get_site_icon_url( 512 );
	$schema = array( '@context' => 'https://schema.org', '@type' => 'WebPage', 'name' => 'English Level Test', 'description' => $desc, 'url' => $self, 'inLanguage' => 'en', 'publisher' => array( '@type' => 'Organization', '@id' => home_url( '/' ) . '#organization', 'name' => 'Easy Peasy English', 'url' => home_url( '/' ) ) );
	$meta   = '<title>' . esc_html( $title ) . '</title>' . "\n"
		. '<meta name="description" content="' . esc_attr( $desc ) . '">' . "\n"
		. '<link rel="canonical" href="' . esc_url( $self ) . '">' . "\n"
		. '<meta property="og:title" content="' . esc_attr( $title ) . '"><meta property="og:description" content="' . esc_attr( $desc ) . '"><meta property="og:type" content="website"><meta property="og:url" content="' . esc_url( $self ) . '">' . "\n"
		. ( $pic ? '<meta property="og:image" content="' . esc_url( $pic ) . '">' . "\n" : '' )
		. ( $icon ? '<link rel="icon" href="' . esc_url( $icon ) . '">' . "\n" : '' )
		. '<meta name="robots" content="index, follow, max-image-preview:large">' . "\n"
		. '<script type="application/ld+json">' . wp_json_encode( $schema, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES ) . '</script>' . "\n"
		. ( function_exists( 'epe_google_tag_html' ) ? epe_google_tag_html() : '' );
	return strtr( (string) file_get_contents( EPLT_DIR . 'assets/page.html' ), array(
		'%%META%%'    => $meta,
		'%%A%%'       => esc_url( EPLT_URL . 'assets/' ),
		'%%V%%'       => EPLT_VERSION,
		'%%HOME%%'    => esc_url( home_url( '/' ) ),
		'%%COURSES%%' => esc_url( home_url( '/courses/' ) ),
		'%%ENROLL%%'  => esc_url( home_url( '/enroll/' ) ),
		'%%LINKS%%'   => wp_json_encode( $courses, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES ),
	) );
}

add_action( 'template_redirect', function () {
	$id = (int) get_option( 'eplt_page' );
	if ( ! $id || ! is_page( $id ) || is_feed() || post_password_required() || isset( $_GET['elementor-preview'] ) ) return;
	if ( function_exists( 'epe_no_optimise_now' ) ) epe_no_optimise_now(); // optimisers would delay the script
	header( 'Content-Type: text/html; charset=utf-8' );
	echo eplt_html(); // phpcs:ignore -- our own template, tokens escaped above
	exit;
}, 5 );

/** In any other page: a button that opens the test. */
add_shortcode( 'easy_peasy_level_test', function () {
	$id = (int) get_option( 'eplt_page' );
	return $id && 'publish' === get_post_status( $id ) ? '<p><a href="' . esc_url( get_permalink( $id ) ) . '">Take the English Level Test</a></p>' : '';
} );
