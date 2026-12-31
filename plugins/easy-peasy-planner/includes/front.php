<?php
/** Shortcode, installable-app files (manifest, service worker) and assets. */
if ( ! defined( 'ABSPATH' ) ) exit;

add_shortcode( 'easy_peasy_planner', function ( $atts ) {
	$a = shortcode_atts( array( 'type' => 'adults' ), $atts ); $t = isset( epp_types()[ $a['type'] ] ) ? $a['type'] : 'adults';
	$s = epp_settings(); $m = epp_rest_meta( $t, "" ); if ( $m ) $m['resources'] = epp_extras_resources( $t ); if ( 'kids' === $t ) { $m['pics'] = epp_pics(); $m['chars'] = epp_char_slots(); $m['audio'] = epp_audio(); $m['stickers'] = epp_stickers(); }
	if ( ! epp_can_see() ) return '';
	if ( 'adults' === $t ) $m['audio'] = array_filter( epp_audio(), function ( $k ) { return 0 === strpos( $k, 'tour-' ) || 0 === strpos( $k, 'faq-' ); }, ARRAY_FILTER_USE_KEY );
	$cfg = array(
		'type' => $t, 'rest' => esc_url_raw( rest_url( 'epp/v1/' ) ), 'meta' => $m, 'home' => get_permalink(),
		'wa' => preg_replace( '/\D/', '', $s['whatsapp'] ), 'sw' => esc_url_raw( home_url( '/?epp_sw=1' ) ),
		'manifest' => esc_url_raw( home_url( '/?epp_manifest=' . $t ) ), 'swscope' => trailingslashit( wp_parse_url( get_permalink(), PHP_URL_PATH ) ),
		'v' => EPP_VERSION, 'assets' => EPP_URL . 'assets/', 'site' => esc_url_raw( home_url( '/' ) ),
	);
	if ( ! epp_public() ) $cfg['key'] = epp_private_key();
	if ( current_user_can( 'manage_options' ) ) { epp_no_cache(); $cfg['owner'] = epp_owner_code(); }
	wp_enqueue_style( 'epp', EPP_URL . 'assets/planner.css', array(), EPP_VERSION );
	wp_enqueue_style( 'epp-glass', EPP_URL . 'assets/planner-glass.css', array( 'epp' ), EPP_VERSION );
	wp_enqueue_style( 'epp-light', EPP_URL . 'assets/planner-light.css', array( 'epp-glass' ), EPP_VERSION );
	wp_enqueue_style( 'epp-dash', EPP_URL . 'assets/planner-dash.css', array( 'epp-light' ), EPP_VERSION );
	wp_enqueue_style( 'epp-paper', EPP_URL . 'assets/planner-paper.css', array( 'epp-dash' ), EPP_VERSION );
	wp_add_inline_style( 'epp', epp_urdu_font_face() );
	wp_register_script( 'epp-chars', EPP_URL . 'assets/characters.js', array(), EPP_VERSION, true );
	wp_register_script( 'epp-options', EPP_URL . 'assets/planner-options.js', array(), EPP_VERSION, true );
	wp_enqueue_script( 'epp', EPP_URL . 'assets/planner.js', array( 'epp-chars', 'epp-options' ), EPP_VERSION, true );
	wp_add_inline_script( 'epp', 'window.EPP_CFG=' . wp_json_encode( $cfg ) . ';', 'before' );
	return '<div id="epp-app" class="epp epp-' . esc_attr( $t ) . ' epp-glass' . '" data-theme="babypink" data-tone="light" data-type="' . esc_attr( $t ) . '"><noscript>Please turn on JavaScript to use the planner.</noscript></div>';
} );

/** Urdu text uses the website's own Jameel Noori Nastaleeq file (Media Library, Elementor custom font), found once and remembered. */
function epp_urdu_font_url() {
	$url = (string) get_option( 'epp_urdu_font_url', '' );
	if ( $url ) return 'none' === $url ? '' : $url;
	if ( function_exists( 'epe_urdu_font_url' ) ) $url = (string) epe_urdu_font_url();
	if ( ! $url ) {
		global $wpdb;
		$url = (string) $wpdb->get_var( "SELECT guid FROM {$wpdb->posts} WHERE post_type = 'attachment' AND guid LIKE '%Jameel%Noori%' AND ( guid LIKE '%.ttf' OR guid LIKE '%.woff2' OR guid LIKE '%.woff' OR guid LIKE '%.otf' ) ORDER BY ID DESC LIMIT 1" );
	}
	$url = $url ? set_url_scheme( $url ) : '';
	update_option( 'epp_urdu_font_url', $url ? $url : 'none', false );
	return $url;
}
function epp_urdu_font_face() {
	$url = epp_urdu_font_url();
	$src = "local('Jameel Noori Nastaleeq'),url('" . esc_url_raw( EPP_URL . 'assets/fonts/jameel-noori-nastaleeq-planner.woff2' ) . "') format('woff2')" . ( $url ? ",url('" . esc_url_raw( $url ) . "') format('truetype')" : '' );
	return "@font-face{font-family:'EPP Urdu';src:" . $src . ";font-display:swap;unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF}";
}

/** Library for locked adults part: sent only with a valid code. */
add_action( 'rest_api_init', function () {
	register_rest_route( 'epp/v1', '/library', array( 'methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => function ( $r ) {
		if ( ! epp_check_code( epp_req_code( $r ), 'adults', epp_req_dev( $r ) ) ) return new WP_REST_Response( array( 'ok' => false ), 403 );
		return array( 'ok' => true, 'library' => epp_data( 'adults-library' ) );
	} ) );
} );

function epp_page_type( $post ) { return $post && has_shortcode( $post->post_content, 'easy_peasy_planner' ) ? ( preg_match( '/type=["\']?kids/', $post->post_content ) ? 'kids' : 'adults' ) : ''; }
add_filter( 'show_admin_bar', function ( $on ) { return ! is_admin() && did_action( 'wp' ) && is_singular( 'page' ) && epp_page_type( get_post() ) ? false : $on; } ); // the bar would cover the top of the planner
add_filter( 'template_include', function ( $tpl ) { return is_singular( 'page' ) && epp_can_see() && epp_page_type( get_post() ) ? EPP_DIR . 'includes/app-page.php' : $tpl; }, 9999 );

add_action( 'wp_head', 'epp_head_tags' );
function epp_head_tags() {
	if ( ! is_singular() ) return;
	global $post; if ( ! $post || ! has_shortcode( $post->post_content, 'easy_peasy_planner' ) ) return;
	$t = preg_match( '/type="kids"/', $post->post_content ) ? 'kids' : 'adults';
	echo '<link rel="manifest" href="' . esc_url( home_url( '/?epp_manifest=' . $t ) ) . '">' . "\n" . '<meta name="theme-color" content="#ffd3e4">' . "\n" . '<meta name="apple-mobile-web-app-capable" content="yes">' . "\n" . '<meta name="apple-mobile-web-app-title" content="' . ( $t === 'kids' ? 'EP Kids Planner' : 'EP Planner' ) . '">' . "\n" . '<link rel="apple-touch-icon" href="' . esc_url( EPP_URL . 'assets/icon-192.png' ) . '">' . "\n";
}

add_action( 'template_redirect', function () {
	if ( isset( $_GET['epp_manifest'] ) ) {
		$t = $_GET['epp_manifest'] === 'kids' ? 'kids' : 'adults'; $s = epp_settings(); $pid = (int) $s[ $t . '_page' ];
		$url = $pid ? get_permalink( $pid ) : home_url( '/' ); $scope = trailingslashit( wp_parse_url( $url, PHP_URL_PATH ) );
		nocache_headers(); header( 'Content-Type: application/manifest+json; charset=utf-8' );
		echo wp_json_encode( array(
			'name' => $t === 'kids' ? 'Easy Peasy English Planner For Kids' : 'Easy Peasy English Planner', 'short_name' => $t === 'kids' ? 'EP Kids' : 'EP Planner',
			'start_url' => add_query_arg( 'pwa', '1', $url ), 'scope' => $scope, 'display' => 'standalone', 'orientation' => 'portrait',
			'background_color' => '#ffe3ee', 'theme_color' => '#ffd3e4', 'description' => 'Your English planner: fill it in daily and watch your progress grow.',
			'icons' => array(
				array( 'src' => EPP_URL . 'assets/icon-192.png', 'sizes' => '192x192', 'type' => 'image/png', 'purpose' => 'any' ),
				array( 'src' => EPP_URL . 'assets/icon-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'any' ),
				array( 'src' => EPP_URL . 'assets/icon-maskable-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'maskable' ),
			),
		), JSON_UNESCAPED_SLASHES );
		exit;
	}
	if ( isset( $_GET['epp_sw'] ) ) {
		$s = epp_settings(); $paths = array();
		foreach ( array( 'adults', 'kids' ) as $t ) if ( $s[ $t . '_page' ] ) $paths[] = trailingslashit( wp_parse_url( get_permalink( $s[ $t . '_page' ] ), PHP_URL_PATH ) );
		header( 'Content-Type: application/javascript; charset=utf-8' ); header( 'Cache-Control: no-cache' );
		header( 'Service-Worker-Allowed: /' );
		echo 'const UP="' . wp_parse_url( wp_upload_dir()['baseurl'], PHP_URL_PATH ) . '/easy-peasy-planner/";' . "\n";
		echo 'const V="epp-' . EPP_VERSION . '",PAGES=' . wp_json_encode( $paths ) . ',ASSET="' . wp_parse_url( EPP_URL, PHP_URL_PATH ) . '",REST="' . wp_parse_url( rest_url( 'epp/v1/' ), PHP_URL_PATH ) . '";' . "\n";
		readfile( EPP_DIR . 'assets/sw.js' );
		exit;
	}
} );
