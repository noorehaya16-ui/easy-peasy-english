<?php
/**
 * Lesson packs: import ready-made lessons (with words, Urdu, teacher plan and games) from JSON,
 * show them to students with the game player, save game scores and spoken recordings.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPE_PACK_FILE', EPE_DIR . 'data/kids-course.json.php' );

/* ---------- Helpers ---------- */

function epe_pack_level( $course, $level ) {
	$k = strtolower( trim( preg_replace( '/\s+/', '-', (string) $level ) ) );
	if ( epe_valid_level( $k ) ) return $k;
	foreach ( epe_levels() as $key => $lv ) {
		if ( 0 === strcasecmp( $lv['label'], (string) $level ) || 0 === strcasecmp( $lv['label'], (string) $course ) ) return $key;
		if ( $course && false !== stripos( $lv['label'], (string) $course ) ) return $key;
	}
	return '';
}

/** Clean every string in imported data (no HTML is ever kept). */
function epe_pack_clean( $v ) {
	if ( is_array( $v ) ) {
		$out = array();
		foreach ( $v as $k => $x ) $out[ is_int( $k ) ? $k : sanitize_key( $k ) ] = epe_pack_clean( $x );
		return $out;
	}
	if ( is_bool( $v ) || is_int( $v ) || is_float( $v ) ) return $v;
	return sanitize_text_field( (string) $v );
}

/** Very small Markdown → HTML for teacher plans: **bold**, numbered/bulleted lists, paragraphs. Escapes everything first. */
function epe_md( $md ) {
	$out = '';
	$list = '';
	foreach ( preg_split( "/\n/", str_replace( "\r", '', (string) $md ) ) as $ln ) {
		$t = trim( $ln );
		$t2 = preg_replace( '/\*\*(.+?)\*\*/', '<strong>$1</strong>', esc_html( $t ) );
		if ( preg_match( '/^(\d+)\.\s+(.*)$/', $t, $m ) || preg_match( '/^[-*]\s+(.*)$/', $t, $m2 ) ) {
			$tag  = isset( $m ) && $m ? 'ol' : 'ul';
			$item = preg_replace( '/^(\d+\.|[-*])\s+/', '', $t2 );
			if ( $list !== $tag ) { $out .= $list ? "</$list>" : ''; $out .= "<$tag>"; $list = $tag; }
			$out .= '<li>' . $item . '</li>';
		} else {
			if ( $list ) { $out .= "</$list>"; $list = ''; }
			if ( '' !== $t ) $out .= '<p>' . $t2 . '</p>';
		}
		$m = null; $m2 = null;
	}
	return $out . ( $list ? "</$list>" : '' );
}

function epe_lesson_games( $l ) {
	$g = ! empty( $l->games ) ? json_decode( $l->games, true ) : array();
	return is_array( $g ) ? $g : array();
}

/** How many points one game is worth (so a student cannot send a bigger score). */
function epe_game_total( $g ) {
	switch ( isset( $g['game_type'] ) ? $g['game_type'] : '' ) {
		case 'listen_and_tap':
		case 'first_sound_match':
		case 'sound_pick':
		case 'picture_sound':
		case 'blend_it':
		case 'reading_quiz':     return count( isset( $g['questions'] ) ? (array) $g['questions'] : array() );
		case 'sentence_builder': return count( isset( $g['sentences'] ) ? (array) $g['sentences'] : array() );
		case 'story_order':      return count( isset( $g['correct_order'] ) ? (array) $g['correct_order'] : array() );
		case 'memory_match':     return count( isset( $g['pairs'] ) ? (array) $g['pairs'] : array() );
		case 'trace':            return count( isset( $g['letters'] ) ? (array) $g['letters'] : array() );
	}
	return 0;
}

/* ---------- Import ---------- */

function epe_import_pack( $raw ) {
	global $wpdb;
	$data = json_decode( $raw, true );
	if ( ! is_array( $data ) || empty( $data['lessons'] ) || ! is_array( $data['lessons'] ) ) return new WP_Error( 'pack', 'This file is not a lesson pack (no "lessons" list found).' );
	$t = epe_table( 'lessons' );
	$n = array( 'created' => 0, 'updated' => 0, 'unchanged' => 0, 'skipped' => 0 );
	foreach ( $data['lessons'] as $L ) {
		if ( ! is_array( $L ) ) { $n['skipped']++; continue; }
		$ext   = substr( preg_replace( '/[^A-Za-z0-9_-]/', '', (string) ( isset( $L['lesson_id'] ) ? $L['lesson_id'] : '' ) ), 0, 40 );
		$level = epe_pack_level( isset( $L['course'] ) ? $L['course'] : '', isset( $L['level'] ) ? $L['level'] : '' );
		$title = sanitize_text_field( isset( $L['lesson_title'] ) ? $L['lesson_title'] : '' );
		if ( ! $ext || ! $level || ! $title ) { $n['skipped']++; continue; }
		$goal  = sanitize_text_field( isset( $L['goal'] ) ? $L['goal'] : '' );
		$plan  = array(
			'markdown'   => sanitize_textarea_field( isset( $L['lesson_content_markdown'] ) ? $L['lesson_content_markdown'] : '' ),
			'materials'  => sanitize_text_field( isset( $L['materials'] ) ? $L['materials'] : '' ),
			'homework'   => sanitize_text_field( isset( $L['homework'] ) ? $L['homework'] : '' ),
			'unit_goal'  => sanitize_text_field( isset( $L['unit_goal'] ) ? $L['unit_goal'] : '' ),
			'status'     => sanitize_text_field( isset( $L['status'] ) ? $L['status'] : '' ),
			'type'       => sanitize_text_field( isset( $L['lesson_type'] ) ? $L['lesson_type'] : '' ),
			'speaking'   => sanitize_text_field( isset( $L['speaking_practice'] ) ? $L['speaking_practice'] : '' ),
		);
		$games = array();
		foreach ( (array) ( isset( $L['games'] ) ? $L['games'] : array() ) as $g ) if ( is_array( $g ) && ! empty( $g['game_type'] ) ) $games[] = epe_pack_clean( $g );
		$row = array(
			'level'       => $level,
			'topic'       => substr( ( ! empty( $L['unit_label'] ) ? sanitize_text_field( $L['unit_label'] ) : 'Unit' ) . ' ' . (int) ( isset( $L['unit_number'] ) ? $L['unit_number'] : 0 ) . ' · ' . sanitize_text_field( isset( $L['unit_title'] ) ? $L['unit_title'] : '' ), 0, 100 ),
			'title'       => substr( $title, 0, 190 ),
			'description' => $goal ? ucfirst( $goal ) : '',
			'sort_order'  => (int) ( isset( $L['unlock_order'] ) ? $L['unlock_order'] : 0 ),
			'ext_id'      => $ext,
			'pattern'     => substr( sanitize_text_field( isset( $L['speaking_pattern'] ) ? $L['speaking_pattern'] : '' ), 0, 255 ),
			'words'       => wp_json_encode( epe_pack_clean( isset( $L['unit_words'] ) ? (array) $L['unit_words'] : array() ) ),
			'games'       => wp_json_encode( $games ),
			'plan'        => wp_json_encode( $plan ),
		);
		$old = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t WHERE ext_id = %s", $ext ), ARRAY_A );
		if ( $old ) {
			// Only the course material (words, games, teacher plan, speaking pattern, unit) comes from the pack.
			// Title, description, order, picture, teacher's content, file and video stay as they are on the site.
			// Games added on the site after the import stay, behind the course games.
			$types = array_column( $games, 'game_type' );
			$extra = array_filter( (array) json_decode( (string) $old['games'], true ), function ( $g ) use ( $types ) { return is_array( $g ) && ! empty( $g['game_type'] ) && ! in_array( $g['game_type'], $types, true ); } );
			if ( $extra ) $row['games'] = wp_json_encode( array_merge( $games, array_values( $extra ) ) );
			$set = array();
			foreach ( array( 'topic', 'pattern', 'words', 'games', 'plan' ) as $col ) {
				if ( (string) $old[ $col ] !== (string) $row[ $col ] ) $set[ $col ] = $row[ $col ];
			}
			if ( $set ) {
				$wpdb->update( $t, $set, array( 'id' => (int) $old['id'] ) );
				$n['updated']++;
			} else {
				$n['unchanged']++;
			}
		} else {
			$row['kind']       = 'lesson';
			$row['created_by'] = get_current_user_id();
			$row['created_at'] = epe_now();
			$wpdb->insert( $t, $row );
			$n['created']++;
		}
	}
	return $n;
}

function epe_read_bundled_pack() {
	if ( ! is_readable( EPE_PACK_FILE ) ) return '';
	$raw = file_get_contents( EPE_PACK_FILE );
	return (string) preg_replace( '/^<\?php[^\n]*\n/', '', $raw ); // first line stops the file being opened from the web
}

epe_handler( 'epe_import_lessons', 'admin', function () {
	@set_time_limit( 120 );
	if ( 'phonics' === epe_post( 'source' ) ) {
		$raw = wp_json_encode( epe_phonics_pack() );
	} elseif ( 'bundled' === epe_post( 'source' ) ) {
		$raw = epe_read_bundled_pack();
		if ( ! $raw ) epe_fail( 'The built-in lesson pack is missing from the plugin.' );
	} else {
		if ( empty( $_FILES['pack']['tmp_name'] ) || UPLOAD_ERR_OK !== $_FILES['pack']['error'] ) epe_fail( 'Please choose the lesson pack file (.json).' );
		if ( ! preg_match( '/\.json$/i', (string) $_FILES['pack']['name'] ) ) epe_fail( 'Please choose a .json file.' );
		$raw = file_get_contents( $_FILES['pack']['tmp_name'] );
	}
	$r = epe_import_pack( $raw );
	if ( is_wp_error( $r ) ) epe_fail( $r->get_error_message() );
	if ( in_array( epe_post( 'source' ), array( 'bundled', 'phonics' ), true ) ) update_option( 'epe_pack_hash_' . epe_post( 'source' ), md5( $raw ), false );
	epe_done( sprintf( 'Lesson pack imported: %d new lessons, %d updated, %d already up to date (not touched), %d skipped. Students see a lesson only after you release it.', $r['created'], $r['updated'], $r['unchanged'], $r['skipped'] ) );
} );

/** Hash of a built-in pack, to know if the plugin brought a newer version than the one imported. */
function epe_pack_hash( $source ) {
	$raw = 'phonics' === $source ? wp_json_encode( epe_phonics_pack() ) : epe_read_bundled_pack();
	return $raw ? md5( $raw ) : '';
}

/** One built-in course: Install / Update available / Up to date. */
function epe_pack_button( $source, $count, $label ) {
	$btn = function ( $text, $cls ) use ( $source ) {
		return epe_form( 'epe_import_lessons', false, 'epe-inline-form' ) . '<input type="hidden" name="source" value="' . esc_attr( $source ) . '"><button class="' . esc_attr( $cls ) . '" onclick="this.disabled=true;this.textContent=\'Importing… please wait\';this.form.submit();">' . esc_html( $text ) . '</button></form>';
	};
	if ( ! $count ) return '<div class="epe-pack-row">' . $btn( 'Install the ' . $label, 'epe-btn' ) . '</div>';
	$saved = get_option( 'epe_pack_hash_' . $source, '' );
	$now   = epe_pack_hash( $source );
	if ( ! $saved ) { update_option( 'epe_pack_hash_' . $source, $now, false ); $saved = $now; } // installed before this check existed
	if ( $saved !== $now ) return '<div class="epe-pack-row"><span class="epe-badge epe-badge-new">New version available</span> ' . $btn( 'Update the ' . $label, 'epe-btn' ) . '</div>';
	return '<div class="epe-pack-row"><span class="epe-badge epe-badge-ok">' . epe_icon( 'check', 16 ) . ' ' . esc_html( $label ) . ' is up to date</span> <span class="epe-muted">(' . (int) $count . ' lessons)</span></div>';
}

/** Small note on the Lessons tab only when a built-in course has a new version. */
function epe_pack_update_notice() {
	global $wpdb;
	$t = epe_table( 'lessons' );
	$out = array();
	if ( is_readable( EPE_PACK_FILE ) && (int) $wpdb->get_var( "SELECT COUNT(*) FROM $t WHERE ext_id <> '' AND ext_id NOT LIKE 'PH-%'" ) ) {
		$s = get_option( 'epe_pack_hash_bundled', '' );
		if ( $s && $s !== epe_pack_hash( 'bundled' ) ) $out[] = 'Kids course';
	}
	if ( (int) $wpdb->get_var( "SELECT COUNT(*) FROM $t WHERE ext_id LIKE 'PH-%'" ) ) {
		$s = get_option( 'epe_pack_hash_phonics', '' );
		if ( $s && $s !== epe_pack_hash( 'phonics' ) ) $out[] = 'Phonics course';
	}
	return $out;
}

function epe_import_panel() {
	global $wpdb;
	$t    = epe_table( 'lessons' );
	$have = (int) $wpdb->get_var( "SELECT COUNT(*) FROM $t WHERE ext_id <> '' AND ext_id NOT LIKE 'PH-%'" );
	$hp   = (int) $wpdb->get_var( "SELECT COUNT(*) FROM $t WHERE ext_id LIKE 'PH-%'" );
	$h  = '<p>Ready-made courses with words, Urdu meanings, a teacher plan and games. An update never makes copies and only changes lessons whose words or games changed. Your releases, titles, pictures, notes and files stay.</p>';
	if ( is_readable( EPE_PACK_FILE ) ) $h .= epe_pack_button( 'bundled', $have, 'Kids course (Pre A1, A1, A2)' );
	$h .= epe_pack_button( 'phonics', $hp, 'Phonics course (42 sounds)' );
	$h .= epe_form( 'epe_import_lessons', true, 'epe-inline-form' ) . '<input type="hidden" name="source" value="upload"><label>Or upload a lesson pack (.json) <input type="file" name="pack" accept=".json,application/json"></label> <button class="epe-btn epe-btn-small">Import file</button></form>';
	$new = epe_pack_update_notice();
	return epe_details( 'Course updates' . ( $new ? ' — new version available' : '' ), $h, (bool) $new );
}

/* ---------- Showing a lesson ---------- */

function epe_enqueue_games() {
	wp_enqueue_script( 'epe-pics', EPE_URL . 'assets/epe-pics.js', array(), EPE_VERSION, true );
	wp_enqueue_script( 'epe-games', EPE_URL . 'assets/epe-games.js', array( 'epe-pics' ), EPE_VERSION, true );
	wp_enqueue_style( 'epe-urdu-font', 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu&display=swap', array(), null );
}

/** Words, speaking pattern and games — shown to students and staff. */
function epe_lesson_pack_view( $l, $save = false, $part = 'all' ) {
	$words = 'games' === $part ? array() : ( ! empty( $l->words ) ? json_decode( $l->words, true ) : array() );
	$games = 'words' === $part ? array() : epe_lesson_games( $l );
	if ( 'games' === $part ) { $l = clone $l; $l->pattern = ''; }
	if ( ! $words && ! $games && empty( $l->pattern ) ) return '';
	epe_enqueue_games();
	$h = '';
	if ( $words || ! empty( $l->pattern ) ) {
		$b = '';
		if ( ! empty( $l->pattern ) ) $b .= '<div class="epe-pattern">🗣️ <strong>Say it:</strong> ' . esc_html( $l->pattern ) . ' <button type="button" class="epe-btn epe-btn-small epe-btn-light epe-say" data-say="' . esc_attr( str_replace( '___', '…', $l->pattern ) ) . '">🔊</button></div>';
		if ( $words ) {
			$b .= '<div class="epe-words">';
			foreach ( (array) $words as $w ) {
				if ( empty( $w['word'] ) ) continue;
				$b .= '<button type="button" class="epe-wordcard epe-say" data-say="' . esc_attr( $w['word'] ) . '"><strong>' . esc_html( $w['word'] ) . '</strong>' . ( ! empty( $w['urdu'] ) ? '<span class="epe-urdu">' . esc_html( $w['urdu'] ) . '</span>' : '' ) . '<small>🔊</small></button>';
			}
			$b .= '</div>';
		}
		$h .= epe_card( 'phonics' === $l->level ? '📚 Words with this sound' : '📚 Words of this unit', $b );
	}
	if ( $games ) {
		$cfg = array( 'lesson' => (int) $l->id, 'save' => (bool) $save, 'ajax' => admin_url( 'admin-ajax.php' ), 'nonce' => $save ? wp_create_nonce( 'epe_game_' . $l->id ) : '', 'pics' => array_map( function ( $g ) { return epe_game_pic( isset( $g['game_type'] ) ? $g['game_type'] : '' ); }, array_values( (array) $games ) ) );
		if ( 'phonics' === $l->level ) { $cfg['sounds'] = epe_phonics_sound_urls(); $cfg['phon'] = epe_phonics_sound_info(); }
		$h  .= '<div class="epe-games" data-games="' . esc_attr( wp_json_encode( $games ) ) . '" data-cfg="' . esc_attr( wp_json_encode( $cfg ) ) . '"></div>';
		$h  .= '<noscript><p>Please turn on JavaScript to play the games.</p></noscript>';
	}
	return $h;
}

/** Teacher-only: lesson plan, materials, homework idea. */
function epe_lesson_plan_view( $l ) {
	$p = ! empty( $l->plan ) ? json_decode( $l->plan, true ) : array();
	if ( ! $p ) return '';
	$h  = ! empty( $p['status'] ) ? '<p class="epe-notice epe-notice-warn">📝 ' . esc_html( $p['status'] ) . ' — please check it before you release it.</p>' : '';
	$h .= ! empty( $p['unit_goal'] ) ? '<p><strong>Unit goal:</strong> ' . esc_html( $p['unit_goal'] ) . '</p>' : '';
	$h .= ! empty( $p['materials'] ) ? '<p><strong>Materials:</strong> ' . esc_html( $p['materials'] ) . '</p>' : '';
	$h .= ! empty( $p['markdown'] ) ? '<div class="epe-plan">' . epe_md( $p['markdown'] ) . '</div>' : '';
	if ( ! empty( $p['homework'] ) ) {
		$url = epe_tab_url( 'homework', array( 'hw_lesson' => $l->id ) );
		$h  .= '<p><a class="epe-btn epe-btn-small" href="' . esc_url( $url ) . '">✏️ Assign this homework</a></p>';
	}
	return epe_details( '👩‍🏫 Teacher plan (only teachers and admin see this)' . ( ! empty( $p['type'] ) ? ' — ' . $p['type'] : '' ), $h, true );
}

/* ---------- Saving scores and recordings (AJAX) ---------- */

function epe_game_request_lesson() {
	$sid = get_current_user_id();
	$lid = isset( $_POST['lesson_id'] ) ? (int) $_POST['lesson_id'] : 0;
	if ( ! $sid || ! epe_is_student() || ! check_ajax_referer( 'epe_game_' . $lid, 'nonce', false ) ) wp_send_json_error( 'Please log in again.', 403 );
	if ( 'active' !== epe_student_state( $sid ) || ! epe_lesson_released_to( $lid, $sid ) ) wp_send_json_error( 'This lesson is not open for you.', 403 );
	$l     = epe_get_lesson( $lid );
	$games = epe_lesson_games( $l );
	$gi    = isset( $_POST['game'] ) ? (int) $_POST['game'] : -1;
	if ( ! isset( $games[ $gi ] ) ) wp_send_json_error( 'Game not found.', 400 );
	return array( $sid, $l, $gi, $games[ $gi ] );
}

add_action( 'wp_ajax_epe_game_score', function () {
	global $wpdb;
	list( $sid, $l, $gi, $g ) = epe_game_request_lesson();
	$total = epe_game_total( $g );
	if ( ! $total ) wp_send_json_error( 'This game has no score.', 400 );
	$score = max( 0, min( $total, isset( $_POST['score'] ) ? (int) $_POST['score'] : 0 ) );
	$wpdb->insert( epe_table( 'attempts' ), array( 'lesson_id' => $l->id, 'student_id' => $sid, 'score' => $score, 'total' => $total, 'answers' => 'game:' . $gi . ':' . $g['game_type'], 'created_at' => epe_now() ) );
	do_action( 'epe_attempt_saved', $sid );
	wp_send_json_success( array( 'score' => $score, 'total' => $total ) );
} );

add_action( 'wp_ajax_epe_game_recording', function () {
	global $wpdb;
	list( $sid, $l, $gi, $g ) = epe_game_request_lesson();
	if ( 'speak_and_record' !== $g['game_type'] ) wp_send_json_error( 'Not a speaking game.', 400 );
	$recent = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . epe_table( 'attempts' ) . " WHERE student_id = %d AND answers LIKE 'rec:%%' AND created_at > %s", $sid, gmdate( 'Y-m-d H:i:s', strtotime( epe_now() ) - HOUR_IN_SECONDS ) ) );
	if ( $recent >= 30 ) wp_send_json_error( 'Too many recordings this hour. Please try later.', 429 );
	if ( ! empty( $_FILES['audio']['size'] ) && $_FILES['audio']['size'] > 15 * MB_IN_BYTES ) wp_send_json_error( 'The recording is too long.', 400 );
	$file = epe_save_upload( 'audio', 'recording' );
	if ( ! $file || is_wp_error( $file ) ) wp_send_json_error( $file ? $file->get_error_message() : 'No recording received.', 400 );
	$wpdb->insert( epe_table( 'attempts' ), array( 'lesson_id' => $l->id, 'student_id' => $sid, 'score' => 0, 'total' => 0, 'answers' => 'rec:' . $file[0], 'created_at' => epe_now() ) );
	wp_send_json_success();
} );

/** Recordings for a lesson (staff) or a student (detail page). */
function epe_recordings_card( $lesson_id = 0, $student_id = 0 ) {
	global $wpdb;
	$where = $lesson_id ? $wpdb->prepare( 'a.lesson_id = %d', $lesson_id ) : $wpdb->prepare( 'a.student_id = %d', $student_id );
	$list  = $wpdb->get_results( 'SELECT a.*, l.title FROM ' . epe_table( 'attempts' ) . ' a JOIN ' . epe_table( 'lessons' ) . " l ON l.id = a.lesson_id WHERE $where AND a.answers LIKE 'rec:%' ORDER BY a.id DESC LIMIT 50" );
	$rows  = array();
	foreach ( $list as $a ) {
		if ( ! epe_can_view_student( $a->student_id ) ) continue;
		$rows[] = array(
			$lesson_id ? esc_html( epe_name( $a->student_id ) ) : esc_html( $a->title ),
			'<audio controls preload="none" src="' . esc_url( epe_file_url( 'recording', $a->id ) ) . '"></audio>',
			esc_html( epe_fmt_date( $a->created_at ) ),
		);
	}
	if ( ! $rows ) return '';
	return epe_card( '🎤 Spoken recordings', epe_table_html( array( $lesson_id ? 'Student' : 'Lesson', 'Listen', 'When' ), $rows ) );
}
