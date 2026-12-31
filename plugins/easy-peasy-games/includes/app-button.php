<?php
/**
 * "Get the App" button on every page of the website (1.6.2).
 * A purple pill at the bottom left, on phones and computers. It installs the English Games app
 * (see app.php). On pages outside the games it opens /games/ and shows the install steps there.
 * Hidden inside the installed app, in wp-admin, and on pages of the LMS or WordPower apps (they have their own).
 */
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'wp_footer', function () {
	if ( is_admin() || is_feed() || ( function_exists( 'wp_is_json_request' ) && wp_is_json_request() ) ) return;
	if ( ! (bool) apply_filters( 'epg_app_button', true ) ) return;
	$here  = function_exists( 'epg_app_here' ) && epg_app_here();
	$start = add_query_arg( 'epg_install', '1', home_url( epg_app_start() ) );
	$icon  = epg_app_icon( 'icon-192' );
	?>
<style id="epg-getapp-css">
#epg-getapp[hidden],#epg-getapp-box[hidden]{display:none!important}
#epg-getapp{position:fixed;left:16px;bottom:16px;bottom:max(16px,env(safe-area-inset-bottom));z-index:99980;display:flex;align-items:center;gap:0;font-family:inherit}
body #epg-getapp .epg-ga-b,body #epg-getapp .epg-ga-b:is(:hover,:focus,:active,:visited){display:flex;align-items:center;gap:10px;background:#682872!important;color:#fff!important;border:2px solid #fff!important;border-radius:999px!important;padding:8px 18px 8px 8px!important;font-size:16px!important;font-weight:800!important;line-height:1.1!important;text-decoration:none!important;box-shadow:0 10px 26px rgba(104,40,114,.38)!important;cursor:pointer;width:auto!important;animation:epg-ga-pop .5s ease-out}
#epg-getapp .epg-ga-b img{width:36px;height:36px;border-radius:10px;margin:0;flex:none;background:#fff}
#epg-getapp .epg-ga-b small{display:block;font-size:11px;font-weight:600;opacity:.85}
body #epg-getapp .epg-ga-x,body #epg-getapp .epg-ga-x:is(:hover,:focus,:active){position:absolute;top:-8px;right:-8px;width:24px;height:24px;padding:0!important;border-radius:50%!important;background:#fff!important;color:#682872!important;border:0!important;box-shadow:0 2px 8px rgba(0,0,0,.2)!important;font-size:15px!important;font-weight:800!important;line-height:24px!important;cursor:pointer}
@keyframes epg-ga-pop{0%{transform:translateY(30px);opacity:0}100%{transform:none;opacity:1}}
#epg-getapp-box{position:fixed;inset:0;z-index:99990;background:rgba(40,22,52,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px;box-sizing:border-box}
#epg-getapp-box .epg-ga-card{background:#fff;color:#3f1d5c;border-radius:24px;max-width:440px;width:100%;padding:22px 20px;box-sizing:border-box;box-shadow:0 20px 50px rgba(0,0,0,.3);font-size:15px;line-height:1.55;text-align:left}
@media(min-width:700px){#epg-getapp-box{align-items:center}}
#epg-getapp-box .epg-ga-head{display:flex;align-items:center;gap:12px;margin-bottom:10px}
#epg-getapp-box .epg-ga-head img{width:56px;height:56px;border-radius:14px;margin:0}
#epg-getapp-box .epg-ga-head b{display:block;font-size:19px}
#epg-getapp-box ol{margin:8px 0;padding-left:22px}#epg-getapp-box li{margin:4px 0}
#epg-getapp-box p[lang=ur]{font-size:16px;line-height:2.1;margin:6px 0 0}
#epg-getapp-box .epg-ga-row{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap}
body #epg-getapp-box .epg-ga-go,body #epg-getapp-box .epg-ga-go:is(:hover,:focus,:active){flex:1;background:#682872!important;color:#fff!important;border:0!important;border-radius:999px!important;padding:13px 18px!important;font-size:16px!important;font-weight:800!important;width:auto!important;cursor:pointer}
body #epg-getapp-box .epg-ga-close,body #epg-getapp-box .epg-ga-close:is(:hover,:focus,:active){background:#f8e3ec!important;color:#682872!important;border:0!important;border-radius:999px!important;padding:13px 18px!important;font-size:15px!important;font-weight:700!important;width:auto!important;cursor:pointer}
html.epg-isapp #epg-getapp,html.epw-isapp #epg-getapp,html.epe-isapp #epg-getapp{display:none!important}
@media print{#epg-getapp{display:none!important}}
</style>
<div id="epg-getapp" hidden>
	<a class="epg-ga-b" href="<?php echo esc_url( $start ); ?>"><img src="<?php echo esc_url( $icon ); ?>" alt="" width="36" height="36"><span>Get the App<small>English Games</small></span></a>
	<button type="button" class="epg-ga-x" aria-label="Hide">&times;</button>
</div>
<div id="epg-getapp-box" hidden role="dialog" aria-modal="true" aria-label="Install the App">
	<div class="epg-ga-card">
		<div class="epg-ga-head"><img src="<?php echo esc_url( $icon ); ?>" alt="" width="56" height="56"><div><b>English Games App</b>Open the games full screen with one tap.</div></div>
		<div class="epg-ga-how"></div>
		<div class="epg-ga-row"><button type="button" class="epg-ga-go">Install Now</button><button type="button" class="epg-ga-close">Close</button></div>
	</div>
</div>
<script data-no-optimize="1" data-no-defer="1">
(function(){
	var de=document.documentElement,mq=window.matchMedia&&matchMedia('(display-mode: standalone)').matches;
	if(mq||navigator.standalone===true)return;
	/* Pages of another app (LMS, WordPower) show their own install card. */
	var m=document.querySelector('link[rel="manifest"]');
	if(m&&m.href.indexOf('epg_app=')<0)return;
	try{if(sessionStorage.getItem('epgGetAppHide'))return;}catch(e){}
	var here=<?php echo $here ? 'true' : 'false'; ?>,wrap=document.getElementById('epg-getapp'),box=document.getElementById('epg-getapp-box');
	if(!wrap||!box)return;
	var how=box.querySelector('.epg-ga-how'),go=box.querySelector('.epg-ga-go'),ask=null,ua=navigator.userAgent||'';
	var ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=/Android/i.test(ua);
	window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ask=e;go.hidden=false;});
	window.addEventListener('appinstalled',function(){wrap.hidden=true;box.hidden=true;});
	function steps(){
		if(ios)return '<ol><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (a square with an arrow).</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol><p lang="ur" dir="rtl">سفاری میں شیئر کا بٹن دبائیں، پھر Add to Home Screen اور Add دبائیں۔</p>';
		if(android)return '<ol><li>Open this page in <b>Chrome</b>.</li><li>Tap the menu (three dots at the top).</li><li>Tap <b>Install App</b> or <b>Add to Home Screen</b>.</li></ol><p lang="ur" dir="rtl">کروم میں اوپر تین نقطے دبائیں، پھر Install App دبائیں۔</p>';
		return '<ol><li>Open this page in <b>Chrome</b> or <b>Edge</b>.</li><li>Click the install icon at the right end of the address bar, or open the menu and click <b>Install</b>.</li></ol><p lang="ur" dir="rtl">کروم میں ایڈریس بار کے آخر میں انسٹال کا نشان دبائیں۔</p>';
	}
	function open(){how.innerHTML=ask?'<p>Tap <b>Install Now</b> to add English Games to your '+(ios||android?'phone':'computer')+'.</p>':steps();go.hidden=!ask;box.hidden=false;}
	go.addEventListener('click',function(){if(!ask)return;var a=ask;ask=null;a.prompt();a.userChoice.then(function(c){if(c&&c.outcome==='accepted'){box.hidden=true;wrap.hidden=true;}});});
	box.querySelector('.epg-ga-close').addEventListener('click',function(){box.hidden=true;});
	box.addEventListener('click',function(e){if(e.target===box)box.hidden=true;});
	wrap.querySelector('.epg-ga-b').addEventListener('click',function(e){if(!here)return;e.preventDefault();open();});
	wrap.querySelector('.epg-ga-x').addEventListener('click',function(){wrap.hidden=true;try{sessionStorage.setItem('epgGetAppHide','1');}catch(e){}});
	wrap.hidden=false;
	if(here&&/[?&]epg_install=1/.test(location.search))setTimeout(open,600);
})();
</script>
	<?php
}, 60 );
