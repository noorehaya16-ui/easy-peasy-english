<?php
/**
 * Student scorecard (report card): tests passed, games completed, average score, stars and a badge.
 * Shown to the student (My Scorecard tab + a strip on Home), their parents and staff (student page).
 */
defined( 'ABSPATH' ) || exit;

define( 'EPE_PASS', 0.6 ); // 60% or more = passed

/** Stars for a result (0–3). */
function epe_stars_n( $p ) {
	return $p >= 0.9 ? 3 : ( $p >= EPE_PASS ? 2 : ( $p > 0 ? 1 : 0 ) );
}

/** Three drawn stars, $n of them filled. */
function epe_stars_html( $n, $size = 18 ) {
	$h = '<span class="epe-stars" aria-label="' . (int) $n . ' of 3 stars">';
	for ( $i = 1; $i <= 3; $i++ ) $h .= '<span class="epe-star' . ( $i <= $n ? ' is-on' : '' ) . '">' . epe_icon( 'star', $size ) . '</span>';
	return $h . '</span>';
}

/** Every scored activity of a student: one row per quiz / listening / game (best try). */
function epe_scorecard_items( $sid ) {
	global $wpdb;
	$rows = $wpdb->get_results( $wpdb->prepare(
		'SELECT a.lesson_id, a.score, a.total, a.answers, a.created_at, l.title, l.kind, l.level, l.topic, l.games FROM ' . epe_table( 'attempts' ) . ' a JOIN ' . epe_table( 'lessons' ) . ' l ON l.id = a.lesson_id WHERE a.student_id = %d AND a.total > 0 ORDER BY a.id ASC',
		$sid
	) );
	$items = array();
	foreach ( $rows as $r ) {
		$type = in_array( $r->kind, array( 'quiz', 'listening' ), true ) ? 'test' : 'game';
		$name = $r->title;
		$key  = $r->lesson_id;
		if ( preg_match( '/^game:(\d+):?(\w*)/', (string) $r->answers, $m ) ) {
			$key   .= ':g' . $m[1];
			$games  = json_decode( (string) $r->games, true );
			$gtitle = isset( $games[ (int) $m[1] ]['title'] ) ? $games[ (int) $m[1] ]['title'] : ucwords( str_replace( '_', ' ', $m[2] ) );
			$name   = $gtitle;
			$type   = 'reading_quiz' === $m[2] ? 'test' : 'game';
		} elseif ( 'game' === $r->kind ) {
			$key  .= ':' . sanitize_key( $r->answers );
			$name .= 'spell' === $r->answers ? ' — Spell it' : ( 'match' === $r->answers ? ' — Match the pairs' : '' );
		}
		$p = $r->score / $r->total;
		if ( ! isset( $items[ $key ] ) ) {
			$items[ $key ] = array( 'lesson_id' => (int) $r->lesson_id, 'lesson' => $r->title, 'name' => $name, 'type' => $type, 'level' => $r->level, 'topic' => $r->topic, 'best' => $p, 'score' => (int) $r->score, 'total' => (int) $r->total, 'tries' => 0, 'last' => $r->created_at );
		}
		$it = &$items[ $key ];
		$it['tries']++;
		$it['last'] = $r->created_at;
		if ( $p >= $it['best'] ) { $it['best'] = $p; $it['score'] = (int) $r->score; $it['total'] = (int) $r->total; }
		unset( $it );
	}
	return array_values( $items );
}

/** Totals for the scorecard. */
function epe_scorecard_totals( $items ) {
	$t = array( 'tests' => 0, 'tests_passed' => 0, 'games' => 0, 'stars' => 0, 'avg' => 0, 'count' => count( $items ) );
	$sum = 0;
	foreach ( $items as $it ) {
		if ( 'test' === $it['type'] ) { $t['tests']++; if ( $it['best'] >= EPE_PASS ) $t['tests_passed']++; }
		else $t['games']++;
		$t['stars'] += epe_stars_n( $it['best'] );
		$sum += $it['best'];
	}
	$t['avg'] = $items ? (int) round( 100 * $sum / count( $items ) ) : 0;
	return $t;
}

/** Badge from the stars earned: [name, colour key, stars needed for the next badge or 0]. */
function epe_scorecard_badge( $stars ) {
	$levels = array( array( 0, 'Rising Star', 'rise' ), array( 15, 'Bronze Learner', 'bronze' ), array( 45, 'Silver Learner', 'silver' ), array( 90, 'Gold Learner', 'gold' ), array( 180, 'Diamond Champion', 'diamond' ) );
	$cur = $levels[0];
	$next = null;
	foreach ( $levels as $i => $l ) {
		if ( $stars >= $l[0] ) { $cur = $l; $next = isset( $levels[ $i + 1 ] ) ? $levels[ $i + 1 ] : null; }
	}
	return array( 'name' => $cur[1], 'key' => $cur[2], 'from' => $cur[0], 'next' => $next ? $next[0] : 0, 'next_name' => $next ? $next[1] : '' );
}

/** Big scorecard. $full = with the table of every quiz and game. */
function epe_scorecard_html( $sid, $full = true ) {
	$u     = get_userdata( $sid );
	$items = epe_scorecard_items( $sid );
	$t     = epe_scorecard_totals( $items );
	$sum   = epe_student_summary( $sid );
	$b     = epe_scorecard_badge( $t['stars'] );
	$pct   = $b['next'] ? (int) round( 100 * ( $t['stars'] - $b['from'] ) / max( 1, $b['next'] - $b['from'] ) ) : 100;

	$h  = '<section class="epe-scorecard">';
	$h .= '<div class="epe-sc-head"><div class="epe-sc-badge epe-sc-' . esc_attr( $b['key'] ) . '">' . epe_icon( 'star', 34 ) . '</div><div class="epe-sc-who">'
		. '<p class="epe-kicker">Scorecard · ' . esc_html( epe_level_label( get_user_meta( $sid, 'epe_level', true ) ) ) . '</p>'
		. '<h3>' . esc_html( $u ? $u->display_name : '' ) . '</h3>'
		. '<p class="epe-sc-rank">' . esc_html( $b['name'] ) . ' · ' . (int) $t['stars'] . ' stars</p>'
		. '<div class="epe-sc-bar"><span style="width:' . (int) $pct . '%"></span></div>'
		. '<small class="epe-muted">' . ( $b['next'] ? esc_html( ( $b['next'] - $t['stars'] ) . ' more stars to ' . $b['next_name'] ) : 'Top badge reached — amazing!' ) . '</small></div>'
		. ( $full ? '<button type="button" class="epe-btn epe-btn-small epe-btn-light epe-sc-print" onclick="window.print()">' . epe_icon( 'download', 16 ) . ' Print / save PDF</button>' : '' )
		. '</div>';

	$h .= '<div class="epe-sc-stats">'
		. '<div class="epe-sc-stat is-green">' . epe_icon( 'check', 22 ) . '<strong>' . (int) $t['tests_passed'] . '<small>/' . (int) $t['tests'] . '</small></strong><span>Tests passed</span></div>'
		. '<div class="epe-sc-stat is-purple">' . epe_icon( 'game', 22 ) . '<strong>' . (int) $t['games'] . '</strong><span>Games completed</span></div>'
		. '<div class="epe-sc-stat is-pink">' . epe_icon( 'chart', 22 ) . '<strong>' . (int) $t['avg'] . '<small>%</small></strong><span>Average score</span></div>'
		. '<div class="epe-sc-stat is-orange">' . epe_icon( 'lesson', 22 ) . '<strong>' . (int) $sum['completed'] . '<small>/' . (int) $sum['released_count'] . '</small></strong><span>Lessons finished</span></div>'
		. '</div>';

	if ( $full ) {
		if ( ! $items ) {
			$h .= '<p class="epe-muted epe-sc-empty">No quizzes or games played yet. Open a lesson and play its games — every score shows up here.</p>';
		} else {
			usort( $items, function ( $a, $b ) { return strcmp( $b['last'], $a['last'] ); } );
			$rows = '';
			foreach ( $items as $it ) {
				$p    = (int) round( 100 * $it['best'] );
				$pass = $it['best'] >= EPE_PASS;
				$tag  = 'test' === $it['type']
					? ( $pass ? '<span class="epe-sc-tag is-pass">Passed</span>' : '<span class="epe-sc-tag is-retry">Try again</span>' )
					: '<span class="epe-sc-tag is-done">Completed</span>';
				$rows .= '<tr><td><a href="' . esc_url( epe_tab_url( 'lessons', array( 'lesson' => $it['lesson_id'] ) ) ) . '"><strong>' . esc_html( $it['name'] ) . '</strong></a>'
					. ( $it['name'] !== $it['lesson'] ? '<br><small class="epe-muted">' . esc_html( $it['lesson'] ) . '</small>' : '' ) . '</td>'
					. '<td data-label="Type">' . ( 'test' === $it['type'] ? 'Test' : 'Game' ) . '</td>'
					. '<td data-label="Best score"><div class="epe-sc-score"><span class="epe-sc-meter"><span style="width:' . $p . '%"></span></span><b>' . $p . '%</b><small>' . (int) $it['score'] . '/' . (int) $it['total'] . '</small></div></td>'
					. '<td data-label="Stars">' . epe_stars_html( epe_stars_n( $it['best'] ), 16 ) . '</td>'
					. '<td data-label="Result">' . $tag . '</td>'
					. '<td data-label="Tries">' . (int) $it['tries'] . '</td>'
					. '<td data-label="Last played">' . esc_html( epe_fmt_date( $it['last'] ) ) . '</td></tr>';
			}
			$h .= '<div class="epe-table-wrap"><table class="epe-table epe-sc-table"><thead><tr><th>Quiz or game</th><th>Type</th><th>Best score</th><th>Stars</th><th>Result</th><th>Tries</th><th>Last played</th></tr></thead><tbody>' . $rows . '</tbody></table></div>';
			$h .= '<p class="epe-muted epe-sc-note">A test is passed with 60% or more. 90% or more = 3 stars, 60% or more = 2 stars, any try = 1 star. Students can play again to improve their best score.</p>';
		}
	} else {
		$h .= '<p class="epe-sc-more"><a class="epe-btn epe-btn-small" href="' . esc_url( epe_tab_url( 'progress' ) ) . '">' . epe_icon( 'chart', 16 ) . ' See my full scorecard</a></p>';
	}
	return $h . '</section>';
}
