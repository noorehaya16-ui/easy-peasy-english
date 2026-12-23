<?php
/** Admin: make and manage access codes. Payment is taken outside the site (WhatsApp), so the owner makes the code after payment. */
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'admin_menu', function () { add_menu_page( 'English Planner', 'English Planner', 'manage_options', 'epp', 'epp_admin_page', 'dashicons-calendar-alt', 60 ); } );

add_action( 'admin_init', function () {
	if ( ! current_user_can( 'manage_options' ) || empty( $_POST['epp_action'] ) ) return;
	check_admin_referer( 'epp_admin' );
	$codes = epp_codes(); $a = sanitize_key( $_POST['epp_action'] );
	if ( $a === 'make' ) {
		$n = max( 1, min( 50, absint( $_POST['count'] ?? 1 ) ) ); $t = in_array( $_POST['type'] ?? '', array( 'adults', 'kids', 'both' ), true ) ? $_POST['type'] : 'adults';
		$exp = preg_match( '/^\d{4}-\d{2}-\d{2}$/', $_POST['expires'] ?? '' ) ? $_POST['expires'] : '';
		for ( $i = 0; $i < $n; $i++ ) { $c = epp_make_code(); $codes[ $c ] = array( 'type' => $t, 'note' => sanitize_text_field( $_POST['note'] ?? '' ), 'created' => gmdate( 'Y-m-d' ), 'expires' => $exp, 'uses' => 0, 'max' => max( 1, min( 10, absint( $_POST['max'] ?? 2 ) ) ), 'devices' => array() ); }
	}
	if ( $a === 'revoke' ) { $c = sanitize_text_field( $_POST['code'] ?? '' ); if ( isset( $codes[ $c ] ) ) $codes[ $c ]['revoked'] = 1; }
	if ( $a === 'restore' ) { $c = sanitize_text_field( $_POST['code'] ?? '' ); if ( isset( $codes[ $c ] ) ) unset( $codes[ $c ]['revoked'] ); }
	if ( $a === 'reset' ) { $c = sanitize_text_field( $_POST['code'] ?? '' ); if ( isset( $codes[ $c ] ) ) $codes[ $c ]['devices'] = array(); }
	if ( $a === 'pics' && ! empty( $_FILES['pics']['name'] ) ) {
		$known = epp_kid_words(); $ok = 0; $bad = array();
		foreach ( (array) $_FILES['pics']['name'] as $i => $nm ) {
			if ( ! $nm || ! empty( $_FILES['pics']['error'][ $i ] ) ) continue;
			$word = strtolower( pathinfo( $nm, PATHINFO_FILENAME ) );
			if ( ! in_array( $word, $known, true ) ) { $bad[] = $nm; continue; }
			$f = array( 'name' => $nm, 'type' => $_FILES['pics']['type'][ $i ], 'tmp_name' => $_FILES['pics']['tmp_name'][ $i ], 'error' => 0, 'size' => $_FILES['pics']['size'][ $i ] );
			if ( epp_pic_save_file( $word, $f ) ) $ok++; else $bad[] = $nm;
		}
		wp_safe_redirect( admin_url( 'admin.php?page=epp&pics_ok=' . $ok . '&pics_bad=' . rawurlencode( implode( ', ', $bad ) ) ) ); exit;
	}
	if ( $a === 'audio' && ! empty( $_FILES['aud']['name'] ) ) {
		$ok = 0; $bad = array();
		foreach ( (array) $_FILES['aud']['name'] as $i => $nm ) {
			if ( ! $nm || ! empty( $_FILES['aud']['error'][ $i ] ) ) continue;
			$key = strtolower( pathinfo( $nm, PATHINFO_FILENAME ) );
			$f = array( 'name' => $nm, 'type' => $_FILES['aud']['type'][ $i ], 'tmp_name' => $_FILES['aud']['tmp_name'][ $i ], 'error' => 0, 'size' => $_FILES['aud']['size'][ $i ] );
			if ( epp_audio_save_file( $key, $f ) ) $ok++; else $bad[] = $nm;
		}
		wp_safe_redirect( admin_url( 'admin.php?page=epp&aud_ok=' . $ok . '&aud_bad=' . rawurlencode( implode( ', ', $bad ) ) ) ); exit;
	}
	if ( $a === 'auddel' ) { $k = sanitize_text_field( $_POST['key'] ?? '' ); $m = get_option( 'epp_audio', array() ); if ( is_array( $m ) ) { unset( $m[ $k ] ); update_option( 'epp_audio', $m, false ); } wp_safe_redirect( admin_url( 'admin.php?page=epp' ) ); exit; }
	if ( $a === 'extra' ) {
		$type = in_array( $_POST['x_type'] ?? '', array( 'adults', 'kids' ), true ) ? $_POST['x_type'] : 'adults';
		$k = sanitize_key( $_POST['x_scope'] ?? 'all' ); $dt = sanitize_key( $_POST['x_dtype'] ?? '' ); $un = absint( $_POST['x_unit'] ?? 0 ); $dy = absint( $_POST['x_day'] ?? 0 );
		$scope = 'all';
		if ( 'type' === $k ) $scope = 'type:' . $dt; elseif ( 'unit' === $k ) $scope = 'unit:' . $un; elseif ( 'unittype' === $k ) $scope = 'unit:' . $un . ':type:' . $dt; elseif ( 'day' === $k ) $scope = 'day:' . $dy;
		$msg = array();
		if ( ! empty( $_POST['x_url'] ) ) { $r = epp_extras_apply( $type, $scope, 'add_link', array( 'kind' => $_POST['x_kind'] ?? 'other', 'title' => wp_unslash( $_POST['x_title'] ?? '' ), 'url' => wp_unslash( $_POST['x_url'] ) ) ); if ( true !== $r ) $msg[] = $r; }
		$set = array();
		foreach ( array( 'audio', 'image', 'note', 'task', 'task_ur' ) as $f ) if ( isset( $_POST[ 'x_' . $f ] ) && '' !== trim( wp_unslash( $_POST[ 'x_' . $f ] ) ) ) $set[ $f ] = wp_unslash( $_POST[ 'x_' . $f ] );
		foreach ( array( 'audio' => 'audio', 'image' => 'images' ) as $f => $sub ) if ( ! empty( $_FILES[ 'x_' . $f . '_file' ]['name'] ) && empty( $_FILES[ 'x_' . $f . '_file' ]['error'] ) ) { $u = epp_extra_save_upload( $_FILES[ 'x_' . $f . '_file' ], $sub ); if ( $u ) $set[ $f ] = $u; else $msg[] = 'The ' . $f . ' file was not accepted'; }
		if ( $set ) { $r = epp_extras_apply( $type, $scope, 'set', $set ); if ( true !== $r ) $msg[] = $r; }
		wp_safe_redirect( admin_url( 'admin.php?page=epp&x_ok=1' . ( $msg ? '&x_msg=' . rawurlencode( implode( ' / ', $msg ) ) : '' ) ) ); exit;
	}
	if ( $a === 'extradel' ) {
		$type = sanitize_key( $_POST['x_type'] ?? '' ); $scope = sanitize_text_field( $_POST['x_scope'] ?? '' ); $what = sanitize_key( $_POST['x_what'] ?? '' );
		if ( 'link' === $what ) epp_extras_apply( $type, $scope, 'remove_link', array( 'index' => (int) ( $_POST['x_index'] ?? -1 ) ) ); elseif ( 'all' === $what ) epp_extras_apply( $type, $scope, 'clear', array() ); else epp_extras_apply( $type, $scope, 'set', array( $what => '' ) );
		wp_safe_redirect( admin_url( 'admin.php?page=epp' ) ); exit;
	}
	if ( $a === 'stk' && ! empty( $_FILES['stk']['name'] ) ) {
		$ok = 0;
		foreach ( (array) $_FILES['stk']['name'] as $i => $nm ) {
			if ( ! $nm || ! empty( $_FILES['stk']['error'][ $i ] ) ) continue;
			$f = array( 'name' => $nm, 'type' => $_FILES['stk']['type'][ $i ], 'tmp_name' => $_FILES['stk']['tmp_name'][ $i ], 'error' => 0, 'size' => $_FILES['stk']['size'][ $i ] );
			if ( epp_sticker_save_file( $f ) ) $ok++;
		}
		wp_safe_redirect( admin_url( 'admin.php?page=epp&stk_ok=' . $ok ) ); exit;
	}
	if ( $a === 'stkdel' ) { $m = epp_stickers(); unset( $m[ (int) ( $_POST['i'] ?? -1 ) ] ); update_option( 'epp_stickers', array_values( $m ), false ); wp_safe_redirect( admin_url( 'admin.php?page=epp' ) ); exit; }
	if ( $a === 'picdel' ) { $w = sanitize_text_field( $_POST['word'] ?? '' ); $m = get_option( 'epp_pics', array() ); if ( is_array( $m ) ) { unset( $m[ $w ] ); update_option( 'epp_pics', $m, false ); } wp_safe_redirect( admin_url( 'admin.php?page=epp' ) ); exit; }
	if ( $a === 'chars' ) {
		foreach ( epp_char_slot_defs() as $slot => $lab ) {
			$v = sanitize_text_field( $_POST['char'][ $slot ] ?? '' );
			if ( ! empty( $_FILES['charfile']['name'][ $slot ] ) && empty( $_FILES['charfile']['error'][ $slot ] ) ) {
				$f = array( 'name' => $_FILES['charfile']['name'][ $slot ], 'type' => $_FILES['charfile']['type'][ $slot ], 'tmp_name' => $_FILES['charfile']['tmp_name'][ $slot ], 'error' => 0, 'size' => $_FILES['charfile']['size'][ $slot ] );
				$u = epp_pic_save_file( 'char-' . $slot, $f ); if ( $u ) { $m = get_option( 'epp_pics', array() ); unset( $m[ 'char-' . $slot ] ); update_option( 'epp_pics', $m, false ); $v = $u; }
			}
			epp_char_set( $slot, $v );
		}
		wp_safe_redirect( admin_url( 'admin.php?page=epp&chars_ok=1' ) ); exit;
	}
	if ( $a === 'settings' ) { $s = epp_settings(); $s['whatsapp'] = preg_replace( '/\D/', '', $_POST['whatsapp'] ?? '' ); update_option( 'epp_settings', $s ); }
	update_option( 'epp_codes', $codes, false );
	wp_safe_redirect( admin_url( 'admin.php?page=epp&done=1' ) ); exit;
} );

function epp_admin_page() {
	$s = epp_settings(); $codes = epp_codes(); $nonce = wp_nonce_field( 'epp_admin', '_wpnonce', true, false );
	echo '<div class="wrap"><h1>Easy Peasy English Planner</h1>'; epp_vis_card();
	foreach ( array( 'adults', 'kids' ) as $t ) { $p = (int) $s[ $t . '_page' ]; if ( $p && get_post( $p ) ) echo '<p>' . esc_html( ucfirst( $t ) ) . ' planner page: <a href="' . esc_url( get_edit_post_link( $p ) ) . '">edit</a> &middot; status <strong>' . esc_html( get_post_status( $p ) ) . '</strong> &middot; <a target="_blank" href="' . esc_url( get_permalink( $p ) ) . '">open</a> (shortcode <code>[easy_peasy_planner type="' . $t . '"]</code>)</p>'; }
	echo '<h2>Make Access Codes</h2><p>After a student has paid you (WhatsApp), make a code here and send it to the student. The code opens every month of the planner. Codes can be switched off at any time.</p>';
	echo '<form method="post">' . $nonce . '<input type="hidden" name="epp_action" value="make"><table class="form-table"><tr><th>Planner</th><td><select name="type"><option value="adults">Adults</option><option value="kids">Kids</option><option value="both">Both</option></select></td></tr><tr><th>How Many Codes</th><td><input type="number" name="count" value="1" min="1" max="50"></td></tr><tr><th>Student Name Or Note</th><td><input class="regular-text" name="note"></td></tr><tr><th>Devices Allowed Per Code</th><td><input type="number" name="max" value="2" min="1" max="10"> <span class="description">Phone plus laptop is 2. A code on more devices than this stops working there, so sharing a code does not help.</span></td></tr><tr><th>Valid Until (Optional)</th><td><input type="date" name="expires"></td></tr></table>';
	submit_button( 'Make Codes' ); echo '</form>';
	echo '<h2>Codes (' . count( $codes ) . ')</h2><table class="widefat striped"><thead><tr><th>Code</th><th>Planner</th><th>Note</th><th>Made</th><th>Until</th><th>Devices</th><th>Status</th><th></th></tr></thead><tbody>';
	foreach ( array_reverse( $codes, true ) as $c => $r ) {
		echo '<tr><td><code>' . esc_html( $c ) . '</code></td><td>' . esc_html( $r['type'] ) . '</td><td>' . esc_html( $r['note'] ) . '</td><td>' . esc_html( $r['created'] ) . '</td><td>' . esc_html( $r['expires'] ?: 'No limit' ) . '</td><td>' . count( (array) ( $r['devices'] ?? array() ) ) . ' / ' . (int) ( $r['max'] ?? 2 ) . '</td><td>' . ( ! empty( $r['revoked'] ) ? 'Switched off' : 'Active' ) . '</td><td><form method="post">' . $nonce . '<input type="hidden" name="code" value="' . esc_attr( $c ) . '"><input type="hidden" name="epp_action" value="' . ( ! empty( $r['revoked'] ) ? 'restore' : 'revoke' ) . '"><button class="button">' . ( ! empty( $r['revoked'] ) ? 'Switch On' : 'Switch Off' ) . '</button></form> <form method="post" style="display:inline">' . $nonce . '<input type="hidden" name="code" value="' . esc_attr( $c ) . '"><input type="hidden" name="epp_action" value="reset"><button class="button">Reset Devices</button></form></td></tr>';
	}
	echo '</tbody></table>';
	if ( isset( $_GET['pics_ok'] ) ) echo '<div class="notice notice-success"><p>Pictures added: ' . (int) $_GET['pics_ok'] . '.' . ( ! empty( $_GET['pics_bad'] ) ? ' Not added (name does not match a word, or not an image): ' . esc_html( wp_unslash( $_GET['pics_bad'] ) ) : '' ) . '</p></div>';
	$pics = epp_pics(); $words = epp_kid_words(); $miss = array_diff( $words, array_keys( $pics ) );
	echo '<h2>Kids Pictures</h2><p>Pictures show next to each word in the kids planner. Name each file after its word, for example <code>mango.jpg</code> or <code>cat.png</code> (jpg, png, webp or svg). You can choose many files at once. Pictures stay safe when the plugin is updated. Please use only CC0 or public domain pictures, no pigs, and no real photos of girls or women (cartoon girls in hijab are fine).</p>';
	echo '<form method="post" enctype="multipart/form-data">' . $nonce . '<input type="hidden" name="epp_action" value="pics"><input type="file" name="pics[]" multiple accept="image/*"> ';
	submit_button( 'Upload Pictures', 'secondary', 'submit', false ); echo '</form>';
	echo '<p><strong>' . ( count( $words ) - count( $miss ) ) . ' of ' . count( $words ) . ' words have a picture.</strong> Missing: ' . ( $miss ? esc_html( implode( ', ', $miss ) ) : 'none' ) . '</p><div style="display:flex;flex-wrap:wrap;gap:8px">';
	foreach ( $words as $w ) { if ( empty( $pics[ $w ] ) ) continue; echo '<div style="text-align:center;width:84px"><img src="' . esc_url( $pics[ $w ] ) . '" style="width:72px;height:72px;object-fit:cover;border-radius:8px"><br>' . esc_html( $w ) . '<form method="post" style="margin:0">' . $nonce . '<input type="hidden" name="epp_action" value="picdel"><input type="hidden" name="word" value="' . esc_attr( $w ) . '"><button class="button-link" style="color:#b32d2e">Remove</button></form></div>'; }
	echo '</div>';
	if ( isset( $_GET['chars_ok'] ) ) echo '<div class="notice notice-success"><p>Characters saved.</p></div>';
	$cs = epp_char_slots();
	echo '<h2>Characters (Kids Planner)</h2><p>Friendly characters guide the children. Choose who appears where, or upload your own picture for any place (jpg, png, webp or svg). Pictures must be CC0 or public domain or made by us, no pigs, and no real photos of girls or women.</p><div id="epp-char-prev" style="display:flex;gap:12px;flex-wrap:wrap;margin:8px 0">';
	foreach ( epp_char_names() as $k => $n ) echo '<div style="text-align:center;width:90px"><div data-ch="' . esc_attr( $k ) . '" style="width:84px"></div>' . esc_html( $n ) . '</div>';
	echo '</div><form method="post" enctype="multipart/form-data">' . $nonce . '<input type="hidden" name="epp_action" value="chars"><table class="widefat striped" style="max-width:820px"><thead><tr><th>Place</th><th>Character</th><th>Or Upload Your Own Picture</th></tr></thead><tbody>';
	foreach ( epp_char_slot_defs() as $slot => $lab ) {
		$cur = $cs[ $slot ]; $isurl = 0 === strpos( $cur, 'http' );
		echo '<tr><td>' . esc_html( $lab ) . '</td><td><select name="char[' . esc_attr( $slot ) . ']"><option value="none"' . selected( $cur, 'none', false ) . '>No Character</option>';
		foreach ( epp_char_names() as $k => $n ) echo '<option value="' . esc_attr( $k ) . '"' . selected( $cur, $k, false ) . '>' . esc_html( $n ) . '</option>';
		if ( $isurl ) echo '<option value="' . esc_attr( $cur ) . '" selected>My Own Picture</option>';
		echo '</select></td><td>' . ( $isurl ? '<img src="' . esc_url( $cur ) . '" style="width:40px;height:40px;object-fit:contain;vertical-align:middle"> ' : '' ) . '<input type="file" name="charfile[' . esc_attr( $slot ) . ']" accept="image/*"></td></tr>';
	}
	echo '</tbody></table>'; submit_button( 'Save Characters' ); echo '</form>';
	wp_enqueue_script( 'epp-chars-admin', EPP_URL . 'assets/characters.js', array(), EPP_VERSION, true );
	wp_add_inline_script( 'epp-chars-admin', 'document.addEventListener("DOMContentLoaded",function(){document.querySelectorAll("[data-ch]").forEach(function(e){e.innerHTML=EPPChars.svg(e.dataset.ch,"happy")})});' );
	if ( isset( $_GET['aud_ok'] ) ) echo '<div class="notice notice-success"><p>Audio added: ' . (int) $_GET['aud_ok'] . '.' . ( ! empty( $_GET['aud_bad'] ) ? ' Not added (file name is not a known voice name, or not an mp3): ' . esc_html( wp_unslash( $_GET['aud_bad'] ) ) : '' ) . '</p></div>';
	$aud = epp_audio(); $akeys = array();
	foreach ( array_keys( epp_char_slot_defs() ) as $sl ) { $akeys[] = 'say-' . $sl . '-en'; $akeys[] = 'say-' . $sl . '-ur'; }
	echo '<h2>Kids Voice (Recorded Audio)</h2><p style="max-width:820px">The planner already reads everything aloud with the phone\'s own voice. When you add a recorded mp3 here, the recording plays instead. Name each file after what it says: <code>say-home-en.mp3</code> (character line, English), <code>say-home-ur.mp3</code> (Urdu), or <code>word-mango.mp3</code> (a word). You can choose many files at once.</p>';
	echo '<form method="post" enctype="multipart/form-data">' . $nonce . '<input type="hidden" name="epp_action" value="audio"><input type="file" name="aud[]" multiple accept="audio/mpeg,.mp3"> '; submit_button( 'Upload Audio', 'secondary', 'submit', false ); echo '</form>';
	$have = 0; foreach ( $akeys as $k ) if ( ! empty( $aud[ $k ] ) ) $have++;
	echo '<p><strong>' . $have . ' of ' . count( $akeys ) . ' character lines recorded.</strong> Words recorded: ' . count( array_filter( array_keys( $aud ), function ( $k ) { return 0 === strpos( $k, 'word-' ); } ) ) . '.</p><p style="max-width:820px">';
	foreach ( $aud as $k => $u ) echo '<span style="display:inline-block;margin:2px 8px 2px 0"><code>' . esc_html( $k ) . '</code> <form method="post" style="display:inline">' . $nonce . '<input type="hidden" name="epp_action" value="auddel"><input type="hidden" name="key" value="' . esc_attr( $k ) . '"><button class="button-link" style="color:#b32d2e">Remove</button></form></span>';
	echo '</p>';
	if ( isset( $_GET['x_ok'] ) ) echo '<div class="notice notice-success"><p>Saved.' . ( ! empty( $_GET['x_msg'] ) ? ' Note: ' . esc_html( wp_unslash( $_GET['x_msg'] ) ) : '' ) . '</p></div>';
	$dts = array(); foreach ( array( 'adults', 'kids' ) as $tt ) { $mm = epp_data( $tt . '-meta' ); if ( $mm ) foreach ( $mm['day_types'] as $d ) $dts[ $d['k'] ] = $d['en']; }
	echo '<h2>Extras: Links, Sound, Pictures And Text</h2><p style="max-width:860px">Add a game, a listening source, a word source, a video, a sound, a picture, a note, or a different task text to any day, to every day of one type, to a whole month, or to all days. Nothing needs a plugin update. Locked days stay locked: extras on a locked day only show to students with a code.</p>';
	echo '<form method="post" enctype="multipart/form-data">' . $nonce . '<input type="hidden" name="epp_action" value="extra"><table class="form-table" style="max-width:860px"><tr><th>Planner</th><td><select name="x_type"><option value="adults">Adults</option><option value="kids">Kids</option></select></td></tr>';
	echo '<tr><th>Where</th><td><select name="x_scope"><option value="all">All Days</option><option value="type">Every Day Of One Type</option><option value="unit">One Whole Month</option><option value="unittype">One Type In One Month</option><option value="day">One Day</option></select> Type: <select name="x_dtype"><option value="">-</option>';
	foreach ( $dts as $k => $lab ) echo '<option value="' . esc_attr( $k ) . '">' . esc_html( $lab ) . '</option>';
	echo '</select> Month: <input type="number" name="x_unit" min="1" max="6" style="width:60px"> Day (1 to 180): <input type="number" name="x_day" min="1" max="180" style="width:70px"></td></tr>';
	echo '<tr><th>Add A Link</th><td><select name="x_kind">'; foreach ( epp_extra_kinds() as $k => $lab ) echo '<option value="' . esc_attr( $k ) . '">' . esc_html( $lab ) . '</option>'; echo '</select> <input name="x_title" placeholder="Button Title" class="regular-text"><br><input name="x_url" placeholder="https://..." class="large-text"></td></tr>';
	echo '<tr><th>Sound (mp3)</th><td><input name="x_audio" placeholder="mp3 link" class="regular-text"> or <input type="file" name="x_audio_file" accept="audio/mpeg"></td></tr><tr><th>Picture</th><td><input name="x_image" placeholder="picture link" class="regular-text"> or <input type="file" name="x_image_file" accept="image/*"></td></tr>';
	echo '<tr><th>Note For The Student</th><td><textarea name="x_note" rows="2" class="large-text"></textarea></td></tr><tr><th>Different Task Text</th><td><textarea name="x_task" rows="2" class="large-text" placeholder="English"></textarea><textarea name="x_task_ur" rows="2" class="large-text" placeholder="Urdu"></textarea></td></tr></table>';
	submit_button( 'Save Extras' ); echo '</form>';
	$ex = epp_extras_all();
	if ( $ex ) {
		echo '<table class="widefat striped" style="max-width:980px"><thead><tr><th>Planner</th><th>Where</th><th>What</th><th></th></tr></thead><tbody>';
		foreach ( $ex as $tt => $sc ) foreach ( $sc as $scope => $e ) {
			$what = '';
			foreach ( (array) ( $e['links'] ?? array() ) as $i => $l ) $what .= '<div>' . esc_html( epp_extra_kinds()[ $l['kind'] ] ?? 'Link' ) . ': <a href="' . esc_url( $l['url'] ) . '" target="_blank">' . esc_html( $l['title'] ) . '</a> <form method="post" style="display:inline">' . $nonce . '<input type="hidden" name="epp_action" value="extradel"><input type="hidden" name="x_type" value="' . esc_attr( $tt ) . '"><input type="hidden" name="x_scope" value="' . esc_attr( $scope ) . '"><input type="hidden" name="x_what" value="link"><input type="hidden" name="x_index" value="' . (int) $i . '"><button class="button-link" style="color:#b32d2e">Remove</button></form></div>';
			foreach ( array( 'audio' => 'Sound', 'image' => 'Picture', 'note' => 'Note', 'task' => 'Task Text', 'task_ur' => 'Task Text (Urdu)' ) as $f => $lab ) if ( isset( $e[ $f ] ) ) $what .= '<div>' . esc_html( $lab ) . ': ' . esc_html( mb_substr( $e[ $f ], 0, 80 ) ) . ' <form method="post" style="display:inline">' . $nonce . '<input type="hidden" name="epp_action" value="extradel"><input type="hidden" name="x_type" value="' . esc_attr( $tt ) . '"><input type="hidden" name="x_scope" value="' . esc_attr( $scope ) . '"><input type="hidden" name="x_what" value="' . esc_attr( $f ) . '"><button class="button-link" style="color:#b32d2e">Remove</button></form></div>';
			echo '<tr><td>' . esc_html( $tt ) . '</td><td><code>' . esc_html( $scope ) . '</code></td><td>' . $what . '</td><td><form method="post">' . $nonce . '<input type="hidden" name="epp_action" value="extradel"><input type="hidden" name="x_type" value="' . esc_attr( $tt ) . '"><input type="hidden" name="x_scope" value="' . esc_attr( $scope ) . '"><input type="hidden" name="x_what" value="all"><button class="button">Clear All Here</button></form></td></tr>';
		}
		echo '</tbody></table>';
	}
	$subs = epp_subs(); $ver = count( array_filter( $subs, function ( $x ) { return ! empty( $x['verified'] ); } ) ); $wk = count( array_filter( $subs, function ( $x ) { return ! empty( $x['verified'] ) && 'weekly' === $x['freq']; } ) );
	echo '<h2>Progress Emails</h2><p style="max-width:860px">Students with an access code can give their email (for kids, the parent\'s email) on the Progress page. They confirm it by a link, then get a report on demand and every Sunday evening. Confirmed addresses: <strong>' . $ver . '</strong>, weekly reports on: <strong>' . $wk . '</strong>. Emails are sent with WordPress mail. If emails do not arrive in Gmail, install an SMTP or Brevo mail plugin on the website.</p>';
	if ( isset( $_GET['stk_ok'] ) ) echo '<div class="notice notice-success"><p>Stickers added: ' . (int) $_GET['stk_ok'] . '.</p></div>';
	$stk = epp_stickers();
	echo '<h2>Kids Stickers</h2><p style="max-width:860px">Every finished day gives a sticker. Without any picture here, the stickers are Peasy and her friends (Minty, Blu, Honey, Kiki, Leo). If you add your own pictures (png, webp, jpg or svg, square works best), they are used instead, in the order you add them, and repeat after the last one. Please use only CC0 or public domain pictures, no pigs, and no real photos of girls or women.</p>';
	echo '<form method="post" enctype="multipart/form-data">' . $nonce . '<input type="hidden" name="epp_action" value="stk"><input type="file" name="stk[]" multiple accept="image/*"> '; submit_button( 'Add Stickers', 'secondary', 'submit', false ); echo '</form><div style="display:flex;flex-wrap:wrap;gap:10px;margin:10px 0">';
	foreach ( $stk as $i => $u ) echo '<div style="text-align:center;width:84px"><img src="' . esc_url( $u ) . '" style="width:72px;height:72px;object-fit:contain;background:#eee;border-radius:12px"><br>' . ( $i + 1 ) . '<form method="post" style="margin:0">' . $nonce . '<input type="hidden" name="epp_action" value="stkdel"><input type="hidden" name="i" value="' . (int) $i . '"><button class="button-link" style="color:#b32d2e">Remove</button></form></div>';
	echo '</div>' . ( $stk ? '' : '<p>No custom stickers yet. The built-in character stickers are in use.</p>' );
	echo '<h2>Settings</h2><form method="post">' . $nonce . '<input type="hidden" name="epp_action" value="settings"><table class="form-table"><tr><th>WhatsApp Number (For Get Access Button)</th><td><input class="regular-text" name="whatsapp" value="' . esc_attr( $s['whatsapp'] ) . '"></td></tr></table>';
	submit_button(); echo '</form></div>';
}
