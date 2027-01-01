<?php
/**
 * Student learning path:
 *  - every student sees their own serial numbers (Unit 1, Lesson 1, 2, 3 …) for what was released to them,
 *    so a student who joins later still starts at Lesson 1;
 *  - inside each unit: a "Lessons" part and a separate "Games" part, every game tagged with its skill
 *    (Vocabulary, Grammar, Reading, Writing, Listening, Speaking, Phonics) and its lesson number.
 */
defined( 'ABSPATH' ) || exit;

/** lesson id => [unit serial, unit name, lesson serial] for one student. */
function epe_student_serials( $sid ) {
	static $cache = array();
	if ( isset( $cache[ $sid ] ) ) return $cache[ $sid ];
	$rows  = epe_student_releases( $sid );
	$order = array_keys( epe_levels() );
	$list  = array();
	foreach ( $rows as $l ) {
		$num = epe_lesson_numbers( $l->level );
		$x   = isset( $num[ (int) $l->id ] ) ? $num[ (int) $l->id ] : array( 'unit' => 99, 'unit_name' => $l->topic ? $l->topic : 'Other', 'n' => 0, 'parent' => 0 );
		$lv  = array_search( $l->level, $order, true );
		$list[] = array( 'l' => $l, 'x' => $x, 'sort' => ( $x['unit'] >= EPE_ADDED_UNIT ? '1|' : '0|' ) . sprintf( '%02d|%03d|%05d|%08d', false === $lv ? 99 : $lv, $x['unit'], $x['n'] ? $x['n'] : 99999, $l->id ) );
	}
	usort( $list, function ( $a, $b ) { return strcmp( $a['sort'], $b['sort'] ); } );
	$out = array(); $units = array(); $n = 0; $last = array(); $na = 0; $nu = 0;
	foreach ( $list as $it ) {
		$l  = $it['l'];
		$uk = $l->level . '|' . $it['x']['unit'];
		if ( ! isset( $units[ $uk ] ) ) $units[ $uk ] = $it['x']['unit'] >= EPE_ADDED_UNIT ? EPE_ADDED_UNIT + count( $units ) : ++$nu;
		$kind = $l->kind ? $l->kind : 'lesson';
		if ( 'lesson' === $kind ) { $ln = $units[ $uk ] >= EPE_ADDED_UNIT ? ++$na : ++$n; $last[ $uk ] = $ln; }
		else {
			$p  = ! empty( $it['x']['parent'] ) && isset( $out[ $it['x']['parent'] ] ) ? $out[ $it['x']['parent'] ]['n'] : ( isset( $last[ $uk ] ) ? $last[ $uk ] : 0 );
			$ln = $p;
		}
		$out[ (int) $l->id ] = array( 'unit' => $units[ $uk ], 'unit_name' => $it['x']['unit_name'], 'n' => $ln, 'kind' => $kind, 'level' => $l->level, 'lesson' => $l, 'parent' => (int) $it['x']['parent'] );
	}
	return $cache[ $sid ] = $out;
}

/** Head of one unit on the student's pages. Lessons added by a teacher or the admin are a part of their own. */
function epe_student_unit_head( $u, $name ) {
	if ( $u >= EPE_ADDED_UNIT ) return '<span class="epe-unit-no">Extra</span><h4>Extra Lessons from Your Teacher</h4>';
	return '<span class="epe-unit-no">Unit ' . (int) $u . '</span><h4>' . esc_html( epe_strip_emoji( preg_replace( '/^Unit\s*\d+\s*·\s*/u', '', $name ) ) ) . '</h4>';
}

/** Label for students: their own numbers. */
function epe_student_lesson_label( $l, $sid ) {
	$s = epe_student_serials( $sid );
	if ( empty( $s[ (int) $l->id ] ) ) return '';
	$x    = $s[ (int) $l->id ];
	$kind = $l->kind ? $l->kind : 'lesson';
	$lab  = ( $x['unit'] >= EPE_ADDED_UNIT ? 'Extra' : 'Unit ' . $x['unit'] ) . ( $x['n'] ? ' · Lesson ' . $x['n'] : '' );
	if ( 'lesson' !== $kind ) $lab .= ' · ' . ( 'game' === $kind ? 'Game' : ( 'listening' === $kind ? 'Listening' : 'Quiz' ) );
	return $lab;
}

/** Best score of each game of a lesson for a student: game index (or 'q' for quiz lessons) => pct. */
function epe_student_game_best( $sid ) {
	global $wpdb;
	$out = array();
	foreach ( $wpdb->get_results( $wpdb->prepare( 'SELECT lesson_id, answers, MAX(score/total) best FROM ' . epe_table( 'attempts' ) . ' WHERE student_id = %d AND total > 0 GROUP BY lesson_id, answers', $sid ) ) as $r ) {
		$k = preg_match( '/^game:(\d+)/', (string) $r->answers, $m ) ? $r->lesson_id . ':' . $m[1] : $r->lesson_id . ':q';
		$out[ $k ] = max( isset( $out[ $k ] ) ? $out[ $k ] : 0, (float) $r->best );
	}
	return $out;
}

/** 1.25.0: a 3D picture for every kind of game. */
function epe_game_pic( $type ) {
	$p = array(
		'flashcards' => '1f4da', 'memory_match' => '1f914', 'listen_and_tap' => '1f442', 'sentence_builder' => '1f9f1', 'story_order' => '1f4d6', 'reading_quiz' => '1f440',
		'trace' => '1f58d', 'speak_and_record' => '1f3a4', 'first_sound_match' => '1f941', 'sound_pick' => '1f442', 'picture_sound' => '1f3a8', 'sound_show' => '1f941', 'blend_it' => '1f9e9',
		'roleplay' => '1f3ad', 'order' => '1f4cb', 'mistake' => '1f914', 'race' => '1f3c1', 'sort' => '1f4e6', 'gaps' => '1f58a', 'match' => '1f3af', 'quiz' => '1f3c6', 'listening' => '1f442',
	);
	return EPE_URL . 'assets/pics/' . ( isset( $p[ $type ] ) ? $p[ $type ] : '1f3ae' ) . '.webp';
}
function epe_game_pic_html( $type ) {
	return '<span class="epe-gc-pic epe-gp-' . ( abs( crc32( (string) $type ) ) % 3 ) . '"><img src="' . esc_url( epe_game_pic( $type ) ) . '" alt="" width="84" height="84" loading="lazy"></span>';
}
/** Picture type of a quiz, listening or game item. */
function epe_activity_pic_type( $l ) {
	if ( 'game' !== $l->kind ) return 'listening' === $l->kind ? 'listening' : 'quiz';
	$t = epe_game_type( $l->activity );
	return $t && 'unknown' !== $t ? $t : 'match';
}
/** "Greetings And Small Talk – Word Race" is just "Word Race" under its lesson. */
function epe_activity_short_name( $l ) {
	$n = epe_lesson_numbers( $l->level );
	$p = ! empty( $n[ (int) $l->id ]['parent'] ) ? epe_get_lesson( $n[ (int) $l->id ]['parent'] ) : null;
	$t = $p ? trim( preg_replace( '/^\s*[–:\-]\s*/u', '', mb_substr( $l->title, mb_strlen( $p->title ) ) ) ) : '';
	return '' !== $t ? $t : epe_lesson_short_title( $l );
}

/** Every game a student can play, grouped by their unit serial. */
function epe_student_games( $sid ) {
	$best  = epe_student_game_best( $sid );
	$today = epe_today();
	$out   = array();
	foreach ( epe_student_serials( $sid ) as $lid => $x ) {
		$l      = $x['lesson'];
		$locked = $l->available_from && $l->available_from > $today;
		if ( epe_is_activity( $l ) ) {
			$type = 'listening' === $l->kind ? 'listening' : ( 'game' === $l->kind ? 'match' : 'quiz' );
			$out[ $x['unit'] ][] = array( 'lid' => $lid, 'idx' => -1, 'title' => epe_activity_short_name( $l ), 'type' => epe_activity_pic_type( $l ), 'par' => (int) $x['parent'], 'skill' => epe_game_skill( $type, $l ), 'n' => $x['n'], 'best' => isset( $best[ $lid . ':q' ] ) ? $best[ $lid . ':q' ] : null, 'locked' => $locked, 'kind' => $l->kind );
			continue;
		}
		foreach ( (array) json_decode( (string) $l->games, true ) as $i => $g ) {
			if ( empty( $g['game_type'] ) ) continue;
			$out[ $x['unit'] ][] = array( 'lid' => $lid, 'idx' => $i, 'title' => ! empty( $g['title'] ) ? $g['title'] : ucwords( str_replace( '_', ' ', $g['game_type'] ) ), 'type' => $g['game_type'], 'par' => $lid, 'skill' => epe_game_skill( $g['game_type'], $l ), 'n' => $x['n'], 'best' => isset( $best[ $lid . ':' . $i ] ) ? $best[ $lid . ':' . $i ] : null, 'locked' => $locked, 'kind' => 'game' );
		}
	}
	return $out;
}

function epe_game_url( $g ) {
	return $g['idx'] >= 0 ? epe_tab_url( 'lessons', array( 'lesson' => $g['lid'], 'view' => 'games' ) ) . '#game-' . ( $g['idx'] + 1 ) : epe_tab_url( 'lessons', array( 'lesson' => $g['lid'] ) );
}

/** One game card. */
function epe_game_card_html( $g ) {
	$names = epe_skill_names();
	$sk    = isset( $names[ $g['skill'] ] ) ? $names[ $g['skill'] ] : array( ucfirst( $g['skill'] ), 'game' );
	$url   = epe_game_url( $g );
	$state = null === $g['best'] ? '<span class="epe-gc-play">' . epe_icon( 'play', 14 ) . ' Play</span>' : epe_stars_html( epe_stars_n( $g['best'] ), 14 ) . '<span class="epe-gc-pct">' . (int) round( 100 * $g['best'] ) . '%</span>';
	$inner = epe_game_pic_html( $g['type'] ) . '<span class="epe-gc-skill epe-sk-' . esc_attr( $g['skill'] ) . '">' . epe_icon( $sk[1], 15 ) . esc_html( $sk[0] ) . '</span>'
		. '<strong>' . esc_html( epe_strip_emoji( $g['title'] ) ) . '</strong>'
		. '<span class="epe-gc-foot"><span class="epe-gc-lesson">' . ( $g['n'] ? 'Lesson ' . (int) $g['n'] : ( 'quiz' === $g['kind'] ? 'Quiz' : 'Game' ) ) . '</span><span class="epe-gc-state">' . ( $g['locked'] ? epe_icon( 'lock', 14 ) . ' Locked' : $state ) . '</span></span>';
	$cls = 'epe-gcard' . ( null !== $g['best'] ? ' is-played' : '' ) . ( $g['locked'] ? ' is-locked' : '' );
	return $g['locked'] ? '<div class="' . $cls . '" data-skill="' . esc_attr( $g['skill'] ) . '">' . $inner . '</div>'
		: '<a class="' . $cls . '" data-skill="' . esc_attr( $g['skill'] ) . '" href="' . esc_url( $url ) . '">' . $inner . '</a>';
}

/** Skill filter chips for a games area (works without page reload). */
function epe_skill_filter_html( $games_flat ) {
	$have = array();
	foreach ( $games_flat as $g ) $have[ $g['skill'] ] = 1;
	if ( count( $have ) < 2 ) return '';
	$h = '<div class="epe-skill-filter" role="group" aria-label="Show games for"><button type="button" class="is-on" data-sk="">All skills</button>';
	foreach ( epe_skill_names() as $k => $n ) if ( isset( $have[ $k ] ) ) $h .= '<button type="button" data-sk="' . esc_attr( $k ) . '">' . epe_icon( $n[1], 14 ) . esc_html( $n[0] ) . '</button>';
	return $h . '</div><script>(function(s){var w=s.parentNode;w.addEventListener("click",function(e){var b=e.target.closest(".epe-skill-filter button");if(!b)return;var k=b.getAttribute("data-sk");w.querySelectorAll(".epe-skill-filter button").forEach(function(x){x.classList.toggle("is-on",x===b);});w.querySelectorAll(".epe-gcard").forEach(function(c){c.hidden=!!k&&c.getAttribute("data-skill")!==k;});w.querySelectorAll(".epe-game-set,.epe-unit-games").forEach(function(u){u.hidden=!u.querySelector(".epe-gcard:not([hidden])");});});})(document.currentScript);</script>';
}
