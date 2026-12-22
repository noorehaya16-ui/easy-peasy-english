<?php
/**
 * Interactive practice inside lessons, and the extra game types (Meeting Role-Play, Email Builder,
 * Find The Mistake, Word Race, Sort It, Fill The Email).
 *
 * LESSON PRACTICE (inside lesson content, any section except "Answers"):
 *   [[go|goes]]                  a gap the student types into (any answer after | is also right)
 *   [[*has / have / having]]     a choice; the one with * is right
 *   [[write: model answer]]      an open answer; after Check the model answer is shown
 * When a lesson has practice, the "Answers" section is shown to teachers only.
 *
 * TYPED GAMES (kind "game", the activity starts with a line "type: <name>"):
 *   roleplay  blocks: a situation line, then "* best reply = why" and "- other reply = why not" lines
 *   order     blocks: a task line, then the parts in the right order (one per line)
 *   mistake   lines: "Please *revert back* to me. = reply to me | Revert already means go back."
 *   race      lines: "word = meaning" (match as many as you can in 60 seconds)
 *   sort      first line "groups: Formal | Informal", then "Formal: item" lines
 *   gaps      blocks: a text with [[word]] gaps; optional line "extra: word, word" adds wrong choices
 * Blocks are separated by one empty line. A game without a "type:" line is the classic word game.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/* ---------- Typed games ---------- */

function epe_game_types() {
	return array(
		'roleplay' => 'Role-Play',
		'order'    => 'Put It In Order',
		'mistake'  => 'Find The Mistake',
		'race'     => 'Word Race',
		'sort'     => 'Sort It',
		'gaps'     => 'Fill The Gaps',
	);
}

/** The game type of an activity ('' = classic word game). */
function epe_game_type( $text ) {
	if ( preg_match( '/^\s*type\s*:\s*([a-z]+)\s*$/mi', strtok( ltrim( (string) $text ), "\n" ), $m ) ) {
		$t = strtolower( $m[1] );
		return isset( epe_game_types()[ $t ] ) ? $t : 'unknown';
	}
	return '';
}

/** Split the activity (without its "type:" line) into blocks of non-empty lines. */
function epe_game_blocks( $text ) {
	$text = preg_replace( '/^\s*type\s*:[^\n]*\n?/i', '', ltrim( str_replace( "\r", '', (string) $text ) ) );
	$out  = array();
	foreach ( preg_split( "/\n\s*\n/", trim( $text ) ) as $b ) {
		$lines = array_values( array_filter( array_map( 'trim', explode( "\n", $b ) ), 'strlen' ) );
		if ( $lines ) $out[] = $lines;
	}
	return $out;
}

function epe_split_why( $s ) {
	$p = explode( ' = ', $s, 2 );
	return array( trim( $p[0] ), isset( $p[1] ) ? trim( $p[1] ) : '' );
}

/** Parse a typed game into items. Returns array( 'type' => , 'items' => array(), 'groups' => array() ). */
function epe_parse_typed_game( $text ) {
	$type  = epe_game_type( $text );
	$items = array();
	$extra = array();
	$groups = array();
	$blocks = epe_game_blocks( $text );
	switch ( $type ) {
		case 'roleplay':
			foreach ( $blocks as $b ) {
				$sit = ''; $opts = array();
				foreach ( $b as $ln ) {
					if ( preg_match( '/^([*\-])\s*(.+)$/u', $ln, $m ) ) {
						list( $t, $why ) = epe_split_why( $m[2] );
						$opts[] = array( 't' => $t, 'ok' => '*' === $m[1], 'why' => $why );
					} else {
						$sit = trim( $sit . ' ' . $ln );
					}
				}
				$good = count( array_filter( $opts, function ( $o ) { return $o['ok']; } ) );
				if ( $sit && count( $opts ) >= 2 && 1 === $good ) $items[] = array( 'q' => $sit, 'options' => $opts );
			}
			break;
		case 'order':
			foreach ( $blocks as $b ) {
				if ( count( $b ) >= 3 && count( $b ) <= 10 ) $items[] = array( 'q' => array_shift( $b ), 'parts' => $b );
			}
			break;
		case 'mistake':
			foreach ( $blocks as $b ) foreach ( $b as $ln ) {
				if ( ! preg_match( '/^(.*?)\*([^*]+)\*(.*?)\s=\s(.+)$/u', $ln, $m ) ) continue;
				$fix = explode( ' | ', $m[4], 2 );
				$items[] = array( 'before' => trim( $m[1] ), 'wrong' => trim( $m[2] ), 'after' => trim( $m[3] ), 'fix' => trim( $fix[0] ), 'why' => isset( $fix[1] ) ? trim( $fix[1] ) : '' );
			}
			break;
		case 'race':
			foreach ( $blocks as $b ) foreach ( $b as $ln ) {
				if ( false === strpos( $ln, '=' ) ) continue;
				list( $w, $mm ) = array_map( 'trim', explode( '=', $ln, 2 ) );
				if ( '' !== $w && '' !== $mm ) $items[] = array( 'w' => $w, 'm' => $mm );
			}
			break;
		case 'sort':
			foreach ( $blocks as $b ) foreach ( $b as $ln ) {
				if ( preg_match( '/^groups\s*:\s*(.+)$/i', $ln, $m ) ) { $groups = array_values( array_filter( array_map( 'trim', explode( '|', $m[1] ) ), 'strlen' ) ); continue; }
				if ( preg_match( '/^([^:]{1,40}):\s*(.+)$/u', $ln, $m ) ) $items[] = array( 'g' => trim( $m[1] ), 't' => trim( $m[2] ) );
			}
			$items = array_values( array_filter( $items, function ( $x ) use ( $groups ) { return in_array( $x['g'], $groups, true ); } ) );
			if ( count( $groups ) < 2 ) $items = array();
			break;
		case 'gaps':
			foreach ( $blocks as $b ) {
				$txt = array();
				foreach ( $b as $ln ) {
					if ( preg_match( '/^extra\s*:\s*(.+)$/i', $ln, $m ) ) { $extra = array_merge( $extra, array_filter( array_map( 'trim', explode( ',', $m[1] ) ), 'strlen' ) ); continue; }
					$txt[] = $ln;
				}
				$t = implode( "\n", $txt );
				if ( preg_match_all( '/\[\[([^\]]+)\]\]/u', $t, $mm ) ) $items[] = array( 'text' => $t, 'gaps' => array_map( 'trim', $mm[1] ) );
			}
			break;
	}
	return array( 'type' => $type, 'items' => $items, 'groups' => $groups, 'extra' => array_values( array_unique( $extra ) ) );
}

/** How many points a typed game gives (the number of things to get right). */
function epe_typed_game_total( $g ) {
	if ( 'gaps' === $g['type'] ) return array_sum( array_map( function ( $x ) { return count( $x['gaps'] ); }, $g['items'] ) );
	if ( 'race' === $g['type'] ) return min( 10, count( $g['items'] ) );
	return count( $g['items'] );
}

/** Check a typed game when it is saved. Returns the number of items, or a WP_Error. */
function epe_check_typed_game( $text ) {
	$g = epe_parse_typed_game( $text );
	if ( 'unknown' === $g['type'] ) return new WP_Error( 'epe_bad_game', 'Unknown game type. Use one of: ' . implode( ', ', array_keys( epe_game_types() ) ) . '.', array( 'status' => 400 ) );
	$min = 'race' === $g['type'] ? 6 : ( 'gaps' === $g['type'] ? 2 : 3 );
	if ( count( $g['items'] ) < $min ) return new WP_Error( 'epe_bad_game', sprintf( 'This %s game needs at least %d complete items; %d could be read. Check the format.', epe_game_types()[ $g['type'] ], $min, count( $g['items'] ) ), array( 'status' => 400 ) );
	return epe_typed_game_total( $g );
}

function epe_typed_game_student( $l, $sid ) {
	$g = epe_parse_typed_game( $l->activity );
	if ( ! $g['items'] ) return epe_card( '', '<p class="epe-muted">This game is not ready yet.</p>' );
	$best = 0; $n = 0;
	foreach ( epe_attempts( $l->id, $sid ) as $a ) { $n++; if ( $a->total ) $best = max( $best, $a->score / $a->total ); }
	$h  = $n ? '<p class="epe-notice epe-notice-success">You played this ' . $n . ' time' . ( $n > 1 ? 's' : '' ) . '. Best score: <strong>' . round( 100 * $best ) . '%</strong>.</p>' : '';
	$h .= '<div class="epe-bg" data-game="' . esc_attr( wp_json_encode( $g ) ) . '">';
	$h .= epe_form( 'epe_save_game', false, 'epe-bg-save' ) . '<input type="hidden" name="lesson_id" value="' . (int) $l->id . '"><input type="hidden" name="game" value="' . esc_attr( $g['type'] ) . '"><input type="hidden" name="score"><input type="hidden" name="total"></form>';
	$h .= '<div class="epe-bg-stage"><p class="epe-muted">Loading the game…</p></div></div>';
	wp_enqueue_script( 'epe-biz-games', EPE_URL . 'assets/epe-biz-games.js', array(), EPE_VERSION, true );
	return epe_card( epe_game_types()[ $g['type'] ], $h );
}

function epe_typed_game_preview( $l ) {
	$g    = epe_parse_typed_game( $l->activity );
	$name = isset( epe_game_types()[ $g['type'] ] ) ? epe_game_types()[ $g['type'] ] : 'Unknown game type';
	$b    = '<ol class="epe-review-list">';
	foreach ( $g['items'] as $x ) {
		switch ( $g['type'] ) {
			case 'roleplay':
				$b .= '<li><strong>' . esc_html( $x['q'] ) . '</strong><br>';
				foreach ( $x['options'] as $o ) $b .= ( $o['ok'] ? '<strong>Right:</strong> ' : 'Wrong: ' ) . esc_html( $o['t'] ) . ( $o['why'] ? ' <span class="epe-muted">(' . esc_html( $o['why'] ) . ')</span>' : '' ) . '<br>';
				$b .= '</li>';
				break;
			case 'order':
				$b .= '<li><strong>' . esc_html( $x['q'] ) . '</strong><ol>' . implode( '', array_map( function ( $p ) { return '<li>' . esc_html( $p ) . '</li>'; }, $x['parts'] ) ) . '</ol></li>';
				break;
			case 'mistake':
				$b .= '<li>' . esc_html( $x['before'] ) . ' <s>' . esc_html( $x['wrong'] ) . '</s> <strong>' . esc_html( $x['fix'] ) . '</strong> ' . esc_html( $x['after'] ) . ( $x['why'] ? '<br><span class="epe-muted">' . esc_html( $x['why'] ) . '</span>' : '' ) . '</li>';
				break;
			case 'race':
				$b .= '<li><strong>' . esc_html( $x['w'] ) . '</strong>: ' . esc_html( $x['m'] ) . '</li>';
				break;
			case 'sort':
				$b .= '<li><strong>' . esc_html( $x['g'] ) . ':</strong> ' . esc_html( $x['t'] ) . '</li>';
				break;
			case 'gaps':
				$b .= '<li>' . nl2br( preg_replace( '/\[\[([^\]]+)\]\]/u', '<strong>[$1]</strong>', esc_html( $x['text'] ) ) ) . '</li>';
				break;
		}
	}
	$b .= '</ol>';
	if ( $g['extra'] ) $b .= '<p class="epe-muted">Extra wrong words: ' . esc_html( implode( ', ', $g['extra'] ) ) . '</p>';
	return epe_card( $name . ' (' . count( $g['items'] ) . ' items)', $b );
}

/* ---------- Practice inside lessons ---------- */

/** Does this lesson HTML have practice gaps? */
function epe_has_practice( $html ) {
	return (bool) preg_match( '/\[\[[^\]]+\]\]/u', (string) $html );
}

/** Turn [[...]] tokens into practice fields. */
function epe_practice_fields( $html ) {
	return preg_replace_callback( '/\[\[([^\]]{1,1200})\]\]/u', function ( $m ) {
		$raw = trim( html_entity_decode( wp_strip_all_tags( $m[1] ), ENT_QUOTES, 'UTF-8' ) );
		if ( preg_match( '/^write\s*:\s*(.*)$/isu', $raw, $w ) ) {
			return '<span class="epe-pq epe-pq-write" data-model="' . esc_attr( trim( $w[1] ) ) . '"><textarea rows="3" placeholder="Write your answer here"></textarea></span>';
		}
		$parts = array_map( 'trim', explode( ' / ', $raw ) );
		$stars = array_filter( $parts, function ( $p ) { return 0 === strpos( $p, '*' ); } );
		if ( count( $parts ) >= 2 && 1 === count( $stars ) ) {
			$opts = array(); $ok = '';
			foreach ( $parts as $p ) { $t = ltrim( $p, '* ' ); $opts[] = $t; if ( 0 === strpos( $p, '*' ) ) $ok = $t; }
			// 1.11.0: mixed order (the same every time), so the right answer is not always first
			usort( $opts, function ( $x, $y ) use ( $raw ) { return crc32( $raw . '|' . $x ) <=> crc32( $raw . '|' . $y ); } );
			$h = '<span class="epe-pq epe-pq-choice" data-a="' . esc_attr( wp_json_encode( array( $ok ) ) ) . '">';
			foreach ( $opts as $o ) $h .= '<button type="button" class="epe-pq-opt">' . esc_html( $o ) . '</button>';
			return $h . '</span>';
		}
		$ans = array_values( array_filter( array_map( 'trim', explode( '|', $raw ) ), 'strlen' ) );
		if ( ! $ans ) return $m[0];
		$size = max( 6, min( 28, mb_strlen( $ans[0] ) + 3 ) );
		return '<span class="epe-pq epe-pq-gap" data-a="' . esc_attr( wp_json_encode( $ans ) ) . '"><input type="text" size="' . (int) $size . '" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer"></span>';
	}, $html );
}

function epe_enqueue_practice() {
	wp_enqueue_script( 'epe-practice', EPE_URL . 'assets/epe-practice.js', array(), EPE_VERSION, true );
}
