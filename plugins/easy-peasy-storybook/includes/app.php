<?php
/**
 * The app page (/story-book/), drawn without the theme so nothing on the website can change it,
 * and everything that makes it an installable app: manifest, service worker, icons.
 * ?epsb=manifest | sw | session | img   (all under the app page address)
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epsb_is_app_request() {
	if ( is_admin() ) return false;
	$path = trailingslashit( (string) wp_parse_url( (string) ( $_SERVER['REQUEST_URI'] ?? '' ), PHP_URL_PATH ) );
	return $path === (string) wp_parse_url( epsb_app_url(), PHP_URL_PATH );
}

/** Caches and optimisers must leave the app alone. */
function epsb_no_optimise() {
	foreach ( array( 'LITESPEED_NO_OPTM', 'LITESPEED_NO_LAZY', 'LITESPEED_NO_PAGEOPTM', 'DONOTCACHEPAGE', 'DONOTMINIFY', 'DONOTCDN', 'DONOTROCKETOPTIMIZE' ) as $c ) if ( ! defined( $c ) ) define( $c, true );
	do_action( 'litespeed_control_set_nocache', 'Easy Peasy Story Book' );
	do_action( 'litespeed_disable_all', 'Easy Peasy Story Book' );
}

function epsb_files() {
	$js = array( 'stickers', 'cast', 'art', 'people3d', 'guide', 'tools', 'words', 'helper', 'urdu', 'store', 'book', 'covers', 'author', 'press', 'studio', 'app' );
	return array_merge( array( 'app.css' ), array_map( function ( $f ) { return $f . '.js'; }, $js ) );
}

function epsb_asset( $f ) { return EPSB_URL . 'assets/' . $f . '?v=' . EPSB_VERSION; }

add_action( 'init', function () {
	if ( is_admin() ) return;
	if ( epsb_is_app_request() ) epsb_no_optimise();
	if ( empty( $_GET['epsb'] ) || ! epsb_is_app_request() ) return;
	$what = sanitize_key( wp_unslash( $_GET['epsb'] ) );
	if ( 'img' === $what ) epsb_send_image( preg_replace( '/[^a-z0-9-]/', '', (string) wp_unslash( $_GET['i'] ?? '' ) ), preg_replace( '/[^A-Za-z0-9-]/', '', (string) wp_unslash( $_GET['t'] ?? '' ) ) );
	nocache_headers();
	header( 'X-LiteSpeed-Cache-Control: no-cache' );
	header( 'X-Robots-Tag: noindex' );
	if ( 'manifest' === $what ) {
		header( 'Content-Type: application/manifest+json; charset=utf-8' );
		echo wp_json_encode( epsb_manifest(), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
	} elseif ( 'sw' === $what ) {
		header( 'Content-Type: application/javascript; charset=utf-8' );
		echo epsb_sw_js(); // phpcs:ignore
	} elseif ( 'session' === $what ) {
		header( 'Content-Type: application/json; charset=utf-8' );
		echo wp_json_encode( epsb_session() );
	} else return;
	exit;
}, 5 );

/** Who is using the app. The page itself has nothing personal in it, so it can be kept on the phone. */
function epsb_session() {
	$u = wp_get_current_user(); $s = epsb_settings();
	return array(
		'user'     => $u->ID ? array( 'id' => $u->ID, 'name' => $u->display_name, 'staff' => epsb_is_staff( $u->ID ) ) + epsb_access( $u->ID ) : null,
		'nonce'    => $u->ID ? wp_create_nonce( 'wp_rest' ) : '',
		'free'     => (int) $s['free_pages'],
		'books'    => (int) $s['free_books'],
		'maxBooks' => EPSB_MAX_BOOKS,
		'max'      => EPSB_MAX_PAGES,
		'price'    => $s['price'],
		'whatsapp' => $s['whatsapp'],
	);
}

function epsb_manifest() {
	$url = epsb_app_url(); $path = (string) wp_parse_url( $url, PHP_URL_PATH ); $i = array();
	foreach ( array( array( 192, 'any' ), array( 512, 'any' ), array( 512, 'maskable' ) ) as $x ) {
		$i[] = array( 'src' => epsb_asset( 'icons/icon-' . ( 'maskable' === $x[1] ? 'maskable-' : '' ) . $x[0] . '.png' ), 'sizes' => $x[0] . 'x' . $x[0], 'type' => 'image/png', 'purpose' => $x[1] );
	}
	return array(
		'name' => 'Easy Peasy Story Book', 'short_name' => 'Story Book', 'description' => 'Write your own story book in English, step by step.',
		'id' => $path, 'start_url' => $path, 'scope' => $path, 'display' => 'standalone', 'orientation' => 'any', 'lang' => 'en',
		'background_color' => '#fdeef3', 'theme_color' => '#5b2a86', 'categories' => array( 'education', 'books' ), 'icons' => $i,
		'shortcuts' => array( array( 'name' => 'New Book', 'url' => $path . '#/new' ), array( 'name' => 'My Books', 'url' => $path ) ),
	);
}

/** Service worker: the app opens and works without internet. Personal data is never put in this cache. */
function epsb_sw_js() {
	$list = array_map( 'epsb_asset', array_merge( epsb_files(), array( 'dictionary.js', 'icons/icon-192.png' ) ) );
	foreach ( glob( EPSB_DIR . 'assets/fonts/*.woff2' ) as $f ) if ( false === strpos( $f, 'nastaliq' ) ) $list[] = EPSB_URL . 'assets/fonts/' . basename( $f );
	$path = (string) wp_parse_url( epsb_app_url(), PHP_URL_PATH );
	return 'var V=' . wp_json_encode( 'epsb-' . EPSB_VERSION ) . ',HOME=' . wp_json_encode( $path, JSON_UNESCAPED_SLASHES ) . ',BASE=' . wp_json_encode( EPSB_URL . 'assets/', JSON_UNESCAPED_SLASHES ) . ',FILES=' . wp_json_encode( $list, JSON_UNESCAPED_SLASHES ) . ";\n" . <<<'JS'
self.addEventListener('install', function (e) {
	e.waitUntil(caches.open(V).then(function (c) {
		return c.addAll(FILES.map(function (u) { return new Request(u, { cache: 'reload' }); })).then(function () {
			return fetch(HOME, { credentials: 'omit' }).then(function (r) { if (r.ok) return c.put(HOME, r); });
		});
	}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
	e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (n) { if (n.indexOf('epsb-') === 0 && n !== V) return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
	var r = e.request, u = new URL(r.url);
	if (r.method !== 'GET') return;
	if (r.mode === 'navigate') {
		if (u.pathname !== HOME || u.searchParams.get('epsb')) return;
		e.respondWith(fetch(r).then(function (res) {
			if (res.ok && !u.search) { var copy = res.clone(); caches.open(V).then(function (c) { c.put(HOME, copy); }); }
			return res;
		}).catch(function () { return caches.match(HOME); }));
		return;
	}
	if (r.url.indexOf(BASE) === 0) {
		e.respondWith(caches.match(r).then(function (hit) {
			return hit || fetch(r).then(function (res) { if (res.ok) { var copy = res.clone(); caches.open(V).then(function (c) { c.put(r, copy); }); } return res; });
		}));
	}
});
JS;
}

add_action( 'template_redirect', function () {
	$id = (int) get_option( 'epsb_page' );
	if ( ! $id || ! is_page( $id ) || post_password_required( $id ) ) return;
	if ( isset( $_GET['elementor-preview'] ) || isset( $_GET['preview'] ) ) return;
	epsb_no_optimise();
	epsb_render_app();
	exit;
}, 1 );

function epsb_render_app() {
	$url = epsb_app_url(); $title = 'Story Book Maker | Easy Peasy English';
	$desc = 'Write your own illustrated story book in English, step by step. Levels Pre A1 to C2, for children, teens and adults.';
	$cfg = array( 'home' => $url, 'rest' => esc_url_raw( rest_url( 'epsb/v1/' ) ), 'assets' => EPSB_URL . 'assets/', 'v' => EPSB_VERSION, 'site' => home_url( '/' ), 'lost' => wp_lostpassword_url( $url ) );
	status_header( 200 );
	header( 'Content-Type: text/html; charset=utf-8' );
	header( 'Cache-Control: no-cache' );
	header( 'X-LiteSpeed-Cache-Control: no-cache' );
	header( "Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' data: blob:; frame-ancestors 'self'; base-uri 'self'; form-action 'self'" );
	header( 'X-Content-Type-Options: nosniff' );
	header( 'Referrer-Policy: same-origin' );
	if ( ! empty( $_GET['read'] ) ) header( 'X-Robots-Tag: noindex' );
	?><!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<title><?php echo esc_html( $title ); ?></title>
<meta name="description" content="<?php echo esc_attr( $desc ); ?>">
<link rel="canonical" href="<?php echo esc_url( $url ); ?>">
<meta property="og:title" content="<?php echo esc_attr( $title ); ?>">
<meta property="og:description" content="<?php echo esc_attr( $desc ); ?>">
<meta property="og:image" content="<?php echo esc_url( epsb_asset( 'icons/icon-512.png' ) ); ?>">
<link rel="manifest" href="<?php echo esc_url( $url . '?epsb=manifest' ); ?>">
<link rel="icon" href="<?php echo esc_url( epsb_asset( 'icons/icon-192.png' ) ); ?>">
<link rel="apple-touch-icon" href="<?php echo esc_url( epsb_asset( 'icons/apple-touch-icon.png' ) ); ?>">
<meta name="theme-color" content="#5b2a86">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Story Book">
<link rel="stylesheet" href="<?php echo esc_url( epsb_asset( 'app.css' ) ); ?>">
</head>
<body>
<div id="app" data-cfg="<?php echo esc_attr( wp_json_encode( $cfg ) ); ?>"><div class="boot"><img src="<?php echo esc_url( epsb_asset( 'icons/icon-192.png' ) ); ?>" alt="" width="84" height="84"><p>Opening Your Story Books</p></div></div>
<noscript><p style="text-align:center;padding:40px">Please turn on JavaScript to write your story book.</p></noscript>
<?php foreach ( epsb_files() as $f ) if ( '.js' === substr( $f, -3 ) ) echo '<script src="' . esc_url( epsb_asset( $f ) ) . '" defer data-no-optimize="1" data-no-defer="1" data-cfasync="false"></script>' . "\n"; ?>
</body>
</html><?php
}

/** On any other page the shortcode shows a card with a button that opens the app. */
add_shortcode( 'easy_peasy_storybook', function () {
	return '<div style="max-width:520px;margin:20px auto;padding:26px;border-radius:20px;background:#fff;border:1px solid #efd6e1;text-align:center">'
		. '<img src="' . esc_url( epsb_asset( 'icons/icon-192.png' ) ) . '" width="84" height="84" alt="" style="border-radius:20px">'
		. '<h3 style="margin:12px 0 6px;color:#1f1534">Write Your Own Story Book</h3>'
		. '<p style="margin:0 0 16px;color:#5d5670">Choose your level, plan your story and write it page by page, with words and sentence ideas beside you.</p>'
		. '<a href="' . esc_url( epsb_app_url() ) . '" style="display:inline-block;background:#5b2a86;color:#fff;text-decoration:none;font-weight:700;padding:13px 26px;border-radius:14px">Open Story Book Maker</a></div>';
} );
