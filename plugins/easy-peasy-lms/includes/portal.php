<?php
if ( ! defined( 'ABSPATH' ) ) exit;

/** The brand symbol: the website's Site Icon (Settings → General / Site Identity), or '' if none is set. */
function epe_logo_url() {
	$id  = (int) get_option( 'site_icon' );
	$url = $id ? wp_get_attachment_image_url( $id, 'medium' ) : '';
	return (string) apply_filters( 'epe_logo_url', $url ? $url : '' );
}

/** Symbol inside the rounded badge, falling back to "EP" text when the site has no icon. */
function epe_logo_html( $big = false ) {
	$url   = epe_logo_url();
	$inner = $url ? '<img class="skip-lazy" src="' . esc_url( $url ) . '" alt="' . esc_attr( get_bloginfo( 'name' ) ) . '" data-no-lazy="1">' : 'EP';
	return '<span class="epe-logo' . ( $big ? ' epe-logo-big' : '' ) . ( $url ? ' has-img' : '' ) . '">' . $inner . '</span>';
}

function epe_portal_tabs() {
	if ( epe_is_admin() ) {
		return array(
			'overview' => array( '🏠 Dashboard', 'epe_view_admin_overview' ),
			'students' => array( '🎒 Students', 'epe_view_admin_students' ),
			'teachers' => array( '👩‍🏫 Teachers', 'epe_view_admin_teachers' ),
			'parents'  => array( '👨‍👩‍👧 Parents', 'epe_view_admin_parents' ),
			'groups'   => array( '🕒 Groups', 'epe_view_admin_groups' ),
			'library'  => array( '📚 Lessons', 'epe_view_library' ),
			'assigned' => array( '📋 Assigned Work', 'epe_view_assigned' ),
			'homework' => array( '✏️ Homework', 'epe_view_homework_staff' ),
			'review'   => array( '💬 Review', 'epe_view_review' ),
			'invites'  => array( '🔗 Registration links', 'epe_view_admin_invites' ),
			'reports'  => array( '📊 Reports', 'epe_view_admin_reports' ),
			'blogs'    => array( '📝 Blogs', 'epe_view_admin_blogs' ),
			'guide'    => array( '❓ Guides', 'epe_view_guide' ),
			'trash'    => array( '🗑️ Trash', 'epe_view_trash' ),
		);
	}
	if ( epe_is_teacher() && ! epe_teacher_active() ) {
		return array( 'overview' => array( '🔒 Account paused', function () {
			return '<div class="epe-notice epe-notice-warn">Your teacher account is paused. Please contact Easy Peasy English.</div>';
		} ) );
	}
	if ( epe_is_teacher() ) {
		return array(
			'overview' => array( '🏠 Home', 'epe_view_teacher_overview' ),
			'groups'   => array( '🕒 My Classes', 'epe_view_teacher_groups' ),
			'students' => array( '🎒 My Students', 'epe_view_teacher_students' ),
			'library'  => array( '📚 Course Library', 'epe_view_library' ),
			'assigned' => array( '📋 Assigned Work', 'epe_view_assigned' ),
			'homework' => array( '✏️ Assign Homework', 'epe_view_homework_staff' ),
			'review'   => array( '💬 Review & Feedback', 'epe_view_review' ),
			'guide'    => array( '❓ Guide', 'epe_view_guide' ),
		);
	}
	if ( epe_is_student() ) {
		return array(
			'overview' => array( '🏠 Home', 'epe_view_student_home' ),
			'lessons'  => array( '📖 My Lessons', 'epe_view_student_lessons' ),
			'practice' => array( '🎮 Quizzes & Games', 'epe_view_student_practice' ),
			'homework' => array( '✏️ Homework', 'epe_view_student_homework' ),
			'feedback' => array( '💬 Feedback', 'epe_view_student_feedback' ),
			'progress' => array( '⭐ My Scorecard', 'epe_view_student_progress' ),
			'guide'    => array( '❓ Guide', 'epe_view_guide' ),
		);
	}
	if ( epe_is_parent() ) {
		return array( 'children' => array( '👨‍👩‍👧 My Children', 'epe_view_parent' ), 'guide' => array( '❓ Guide', 'epe_view_guide' ) );
	}
	return array();
}

function epe_role_label() {
	if ( epe_is_admin() ) return 'Admin';
	if ( epe_is_teacher() ) return 'Teacher';
	if ( epe_is_student() ) return 'Student';
	if ( epe_is_parent() ) return 'Parent';
	return '';
}

add_shortcode( 'epe_portal', function () {
	epe_enqueue();
	if ( isset( $_GET['epe_guest'] ) ) return '<div class="epe-app alignwide">' . epe_room_guest_page( sanitize_text_field( wp_unslash( $_GET['epe_guest'] ) ) ) . '</div>';
	if ( isset( $_GET['epe_guide'] ) ) return '<div class="epe-app alignwide"><main class="epe-main">' . epe_guide_public_page( sanitize_key( $_GET['epe_guide'] ) ) . '</main></div>';
	if ( ! is_user_logged_in() ) {
		return '<div class="epe-app alignwide epe-login-wrap">' . epe_login_box() . '</div>';
	}
	$tabs = epe_portal_tabs();
	if ( ! $tabs ) {
		return '<div class="epe-app alignwide"><div class="epe-notice">This account does not have an Easy Peasy English portal. <a href="' . esc_url( wp_logout_url( epe_portal_url() ) ) . '">Log out</a></div></div>';
	}
	if ( isset( $_GET['epe_rec'] ) ) return '<div class="epe-app alignwide">' . epe_rec_edit_page( (int) $_GET['epe_rec'] ) . '</div>';
	if ( isset( $_GET['epe_room'] ) ) return '<div class="epe-app alignwide">' . epe_room_page( (int) $_GET['epe_room'] ) . '</div>';
	$tab = isset( $_GET['tab'] ) ? sanitize_key( $_GET['tab'] ) : '';
	if ( ! isset( $tabs[ $tab ] ) ) $tab = key( $tabs );

	$nav = '';
	foreach ( $tabs as $k => $t ) {
		$nav .= '<a class="epe-tab' . ( $k === $tab ? ' is-active' : '' ) . '" href="' . esc_url( epe_tab_url( $k ) ) . '">' . esc_html( $t[0] ) . '</a>';
	}
	$notices = '';
	foreach ( epe_take_notices() as $n ) {
		$notices .= '<div class="epe-notice epe-notice-' . esc_attr( $n['type'] ) . '">' . wp_kses_post( $n['msg'] ) . '</div>';
	}
	$user = wp_get_current_user();
	$h  = '<div class="epe-app alignwide">';
	$brand = epe_logo_html() . '<div><strong>Easy Peasy English</strong><small>Learn &amp; Have Fun · ' . esc_html( epe_role_label() ) . ' portal</small></div>';
	$h .= '<header class="epe-top"><div class="epe-brand">' . $brand . '</div>';
	$h .= '<div class="epe-user">' . esc_html( $user->display_name ) . ' · <a href="' . esc_url( wp_logout_url( epe_portal_url() ) ) . '">Log out</a></div></header>';
	$h .= '<nav class="epe-nav">' . $nav . '</nav>';
	$h .= '<script>document.addEventListener("click",function(e){var b=e.target.closest(".epe-copy");if(!b)return;var t=b.getAttribute("data-copy");(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent="Copied ✓";},function(){window.prompt("Copy this link:",t);});});</script>';
	$h .= '<main class="epe-main"><h1 class="epe-title">' . esc_html( preg_replace( '/^\S+\s/u', '', $tabs[ $tab ][0] ) ) . '</h1>' . $notices . call_user_func( $tabs[ $tab ][1] ) . '</main></div>';
	return $h;
} );

function epe_login_box() {
	$state = isset( $_GET['epe_login'] ) ? sanitize_key( $_GET['epe_login'] ) : '';
	if ( in_array( $state, array( 'forgot', 'help-sent' ), true ) ) return epe_forgot_box();
	$error = 'failed' === $state;
	$paused = 'paused' === $state;
	$h  = '<div class="epe-login">' . epe_logo_html( true ) . '<h2>Easy Peasy English</h2><p>Students, parents and teachers — log in to your portal.</p>';
	$h .= 'locked' === $state ? '<div class="epe-notice epe-notice-error">🔒 Too many wrong passwords. Please wait 15 minutes and try again, or ask Easy Peasy English on WhatsApp for a new password.</div>' : '';
	$h .= $error ? '<div class="epe-notice epe-notice-error">Wrong username or password. Please try again.</div>' : '';
	$h .= $paused ? '<div class="epe-notice epe-notice-warn">This account is paused. Please contact Easy Peasy English.</div>' : '';
	$back = ( isset( $_GET['epe_back'] ) && 'requests' === $_GET['epe_back'] ) ? epe_tab_url( 'overview' ) . '#epe-pw-requests' : epe_portal_url();
	$h .= 'requests' === ( isset( $_GET['epe_back'] ) ? $_GET['epe_back'] : '' ) ? '<div class="epe-notice">🔑 Log in with the admin account to see the password requests.</div>' : '';
	$h .= wp_login_form( array( 'echo' => false, 'redirect' => $back, 'label_username' => 'Username', 'remember' => true, 'value_remember' => true ) );
	$h .= '<p><a href="' . esc_url( add_query_arg( 'epe_login', 'forgot', epe_login_url() ) ) . '">Forgot password?</a></p><p><a href="' . esc_url( epe_guide_url( 'join' ) ) . '">Portal Guide (Roman Urdu)</a></p>';
	$h .= '</div>';
	return $h;
}

add_shortcode( 'epe_login', function () {
	epe_enqueue();
	if ( is_user_logged_in() ) {
		return '<div class="epe-app alignwide epe-login-wrap"><div class="epe-login"><p>You are logged in.</p><a class="epe-btn" href="' . esc_url( epe_portal_url() ) . '">Go to my portal</a></div></div>';
	}
	return '<div class="epe-app alignwide epe-login-wrap">' . epe_login_box() . '</div>';
} );

/** Failed logins from our form return to the portal instead of wp-login.php. */
add_action( 'wp_login_failed', function ( $username, $error = null ) {
	if ( ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || wp_doing_ajax() ) return; // Games and WordPower forms show the message themselves
	$ref = isset( $_SERVER['HTTP_REFERER'] ) ? wp_unslash( $_SERVER['HTTP_REFERER'] ) : '';
	if ( $ref && false === strpos( $ref, 'wp-login' ) && false === strpos( $ref, 'wp-admin' ) ) {
		$code = $error instanceof WP_Error && in_array( $error->get_error_code(), array( 'epe_paused', 'epe_locked' ), true ) ? substr( $error->get_error_code(), 4 ) : 'failed';
		wp_safe_redirect( add_query_arg( 'epe_login', $code, remove_query_arg( 'epe_login', $ref ) ) );
		exit;
	}
}, 10, 2 );

function epe_enqueue() {
	wp_enqueue_style( 'epe-lms', EPE_URL . 'assets/epe.css', array(), EPE_VERSION );
	wp_add_inline_style( 'epe-lms', epe_portal_font_css() );
	wp_enqueue_script( 'epe-pics', EPE_URL . 'assets/epe-pics.js', array(), EPE_VERSION, true );
	wp_add_inline_script( 'epe-pics', epe_dmy_js() );
	wp_add_inline_script( 'epe-pics', 'window.EPE_PICS_BASE=' . wp_json_encode( EPE_URL . 'assets/pics/' ) . ';', 'before' );
}

/** Admin menu shortcut into the portal. */
add_action( 'admin_menu', function () {
	add_menu_page( 'Easy Peasy LMS', 'Easy Peasy LMS', 'epe_manage', 'epe-lms', function () {
		echo '<div class="wrap"><h1>Easy Peasy English LMS</h1><p>The LMS dashboard opens on your website so it matches your branding and works on phones.</p><p><a class="button button-primary button-hero" href="' . esc_url( epe_portal_url() ) . '">Open the LMS Admin Dashboard</a></p><p>Login page for students, parents and teachers: <a href="' . esc_url( get_permalink( (int) get_option( 'epe_page_login' ) ) ) . '">' . esc_html( get_permalink( (int) get_option( 'epe_page_login' ) ) ) . '</a></p>' . ( function_exists( 'epe_site_header_admin_box' ) ? epe_site_header_admin_box() : '' ) . ( function_exists( 'epe_site_font_admin_box' ) ? epe_site_font_admin_box() : '' ) . '</div>';
	}, 'dashicons-welcome-learn-more', 3 );
} );

/* ---------- Keep LMS pages private and fresh (affects only the two LMS pages) ---------- */

function epe_lms_page_ids() {
	return array_filter( array( (int) get_option( 'epe_page_portal' ), (int) get_option( 'epe_page_login' ), (int) get_option( 'epe_page_register' ) ) );
}

/**
 * Is this request for an LMS page? Worked out from the address, very early (before page caches and
 * optimisers like LiteSpeed start), so we can switch them off in time.
 */
function epe_request_is_lms_page() {
	if ( is_admin() || wp_doing_ajax() || empty( $_SERVER['REQUEST_URI'] ) ) return false;
	$path = trim( (string) wp_parse_url( wp_unslash( $_SERVER['REQUEST_URI'] ), PHP_URL_PATH ), '/' );
	$home = trim( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ), '/' );
	if ( $home && 0 === strpos( $path, $home ) ) $path = trim( substr( $path, strlen( $home ) ), '/' );
	foreach ( epe_lms_page_ids() as $id ) {
		$uri = get_page_uri( $id );
		if ( $uri && 0 === strcasecmp( trim( $uri, '/' ), $path ) ) return true;
	}
	return false;
}

/** Switch off caching and CSS/JS optimisation for LMS pages as early as possible. */
function epe_no_optimise_now() {
	static $done = false;
	if ( $done ) return;
	$done = true;
	foreach ( array( 'LITESPEED_NO_OPTM', 'LITESPEED_NO_LAZY', 'LITESPEED_NO_PAGEOPTM', 'DONOTCACHEPAGE', 'DONOTMINIFY', 'DONOTCDN', 'DONOTROCKETOPTIMIZE' ) as $c ) if ( ! defined( $c ) ) define( $c, true );
	do_action( 'litespeed_control_set_nocache', 'Easy Peasy LMS page' );
	do_action( 'litespeed_disable_all', 'Easy Peasy LMS page' );
}
add_action( 'plugins_loaded', function () { if ( epe_request_is_lms_page() ) epe_no_optimise_now(); }, 0 );
add_action( 'init', function () { if ( epe_request_is_lms_page() ) epe_no_optimise_now(); }, 0 );
// If an optimiser still runs, never drop the portal's styles as "unused".
add_filter( 'litespeed_ucss_whitelist', function ( $x ) { $x = (array) $x; foreach ( array( '.epe-', '.epg-', '.epl-' ) as $c ) $x[] = $c; return $x; } );

function epe_is_lms_page() {
	$ids = epe_lms_page_ids();
	return $ids && is_page( $ids );
}

/** Search engines: do not index the login page or the portal. */
add_filter( 'wp_robots', function ( $robots ) {
	if ( epe_is_lms_page() ) {
		$robots['noindex']  = true;
		$robots['nofollow'] = true;
		unset( $robots['index'], $robots['follow'] );
	}
	return $robots;
}, 99 );
add_filter( 'wpseo_robots', function ( $robots ) {
	return epe_is_lms_page() ? 'noindex, nofollow' : $robots;
}, 99 );
add_filter( 'wpseo_exclude_from_sitemap_by_post_ids', function ( $ids ) {
	return array_values( array_unique( array_merge( (array) $ids, epe_lms_page_ids() ) ) );
} );

/** Page caches (LiteSpeed and others): never cache the login page or the portal. */
add_action( 'template_redirect', function () {
	if ( ! epe_is_lms_page() ) return;
	epe_no_optimise_now();
	// No CSS/JS optimisation either: "unused CSS" removal strips the game styles (games are drawn by JavaScript
	// after the page loads) and "delay JS" keeps the games empty until the child touches the screen.
	do_action( 'litespeed_disable_all', 'Easy Peasy LMS page' );
	foreach ( array( 'DONOTCACHEPAGE', 'DONOTMINIFY', 'DONOTCDN' ) as $c ) if ( ! defined( $c ) ) define( $c, true );
	nocache_headers();
}, 1 );

/** Keep the portal's own files out of any optimiser (combine, defer, delay), on every page. */
add_filter( 'script_loader_tag', function ( $tag, $handle ) {
	return in_array( $handle, array( 'epe-games', 'epe-pics' ), true ) ? str_replace( '<script ', '<script data-no-optimize="1" data-no-defer="1" data-no-minify="1" data-cfasync="false" ', $tag ) : $tag;
}, 10, 2 );
add_filter( 'style_loader_tag', function ( $tag, $handle ) {
	return 'epe-lms' === $handle ? str_replace( '<link ', '<link data-no-optimize="1" ', $tag ) : $tag;
}, 10, 2 );
add_filter( 'litespeed_optimize_js_excludes', function ( $x ) { $x = (array) $x; $x[] = 'easy-peasy-lms/assets/'; return $x; } );
add_filter( 'litespeed_optm_js_defer_exc', function ( $x ) { $x = (array) $x; $x[] = 'easy-peasy-lms/assets/'; return $x; } );
add_filter( 'litespeed_optimize_css_excludes', function ( $x ) { $x = (array) $x; $x[] = 'easy-peasy-lms/assets/'; return $x; } );
