<?php
/** Data loading, access codes and settings. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epp_types() { return array( 'adults' => 'Adults', 'kids' => 'Kids' ); }

function epp_data( $name ) {
	static $cache = array();
	if ( ! preg_match( '/^[a-z0-9-]+$/', $name ) ) return null;
	if ( isset( $cache[ $name ] ) ) return $cache[ $name ];
	$f = EPP_DIR . 'data/' . $name . '.php';
	return $cache[ $name ] = is_readable( $f ) ? include $f : null;
}

function epp_settings() {
	return wp_parse_args( get_option( 'epp_settings', array() ), array(
		'whatsapp' => '923162138218',
		'adults_page' => 0, 'kids_page' => 0, 'public' => 0,
	) );
}

function epp_codes() { $c = get_option( 'epp_codes', array() ); return is_array( $c ) ? $c : array(); }

function epp_make_code() {
	$a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; $s = '';
	for ( $i = 0; $i < 10; $i++ ) $s .= $a[ random_int( 0, strlen( $a ) - 1 ) ];
	return 'EP-' . substr( $s, 0, 5 ) . '-' . substr( $s, 5 );
}

/** Returns the code record if the code is valid for this edition, else false. */
function epp_check_code( $code, $type, $dev = false ) {
	$code = strtoupper( trim( (string) $code ) );
	if ( ! $code ) return false;
	$all = epp_codes();
	if ( empty( $all[ $code ] ) ) return false;
	$r = $all[ $code ];
	if ( ! empty( $r['revoked'] ) ) return false;
	if ( ! empty( $r['expires'] ) && $r['expires'] < gmdate( 'Y-m-d' ) ) return false;
	if ( ! in_array( $r['type'], array( $type, 'both' ), true ) ) return false;
	if ( $dev !== false ) {
		$devs = isset( $r['devices'] ) && is_array( $r['devices'] ) ? $r['devices'] : array();
		if ( ! in_array( $dev, $devs, true ) ) return false;
	}
	return $r;
}

function epp_activate() {
	foreach ( array( 'adults' => 'English Planner For Adults', 'kids' => 'English Planner For Kids' ) as $t => $title ) {
		$slug = 'planner-' . $t;
		$old = get_page_by_path( $slug ); if ( $old ) { $s = epp_settings(); if ( ! $s[ $t . '_page' ] ) { $s[ $t . '_page' ] = $old->ID; update_option( 'epp_settings', $s ); } continue; }
		$id = wp_insert_post( array( 'post_title' => $title, 'post_name' => $slug, 'post_status' => 'private', 'post_type' => 'page', 'post_content' => '[easy_peasy_planner type="' . $t . '"]' ) );
		if ( $id && ! is_wp_error( $id ) ) { $s = epp_settings(); $s[ $t . '_page' ] = $id; update_option( 'epp_settings', $s ); }
	}
}

/** Words that can have a picture (all kids words, all levels). */
function epp_kid_words() {
	static $w = null; if ( null !== $w ) return $w;
	$w = array();
	foreach ( array( 'pre', 'a1' ) as $tr ) for ( $i = 1; $i <= 6; $i++ ) { $d = epp_data( "kids-$tr-u$i" ); if ( $d ) foreach ( $d['words'] as $x ) $w[ strtolower( $x ) ] = 1; }
	ksort( $w ); $w = array_keys( $w ); return $w;
}

/** Pictures for kids words: files in assets/pics (named word.png/jpg/webp/svg) and pictures added from the admin page or REST (kept in uploads, so plugin updates never remove them). */
function epp_pics() {
	$out = array();
	foreach ( (array) glob( EPP_DIR . 'assets/pics/*.{png,jpg,jpeg,webp,svg}', GLOB_BRACE ) as $f ) $out[ strtolower( pathinfo( $f, PATHINFO_FILENAME ) ) ] = EPP_URL . 'assets/pics/' . basename( $f );
	$m = get_option( 'epp_pics', array() );
	if ( is_array( $m ) ) foreach ( $m as $word => $url ) $out[ $word ] = $url;
	return $out;
}
function epp_pics_subdir( $u ) { $u['subdir'] = isset( $GLOBALS['epp_sub'] ) ? $GLOBALS['epp_sub'] : '/easy-peasy-planner/pics'; $u['path'] = $u['basedir'] . $u['subdir']; $u['url'] = $u['baseurl'] . $u['subdir']; return $u; }
/** Saves a picture file (already validated as image) for a word; returns url or false. */
function epp_pic_save_file( $word, $file ) {
	require_once ABSPATH . 'wp-admin/includes/file.php';
	$ft = wp_check_filetype( $file['name'], array( 'jpg|jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp', 'svg' => 'image/svg+xml' ) );
	if ( empty( $ft['ext'] ) ) return false;
	if ( 'svg' === $ft['ext'] && ! current_user_can( 'manage_options' ) ) return false;
	$file['name'] = $word . '-' . substr( md5( microtime() ), 0, 5 ) . '.' . $ft['ext'];
	add_filter( 'upload_dir', 'epp_pics_subdir' );
	$r = wp_handle_upload( $file, array( 'test_form' => false, 'mimes' => array( 'jpg|jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp', 'svg' => 'image/svg+xml' ) ) );
	remove_filter( 'upload_dir', 'epp_pics_subdir' );
	if ( ! empty( $r['error'] ) || empty( $r['url'] ) ) return false;
	$m = get_option( 'epp_pics', array() ); $m = is_array( $m ) ? $m : array(); $m[ $word ] = $r['url']; update_option( 'epp_pics', $m, false );
	return $r['url'];
}

/** Where characters appear (kids planner). Each slot shows one character: a built-in name, an uploaded picture, or none. */
function epp_char_slot_defs() {
	return array(
		'setup' => 'First Page (Welcome)', 'home' => 'Home Page', 'word' => 'Word Day', 'listen' => 'Listen Day', 'speak' => 'Say-It Day', 'read' => 'Read Day', 'write' => 'Write Day',
		'play' => 'Play Day', 'free' => 'Free Day', 'catch' => 'Catch-Up Day', 'show' => 'Show-Off Day', 'lock' => 'Locked Page', 'sticker' => 'New Sticker Pop-Up', 'cert' => 'Certificate', 'pguide' => 'Parent Guide',
	);
}
function epp_char_defaults() {
	return array( 'setup' => 'peasy', 'home' => 'peasy', 'word' => 'peasy', 'listen' => 'blu', 'speak' => 'honey', 'read' => 'kiki', 'write' => 'leo', 'play' => 'minty', 'free' => 'peasy', 'catch' => 'minty', 'show' => 'leo', 'lock' => 'blu', 'sticker' => 'peasy', 'cert' => 'peasy', 'pguide' => 'minty' );
}
function epp_char_slots() {
	$o = get_option( 'epp_char_slots', array() ); $o = is_array( $o ) ? $o : array();
	$o = array_intersect_key( $o, epp_char_slot_defs() );
	foreach ( $o as $k => $v ) if ( 'none' !== $v && ! isset( epp_char_names()[ $v ] ) && 0 !== strpos( (string) $v, 'http' ) ) unset( $o[ $k ] );
	return array_merge( epp_char_defaults(), $o );
}
function epp_char_names() { return array( 'peasy' => 'Peasy', 'minty' => 'Minty', 'blu' => 'Blu', 'honey' => 'Honey', 'kiki' => 'Kiki', 'leo' => 'Leo' ); }
function epp_char_set( $slot, $value ) {
	if ( ! isset( epp_char_slot_defs()[ $slot ] ) ) return false;
	$o = get_option( 'epp_char_slots', array() ); $o = is_array( $o ) ? $o : array();
	if ( '' === $value ) unset( $o[ $slot ] );
	elseif ( 'none' === $value || isset( epp_char_names()[ $value ] ) ) $o[ $slot ] = $value;
	elseif ( 0 === strpos( $value, 'http' ) && wp_parse_url( $value, PHP_URL_HOST ) === wp_parse_url( home_url(), PHP_URL_HOST ) ) $o[ $slot ] = esc_url_raw( $value );
	else return false;
	update_option( 'epp_char_slots', $o, false ); return true;
}

/** Voice: recorded audio (mp3) for characters and words. Key examples: say-home-en, say-home-ur, word-mango. Missing audio falls back to the phone's own voice. */
function epp_audio_key_ok( $k ) { return (bool) preg_match( '/^(say-[a-z]+-(en|ur)|word-[a-z0-9-]+|task-[a-z]+-(en|ur)|tour-[a-z]+-([0-9]+|offer|done)-(en|ur)|faq-[0-9]+-ur)$/', $k ); }
function epp_audio() {
	$out = array();
	foreach ( (array) glob( EPP_DIR . 'assets/audio/*.mp3' ) as $f ) $out[ pathinfo( $f, PATHINFO_FILENAME ) ] = EPP_URL . 'assets/audio/' . basename( $f );
	$m = get_option( 'epp_audio', array() );
	if ( is_array( $m ) ) foreach ( $m as $k => $u ) $out[ $k ] = $u;
	return $out;
}
function epp_audio_save_file( $key, $file ) {
	require_once ABSPATH . 'wp-admin/includes/file.php';
	if ( ! epp_audio_key_ok( $key ) ) return false;
	$ft = wp_check_filetype( $file['name'], array( 'mp3' => 'audio/mpeg' ) ); if ( empty( $ft['ext'] ) ) return false;
	$file['name'] = $key . '-' . substr( md5( microtime() ), 0, 5 ) . '.mp3';
	$GLOBALS['epp_sub'] = '/easy-peasy-planner/audio'; add_filter( 'upload_dir', 'epp_pics_subdir' );
	$r = wp_handle_upload( $file, array( 'test_form' => false, 'mimes' => array( 'mp3' => 'audio/mpeg' ) ) );
	remove_filter( 'upload_dir', 'epp_pics_subdir' ); unset( $GLOBALS['epp_sub'] );
	if ( ! empty( $r['error'] ) || empty( $r['url'] ) ) return false;
	$m = get_option( 'epp_audio', array() ); $m = is_array( $m ) ? $m : array(); $m[ $key ] = $r['url']; update_option( 'epp_audio', $m, false );
	return $r['url'];
}

/* ------------------------------------------------------------------
 * Extras: links (games, listening, words, reading, videos), sound, picture, note and task-text changes.
 * Placed by "scope": all | type:<daytype> | unit:<n> | unit:<n>:type:<daytype> | day:<n>   (n = day number 1 to 180).
 * Added from WordPress admin or from the REST route epp/v1/extras, so nothing needs a plugin update.
 * ------------------------------------------------------------------ */
function epp_extra_kinds() { return array( 'game' => 'Game', 'listen' => 'Listening Source', 'words' => 'Word Source', 'read' => 'Reading Source', 'video' => 'Video', 'other' => 'Link' ); }
function epp_extras_all() { $o = get_option( 'epp_extras', array() ); return is_array( $o ) ? $o : array(); }
function epp_scope_ok( $sc ) { return (bool) preg_match( '/^(all|type:[a-z]+|unit:[1-6]|unit:[1-6]:type:[a-z]+|day:\d{1,3})$/', (string) $sc ); }
function epp_url_ok( $u ) { return (bool) preg_match( '#^https?://#i', (string) $u ); }

/** op: add_link {kind,title,url} | remove_link {index} | set {audio,image,note,task,task_ur} | clear. Returns true or an error text. */
function epp_extras_apply( $type, $scope, $op, $p ) {
	if ( ! isset( epp_types()[ $type ] ) ) return 'Unknown planner';
	if ( ! epp_scope_ok( $scope ) ) return 'Unknown place (scope)';
	$all = epp_extras_all(); $e = isset( $all[ $type ][ $scope ] ) ? $all[ $type ][ $scope ] : array();
	if ( 'add_link' === $op ) {
		$kind = isset( epp_extra_kinds()[ $p['kind'] ?? '' ] ) ? $p['kind'] : 'other'; $url = esc_url_raw( (string) ( $p['url'] ?? '' ) ); $title = sanitize_text_field( (string) ( $p['title'] ?? '' ) );
		if ( ! epp_url_ok( $url ) ) return 'The link must start with http or https'; if ( '' === $title ) $title = epp_extra_kinds()[ $kind ];
		$e['links'][] = array( 'kind' => $kind, 'title' => $title, 'url' => $url );
	} elseif ( 'remove_link' === $op ) {
		$i = (int) ( $p['index'] ?? -1 ); if ( isset( $e['links'][ $i ] ) ) { array_splice( $e['links'], $i, 1 ); }
	} elseif ( 'set' === $op ) {
		foreach ( array( 'audio', 'image' ) as $k ) if ( isset( $p[ $k ] ) ) { $u = esc_url_raw( (string) $p[ $k ] ); if ( '' === $u ) unset( $e[ $k ] ); elseif ( epp_url_ok( $u ) ) $e[ $k ] = $u; else return 'The ' . $k . ' link must start with http or https'; }
		foreach ( array( 'note', 'task', 'task_ur' ) as $k ) if ( isset( $p[ $k ] ) ) { $t = sanitize_textarea_field( (string) $p[ $k ] ); if ( '' === $t ) unset( $e[ $k ] ); else $e[ $k ] = $t; }
	} elseif ( 'clear' === $op ) { $e = array(); }
	else return 'Unknown action';
	if ( empty( $e ) ) unset( $all[ $type ][ $scope ] ); else $all[ $type ][ $scope ] = $e;
	if ( empty( $all[ $type ] ) ) unset( $all[ $type ] );
	update_option( 'epp_extras', $all, false ); return true;
}

/** Everything that applies to one day: links add up; the most specific scope wins for single values. */
function epp_extras_for_day( $type, $n, $unit, $dtype ) {
	$a = epp_extras_all(); $a = isset( $a[ $type ] ) ? $a[ $type ] : array(); $out = array( 'links' => array() );
	foreach ( array( 'all', 'type:' . $dtype, 'unit:' . $unit, 'unit:' . $unit . ':type:' . $dtype, 'day:' . $n ) as $k ) {
		if ( empty( $a[ $k ] ) ) continue;
		if ( ! empty( $a[ $k ]['links'] ) ) $out['links'] = array_merge( $out['links'], $a[ $k ]['links'] );
		foreach ( array( 'audio', 'image', 'note', 'task', 'task_ur' ) as $f ) if ( isset( $a[ $k ][ $f ] ) ) $out[ $f ] = $a[ $k ][ $f ];
	}
	return $out;
}
function epp_extras_unit_links( $type, $unit ) { $a = epp_extras_all(); return isset( $a[ $type ][ 'unit:' . $unit ]['links'] ) ? $a[ $type ][ 'unit:' . $unit ]['links'] : array(); }
function epp_extras_resources( $type ) { $a = epp_extras_all(); return isset( $a[ $type ]['all']['links'] ) ? $a[ $type ]['all']['links'] : array(); }
function epp_extra_save_upload( $file, $sub ) {
	require_once ABSPATH . 'wp-admin/includes/file.php';
	$mimes = array( 'mp3' => 'audio/mpeg', 'jpg|jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp' );
	$GLOBALS['epp_sub'] = '/easy-peasy-planner/' . $sub; add_filter( 'upload_dir', 'epp_pics_subdir' );
	$r = wp_handle_upload( $file, array( 'test_form' => false, 'mimes' => $mimes ) );
	remove_filter( 'upload_dir', 'epp_pics_subdir' ); unset( $GLOBALS['epp_sub'] );
	return ( empty( $r['error'] ) && ! empty( $r['url'] ) ) ? $r['url'] : false;
}

/** Stickers for finished days (kids). Own pictures added here replace the built-in character stickers. */
function epp_stickers() { $o = get_option( 'epp_stickers', array() ); return is_array( $o ) ? array_values( array_filter( $o ) ) : array(); }
function epp_sticker_save_file( $file ) {
	require_once ABSPATH . 'wp-admin/includes/file.php';
	$mimes = array( 'png' => 'image/png', 'jpg|jpeg' => 'image/jpeg', 'webp' => 'image/webp', 'svg' => 'image/svg+xml' );
	$ft = wp_check_filetype( $file['name'], $mimes ); if ( empty( $ft['ext'] ) ) return false;
	$file['name'] = 'sticker-' . substr( md5( microtime() . $file['name'] ), 0, 8 ) . '.' . $ft['ext'];
	$GLOBALS['epp_sub'] = '/easy-peasy-planner/stickers'; add_filter( 'upload_dir', 'epp_pics_subdir' );
	$r = wp_handle_upload( $file, array( 'test_form' => false, 'mimes' => $mimes ) );
	remove_filter( 'upload_dir', 'epp_pics_subdir' ); unset( $GLOBALS['epp_sub'] );
	if ( ! empty( $r['error'] ) || empty( $r['url'] ) ) return false;
	$m = epp_stickers(); $m[] = $r['url']; update_option( 'epp_stickers', $m, false ); return $r['url'];
}
