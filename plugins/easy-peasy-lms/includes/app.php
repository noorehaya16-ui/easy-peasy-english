<?php
/**
 * Phone app (installable web app / PWA).
 * The LMS can be added to a phone's home screen and opens full-screen like an app,
 * straight into the portal. Nothing is cached: every screen is always fresh from the website.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_app_url( $what ) {
	return add_query_arg( 'epe_app', $what, home_url( '/' ) );
}

/** App icon: the Easy Peasy English logo (made from the website's Site Icon) in exact phone sizes. */
function epe_app_icon( $size ) {
	return EPE_URL . 'assets/app/' . ( 180 === $size ? 'apple-touch-icon.png' : 'icon-' . ( $size >= 512 ? 512 : 192 ) . '.png' ) . '?v=' . EPE_VERSION;
}

function epe_app_manifest() {
	$start = epe_portal_url( array( 'epe_src' => 'app' ) );
	$path  = (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH );
	return array(
		'name'             => 'Easy Peasy English',
		'short_name'       => 'Easy Peasy English',
		'description'      => 'Easy Peasy English learning portal for students, parents and teachers.',
		'id'               => $path ? $path : '/',
		'start_url'        => $start,
		'scope'            => $path ? $path : '/',
		'display'          => 'standalone',
		'orientation'      => 'any',
		'background_color' => '#ffffff',
		'theme_color'      => '#6c2bd9',
		'icons'            => array(
			array( 'src' => epe_app_icon( 192 ), 'sizes' => '192x192', 'type' => 'image/png', 'purpose' => 'any' ),
			array( 'src' => epe_app_icon( 512 ), 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'any' ),
			array( 'src' => EPE_URL . 'assets/app/icon-maskable-512.png?v=' . EPE_VERSION, 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'maskable' ),
		),
		'shortcuts'        => array(
			array( 'name' => 'My portal', 'url' => $start ),
			array( 'name' => 'Log in', 'url' => add_query_arg( 'epe_src', 'app', epe_login_url() ) ),
		),
	);
}

/**
 * Service worker: needed so phones offer "Install app". It does NOT store any pages or files.
 * It only shows a friendly "no internet" screen when the phone is offline.
 */
function epe_app_sw_js() {
	$offline = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Easy Peasy English</title>'
		. '<body style="font-family:system-ui,sans-serif;text-align:center;padding:60px 20px;color:#1f1534">'
		. '<div style="color:#6c2bd9">' . epe_icon( 'wifi', 64 ) . '</div><h2>No internet</h2><p>Please check your internet connection and try again.</p>'
		. '<button onclick="location.reload()" style="background:#6c2bd9;color:#fff;border:0;border-radius:12px;padding:12px 22px;font-size:16px">Try again</button></body>';
	return "/* Easy Peasy English app v" . EPE_VERSION . " — no caching, always fresh */\n"
		. "self.addEventListener('install',function(){self.skipWaiting();});\n"
		. "self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});\n"
		. "var OFFLINE=" . wp_json_encode( $offline ) . ";\n"
		. "self.addEventListener('fetch',function(e){\n"
		. "  var r=e.request;\n"
		. "  if(r.method!=='GET'||r.mode!=='navigate')return;\n"
		. "  e.respondWith(fetch(r).catch(function(){return new Response(OFFLINE,{headers:{'Content-Type':'text/html; charset=utf-8'}});}));\n"
		. "});\n";
}

add_action( 'init', function () {
	if ( empty( $_GET['epe_app'] ) || is_admin() ) return;
	$what = sanitize_key( wp_unslash( $_GET['epe_app'] ) );
	if ( ! in_array( $what, array( 'manifest', 'sw' ), true ) ) return;
	if ( function_exists( 'epe_no_optimise_now' ) ) epe_no_optimise_now();
	nocache_headers();
	header( 'X-LiteSpeed-Cache-Control: no-cache' );
	header( 'X-Robots-Tag: noindex' );
	if ( 'manifest' === $what ) {
		header( 'Content-Type: application/manifest+json; charset=utf-8' );
		echo wp_json_encode( epe_app_manifest(), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
	} else {
		header( 'Content-Type: application/javascript; charset=utf-8' );
		header( 'Service-Worker-Allowed: ' . ( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ) ?: '/' ) );
		echo epe_app_sw_js(); // phpcs:ignore
	}
	exit;
}, 1 );

/** App tags in the <head> of the LMS pages only (login, portal, registration). */
add_action( 'wp_head', function () {
	if ( ! function_exists( 'epe_is_lms_page' ) || ! epe_is_lms_page() ) return;
	echo "\n<!-- Easy Peasy English app -->\n";
	echo '<link rel="manifest" href="' . esc_url( epe_app_url( 'manifest' ) ) . '">' . "\n";
	echo '<meta name="theme-color" content="#6c2bd9">' . "\n";
	echo '<meta name="mobile-web-app-capable" content="yes">' . "\n";
	echo '<meta name="apple-mobile-web-app-capable" content="yes">' . "\n";
	echo '<meta name="apple-mobile-web-app-status-bar-style" content="default">' . "\n";
	echo '<meta name="apple-mobile-web-app-title" content="Easy Peasy English">' . "\n";
	if ( ! get_option( 'site_icon' ) ) echo '<link rel="apple-touch-icon" href="' . esc_url( epe_app_icon( 180 ) ) . '">' . "\n";
}, 2 );

/** "Install the app" bar at the bottom of the LMS pages (hidden inside the app and after ✕). */
add_action( 'wp_footer', function () {
	if ( ! function_exists( 'epe_is_lms_page' ) || ! epe_is_lms_page() ) return;
	$sw = epe_app_url( 'sw' );
	$scope = (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ) ?: '/';
	?>
<div class="epe-install" id="epe-install" hidden>
	<img src="<?php echo esc_url( epe_app_icon( 192 ) ); ?>" alt="" width="40" height="40">
	<div class="epe-install-text"><b>Easy Peasy English app</b><span id="epe-install-how">Open your portal from your home screen.</span></div>
	<button type="button" class="epe-install-btn" id="epe-install-btn">Install</button>
	<button type="button" class="epe-install-x" id="epe-install-x" aria-label="Close">✕</button>
</div>
<script data-no-optimize="1" data-no-defer="1">
/* One tap = one save: stop double taps sending a form twice (double groups, students, registrations). */
(function(){
	document.addEventListener('submit',function(e){
		var f=e.target; if(!f||!f.closest||!f.closest('.epe-app')||f.target==='_blank'||(f.method||'').toLowerCase()==='get')return;
		if(f.getAttribute('data-epe-sent')){e.preventDefault();return;}
		f.setAttribute('data-epe-sent','1');
		var b=e.submitter||f.querySelector('button[type=submit],button:not([type]),input[type=submit]');
		setTimeout(function(){f.querySelectorAll('button,input[type=submit]').forEach(function(x){x.disabled=true;});if(b&&b.tagName==='BUTTON'&&!b.querySelector('*')){b.setAttribute('data-epe-label',b.textContent);b.textContent='⏳ Please wait…';}},0);
	});
	window.addEventListener('pageshow',function(){document.querySelectorAll('form[data-epe-sent]').forEach(function(f){f.removeAttribute('data-epe-sent');f.querySelectorAll('button,input[type=submit]').forEach(function(x){x.disabled=false;var l=x.getAttribute('data-epe-label');if(l){x.textContent=l;x.removeAttribute('data-epe-label');}});});});
})();
(function(){
	var sw=<?php echo wp_json_encode( $sw ); ?>, scope=<?php echo wp_json_encode( $scope ); ?>;
	if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register(sw,{scope:scope}).catch(function(){});});}
	var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
	var bar=document.getElementById('epe-install'); if(!bar||standalone)return;
	try{ if(localStorage.getItem('epeInstallHide')>Date.now())return; }catch(e){}
	var btn=document.getElementById('epe-install-btn'), how=document.getElementById('epe-install-how'), ask=null;
	var ua=navigator.userAgent||'', ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
	var phone=ios||/Android/i.test(ua);
	window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ask=e;how.textContent='Add it to your phone in one tap.';btn.textContent='Install';bar.hidden=false;});
	if(ios){how.innerHTML='In Safari tap <b>Share</b> then <b>Add to Home Screen</b>.';btn.textContent='How?';bar.hidden=false;}
	else if(phone){setTimeout(function(){if(!ask){how.innerHTML='Tap the browser menu <b>⋮</b> then <b>Install app</b> or <b>Add to Home screen</b>.';btn.textContent='OK';bar.hidden=false;}},2500);}
	btn.addEventListener('click',function(){
		if(ask){ask.prompt();ask.userChoice.then(function(c){if(c&&c.outcome==='accepted')bar.hidden=true;});ask=null;return;}
		if(ios){alert('1. Open this page in Safari.\n2. Tap the Share button (square with an arrow ⬆️).\n3. Scroll down and tap "Add to Home Screen".\n4. Tap "Add". The Easy Peasy icon will be on your phone.');return;}
		bar.hidden=true;
	});
	document.getElementById('epe-install-x').addEventListener('click',function(){bar.hidden=true;try{localStorage.setItem('epeInstallHide',Date.now()+7*864e5);}catch(e){}});
	window.addEventListener('appinstalled',function(){bar.hidden=true;});
})();
</script>
	<?php
}, 50 );
