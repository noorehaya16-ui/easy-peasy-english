<?php
/**
 * Google for the course pages: Analytics code, click counting and course information (schema).
 *
 * New course pages need nothing extra:
 *  - a page in epe_course_page_list() gets all of it through epe_course_html();
 *  - an Elementor page already has the Analytics code from Site Kit, and the clicks are counted by the footer script here.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** The Google tag that is set up in Site Kit, or '' when there is none (or this visitor must not be counted). */
function epe_google_tag_id() {
	$s = get_option( 'googlesitekit_analytics-4_settings' );
	if ( ! is_array( $s ) || ( isset( $s['useSnippet'] ) && ! $s['useSnippet'] ) ) return '';
	if ( is_user_logged_in() && in_array( 'loggedinUsers', (array) ( isset( $s['trackingDisabled'] ) ? $s['trackingDisabled'] : array() ), true ) ) return '';
	foreach ( array( 'googleTagID', 'measurementID' ) as $k ) {
		if ( ! empty( $s[ $k ] ) && is_string( $s[ $k ] ) && preg_match( '/^(GT|G)-[A-Z0-9]+$/', $s[ $k ] ) ) return $s[ $k ];
	}
	return '';
}

/** Counts taps on WhatsApp and Enroll buttons. No phone number or message text is sent. */
function epe_click_script() {
	return '<script data-no-optimize="1" data-no-defer="1" data-cfasync="false">(function(){if(window.epeClicks)return;window.epeClicks=1;window.dataLayer=window.dataLayer||[];function g(){dataLayer.push(arguments)}'
		. 'document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;var u;try{u=new URL(a.href)}catch(x){return}'
		. 'var n=/(^|\.)(wa\.me|whatsapp\.com)$/.test(u.hostname)?"whatsapp_click":(u.hostname===location.hostname&&/^\/enroll\/?$/.test(u.pathname)?"enroll_click":"");'
		. 'if(n)g("event",n,{page_path:location.pathname,transport_type:"beacon"})},true)})();</script>' . "\n";
}

/** Analytics code for a page that is shown without the theme. */
function epe_google_tag_html() {
	$id = epe_google_tag_id();
	if ( '' === $id ) return '';
	return '<script async data-no-optimize="1" src="' . esc_url( 'https://www.googletagmanager.com/gtag/js?id=' . $id ) . '"></script>' . "\n"
		. '<script data-no-optimize="1" data-no-defer="1" data-cfasync="false">window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config",' . wp_json_encode( $id ) . ');</script>' . "\n"
		. epe_click_script();
}

/** Course information for Google. Prices are left out on purpose. */
function epe_course_schema( $name, $desc, $url, $pic, $ages = '', $is_course = true ) {
	$home   = home_url( '/' );
	$course = array(
		'@type'             => 'Course',
		'@id'               => $url . '#course',
		'name'              => $name,
		'description'       => $desc,
		'url'               => $url,
		'image'             => $pic,
		'inLanguage'        => 'en',
		'provider'          => array( '@type' => 'Organization', '@id' => $home . '#organization', 'name' => 'Easy Peasy English', 'url' => $home ),
		'hasCourseInstance' => array( '@type' => 'CourseInstance', 'courseMode' => 'Online' ),
	);
	if ( '' !== $ages ) $course['typicalAgeRange'] = $ages;
	if ( ! $is_course ) $course = array( '@type' => 'WebPage', '@id' => $url, 'url' => $url, 'name' => $name, 'description' => $desc, 'inLanguage' => 'en', 'publisher' => array( '@type' => 'Organization', '@id' => $home . '#organization', 'name' => 'Easy Peasy English', 'url' => $home ) );
	$crumbs = array();
	foreach ( array( array( 'Home', $home ), array( 'Courses', home_url( '/courses/' ) ), array( $name, $url ) ) as $i => $c ) {
		$crumbs[] = array( '@type' => 'ListItem', 'position' => $i + 1, 'name' => $c[0], 'item' => $c[1] );
	}
	$graph = array( '@context' => 'https://schema.org', '@graph' => array( $course, array( '@type' => 'BreadcrumbList', 'itemListElement' => $crumbs ) ) );
	return '<script type="application/ld+json">' . wp_json_encode( $graph, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES ) . '</script>' . "\n";
}

/** Every other public page of the website: count the same taps. Never in the portal. */
add_action( 'wp_footer', function () {
	if ( is_admin() || epe_request_is_lms_page() || '' === epe_google_tag_id() ) return;
	echo epe_click_script(); // phpcs:ignore -- fixed text
}, 99 );
