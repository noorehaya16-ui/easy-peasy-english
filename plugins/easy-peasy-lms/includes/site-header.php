<?php
/**
 * 1.30.0: the website header with every page in sight (approved sample: tools/menu/header-sample.js).
 * It takes the place of the Elementor header only when Elementor prints one, so pages with their own design keep it.
 * Switch back to the old header: WordPress admin > Easy Peasy LMS > Website Menu.
 */
defined( 'ABSPATH' ) || exit;

function epe_header_on() {
	if ( 'old' === get_option( 'epe_site_header', 'new' ) ) return false;
	if ( is_admin() || isset( $_GET['elementor-preview'] ) || ( isset( $_GET['preview_id'] ) && current_user_can( 'edit_posts' ) ) ) return false;
	return true;
}

/** Title, page, small line. */
function epe_header_links() {
	return apply_filters( 'epe_header_links', array(
		'top'     => array( array( 'Take a Tour', 'take-a-tour/' ), array( 'About Us', 'about-us/' ), array( 'Testimonials', 'testimonials/' ), array( 'Videos', 'videos/' ), array( 'Become a Teacher', 'become-a-teacher/' ) ),
		'right'   => array( array( 'Apply for a Certificate', 'apply-for-a-certificate/' ), array( 'Contact Us', 'contact-us/' ) ),
		'courses' => array(
			'For Children' => array( array( 'Pre A1 Course', 'pre-a1-course/', '3 to 5 years' ), array( 'A1 Course', 'a1-course/', '6 to 9 years' ), array( 'A2 Course', 'a2-course/', '10 to 13 years' ) ),
			'For Adults'   => array( array( 'Basic English Course', 'basic-english-course/', 'For A1 and A2 level' ), array( 'Spoken English Course', 'spoken-english-course/', 'Fluency and pronunciation' ), array( 'Business English Course', 'business-english-course/', 'Meetings, emails and speaking at work' ) ),
			'More Courses' => array( array( 'IELTS Preparation Course', 'ielts-preparation-course/', 'Practice in all four skills' ), array( 'One-on-One Classes', 'one-on-one-session/', 'A plan made for you' ), array( 'All Courses', 'courses/', 'See every course on one page' ) ),
		),
		'games'   => array( array( 'All English Games', 'games/' ), array( 'Kids Games', 'games/?epg_for=kids' ), array( 'Adults Games', 'games/?epg_for=adults' ) ),
		'main'    => array( array( 'WordPower', 'wordpower/' ), array( 'Flashcards', 'flashcards/' ), array( 'Story Book', 'story-book/' ), array( 'Level Test', 'level-test/' ) ),
		'blogs'   => array( array( 'English Blogs', 'blogs/' ), array( 'Urdu Blogs', 'urdu-blogs/' ) ),
	) );
}

function epe_header_a( $x, $class = '', $small = true ) {
	$path = trim( (string) wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? esc_url_raw( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '/', PHP_URL_PATH ), '/' );
	$here = trim( (string) wp_parse_url( home_url( '/' . $x[1] ), PHP_URL_PATH ), '/' ) === $path && false === strpos( $x[1], '?' );
	return '<a' . ( $class ? ' class="' . esc_attr( $class ) . '"' : '' ) . ' href="' . esc_url( home_url( '/' . $x[1] ) ) . '"' . ( $here ? ' aria-current="page"' : '' ) . '>' . esc_html( $x[0] ) . ( $small && ! empty( $x[2] ) ? '<small>' . esc_html( $x[2] ) . '</small>' : '' ) . '</a>';
}

function epe_header_html() {
	$n   = epe_header_links();
	$a   = function ( $list, $small = false ) { return implode( '', array_map( function ( $x ) use ( $small ) { return epe_header_a( $x, '', $small ); }, $list ) ); };
	$ar  = '<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
	$in  = is_user_logged_in();
	$log = '<a class="epeh-login" href="' . esc_url( $in ? epe_portal_url() : home_url( '/lms-login/' ) ) . '">' . ( $in ? 'My Portal' : 'Login' ) . '</a>';
	$enr = '<a class="epeh-enroll" href="' . esc_url( home_url( '/enroll/' ) ) . '">Enroll</a>';
	$id  = (int) get_theme_mod( 'custom_logo' );
	$img = $id ? wp_get_attachment_image( $id, 'medium', false, array( 'alt' => get_bloginfo( 'name' ), 'loading' => 'eager' ) ) : '<strong>' . esc_html( get_bloginfo( 'name' ) ) . '</strong>';
	$drop = function ( $key, $label, $inner, $wide = false ) use ( $ar ) {
		return '<div class="epeh-item' . ( $wide ? ' is-wide' : '' ) . '"><button type="button" class="epeh-link" aria-expanded="false" aria-controls="epeh-' . $key . '">' . $label . $ar . '</button><div class="epeh-panel" id="epeh-' . $key . '">' . $inner . '</div></div>';
	};
	$cols = '';
	foreach ( $n['courses'] as $h => $l ) $cols .= '<div><p class="epeh-h">' . esc_html( $h ) . '</p>' . $a( $l, true ) . '</div>';
	$tiles = function ( $h, $l ) use ( $a ) { return '<p class="epeh-h">' . $h . '</p><div class="epeh-tiles">' . $a( $l, true ) . '</div>'; };
	$all = array(); foreach ( $n['courses'] as $l ) $all = array_merge( $all, $l );
	return '<header class="epeh" role="banner"><div class="epeh-top"><div class="epeh-wrap"><nav aria-label="About the school">' . $a( $n['top'] ) . '</nav><nav aria-label="Help">' . $a( $n['right'] ) . '</nav></div></div>'
		. '<div class="epeh-main"><div class="epeh-wrap"><a class="epeh-logo" href="' . esc_url( home_url( '/' ) ) . '" aria-label="' . esc_attr( get_bloginfo( 'name' ) ) . ', home page">' . $img . '</a>'
		. '<nav class="epeh-nav" aria-label="Main menu">' . epe_header_a( array( 'Home', '' ), 'epeh-link' ) . $drop( 'courses', 'Courses', '<div class="epeh-wrap">' . $cols . '</div>', true ) . $drop( 'games', 'Games', $a( $n['games'] ) )
		. implode( '', array_map( function ( $x ) { return epe_header_a( $x, 'epeh-link' ); }, $n['main'] ) ) . $drop( 'blogs', 'Blogs', $a( $n['blogs'] ) ) . $log . '</nav>'
		. $enr . '<button type="button" class="epeh-burger" aria-expanded="false" aria-controls="epeh-mobile" aria-label="Menu"><span></span><span></span><span></span></button></div></div>'
		. '<nav class="epeh-mobile" id="epeh-mobile" aria-label="Menu" hidden>' . $log . $tiles( 'Courses', $all ) . $tiles( 'Practice', array_merge( $n['games'], $n['main'], array( $n['top'][3] ) ) )
		. $tiles( 'Easy Peasy English', array_merge( array( $n['top'][1], $n['top'][0], $n['top'][2] ), $n['blogs'], array( $n['top'][4] ), $n['right'] ) ) . '</nav></header>';
}

function epe_header_css() {
	return '.epeh,.epeh *{box-sizing:border-box}.epeh{position:sticky;top:-40px;z-index:9990;background:#fff;box-shadow:0 1px 0 #ecdbe6;font-size:16px;line-height:1.3;text-align:left}.admin-bar .epeh{top:-8px}'
		. '.epeh a{color:#2b1838;text-decoration:none}.epeh p{margin:0}.epeh-wrap{max-width:1280px;margin:0 auto;padding:0 28px;display:flex;align-items:center}'
		. '.epeh-top{background:#fde7ef}.epeh-top .epeh-wrap{height:40px;justify-content:space-between}.epeh-top nav{display:flex;gap:26px}.epeh-top a{font-size:14px;font-weight:500;white-space:nowrap;padding:6px 0}.epeh a:hover,.epeh a[aria-current]{color:#5b2a86}.epeh-top a:hover,.epeh-top a[aria-current]{text-decoration:underline;text-underline-offset:4px}'
		. '.epeh-main>.epeh-wrap{height:80px;gap:4px}.epeh-logo{margin-right:auto;flex:none;display:block}.epeh-logo img{width:150px;height:auto;display:block}.epeh-nav{display:flex;align-items:center;gap:2px}.epeh-item{position:relative}.epeh-item.is-wide{position:static}'
		. '.epeh .epeh-link{display:flex;align-items:center;gap:6px;padding:11px 11px;border:0;border-radius:10px;background:none;color:#2b1838;font-size:16px;font-weight:600;line-height:1.3;white-space:nowrap;cursor:pointer;box-shadow:none;text-transform:none;letter-spacing:0}.epeh .epeh-link:hover,.epeh .epeh-link[aria-expanded=true],.epeh .epeh-link[aria-current]{background:#f4ecf9;color:#5b2a86}.epeh-link svg{width:11px;height:8px;transition:transform .2s}.epeh-link[aria-expanded=true] svg{transform:rotate(180deg)}'
		// the theme gives every button its own border, colour and padding, also after a click: keep ours
		. '.epeh button,.epeh button:hover,.epeh button:focus,.epeh button:active{border:0!important;box-shadow:none!important;transform:none!important;min-height:0!important;min-width:0!important}.epeh button.epeh-link,.epeh button.epeh-link:focus,.epeh button.epeh-link:active{background:none!important;color:#2b1838!important;border-radius:10px!important;padding:11px!important}.epeh button.epeh-link:hover,.epeh button.epeh-link[aria-expanded=true]{background:#f4ecf9!important;color:#5b2a86!important;border-radius:10px!important;padding:11px!important}.epeh button.epeh-burger,.epeh button.epeh-burger:hover,.epeh button.epeh-burger:focus,.epeh button.epeh-burger:active{background:#f4ecf9!important;border-radius:12px!important;padding:12px 10px!important}'
		. '.epeh a:focus-visible,.epeh button:focus-visible{outline:3px solid #5b2a86;outline-offset:2px}'
		. '.epeh .epeh-enroll{background:#5b2a86;color:#fff;font-weight:700;padding:13px 22px;border-radius:12px;margin-left:10px;white-space:nowrap}.epeh .epeh-enroll:hover{background:#47206b;color:#fff}.epeh .epeh-login{border:2px solid #5b2a86;color:#5b2a86;font-weight:700;padding:11px 18px;border-radius:12px;margin-left:8px;white-space:nowrap}.epeh .epeh-login:hover{background:#f4ecf9}'
		. '.epeh-panel{display:none;position:absolute;top:100%;left:0;min-width:210px;background:#fff;border:1px solid #ecdbe6;border-radius:14px;box-shadow:0 18px 30px rgba(60,25,70,.16);padding:8px;z-index:2}.epeh-link[aria-expanded=true]+.epeh-panel{display:block}.epeh-panel a{display:block;padding:11px 12px;border-radius:9px;font-weight:600}.epeh-panel a:hover,.epeh-panel a[aria-current]{background:#f4ecf9}.epeh small{display:block;font-weight:400;color:#6d5a78;font-size:13.5px;margin-top:2px}'
		. '.is-wide .epeh-panel{left:0;right:0;border-width:1px 0 0;border-radius:0;padding:22px 0 26px;max-height:calc(100vh - 120px);overflow:auto}.is-wide .epeh-panel .epeh-wrap{align-items:flex-start;gap:36px;padding:0 16px}.is-wide .epeh-panel .epeh-wrap>div{flex:1}.epeh .epeh-h{font-size:15px;font-weight:700;color:#5b2a86;padding:0 12px 6px}'
		. '.epeh .epeh-burger{display:none;width:48px;height:48px;padding:12px 10px;border:0;border-radius:12px;background:#f4ecf9;margin-left:10px;flex-direction:column;justify-content:space-between;cursor:pointer}.epeh-burger span{display:block;height:3px;border-radius:2px;background:#5b2a86;transition:transform .2s,opacity .2s}.epeh-burger[aria-expanded=true] span:nth-child(1){transform:translateY(10.5px) rotate(45deg)}.epeh-burger[aria-expanded=true] span:nth-child(2){opacity:0}.epeh-burger[aria-expanded=true] span:nth-child(3){transform:translateY(-10.5px) rotate(-45deg)}'
		. '.epeh-mobile{padding:6px 18px 110px;max-height:calc(100vh - 72px);max-height:calc(100dvh - 72px);overflow:auto;overscroll-behavior:contain}.epeh-mobile[hidden]{display:none}.epeh-mobile .epeh-h{padding:16px 2px 8px}.epeh-tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px}.epeh-tiles a{background:#fdf1f6;border-radius:10px;padding:12px;font-weight:600;font-size:15px}.epeh-tiles a[aria-current]{background:#f4ecf9}.epeh .epeh-mobile .epeh-login{display:block;text-align:center;margin:10px 0 0}'
		. '@media(max-width:1290px){.epeh .epeh-link{padding:11px 8px;font-size:15px}.epeh button.epeh-link.epeh-link.epeh-link,.epeh button.epeh-link.epeh-link.epeh-link:hover,.epeh button.epeh-link.epeh-link.epeh-link:focus{padding:11px 8px!important}.epeh-logo img{width:130px}.epeh .epeh-login{padding:10px 13px;margin-left:6px}.epeh .epeh-enroll{padding:12px 16px;margin-left:8px}.epeh-wrap{padding:0 20px}}'
		. '@media(max-width:1139px){.epeh,.admin-bar .epeh{top:0}.epeh-top,.epeh-nav{display:none}.epeh .epeh-burger{display:flex}.epeh-main>.epeh-wrap{height:72px;padding:0 18px}.epeh-logo img{width:136px}.epeh .epeh-enroll{padding:12px 18px}}'
		. '@media(min-width:1140px){.epeh-mobile{display:none}}@media(min-width:700px) and (max-width:1139px){.epeh-tiles{grid-template-columns:repeat(3,1fr)}}@media(prefers-reduced-motion:reduce){.epeh *{transition:none!important}}@media print{.epeh{display:none}}';
}

function epe_header_js() {
	return '(function(){var H=document.querySelector(".epeh");if(!H)return;var B=[].slice.call(H.querySelectorAll(".epeh-item>button")),M=H.querySelector(".epeh-burger"),P=document.getElementById("epeh-mobile"),hov=window.matchMedia("(hover:hover) and (pointer:fine)").matches,t,at=0;'
		. 'function set(b,on){B.forEach(function(x){x.setAttribute("aria-expanded",x===b&&on?"true":"false")})}'
		. 'function phone(on){M.setAttribute("aria-expanded",on?"true":"false");P.hidden=!on;document.documentElement.style.overflow=on?"hidden":""}'
		. 'B.forEach(function(b){var w=b.parentNode;b.addEventListener("click",function(){var open=b.getAttribute("aria-expanded")==="true";if(open&&Date.now()-at<400)return;set(b,!open)});'
		. 'if(hov){w.addEventListener("mouseenter",function(){clearTimeout(t);t=setTimeout(function(){if(b.getAttribute("aria-expanded")!=="true"){at=Date.now();set(b,true)}},90)});w.addEventListener("mouseleave",function(){clearTimeout(t);t=setTimeout(function(){set(null)},220)})}'
		. 'w.addEventListener("focusout",function(e){if(e.relatedTarget&&!w.contains(e.relatedTarget))set(null)})});'
		. 'M.addEventListener("click",function(){phone(P.hidden)});document.addEventListener("click",function(e){if(!H.contains(e.target)){set(null);if(!P.hidden)phone(false)}});'
		. 'document.addEventListener("keydown",function(e){if(e.key!=="Escape")return;var o=B.filter(function(b){return b.getAttribute("aria-expanded")==="true"})[0];set(null);if(o)o.focus();if(!P.hidden){phone(false);M.focus()}});'
		. 'P.addEventListener("click",function(e){if(e.target.closest("a"))phone(false)});window.matchMedia("(min-width:1140px)").addEventListener("change",function(){phone(false)})})();';
}

/** Elementor is about to print the header: keep its output aside and print ours. If these steps never run, the old header simply stays. */
add_action( 'elementor/theme/before_do_header', function () {
	if ( ! epe_header_on() ) return;
	$GLOBALS['epe_header_buf'] = ob_get_level();
	ob_start();
}, 1 );
add_action( 'elementor/theme/after_do_header', function () {
	if ( ! isset( $GLOBALS['epe_header_buf'] ) ) return;
	$old = ob_get_level() > $GLOBALS['epe_header_buf'] ? ob_get_clean() : '';
	unset( $GLOBALS['epe_header_buf'] );
	if ( '' === trim( $old ) ) return; // no header on this page
	echo '<style id="epe-header-css">' . epe_header_css() . '</style>' . epe_header_html() . '<script data-no-optimize="1">' . epe_header_js() . '</script>'; // phpcs:ignore
}, 99 );

/* ---------- Switch in WordPress admin > Easy Peasy LMS ---------- */
add_action( 'admin_post_epe_site_header', function () {
	if ( ! current_user_can( 'manage_options' ) || ! check_admin_referer( 'epe_site_header' ) ) wp_die( 'Not allowed.' );
	update_option( 'epe_site_header', 'old' === sanitize_key( wp_unslash( $_POST['epe_site_header'] ?? '' ) ) ? 'old' : 'new' );
	do_action( 'litespeed_purge_all' );
	wp_safe_redirect( admin_url( 'admin.php?page=epe-lms&epe_header_saved=1' ) );
	exit;
} );
function epe_site_header_admin_box() {
	$v = 'old' === get_option( 'epe_site_header', 'new' ) ? 'old' : 'new';
	return '<div class="card" style="max-width:640px;margin-top:20px"><h2>Website Menu</h2>' . ( isset( $_GET['epe_header_saved'] ) ? '<div class="notice notice-success inline"><p>Saved. The website cache was cleared.</p></div>' : '' )
		. '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '"><input type="hidden" name="action" value="epe_site_header">' . wp_nonce_field( 'epe_site_header', '_wpnonce', true, false )
		. '<p><label><input type="radio" name="epe_site_header" value="new"' . checked( $v, 'new', false ) . '> <strong>New menu</strong>: every course and page in sight</label></p>'
		. '<p><label><input type="radio" name="epe_site_header" value="old"' . checked( $v, 'old', false ) . '> <strong>Old menu</strong>: the header made in Elementor</label></p>'
		. '<p><button class="button button-primary">Save menu</button></p></form></div>';
}
