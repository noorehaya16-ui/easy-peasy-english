<?php
/**
 * Monthly Report For Parents (1.10.0).
 * One report per student per month. Most of it fills itself from the LMS
 * (skills from games, teacher class marks and homework; words; attendance; homework; games played),
 * and the teacher adds the human part: writing rubric, class habits, strengths, home practice,
 * next month and a message. Parents see it once the teacher shares it (and can get an email).
 * Stored in user meta "epe_mr_YYYY-MM" on the student.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_mr_writing_criteria() {
	return array(
		'ideas'    => 'Ideas And Imagination',
		'words'    => 'Choice Of Words',
		'sentence' => 'Sentences And Grammar',
		'spelling' => 'Spelling And Punctuation',
		'order'    => 'Order And Paragraphs',
	);
}
function epe_mr_habit_criteria() {
	return array(
		'join'     => 'Joins In During Class',
		'confid'   => 'Speaks With Confidence',
		'pronun'   => 'Clear Pronunciation',
		'listen'   => 'Listens And Follows',
		'homework' => 'Homework On Time',
	);
}
function epe_mr_scale() {
	return array( 1 => '1 · Just Starting', 2 => '2 · Growing', 3 => '3 · Good', 4 => '4 · Very Good', 5 => '5 · Excellent' );
}

/** "2026-12" for a GET value, or the current month. */
function epe_mr_month( $v = null ) {
	$v = null === $v ? ( isset( $_GET['mr'] ) ? sanitize_text_field( wp_unslash( $_GET['mr'] ) ) : '' ) : (string) $v;
	return preg_match( '/^20\d\d-(0[1-9]|1[0-2])$/', $v ) ? $v : substr( epe_today(), 0, 7 );
}
function epe_mr_shift( $ym, $n ) { return gmdate( 'Y-m', strtotime( $ym . '-01 ' . ( $n >= 0 ? '+' : '' ) . (int) $n . ' months' ) ); }
function epe_mr_range( $ym ) { return array( $ym . '-01', gmdate( 'Y-m-t', strtotime( $ym . '-01' ) ) ); }
function epe_mr_label( $ym ) { return date_i18n( 'F Y', strtotime( $ym . '-01' ) ); }

function epe_mr_get( $sid, $ym ) {
	$d = get_user_meta( $sid, 'epe_mr_' . $ym, true );
	return is_array( $d ) ? $d : array();
}

/** Skill marks inside one month (same weights as the skills report). */
function epe_mr_skill_month( $sid, $level, $ym, $unused = null ) {
	list( $a, $b ) = epe_mr_range( $ym );
	$ev  = epe_skill_evidence( $sid, $a, $b ); // best try of each game inside this month
	$out = array();
	foreach ( epe_level_skills( $level )['skills'] as $k => $desc ) {
		$sum = 0; $w = 0; $n = 0;
		foreach ( isset( $ev[ $k ] ) ? $ev[ $k ] : array() as $e ) {
			$d = substr( (string) $e['date'], 0, 10 );
			if ( $d < $a || $d > $b ) continue;
			$wt = 'game' === $e['src'] ? 1 : 2;
			$sum += $wt * $e['pct']; $w += $wt; $n++;
		}
		$out[ $k ] = $w ? (int) round( $sum / $w ) : null;
	}
	return $out;
}
function epe_mr_avg( $arr ) {
	$v = array_filter( $arr, function ( $x ) { return null !== $x; } );
	return $v ? (int) round( array_sum( $v ) / count( $v ) ) : null;
}

/** Numbers the LMS knows for one month. */
function epe_mr_facts( $sid, $ym ) {
	global $wpdb;
	list( $a, $b ) = epe_mr_range( $ym );
	$f = array( 'present' => 0, 'late' => 0, 'absent' => 0, 'games' => 0, 'hw_set' => 0, 'hw_done' => 0, 'hw_ontime' => 0 );
	foreach ( $wpdb->get_results( $wpdb->prepare( 'SELECT status, COUNT(*) n FROM ' . epe_table( 'attendance' ) . ' WHERE student_id = %d AND class_date BETWEEN %s AND %s GROUP BY status', $sid, $a, $b ) ) as $r ) {
		if ( isset( $f[ $r->status ] ) ) $f[ $r->status ] = (int) $r->n;
	}
	$f['games'] = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . epe_table( 'attempts' ) . ' WHERE student_id = %d AND total > 0 AND created_at BETWEEN %s AND %s', $sid, $a . ' 00:00:00', $b . ' 23:59:59' ) );
	foreach ( epe_student_homework( $sid ) as $hw ) {
		$when = $hw->due_date ? $hw->due_date : substr( (string) $hw->created_at, 0, 10 );
		if ( $when < $a || $when > $b ) continue;
		$f['hw_set']++;
		if ( $hw->sub_id ) {
			$f['hw_done']++;
			if ( ! $hw->due_date || substr( (string) $hw->submitted_at, 0, 10 ) <= $hw->due_date ) $f['hw_ontime']++;
		}
	}
	return $f;
}

function epe_mr_dots( $n ) {
	$h = '<span class="epe-mr-dots" role="img" aria-label="' . (int) $n . ' out of 5">';
	for ( $i = 1; $i <= 5; $i++ ) $h .= '<i class="' . ( $i <= $n ? 'on' : '' ) . '"></i>';
	return $h . '</span>';
}

/** The report itself. */
function epe_mr_report_html( $sid, $ym ) {
	$level  = (string) get_user_meta( $sid, 'epe_level', true );
	$cfg    = epe_level_skills( $level );
	$names  = epe_skill_names();
	$ev     = epe_skill_evidence( $sid );
	$now    = epe_mr_skill_month( $sid, $level, $ym, $ev );
	$prev   = epe_mr_skill_month( $sid, $level, epe_mr_shift( $ym, -1 ), $ev );
	$all    = epe_skill_scores( $sid, $level );
	$d      = epe_mr_get( $sid, $ym );
	$f      = epe_mr_facts( $sid, $ym );
	list( $a, $b ) = epe_mr_range( $ym );
	$x      = epe_learning_extract( $sid, $a, $b );
	$xall   = epe_learning_extract( $sid );
	$name   = epe_name( $sid );
	$first  = strtok( $name, ' ' );
	$overall = epe_mr_avg( $now );

	$h  = '<section class="epe-mr" id="epe-mr">';
	$h .= '<div class="epe-mr-head"><div><p class="epe-kicker">Monthly Report · ' . esc_html( epe_level_label( $level ) ) . '</p><h3>' . esc_html( $name ) . ' · ' . esc_html( epe_mr_label( $ym ) ) . '</h3>'
		. ( ! empty( $d['teacher'] ) ? '<small>Teacher: ' . esc_html( epe_name( (int) $d['teacher'] ) ) . '</small>' : '' ) . '</div>'
		. '<div class="epe-mr-overall">' . ( null !== $overall ? '<b>' . $overall . '%</b><span>' . esc_html( epe_skill_grade( $overall, $cfg['grades'] ) ) . ' This Month</span>' : '<span>No marks this month yet</span>' ) . '</div></div>';

	// 1. Skills, with last month.
	$h .= '<div class="epe-mr-grid">';
	foreach ( $now as $k => $p ) {
		$use = null !== $p ? $p : null;
		$pp  = $prev[ $k ];
		$delta = '';
		if ( null !== $use && null !== $pp ) {
			$dd = $use - $pp;
			$delta = '<span class="epe-mr-delta ' . ( $dd > 2 ? 'is-up' : ( $dd < -2 ? 'is-down' : 'is-same' ) ) . '">' . ( $dd > 0 ? '+' : '' ) . $dd . ' from last month (' . (int) $pp . '%)</span>';
		} elseif ( null !== $pp ) {
			$delta = '<span class="epe-mr-delta is-same">Last month ' . (int) $pp . '%</span>';
		}
		$h .= '<div class="epe-mr-card"><h4>' . epe_icon( $names[ $k ][1], 18 ) . esc_html( $names[ $k ][0] ) . '</h4>'
			. '<div class="epe-mr-skill"><b>' . ( null === $use ? '—' : $use . '%' ) . '</b><span>' . ( null === $use ? 'Not marked this month' : esc_html( epe_skill_grade( $use, $cfg['grades'] ) ) ) . '</span></div>'
			. '<span class="epe-mr-bar"><span style="width:' . (int) $use . '%"></span></span>' . $delta
			. ( null !== $all[ $k ]['pct'] ? '<br><small class="epe-muted">All time: ' . (int) $all[ $k ]['pct'] . '%</small>' : '' ) . '</div>';
	}
	$h .= '</div>';

	// 2. Words and sounds.
	$known = count( $xall['words'] ); $weak = count( $xall['practise_words'] );
	$h .= '<div class="epe-mr-sec"><h4>' . epe_icon( 'words', 18 ) . ' Vocabulary</h4><div class="epe-mr-stats">'
		. '<div class="epe-mr-stat"><b>' . count( $x['words'] ) . '</b>New Words Learned This Month</div>'
		. '<div class="epe-mr-stat"><b>' . $known . '</b>Words Known Well (All Time)</div>'
		. '<div class="epe-mr-stat"><b>' . $weak . '</b>Words Still Practising</div>'
		. ( $xall['sounds'] ? '<div class="epe-mr-stat"><b>' . count( $xall['sounds'] ) . '</b>Sounds Learned</div>' : '' ) . '</div>';
	if ( $x['words'] ) $h .= '<p class="epe-muted">This month: ' . esc_html( implode( ', ', array_slice( array_keys( $x['words'] ), 0, 40 ) ) ) . '</p>';
	if ( $xall['practise_words'] ) $h .= '<p class="epe-muted">Practise at home: ' . esc_html( implode( ', ', array_slice( array_keys( $xall['practise_words'] ), 0, 20 ) ) ) . '</p>';
	$h .= '</div>';

	// 3. Writing rubric (teacher).
	$wc = epe_mr_writing_criteria();
	$wr = isset( $d['writing'] ) ? array_filter( (array) $d['writing'] ) : array();
	if ( $wr || ! empty( $d['words_written'] ) ) {
		$tot = array_sum( $wr );
		$h .= '<div class="epe-mr-sec"><h4>' . epe_icon( 'edit', 18 ) . ' Creative Writing <small>(' . (int) $tot . ' / ' . ( 5 * count( $wr ) ) . ')</small></h4><div class="epe-mr-rub">';
		foreach ( $wc as $k => $lab ) if ( ! empty( $wr[ $k ] ) ) $h .= '<span>' . esc_html( $lab ) . '</span>' . epe_mr_dots( (int) $wr[ $k ] );
		$h .= '</div>' . ( ! empty( $d['words_written'] ) ? '<p class="epe-muted">Longest piece of writing this month: <strong>' . (int) $d['words_written'] . ' words</strong>.</p>' : '' ) . '</div>';
	}

	// 4. Class habits and attendance.
	$hc = epe_mr_habit_criteria();
	$hb = isset( $d['habits'] ) ? array_filter( (array) $d['habits'] ) : array();
	$classes = $f['present'] + $f['late'] + $f['absent'];
	$h .= '<div class="epe-mr-sec"><h4>' . epe_icon( 'speak', 18 ) . ' Speaking And Class Habits</h4>';
	if ( $hb ) { $h .= '<div class="epe-mr-rub">'; foreach ( $hc as $k => $lab ) if ( ! empty( $hb[ $k ] ) ) $h .= '<span>' . esc_html( $lab ) . '</span>' . epe_mr_dots( (int) $hb[ $k ] ); $h .= '</div>'; }
	$h .= '<div class="epe-mr-stats" style="margin-top:12px">'
		. '<div class="epe-mr-stat"><b>' . ( $classes ? ( $f['present'] + $f['late'] ) . ' / ' . $classes : '—' ) . '</b>Classes Attended' . ( $f['late'] ? ' (' . $f['late'] . ' late)' : '' ) . '</div>'
		. '<div class="epe-mr-stat"><b>' . ( $f['hw_set'] ? $f['hw_done'] . ' / ' . $f['hw_set'] : '—' ) . '</b>Homework Done' . ( $f['hw_done'] ? ' (' . $f['hw_ontime'] . ' on time)' : '' ) . '</div>'
		. '<div class="epe-mr-stat"><b>' . (int) $f['games'] . '</b>Games Played</div></div></div>';

	// 5. Three months.
	$h .= '<div class="epe-mr-sec"><h4>' . epe_icon( 'chart', 18 ) . ' Progress Over 3 Months</h4><div class="epe-mr-trend">';
	for ( $i = -2; $i <= 0; $i++ ) {
		$m = epe_mr_shift( $ym, $i );
		$v = epe_mr_avg( epe_mr_skill_month( $sid, $level, $m, $ev ) );
		$h .= '<div><strong>' . ( null === $v ? '—' : $v . '%' ) . '</strong><span class="b" style="height:' . max( 4, (int) $v ) . '%"></span><span>' . esc_html( date_i18n( 'M', strtotime( $m . '-01' ) ) ) . '</span></div>';
	}
	$h .= '</div></div>';

	// 6. Teacher notes.
	$notes = array( 'strengths' => 'Strengths', 'home' => 'Practise At Home', 'next' => 'Next Month We Will' );
	$nh = '';
	foreach ( $notes as $k => $lab ) if ( ! empty( $d[ $k ] ) ) $nh .= '<div class="epe-mr-card"><h4>' . esc_html( $lab ) . '</h4><p>' . esc_html( $d[ $k ] ) . '</p></div>';
	if ( $nh ) $h .= '<div class="epe-mr-notes" style="margin-bottom:14px">' . $nh . '</div>';
	if ( ! empty( $d['message'] ) ) $h .= '<div class="epe-mr-sec"><h4>' . epe_icon( 'dialogue', 18 ) . ' Message From The Teacher</h4><div class="epe-mr-msg">' . esc_html( $d['message'] ) . '</div></div>';

	$h .= '<details class="epe-mr-sec epe-mr-how"><summary><strong>Where Do These Marks Come From?</strong></summary><p>Skill marks for the month come from the games and quizzes ' . esc_html( $first ) . ' finished this month, the teacher\'s class marks and checked homework (teacher and homework marks count double). Words are counted from games scored ' . (int) round( 100 * EPE_PASS ) . '% or more. Writing and class habits are marked by the teacher out of 5.</p></details>';
	$h .= '<p class="epe-mr-noprint"><button type="button" class="epe-btn epe-btn-light" onclick="window.print()">' . epe_icon( 'download', 16 ) . ' Print Or Save As PDF</button></p>';
	return $h . '</section>';
}

/** Teacher form for the month. */
function epe_mr_form_html( $sid, $ym ) {
	$d   = epe_mr_get( $sid, $ym );
	$sel = function ( $name, $val ) {
		$o = '<select name="' . esc_attr( $name ) . '"><option value="0">Not marked</option>';
		foreach ( epe_mr_scale() as $k => $lab ) $o .= '<option value="' . $k . '"' . selected( (int) $val, $k, false ) . '>' . esc_html( $lab ) . '</option>';
		return $o . '</select>';
	};
	$level = (string) get_user_meta( $sid, 'epe_level', true );
	$f  = epe_form( 'epe_mr_save', false, 'epe-form epe-mr-form' ) . '<input type="hidden" name="student_id" value="' . (int) $sid . '"><input type="hidden" name="month" value="' . esc_attr( $ym ) . '">';
	if ( 'pre-a1' !== $level ) {
		$f .= '<h4>Creative Writing (Out Of 5)</h4><div class="epe-mr-rate">';
		foreach ( epe_mr_writing_criteria() as $k => $lab ) $f .= '<label>' . esc_html( $lab ) . '</label>' . $sel( 'writing[' . $k . ']', isset( $d['writing'][ $k ] ) ? $d['writing'][ $k ] : 0 );
		$f .= '<label>Longest Writing This Month (Words)</label><input type="number" min="0" max="2000" name="words_written" value="' . esc_attr( isset( $d['words_written'] ) ? (int) $d['words_written'] : '' ) . '"></div>';
	}
	$f .= '<h4>Speaking And Class Habits (Out Of 5)</h4><div class="epe-mr-rate">';
	foreach ( epe_mr_habit_criteria() as $k => $lab ) $f .= '<label>' . esc_html( $lab ) . '</label>' . $sel( 'habits[' . $k . ']', isset( $d['habits'][ $k ] ) ? $d['habits'][ $k ] : 0 );
	$f .= '</div>';
	foreach ( array( 'strengths' => array( 'Strengths', 'e.g. Reads new words bravely and loves story time.' ), 'home' => array( 'Practise At Home', 'e.g. Read the unit story aloud for 10 minutes, 3 times a week.' ), 'next' => array( 'Next Month We Will', 'e.g. Start Unit 4: My Town. Past simple with -ed.' ), 'message' => array( 'Message To The Parents', 'A short, warm message.' ) ) as $k => $x ) {
		$f .= epe_field( $x[0], '<textarea name="' . $k . '" rows="2" placeholder="' . esc_attr( $x[1] ) . '">' . esc_textarea( isset( $d[ $k ] ) ? $d[ $k ] : '' ) . '</textarea>' );
	}
	$f .= '<p><label><input type="checkbox" name="shared" value="1"' . checked( ! empty( $d['shared'] ), true, false ) . '> Share this report with the parents and the student</label><br>'
		. '<label><input type="checkbox" name="email" value="1"> Email the parents that the report is ready</label></p>';
	$f .= '<button class="epe-btn">Save Report</button></form>';
	return $f;
}

/** The block shown on the student page (staff, parent, student). */
function epe_mr_block( $sid ) {
	$ym    = epe_mr_month();
	$staff = epe_is_staff();
	$d     = epe_mr_get( $sid, $ym );
	$opts  = '';
	for ( $i = 0; $i < 12; $i++ ) {
		$m = epe_mr_shift( substr( epe_today(), 0, 7 ), -$i );
		if ( ! $staff && empty( epe_mr_get( $sid, $m )['shared'] ) && $m !== $ym ) continue;
		$opts .= '<option value="' . esc_attr( $m ) . '"' . selected( $m, $ym, false ) . '>' . esc_html( epe_mr_label( $m ) ) . '</option>';
	}
	$keep = '';
	foreach ( array( 'tab', 'id', 'child' ) as $k ) if ( isset( $_GET[ $k ] ) ) $keep .= '<input type="hidden" name="' . $k . '" value="' . esc_attr( sanitize_text_field( wp_unslash( $_GET[ $k ] ) ) ) . '">';
	$pick = '<form method="get" class="epe-mr-noprint" style="display:flex;gap:8px;align-items:center;margin:0 0 12px">' . $keep . '<label for="epe-mr-m"><strong>Monthly Report</strong></label><select id="epe-mr-m" name="mr" onchange="this.form.submit()">' . $opts . '</select><noscript><button class="epe-btn epe-btn-small">Show</button></noscript></form>';
	if ( ! $staff && empty( $d['shared'] ) ) {
		return epe_card( '', $pick . '<p class="epe-muted">The teacher has not shared the report for ' . esc_html( epe_mr_label( $ym ) ) . ' yet. It usually comes at the end of the month.</p>' );
	}
	$h = $pick . epe_mr_report_html( $sid, $ym );
	if ( $staff ) {
		$state = ! empty( $d['shared'] ) ? '<span class="epe-badge epe-badge-active">Shared With Parents</span>' : '<span class="epe-badge">Not Shared Yet</span>';
		$h .= epe_details( 'Write Or Edit The ' . epe_mr_label( $ym ) . ' Report ' . wp_strip_all_tags( $state ), epe_mr_form_html( $sid, $ym ), empty( $d ) );
	}
	return '<div class="epe-mr-wrap">' . $h . '</div>';
}

epe_handler( 'epe_mr_save', 'staff', function () {
	$sid = (int) epe_post( 'student_id' );
	$ym  = epe_mr_month( epe_post_text( 'month' ) );
	if ( ! epe_can_view_student( $sid ) ) epe_fail( 'You do not have access to this student.' );
	$clip = function ( $arr, $keys ) { $o = array(); foreach ( $keys as $k ) { $v = isset( $arr[ $k ] ) ? (int) $arr[ $k ] : 0; if ( $v >= 1 && $v <= 5 ) $o[ $k ] = $v; } return $o; };
	$old = epe_mr_get( $sid, $ym );
	$d   = array(
		'writing'       => $clip( (array) epe_post( 'writing', array() ), array_keys( epe_mr_writing_criteria() ) ),
		'habits'        => $clip( (array) epe_post( 'habits', array() ), array_keys( epe_mr_habit_criteria() ) ),
		'words_written' => max( 0, min( 2000, (int) epe_post( 'words_written' ) ) ),
		'strengths'     => epe_post_textarea( 'strengths' ),
		'home'          => epe_post_textarea( 'home' ),
		'next'          => epe_post_textarea( 'next' ),
		'message'       => epe_post_textarea( 'message' ),
		'shared'        => '1' === epe_post( 'shared' ),
		'teacher'       => get_current_user_id(),
		'updated'       => epe_now(),
	);
	update_user_meta( $sid, 'epe_mr_' . $ym, $d );
	$sent = 0;
	if ( $d['shared'] && '1' === epe_post( 'email' ) ) {
		foreach ( epe_student_parent_ids( $sid ) as $pid ) {
			$u = get_userdata( $pid );
			if ( ! $u || ! is_email( $u->user_email ) ) continue;
			$link = epe_tab_url( 'children', array( 'child' => $sid, 'mr' => $ym ) ) . '#epe-mr';
			$body = 'Assalam o Alaikum ' . epe_name( $pid ) . ",\n\n" . epe_name( $sid ) . "'s monthly report for " . epe_mr_label( $ym ) . " is ready.\n\nOpen it here:\n" . $link . "\n\nThank you,\nEasy Peasy English";
			if ( wp_mail( $u->user_email, epe_name( $sid ) . ': Monthly Report For ' . epe_mr_label( $ym ), $body ) ) $sent++;
		}
	}
	epe_done( 'Report saved' . ( $d['shared'] ? ' and shared' : '' ) . ( $sent ? '. Email sent to ' . $sent . ' parent' . ( 1 === $sent ? '' : 's' ) : '' ) . '.' );
} );
