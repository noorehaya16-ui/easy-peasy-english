<?php
/**
 * Website check: opens every public page of the sitemap the way Google sees it (logged out) and lists what is wrong.
 * It only reads. A run is done in small steps, from the open SEO page or, once a week, by the timer.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

const EPSEO_AT_ONCE = 4;

/** What we look for: title, why it matters, what to do, how serious (1 = first). */
function epseo_kinds() {
	return array(
		'broken'   => array( 'Pages That Do Not Open', 'Google cannot show a page that does not open.', 'Open the page yourself. If it is gone on purpose, send its address to another page in Old Addresses.', 1 ),
		'dead'     => array( 'Links That Go Nowhere', 'Visitors press the link and find nothing.', 'Send the address to the right page in Old Addresses.', 1 ),
		'noindex'  => array( 'Hidden Pages in the Sitemap', 'The sitemap asks Google to come, and the page asks Google to go away.', 'Decide if the page should be in Google, then change the Yoast setting of the page.', 1 ),
		'notitle'  => array( 'No Google Title', 'The title is the first thing people see in Google.', 'Write a title in Google Texts.', 1 ),
		'nodesc'   => array( 'No Google Description', 'Without a description, Google picks any sentence from the page.', 'Write a description in Google Texts.', 2 ),
		'sametitle' => array( 'Same Title on More Than One Page', 'Google cannot tell which page is the right answer.', 'Give each page its own title.', 2 ),
		'samedesc' => array( 'Same Description on More Than One Page', 'People cannot see the difference between the pages.', 'Give each page its own description.', 3 ),
		'h1'       => array( 'Main Heading Is Missing or Doubled', 'Every page needs exactly one main heading (H1).', 'In Elementor, click the biggest heading and set HTML Tag to H1. Set the others to H2.', 2 ),
		'longtitle' => array( 'Title Is Too Long', 'Google cuts titles after about 60 letters.', 'Make the title shorter.', 3 ),
		'longdesc' => array( 'Description Is Too Long', 'Google cuts descriptions after about 155 letters.', 'Make the description shorter.', 3 ),
		'lonely'   => array( 'No Other Page Links Here', 'Google and visitors find pages through links.', 'Add a link to this page from a page or blog on the same topic.', 2 ),
		'redirect' => array( 'Sitemap Has an Old Address', 'The page has moved, but the sitemap still has the old address.', 'Tell Claude. This is a setting.', 3 ),
		'alt'      => array( 'Pictures Without a Description', 'Google and blind visitors cannot see pictures. They read the alternative text.', 'In Media, open the picture and write one short sentence in Alternative Text.', 3 ),
		'schema'   => array( 'No Schema', 'Schema tells Google what kind of page it is.', 'Tell Claude. This is code.', 3 ),
		'image'    => array( 'No Sharing Picture', 'The link looks empty on WhatsApp and Facebook.', 'Set a Featured Image for the page.', 3 ),
		'slow'     => array( 'Slow Pages', 'The website needed more than 3 seconds to answer.', 'Press Check Now again later. If the page is slow every time, tell Claude.', 3 ),
	);
}

function epseo_host( $url ) { return preg_replace( '/^www\./', '', strtolower( (string) wp_parse_url( $url, PHP_URL_HOST ) ) ); }
function epseo_path( $url ) {
	$p = (string) wp_parse_url( $url, PHP_URL_PATH );
	$q = (string) wp_parse_url( $url, PHP_URL_QUERY );
	return ( '' === $p ? '/' : $p ) . ( '' === $q ? '' : '?' . $q );
}

/** Opens some addresses of this website at the same time. Returns address => array( code, body, seconds, where it moved ). */
function epseo_open( $urls, $head = false ) {
	$ask = array();
	foreach ( $urls as $u ) if ( epseo_host( $u ) === epseo_host( home_url() ) ) $ask[ $u ] = array( 'url' => $u, 'type' => $head ? 'HEAD' : 'GET', 'headers' => array( 'User-Agent' => 'EasyPeasySEO/' . EPSEO_VERSION ) );
	$out = array();
	if ( ! $ask ) return $out;
	$class = class_exists( '\WpOrg\Requests\Requests' ) ? '\WpOrg\Requests\Requests' : 'Requests';
	$took  = array();
	$start = microtime( true );
	$res   = $class::request_multiple( $ask, array( 'timeout' => 20, 'connect_timeout' => 10, 'follow_redirects' => false, 'verify' => ABSPATH . WPINC . '/certificates/ca-bundle.crt',
		'complete' => function ( $r, $id ) use ( &$took, $start ) { $took[ $id ] = microtime( true ) - $start; } ) );
	foreach ( $ask as $u => $x ) {
		$r = $res[ $u ] ?? null;
		$ok = is_object( $r ) && isset( $r->status_code ) && $r->status_code;
		$out[ $u ] = array( $ok ? (int) $r->status_code : 0, $ok ? (string) $r->body : '', round( $took[ $u ] ?? 0, 1 ), $ok ? (string) ( $r->headers['location'] ?? '' ) : '' );
	}
	return $out;
}

function epseo_first( $pattern, $html ) { return preg_match( $pattern, $html, $m ) ? trim( html_entity_decode( $m[1], ENT_QUOTES | ENT_HTML5, 'UTF-8' ) ) : ''; }
function epseo_plain( $html ) { return trim( preg_replace( '/\s+/u', ' ', html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ) ) ); }

/** What one page says about itself, and the pages it links to. */
function epseo_read( $url, $r ) {
	list( $code, $html, $sec ) = $r;
	$p = array( 'code' => $code, 'title' => '', 'desc' => '' );
	if ( 200 !== $code ) return array( $p, array() );
	$seen = (string) preg_replace( '#<(script|style|noscript|svg|template)\b.*?</\1>#is', ' ', $html );
	preg_match_all( '#<h1\b[^>]*>(.*?)</h1>#is', $seen, $h );
	preg_match_all( '#<img\b[^>]*>#i', $seen, $img );
	$noalt = 0;
	foreach ( $img[0] as $i ) if ( ! preg_match( '/\salt\s*=/i', $i ) ) $noalt++;
	$p = array(
		'code' => $code, 'sec' => $sec, 'title' => epseo_first( '#<title[^>]*>(.*?)</title>#is', $html ),
		'desc' => epseo_first( '#<meta\s+name=["\']description["\']\s+content="([^"]*)"#i', $html ),
		'noindex' => false !== stripos( epseo_first( '#<meta\s+name=["\']robots["\']\s+content=["\']([^"\']*)#i', $html ), 'noindex' ),
		'h1' => count( $h[0] ), 'schema' => false !== strpos( $html, 'application/ld+json' ), 'image' => (bool) preg_match( '#property=["\']og:image["\']#i', $html ), 'noalt' => $noalt,
	);
	$links = array();
	preg_match_all( '#<a\b[^>]*\shref=["\']([^"\']+)#i', $seen, $a );
	foreach ( $a[1] as $l ) {
		$l = explode( '#', html_entity_decode( trim( $l ), ENT_QUOTES, 'UTF-8' ) )[0];
		if ( '' === $l || '/' === $l[0] && '/' !== substr( $l, 1, 1 ) ) $l = '' === $l ? '' : home_url( $l );
		if ( ! preg_match( '#^https?://#i', $l ) || epseo_host( $l ) !== epseo_host( home_url() ) ) continue;
		if ( preg_match( '#/(wp-admin|wp-login|wp-json|feed)\b|[?&](add-to-cart|replytocom|action|_wpnonce)=|\.(jpe?g|png|webp|gif|svg|pdf|mp3|mp4|zip)$#i', $l ) ) continue;
		$links[ $l ] = 1;
	}
	unset( $links[ $url ] );
	return array( $p, array_keys( $links ) );
}

function epseo_sitemap() {
	$home = home_url( '/sitemap_index.xml' );
	$r    = epseo_open( array( $home ) );
	if ( empty( $r[ $home ] ) || 200 !== $r[ $home ][0] ) return new WP_Error( 'epseo_map', 'The sitemap of the website did not open. Is Yoast SEO active?', array( 'status' => 502 ) );
	preg_match_all( '#<loc>\s*(.*?)\s*</loc>#', $r[ $home ][1], $m );
	$urls = array();
	foreach ( array_chunk( $m[1], EPSEO_AT_ONCE ) as $part ) {
		foreach ( epseo_open( array_map( 'html_entity_decode', $part ) ) as $map ) {
			preg_match_all( '#<url>\s*<loc>\s*(.*?)\s*</loc>#s', $map[1], $x );
			foreach ( $x[1] as $u ) $urls[ html_entity_decode( $u ) ] = 1;
		}
	}
	return array_slice( array_keys( $urls ), 0, 1500 );
}

/** One small step of a run. Start with true. Returns the run. */
function epseo_step( $start = false ) {
	if ( get_transient( 'epseo_busy' ) ) return epseo_get( 'run' );
	set_transient( 'epseo_busy', 1, 60 );
	$run = epseo_get( 'run' );
	if ( ! $start && ! $run ) { delete_transient( 'epseo_busy' ); return $run; } // it has finished already
	if ( $start ) {
		$urls = epseo_sitemap();
		if ( is_wp_error( $urls ) ) { delete_transient( 'epseo_busy' ); return $urls; }
		$run = array( 'at' => time(), 'all' => count( $urls ), 'todo' => $urls, 'pages' => array(), 'links' => array(), 'test' => null, 'dead' => array() );
	} elseif ( $run['todo'] ) {
		$now = array_splice( $run['todo'], 0, EPSEO_AT_ONCE );
		foreach ( epseo_open( $now ) as $u => $r ) {
			list( $p, $links ) = epseo_read( $u, $r );
			$run['pages'][ $u ] = $p;
			foreach ( $links as $l ) {
				$was = $run['links'][ $l ] ?? array( 0, epseo_path( $u ) );
				$was[0]++;
				$run['links'][ $l ] = $was;
			}
		}
	} else {
		// The pages are done. Now the links that are not in the sitemap: do they open?
		if ( null === $run['test'] ) {
			$run['test'] = array();
			foreach ( $run['links'] as $l => $x ) if ( ! isset( $run['pages'][ $l ] ) && ! isset( $run['pages'][ trailingslashit( $l ) ] ) && false === strpos( $l, '?' ) ) $run['test'][] = $l;
			$run['test'] = array_slice( $run['test'], 0, 200 );
		}
		$now = array_splice( $run['test'], 0, EPSEO_AT_ONCE );
		foreach ( epseo_open( $now, true ) as $l => $r ) if ( in_array( $r[0], array( 404, 410 ), true ) ) $run['dead'][ epseo_path( $l ) ] = $run['links'][ $l ][1];
		if ( ! $run['test'] ) {
			$old = epseo_get( 'check' );
			$new = epseo_result( $run );
			if ( $old ) $new['before'] = array( 'at' => $old['at'], 'counts' => array_map( 'count', $old['found'] ) );
			epseo_set( 'check', $new );
			$run = array();
		}
	}
	epseo_set( 'run', $run );
	delete_transient( 'epseo_busy' );
	return $run;
}

/** Turns a finished run into the lists that the page shows. */
function epseo_result( $run ) {
	$found = array_fill_keys( array_keys( epseo_kinds() ), array() );
	$titles = $descs = array();
	foreach ( $run['pages'] as $u => $p ) {
		$w = epseo_path( $u );
		if ( $p['code'] >= 300 && $p['code'] < 400 ) { $found['redirect'][] = $w; continue; }
		if ( 200 !== $p['code'] ) { $found['broken'][] = $w; continue; }
		if ( $p['noindex'] ) $found['noindex'][] = $w;
		if ( '' === $p['title'] ) $found['notitle'][] = $w; else $titles[ mb_strtolower( $p['title'] ) ][] = $w;
		if ( '' === $p['desc'] ) $found['nodesc'][] = $w; else $descs[ mb_strtolower( $p['desc'] ) ][] = $w;
		if ( mb_strlen( $p['title'] ) > 65 ) $found['longtitle'][] = $w;
		if ( mb_strlen( $p['desc'] ) > 165 ) $found['longdesc'][] = $w;
		if ( 1 !== $p['h1'] ) $found['h1'][] = $w;
		if ( ! $p['schema'] ) $found['schema'][] = $w;
		if ( ! $p['image'] ) $found['image'][] = $w;
		if ( $p['noalt'] ) $found['alt'][] = $w;
		if ( $p['sec'] > 3 ) $found['slow'][] = $w;
		if ( '/' !== $w && ! isset( $run['links'][ $u ] ) && ! isset( $run['links'][ untrailingslashit( $u ) ] ) ) $found['lonely'][] = $w;
	}
	foreach ( $titles as $x ) if ( count( $x ) > 1 ) $found['sametitle'] = array_merge( $found['sametitle'], $x );
	foreach ( $descs as $x ) if ( count( $x ) > 1 ) $found['samedesc'] = array_merge( $found['samedesc'], $x );
	$found['dead'] = array_keys( $run['dead'] );
	$pages = array();
	foreach ( $run['pages'] as $u => $p ) $pages[ epseo_path( $u ) ] = array( $p['title'], $p['desc'] );
	return array( 'at' => time(), 'all' => count( $run['pages'] ), 'found' => array_filter( $found ), 'from' => $run['dead'], 'pages' => $pages );
}

add_action( 'epseo_weekly', function () { epseo_step( true ); wp_schedule_single_event( time() + 30, 'epseo_go_on' ); } );
/** The timer goes on for at most 40 seconds each time, so the website never waits for it. */
add_action( 'epseo_go_on', function () {
	$end = time() + 40;
	do { $run = epseo_step(); } while ( $run && ! is_wp_error( $run ) && time() < $end );
	if ( $run && ! is_wp_error( $run ) && ! wp_next_scheduled( 'epseo_go_on' ) ) wp_schedule_single_event( time() + 60, 'epseo_go_on' );
} );
