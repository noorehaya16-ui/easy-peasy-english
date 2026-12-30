<?php
/**
 * Google for the rest of the website. Works together with Yoast: text written by hand in Yoast always wins.
 *  - Urdu blogs say that they are in Urdu (before: English).
 *  - A page without a sharing picture gets the school's picture.
 *  - Pages and blog categories without a description get one.
 *  - Certificate addresses of students are not listed in the sitemap.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** Is the page that is shown now written in Urdu? */
function epe_is_urdu_page() {
	if ( is_admin() || ! did_action( 'wp' ) || is_feed() ) return false;
	if ( is_singular( 'post' ) ) return has_category( 'urdu', get_queried_object_id() );
	return is_category( 'urdu' ) || is_page( 'urdu-blogs' );
}

add_filter( 'language_attributes', function ( $out ) {
	return epe_is_urdu_page() ? preg_replace( '/\blang="[^"]*"/', 'lang="ur"', $out ) : $out;
}, 20 );
foreach ( array( 'wpseo_locale', 'wpseo_og_locale' ) as $epe_f ) {
	add_filter( $epe_f, function ( $l ) { return epe_is_urdu_page() ? 'ur_PK' : $l; }, 20 );
}
unset( $epe_f );
add_filter( 'wpseo_schema_piece_language', function ( $l ) { return epe_is_urdu_page() ? 'ur' : $l; }, 20 );

/** Only when the page has no picture of its own. */
add_filter( 'wpseo_add_opengraph_additional_images', function ( $images ) {
	if ( is_object( $images ) && method_exists( $images, 'add_image' ) && method_exists( $images, 'has_images' ) && ! $images->has_images() ) {
		$images->add_image( array( 'url' => EPE_URL . 'assets/share-school.jpg', 'width' => 1200, 'height' => 630, 'type' => 'image/jpeg', 'alt' => 'Easy Peasy English: Live Online English Classes' ) );
	}
	return $images;
}, 99 );

/** array( title or '', description ) for pages that have none in Yoast. */
function epe_site_seo_text() {
	if ( is_page() ) {
		$list = array(
			'take-a-tour'             => array( '', 'See how Easy Peasy English works: live online classes for kids and adults, the courses, the games and the practice between lessons.' ),
			'apply-for-a-certificate' => array( '', 'Students of Easy Peasy English can apply for their course certificate here. Choose the type of certificate and fill in the form.' ),
			'verify-a-certificate'    => array( '', 'Check an Easy Peasy English certificate online. Enter the certificate ID to see if the certificate is real.' ),
		);
		$slug = (string) get_post_field( 'post_name', get_queried_object_id() );
	} elseif ( is_category() ) {
		$list = array(
			'best-english-learning-courses' => array( 'How To Choose An English Course', 'Articles that help you choose an online English course: what to look for, what to ask, and how online classes work.' ),
			'english-learning-tips'         => array( 'English Learning Tips', 'Simple tips for learning English: speaking, grammar, vocabulary, writing and pronunciation, from Easy Peasy English.' ),
			'kids-english-courses'          => array( 'English For Kids: Tips For Parents', 'Articles for parents: how to choose an English course for your child and how to help your child learn English at home.' ),
			'urdu'                          => array( 'انگریزی سیکھنے کے بلاگز اردو میں', 'انگریزی سیکھنے کے آسان مشورے اردو میں: بول چال، گرامر، الفاظ، تلفظ اور بچوں کی انگریزی۔' ),
		);
		$q    = get_queried_object();
		$slug = $q instanceof WP_Term ? $q->slug : '';
	} else return null;
	return isset( $list[ $slug ] ) ? $list[ $slug ] : null;
}

function epe_site_seo_desc( $desc ) {
	if ( '' !== trim( (string) $desc ) ) return $desc;
	$t = epe_site_seo_text();
	return $t ? $t[1] : $desc;
}
add_filter( 'wpseo_metadesc', 'epe_site_seo_desc', 20 );
add_filter( 'wpseo_opengraph_desc', 'epe_site_seo_desc', 20 );

function epe_site_seo_title( $title ) {
	$t = is_category() ? epe_site_seo_text() : null;
	if ( ! $t || '' === $t[0] ) return $title;
	$m = get_option( 'wpseo_taxonomy_meta' );
	if ( is_array( $m ) && ! empty( $m['category'][ get_queried_object_id() ]['wpseo_title'] ) ) return $title;
	$page = max( 1, (int) get_query_var( 'paged' ) );
	return $t[0] . ( $page > 1 ? ' - ' . $page : '' ) . ' - ' . html_entity_decode( get_bloginfo( 'name' ), ENT_QUOTES, 'UTF-8' );
}
add_filter( 'wpseo_title', 'epe_site_seo_title', 20 );
add_filter( 'wpseo_opengraph_title', 'epe_site_seo_title', 20 );

/** The pages themselves stay as they are: a certificate link and the check page keep working. */
add_filter( 'wpseo_sitemap_entry', function ( $url ) {
	return is_array( $url ) && ! empty( $url['loc'] ) && false !== strpos( $url['loc'], '/accomplishments/verify/' ) ? false : $url;
}, 20 );

/** Google still shows the address of the old student portal, which is gone: send its visitors to the LMS login. */
add_action( 'template_redirect', function () {
	if ( ! is_404() ) return;
	$path = (string) wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '', PHP_URL_PATH ); // phpcs:ignore -- only compared
	if ( ! preg_match( '#/student-portal/?$#', $path ) ) return;
	$login = (int) get_option( 'epe_page_login' );
	$url   = $login ? get_permalink( $login ) : '';
	wp_safe_redirect( $url ? $url : home_url( '/lms-login/' ), 301 );
	exit;
}, 1 );
