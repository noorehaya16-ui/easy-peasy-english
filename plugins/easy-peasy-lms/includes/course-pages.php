<?php
/**
 * Course content pages: Pre A1, A1 and A2 for parents, IELTS, and a page for Karachi, each with its own address.
 * Peasy (the 3D guide) stands at the side of a page once all her lines for it have a recorded voice.
 *
 * The pages are normal WordPress pages (so they can go in the menu, or be set to draft to hide them),
 * but they are shown full screen with their own design, without the theme.
 * The HTML in data/course/ and the files in assets/course/ are made by content/course-page/build.py.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/**
 * Key => title, address, Google title, Google description, ages, sharing picture, fonts to load first (the last two only when they differ from the kids pages).
 * A new course goes here (and in build.py): its page, Analytics code, click counting and course information then come by themselves.
 */
function epe_course_page_list() {
	return array(
		'pre-a1' => array( 'Pre A1 Course', 'pre-a1-course', 'Pre A1 English And Phonics For Ages 3 To 5', 'See the full 12-week Pre A1 course content for ages 3 to 5: phonics, first words and speaking, week by week, in live online classes.', '3-5' ),
		'a1'     => array( 'A1 Course', 'a1-course', 'A1 English Course For Ages 6 To 9', 'See the full 2-month A1 course content for ages 6 to 9: speaking, reading, writing and grammar, week by week, in live online classes.', '6-9' ),
		'a2'     => array( 'A2 Course', 'a2-course', 'A2 English Fluency Course For Ages 10 To 13', 'See the full 8-week A2 course content for ages 10 to 13: fluency, tenses, creative writing and speeches, week by week, in live online classes.', '10-13' ),
		'ielts'  => array( 'IELTS Preparation Course', 'ielts-preparation-course', 'One-On-One IELTS Preparation Course Online', 'A 6-week one-on-one online IELTS preparation course for the Academic and General Training tests, with a weekly plan and a band score calculator.', '', 'ielts/share.jpg', array( 'ielts/figtree.woff2' ) ),
		// Not a course: a page for people who search for classes in Karachi (Search Console, Dec 2026). 'type' page = no Course information for Google.
		'karachi' => array( 'Online English Classes In Karachi', 'online-english-classes-karachi', 'Online English Speaking Classes In Karachi', 'Live online English classes for learners in Karachi: Spoken, Basic and Business English, IELTS and kids courses. Learn with a teacher from home.', '', 'share-school.jpg', array( 'ielts/figtree.woff2' ), 'type' => 'page', 'wa' => 'Assalam o Alaikum! I live in Karachi and I want to book a trial class.' ),
	);
}

/** Makes each page once. A page the owner deletes for good is not made again. */
function epe_create_course_pages() {
	$ids = (array) get_option( 'epe_course_pages', array() );
	foreach ( epe_course_page_list() as $key => $p ) {
		if ( ! empty( $ids[ $key ] ) ) continue;
		$code = '[epe_course level="' . $key . '"]';
		$old  = get_page_by_path( $p[1] );
		if ( $old && false !== strpos( $old->post_content, $code ) ) {
			$ids[ $key ] = (int) $old->ID;
			continue;
		}
		$id = wp_insert_post( array( 'post_title' => $p[0], 'post_name' => $p[1], 'post_content' => $code, 'post_status' => 'publish', 'post_type' => 'page', 'comment_status' => 'closed' ) );
		if ( $id && ! is_wp_error( $id ) ) $ids[ $key ] = (int) $id;
	}
	update_option( 'epe_course_pages', $ids );
}

/** Address of a course page, or '' when it is not published. */
function epe_course_url( $key ) {
	$ids = (array) get_option( 'epe_course_pages', array() );
	$id  = isset( $ids[ $key ] ) ? (int) $ids[ $key ] : 0;
	return $id && 'publish' === get_post_status( $id ) ? (string) get_permalink( $id ) : '';
}

/** The whole page as HTML, or '' for an unknown level. */
function epe_course_html( $key ) {
	$list = epe_course_page_list();
	$file = EPE_DIR . 'data/course/' . $key . '.php';
	if ( ! isset( $list[ $key ] ) || ! is_readable( $file ) ) return '';
	ob_start();
	include $file;
	$html  = (string) ob_get_clean();
	$login = (int) get_option( 'epe_page_login' );
	$home  = home_url( '/' );
	$other = function ( $k ) use ( $home ) { $u = epe_course_url( $k ); return esc_url( $u ? $u : $home ); };
	$title = $list[ $key ][2] . ' | Easy Peasy English';
	$self  = epe_course_url( $key );
	$pic   = EPE_URL . 'assets/' . ( 'share-school.jpg' === ( isset( $list[ $key ][5] ) ? $list[ $key ][5] : '' ) ? 'share-school.jpg' : 'course/' . ( empty( $list[ $key ][5] ) ? 'posters/' . ( 'pre-a1' === $key ? 'pre' : $key ) . '-01.webp' : $list[ $key ][5] ) );
	$wa    = isset( $list[ $key ]['wa'] ) ? $list[ $key ]['wa'] : 'Assalam o Alaikum! I want to book a trial class for the ' . $list[ $key ][0] . '.';
	$meta  = '<title>' . esc_html( $title ) . '</title>' . "\n"
		. '<meta name="description" content="' . esc_attr( $list[ $key ][3] ) . '">' . "\n"
		. ( $self ? '<link rel="canonical" href="' . esc_url( $self ) . '">' . "\n" : '' )
		. '<meta property="og:title" content="' . esc_attr( $title ) . '"><meta property="og:description" content="' . esc_attr( $list[ $key ][3] ) . '"><meta property="og:type" content="website"><meta property="og:image" content="' . esc_url( $pic ) . '">' . "\n"
		. ( function_exists( 'get_site_icon_url' ) && get_site_icon_url( 192 ) ? '<link rel="icon" href="' . esc_url( get_site_icon_url( 192 ) ) . '">' . "\n" : '' )
		. '<meta name="robots" content="index, follow, max-image-preview:large">' . "\n"
		. ( $self ? epe_course_schema( $list[ $key ][2], $list[ $key ][3], $self, $pic, isset( $list[ $key ][4] ) ? $list[ $key ][4] : '', ! isset( $list[ $key ]['type'] ) ) : '' )
		. epe_google_tag_html();
	// Fonts first, so the headings do not jump when the font arrives.
	foreach ( empty( $list[ $key ][6] ) ? array( 'baloo-500.woff2', 'baloo-700.woff2', 'baloo-800.woff2' ) : $list[ $key ][6] as $w ) $meta .= '<link rel="preload" as="font" type="font/woff2" crossorigin href="' . esc_url( EPE_URL . 'assets/course/' . $w ) . '">' . "\n";
	return ltrim( strtr( $html, array(
		'%%META%%'   => $meta,
		'%%A%%'      => esc_url( EPE_URL . 'assets/course/' ),
		'%%HOME%%'   => esc_url( $home ),
		'%%ENROLL%%' => esc_url( home_url( '/enroll/' ) ),
		'%%LOGIN%%'  => esc_url( $login ? get_permalink( $login ) : home_url( '/lms-login/' ) ),
		'%%SITE%%'   => esc_url( $home ),
		'%%WA%%'     => esc_url( 'https://wa.me/923162138218?text=' . rawurlencode( $wa ) ),
		'%%PRE%%'    => $other( 'pre-a1' ),
		'%%A1%%'     => $other( 'a1' ),
		'%%A2%%'     => $other( 'a2' ),
		'%%IELTS%%'  => $other( 'ielts' ),
	) ) );
}

/** Show a course page full screen, without the theme. */
add_action( 'template_redirect', function () {
	if ( ! is_page() || is_feed() || post_password_required() ) return;
	$key = array_search( (int) get_queried_object_id(), array_map( 'intval', (array) get_option( 'epe_course_pages', array() ) ), true );
	if ( false === $key ) return;
	if ( isset( $_GET['elementor-preview'] ) ) return;
	$html = epe_course_html( $key );
	if ( '' === $html ) return;
	epe_no_optimise_now(); // optimisers would delay the script that draws the page
	header( 'Content-Type: text/html; charset=utf-8' );
	echo $html; // phpcs:ignore -- our own template, tokens escaped above
	exit;
}, 5 );

/** If the shortcode is put inside another page: a button that opens the course page. */
add_shortcode( 'epe_course', function ( $atts ) {
	$key  = is_array( $atts ) && isset( $atts['level'] ) ? sanitize_key( $atts['level'] ) : '';
	$list = epe_course_page_list();
	$url  = isset( $list[ $key ] ) ? epe_course_url( $key ) : '';
	return $url ? '<p><a href="' . esc_url( $url ) . '">' . esc_html( 'See The ' . $list[ $key ][0] ) . '</a></p>' : '';
} );
