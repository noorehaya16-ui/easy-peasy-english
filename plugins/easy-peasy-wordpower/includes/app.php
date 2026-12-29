<?php
/**
 * Phone app (installable web app). Easy Peasy WordPower can be added to a phone's home screen
 * and opens full screen with its own icon. Nothing is stored on the phone: every screen comes
 * fresh from the website, so new content needs no app update.
 * It lives only under /wordpower/, so it never touches the LMS app or the rest of the website.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** Path of the page the app opens (always starts with the scope below). */
function epw_app_start() { return (string) apply_filters( 'epw_app_start', (string) wp_parse_url( home_url( '/wordpower/' ), PHP_URL_PATH ) ); }
function epw_app_scope() { return (string) apply_filters( 'epw_app_scope', (string) wp_parse_url( home_url( '/wordpower/' ), PHP_URL_PATH ) ); }
function epw_app_link( $what ) { return add_query_arg( 'epw_app', $what, home_url( '/' ) ); }
function epw_app_icon( $file ) { return EPW_URL . 'assets/app/' . $file . '.png?v=' . EPW_VERSION; }

/** True on the pages that belong to the app. */
function epw_app_here() {
	static $yes = null;
	if ( null !== $yes ) return $yes;
	if ( is_admin() || is_404() || is_feed() || ! did_action( 'wp' ) ) return false;
	$path = isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_parse_url( esc_url_raw( wp_unslash( $_SERVER['REQUEST_URI'] ) ), PHP_URL_PATH ) : '';
	$post = is_singular() ? get_queried_object() : null;
	$yes  = 0 === strpos( $path, epw_app_scope() ) && ( $post instanceof WP_Post && has_shortcode( $post->post_content, 'easy_peasy_wordpower' ) );
	return $yes;
}

function epw_app_manifest() {
	return array(
		'name'             => 'Easy Peasy WordPower',
		'short_name'       => 'WordPower',
		'description'      => 'Learn English words with Urdu meanings, pictures, practice and tests.',
		'id'               => epw_app_start(),
		'start_url'        => epw_app_start(),
		'scope'            => epw_app_scope(),
		'display'          => 'standalone',
		'orientation'      => 'any',
		'lang'             => 'en',
		'background_color' => '#fdeaf1',
		'theme_color'      => '#682872',
		'icons'            => array(
			array( 'src' => epw_app_icon( 'icon-192' ), 'sizes' => '192x192', 'type' => 'image/png', 'purpose' => 'any' ),
			array( 'src' => epw_app_icon( 'icon-512' ), 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'any' ),
			array( 'src' => epw_app_icon( 'icon-maskable-512' ), 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'maskable' ),
		),
	);
}

/** Stores no pages or files. It only shows a friendly screen when the phone has no internet. */
function epw_app_sw_js() {
	$off = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Easy Peasy WordPower</title>'
		. '<body style="font-family:system-ui,sans-serif;text-align:center;padding:80px 20px;background:#fdeaf1;color:#3f1d5c"><h2>No Internet</h2>'
		. '<p>Please check your internet connection and try again.</p><p lang="ur" dir="rtl">براہ کرم اپنا انٹرنیٹ چیک کریں اور دوبارہ کوشش کریں۔</p>'
		. '<button onclick="location.reload()" style="background:#682872;color:#fff;border:0;border-radius:999px;padding:14px 28px;font-size:17px">Try Again</button></body></html>';
	return "self.addEventListener('install',function(){self.skipWaiting();});\n"
		. "self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});\n"
		. 'var OFF=' . wp_json_encode( $off ) . ";\n"
		. "self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||r.mode!=='navigate')return;\n"
		. "e.respondWith(fetch(r).catch(function(){return new Response(OFF,{headers:{'Content-Type':'text/html; charset=utf-8'}});}));});\n";
}

add_action( 'init', function () {
	if ( empty( $_GET['epw_app'] ) || ! is_string( $_GET['epw_app'] ) || is_admin() ) return;
	$what = sanitize_key( wp_unslash( $_GET['epw_app'] ) );
	if ( ! in_array( $what, array( 'manifest', 'sw' ), true ) ) return;
	nocache_headers();
	header( 'X-LiteSpeed-Cache-Control: no-cache' );
	header( 'X-Robots-Tag: noindex' );
	if ( 'manifest' === $what ) {
		header( 'Content-Type: application/manifest+json; charset=utf-8' );
		echo wp_json_encode( epw_app_manifest(), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
	} else {
		header( 'Content-Type: application/javascript; charset=utf-8' );
		header( 'Service-Worker-Allowed: ' . epw_app_scope() );
		echo epw_app_sw_js(); // phpcs:ignore
	}
	exit;
}, 1 );

/* On app pages the iPhone icon is the app's own icon, not the website logo. */
add_filter( 'site_icon_meta_tags', function ( $tags ) {
	if ( ! epw_app_here() ) return $tags;
	return array_filter( (array) $tags, function ( $t ) { return false === strpos( $t, 'apple-touch-icon' ); } );
} );

add_action( 'wp_head', function () {
	if ( ! epw_app_here() ) return;
	echo "\n" . '<link rel="manifest" href="' . esc_url( epw_app_link( 'manifest' ) ) . '">' . "\n";
	echo '<link rel="apple-touch-icon" href="' . esc_url( epw_app_icon( 'apple-touch-icon' ) ) . '">' . "\n";
	echo '<meta name="theme-color" content="#682872">' . "\n";
	echo '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">' . "\n";
	echo '<meta name="apple-mobile-web-app-title" content="WordPower">' . "\n";
	?>
<style id="epw-app-css">
.epw-inst[hidden],.epw-appbar{display:none!important}
.epw-inst{display:flex;flex-wrap:wrap;align-items:center;gap:12px;box-sizing:border-box;max-width:680px;margin:0 auto 18px;padding:12px 14px;background:#fff;border-radius:22px;box-shadow:0 6px 18px rgba(104,40,114,.16);color:#3f1d5c;font-family:inherit;text-align:left}
.epw-inst img{width:48px;height:48px;border-radius:12px;flex:none;margin:0}
.epw-inst-t{flex:1 1 calc(100% - 60px);min-width:0;font-size:14px;line-height:1.4}.epw-inst-t b{display:block;font-size:16px}
body .epw-inst .epw-inst-b,body .epw-inst .epw-inst-b:is(:hover,:focus,:active){background:#682872!important;color:#fff!important;border:0!important;border-radius:999px!important;padding:11px 18px!important;font-size:15px!important;font-weight:700!important;line-height:1.2!important;width:auto!important}
body .epw-inst .epw-inst-x,body .epw-inst .epw-inst-x:is(:hover,:focus,:active){background:#f8e3ec!important;color:#682872!important;border:0!important;border-radius:999px!important;padding:11px 14px!important;font-size:14px!important;font-weight:600!important;line-height:1.2!important;width:auto!important}
@media(min-width:600px){.epw-inst-t{flex:1 1 150px}}
.epw-inst-how{flex:1 0 100%;font-size:14px;line-height:1.6;border-top:1px solid #f3d3e0;padding-top:10px}.epw-inst-how[hidden]{display:none}
.epw-inst-how ol{margin:0 0 6px;padding-left:20px}.epw-inst-how p{margin:0;font-size:15px;line-height:2.1}
.epw-isapp .elementor-location-header,.epw-isapp .elementor-location-footer,.epw-isapp #site-header,.epw-isapp #site-footer{display:none!important}
.epw-isapp .epw-appbar{display:flex!important;align-items:center;justify-content:space-between;gap:10px;position:sticky;top:0;z-index:50;background:#682872;color:#fff;padding:12px 16px;padding-top:max(12px,env(safe-area-inset-top));font-weight:700}
.epw-appbar a,.epw-appbar a:is(:hover,:focus,:active,:visited){color:#682872;background:#fff;text-decoration:none;border-radius:999px;padding:7px 14px;font-size:14px}
</style>
<script data-no-optimize="1" data-no-defer="1">if((window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true)document.documentElement.classList.add('epw-isapp');</script>
	<?php
}, 3 );

/** "Install The App" card. Hidden inside the app, and for 7 days after "Not Now". */
add_action( 'wp_footer', function () {
	if ( ! epw_app_here() ) return;
	?>
<div class="epw-inst" id="epw-inst" hidden>
	<img src="<?php echo esc_url( epw_app_icon( 'icon-192' ) ); ?>" alt="" width="48" height="48">
	<div class="epw-inst-t"><b>WordPower App</b>Put it on your phone and open it in one tap.</div>
	<button type="button" class="epw-inst-b">Install App</button>
	<button type="button" class="epw-inst-x">Not Now</button>
	<div class="epw-inst-how" hidden></div>
</div>
<script data-no-optimize="1" data-no-defer="1">
(function(){
	var sw=<?php echo wp_json_encode( epw_app_link( 'sw' ) ); ?>,scope=<?php echo wp_json_encode( epw_app_scope() ); ?>;
	if('serviceWorker' in navigator)window.addEventListener('load',function(){navigator.serviceWorker.register(sw,{scope:scope}).catch(function(){});});
	var card=document.getElementById('epw-inst');
	if(!card||document.documentElement.classList.contains('epw-isapp'))return;
	var KEY='epwInstallHide';
	try{if(+localStorage.getItem(KEY)>Date.now())return;}catch(e){}
	var ask=null,how=card.querySelector('.epw-inst-how'),ua=navigator.userAgent||'';
	var ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),phone=ios||/Android/i.test(ua);
	function show(){var a=document.getElementById('epw-app');if(a&&a.parentNode)a.parentNode.insertBefore(card,a);card.hidden=false;}
	window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ask=e;show();});
	if(phone)show();
	card.querySelector('.epw-inst-b').addEventListener('click',function(){
		if(ask){var a=ask;ask=null;a.prompt();a.userChoice.then(function(c){if(c&&c.outcome==='accepted')card.hidden=true;});return;}
		how.innerHTML=ios
			?'<ol><li>Open this page in Safari.</li><li>Tap the Share button (a square with an arrow).</li><li>Tap <b>Add To Home Screen</b>, then <b>Add</b>.</li></ol><p lang="ur" dir="rtl">سفاری میں شیئر کا بٹن دبائیں، پھر Add To Home Screen دبائیں۔</p>'
			:'<ol><li>Open this page in Chrome.</li><li>Tap the menu (three dots at the top).</li><li>Tap <b>Install App</b> or <b>Add To Home Screen</b>.</li></ol><p lang="ur" dir="rtl">کروم میں اوپر تین نقطے دبائیں، پھر Install App دبائیں۔</p>';
		how.hidden=false;
	});
	card.querySelector('.epw-inst-x').addEventListener('click',function(){card.hidden=true;try{localStorage.setItem(KEY,Date.now()+7*864e5);}catch(e){}});
	window.addEventListener('appinstalled',function(){card.hidden=true;});
})();
</script>
	<?php
}, 50 );
