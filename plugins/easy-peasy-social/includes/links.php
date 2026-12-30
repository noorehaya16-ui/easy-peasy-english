<?php
/** Links that count their clicks (/go/...), and a small public page for the link in the Instagram bio (/links/). */
if ( ! defined( 'ABSPATH' ) ) exit;

function epso_link_targets() {
	return array(
		'whatsapp'  => array( 'WhatsApp', 'https://wa.me/923162138218?text=' . rawurlencode( 'Assalam o Alaikum, I want to know more about your English classes.' ) ),
		'enroll'    => array( 'Enroll Now', home_url( '/enroll/' ) ),
		'courses'   => array( 'Our Courses', home_url( '/courses/' ) ),
		'games'     => array( 'English Games', home_url( '/games/' ) ),
		'wordpower' => array( 'WordPower', home_url( '/wordpower/' ) ),
	);
}

function epso_go_url( $target, $source ) { return home_url( "/go/$target-$source/" ); }

/** Put counted links in place of the school's plain links. */
function epso_tracked( $text, $source ) {
	$host = preg_quote( preg_replace( '/^www\./', '', (string) wp_parse_url( home_url(), PHP_URL_HOST ) ), '#' );
	return preg_replace_callback( '#(?<![\w./-])(?:https?://)?(?:www\.)?' . $host . '/(enroll|courses|games|wordpower)/?(?![\w/-])#i', function ( $m ) use ( $source ) { return epso_go_url( strtolower( $m[1] ), $source ); }, $text );
}

add_action( 'template_redirect', 'epso_public', 0 );
function epso_public() {
	if ( ! is_404() ) return; // a real page with this address always wins
	$path = trim( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ), '/' );
	$home = trim( (string) wp_parse_url( home_url(), PHP_URL_PATH ), '/' );
	if ( $home && 0 === strpos( $path, $home . '/' ) ) $path = substr( $path, strlen( $home ) + 1 );
	if ( 'links' === $path ) epso_links_page();
	if ( ! preg_match( '#^go/([a-z]+)-([a-z0-9]{1,30})$#', $path, $m ) || ! isset( epso_link_targets()[ $m[1] ] ) ) return;
	epso_no_cache();
	epso_count_click( $m[1], $m[2] );
	wp_redirect( epso_link_targets()[ $m[1] ][1], 302, 'Easy Peasy Social' );
	exit;
}
function epso_no_cache() {
	if ( ! defined( 'DONOTCACHEPAGE' ) ) define( 'DONOTCACHEPAGE', true );
	do_action( 'litespeed_control_set_nocache', 'counted link' );
	nocache_headers();
	header( 'X-Robots-Tag: noindex, nofollow' );
}

/** Only a number per day is kept: no names, no addresses, no cookies. Known robots and link previews are not counted. */
function epso_count_click( $target, $source ) {
	$ua = (string) ( $_SERVER['HTTP_USER_AGENT'] ?? '' );
	if ( '' === $ua || preg_match( '/bot|crawl|spider|preview|externalhit|facebookcatalog|meta-external|whatsapp\/|curl|wget|python/i', $ua ) || 'GET' !== ( $_SERVER['REQUEST_METHOD'] ?? '' ) || epso_can() ) return;
	if ( preg_match( '/^(fb|ig|yt|dm)(\d+)$/', $source, $m ) ? ! epso_get( (int) $m[2] ) : ! in_array( $source, array( 'bio', 'dm', 'reply' ), true ) ) return; // no made-up sources
	global $wpdb;
	$t   = $wpdb->prefix . 'epso_clicks';
	$key = array( wp_date( 'Y-m-d' ), $target, $source );
	$wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO $t (day, target, source, n) VALUES (%s, %s, %s, 0)", $key ) );
	$wpdb->query( $wpdb->prepare( "UPDATE $t SET n = n + 1 WHERE day = %s AND target = %s AND source = %s", $key ) );
}

function epso_clicks( $days = 30 ) {
	global $wpdb;
	return array_map( function ( $r ) { $r['n'] = (int) $r['n']; return $r; }, (array) $wpdb->get_results( $wpdb->prepare(
		"SELECT target, source, SUM(n) AS n FROM {$wpdb->prefix}epso_clicks WHERE day >= %s GROUP BY target, source", wp_date( 'Y-m-d', time() - $days * DAY_IN_SECONDS )
	), ARRAY_A ) );
}

function epso_links_page() {
	epso_no_cache();
	status_header( 200 );
	header( 'Content-Type: text/html; charset=utf-8' );
	$css  = EPSO_URL . 'assets/fonts/';
	$post = get_posts( array( 'posts_per_page' => 1 ) );
	$rows = array( 'whatsapp' => 'Ask About Classes', 'enroll' => 'Join The School', 'courses' => 'For Kids, Teens And Adults', 'games' => 'Practise With Games', 'wordpower' => 'Learn New Words Every Day' );
	?><!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Easy Peasy English | Links</title>
<meta name="description" content="Easy Peasy English: live online English classes, games and WordPower.">
<style>@font-face{font-family:H;src:url(<?php echo esc_url( $css . 'fredoka.woff2' ); ?>) format("woff2");font-weight:300 700;font-display:swap}@font-face{font-family:B;src:url(<?php echo esc_url( $css . 'nunito.woff2' ); ?>) format("woff2");font-weight:200 1000;font-display:swap}
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#682872;color:#fff;font:600 17px/1.45 B,sans-serif;padding:44px 18px}main{max-width:460px;margin:auto;display:grid;gap:14px;text-align:center}
h1{font:600 34px/1.15 H,sans-serif;margin:0}p{margin:0 0 12px;color:#f6dcea}a{display:block;background:#fff;color:#4a1a52;text-decoration:none;border-radius:20px;padding:15px 18px}a strong{display:block;font:600 20px/1.25 H,sans-serif;color:#bc3265}a:hover,a:focus-visible{background:#fbe3ec;outline:3px solid #fff;outline-offset:2px}</style></head>
<body><main><h1>Easy Peasy English</h1><p>Learn &amp; Have Fun. Live online English classes for kids, teens and adults.</p>
<?php foreach ( $rows as $k => $sub ) : ?><a href="<?php echo esc_url( epso_go_url( $k, 'bio' ) ); ?>"><strong><?php echo esc_html( epso_link_targets()[ $k ][0] ); ?></strong><?php echo esc_html( $sub ); ?></a>
<?php endforeach; if ( $post ) : ?><a href="<?php echo esc_url( get_permalink( $post[0] ) ); ?>"><strong>New On The Blog</strong><?php echo esc_html( get_the_title( $post[0] ) ); ?></a><?php endif; ?>
</main></body></html><?php
	exit;
}
