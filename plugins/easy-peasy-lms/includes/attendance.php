<?php
/** Attendance: teachers mark each class; staff, parents and students see it. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_att_labels() {
	return array( 'present' => '✅ Present', 'late' => '⏰ Late', 'absent' => '❌ Absent' );
}

function epe_attendance_for( $gid, $date ) {
	global $wpdb;
	$out = array();
	foreach ( $wpdb->get_results( $wpdb->prepare( 'SELECT student_id, status FROM ' . epe_table( 'attendance' ) . ' WHERE group_id = %d AND class_date = %s', $gid, $date ) ) as $r ) $out[ (int) $r->student_id ] = $r->status;
	return $out;
}

/** Attendance panel for one group (teacher "My Classes" and admin "Groups"). */
function epe_attendance_panel( $g ) {
	global $wpdb;
	$ids = epe_group_student_ids( $g->id );
	if ( ! $ids ) return '';
	$key  = 'att_' . (int) $g->id;
	$date = isset( $_GET[ $key ] ) ? epe_clean_date( sanitize_text_field( wp_unslash( $_GET[ $key ] ) ) ) : '';
	$date = $date && $date <= epe_today() ? $date : epe_today();
	$have = epe_attendance_for( $g->id, $date );

	// Pick another date (GET, keeps the page).
	$h  = '<form class="epe-inline-form" method="get">';
	foreach ( $_GET as $k => $v ) if ( $k !== $key && is_string( $v ) ) $h .= '<input type="hidden" name="' . esc_attr( $k ) . '" value="' . esc_attr( wp_unslash( $v ) ) . '">';
	$h .= '<label>Class date ' . epe_input( $key, $date, 'date', 'max="' . esc_attr( epe_today() ) . '" onchange="this.form.submit()"' ) . '</label></form>';

	$h .= epe_form( 'epe_save_attendance' ) . '<input type="hidden" name="group_id" value="' . (int) $g->id . '"><input type="hidden" name="class_date" value="' . esc_attr( $date ) . '">';
	$log    = epe_classlog_get( $g->id, $date );
	$extra  = epe_class_extra( $g->id, $date );
	$skills = epe_level_skills( $g->level )['skills'];
	$h .= '<div class="epe-grid2">' . epe_field( 'What we learned today (parents see this)', '<textarea name="learned" rows="3" placeholder="e.g. Colours: red, blue, green. We sang the colour song and played I spy.">' . esc_textarea( $log ? $log->learned : '' ) . '</textarea>' )
		. epe_field( 'New words / sentences', '<textarea name="words" rows="3" placeholder="e.g. red, blue, green · What colour is it? It is red.">' . esc_textarea( $log ? $log->words : '' ) . '</textarea>' ) . '</div>';
	$h .= epe_taught_field( $g, $date );
	$h .= '<p class="epe-muted">' . ( $have ? '✔ Saved for ' . esc_html( epe_fmt_date( $date ) ) . ' — you can change it.' : 'Not marked yet for ' . esc_html( epe_fmt_date( $date ) ) . '. Everyone starts as Present.' ) . '</p><div class="epe-att">';
	foreach ( $ids as $sid ) {
		if ( ! in_array( epe_student_state( $sid ), array( 'active' ), true ) && ! isset( $have[ $sid ] ) ) continue;
		$cur = isset( $have[ $sid ] ) ? $have[ $sid ] : 'present';
		$h  .= '<div class="epe-att-row"><span>' . esc_html( epe_name( $sid ) ) . '</span><span class="epe-att-opts">';
		foreach ( epe_att_labels() as $k => $lab ) {
			$h .= '<label class="epe-att-' . $k . '"><input type="radio" name="att[' . (int) $sid . ']" value="' . $k . '"' . checked( $cur, $k, false ) . '> ' . esc_html( $lab ) . '</label>';
		}
		$h .= '</span>';
		$ex  = isset( $extra[ $sid ] ) ? $extra[ $sid ] : array( 'cw' => 0, 'remark' => '', 'marks' => array() );
		$h  .= '<span class="epe-att-cw"><select name="cw[' . (int) $sid . ']" aria-label="Classwork">';
		foreach ( array( 0 => 'Classwork —', 3 => 'Classwork: Excellent (3 stars)', 2 => 'Classwork: Good (2 stars)', 1 => 'Classwork: Needs practice (1 star)' ) as $v => $lab ) $h .= '<option value="' . $v . '"' . selected( (int) $ex['cw'], $v, false ) . '>' . esc_html( $lab ) . '</option>';
		$h  .= '</select></span>';
		$mk  = '';
		foreach ( $skills as $sk => $desc ) {
			$cur = isset( $ex['marks'][ $sk ] ) ? (int) round( $ex['marks'][ $sk ] / 10 ) : -1;
			$mk .= '<label class="epe-mark"><span>' . esc_html( epe_skill_names()[ $sk ][0] ) . '</span><select name="mk[' . (int) $sid . '][' . esc_attr( $sk ) . ']"><option value="">—</option>';
			for ( $i = 10; $i >= 0; $i-- ) $mk .= '<option value="' . $i . '"' . selected( $cur, $i, false ) . '>' . $i . ' / 10</option>';
			$mk .= '</select></label>';
		}
		$h .= '<details class="epe-att-more"' . ( $ex['remark'] || $ex['marks'] ? ' open' : '' ) . '><summary>Skill marks and note</summary><div class="epe-marks">' . $mk . '</div>'
			. '<input type="text" name="rm[' . (int) $sid . ']" maxlength="250" value="' . esc_attr( $ex['remark'] ) . '" placeholder="Note for parents (optional), e.g. Spoke confidently today!"></details>';
		$h .= '</div>';
	}
	$h .= '</div><button class="epe-btn epe-btn-small">Save attendance and class report</button></form>';

	// Last 30 days summary.
	$from = gmdate( 'Y-m-d', strtotime( epe_today() . ' -30 days' ) );
	$rows = array();
	$sum  = $wpdb->get_results( $wpdb->prepare( 'SELECT student_id, SUM(status=\'present\') p, SUM(status=\'late\') l, SUM(status=\'absent\') a FROM ' . epe_table( 'attendance' ) . ' WHERE group_id = %d AND class_date >= %s GROUP BY student_id', $g->id, $from ) );
	foreach ( $sum as $r ) {
		$tot    = $r->p + $r->l + $r->a;
		$rows[] = array( esc_html( epe_name( $r->student_id ) ), (int) $r->p, (int) $r->l, (int) $r->a, esc_html( $tot ? round( 100 * ( $r->p + $r->l ) / $tot ) . '%' : '—' ) );
	}
	if ( $rows ) $h .= '<h4>Last 30 days</h4>' . epe_table_html( array( 'Student', 'Present', 'Late', 'Absent', 'Came' ), $rows );
	return epe_details( 'Attendance and class report', $h, isset( $_GET[ $key ] ) );
}

epe_handler( 'epe_save_attendance', 'staff', function () {
	global $wpdb;
	$gid  = (int) epe_post( 'group_id' );
	$date = epe_clean_date( epe_post( 'class_date' ) );
	if ( ! epe_teacher_owns_group( $gid ) ) epe_fail( 'You can only mark attendance for your own classes.' );
	if ( ! $date || $date > epe_today() ) epe_fail( 'Please choose a class date (not in the future).' );
	$members = epe_group_student_ids( $gid );
	$n       = 0;
	$learned = sanitize_textarea_field( epe_post( 'learned' ) );
	$words   = sanitize_textarea_field( epe_post( 'words' ) );
	if ( '' !== $learned || '' !== $words || epe_classlog_get( $gid, $date ) ) {
		$wpdb->replace( epe_table( 'classlog' ), array( 'group_id' => $gid, 'class_date' => $date, 'learned' => $learned, 'words' => $words, 'created_by' => get_current_user_id(), 'updated_at' => epe_now() ) );
	}
	$tl     = (int) epe_post( 'taught_lesson' );
	if ( $tl && isset( epe_target_releases( 'group', $gid )[ $tl ] ) ) epe_mark_taught( $tl, 'group', $gid, $date );
	$g      = epe_get_group( $gid );
	$skills = epe_level_skills( $g ? $g->level : '' )['skills'];
	$cw     = (array) epe_post( 'cw', array() );
	$rm     = (array) epe_post( 'rm', array() );
	$mk     = (array) epe_post( 'mk', array() );
	foreach ( (array) epe_post( 'att', array() ) as $sid => $st ) {
		$sid = (int) $sid;
		if ( ! in_array( $sid, $members, true ) || ! isset( epe_att_labels()[ $st ] ) ) continue;
		$wpdb->replace( epe_table( 'attendance' ), array( 'group_id' => $gid, 'student_id' => $sid, 'class_date' => $date, 'status' => $st,
			'classwork' => max( 0, min( 3, isset( $cw[ $sid ] ) ? (int) $cw[ $sid ] : 0 ) ), 'remark' => sanitize_text_field( isset( $rm[ $sid ] ) ? wp_unslash( $rm[ $sid ] ) : '' ),
			'marked_by' => get_current_user_id(), 'marked_at' => epe_now() ) );
		foreach ( $skills as $sk => $d ) {
			$v = isset( $mk[ $sid ][ $sk ] ) ? (string) $mk[ $sid ][ $sk ] : '';
			if ( '' === $v ) { $wpdb->delete( epe_table( 'marks' ), array( 'student_id' => $sid, 'skill' => $sk, 'group_id' => $gid, 'class_date' => $date ) ); continue; }
			$wpdb->replace( epe_table( 'marks' ), array( 'student_id' => $sid, 'skill' => $sk, 'score' => 10 * max( 0, min( 10, (int) $v ) ), 'group_id' => $gid, 'class_date' => $date, 'created_by' => get_current_user_id(), 'created_at' => epe_now() ) );
		}
		$n++;
	}
	epe_done( 'Attendance and class report saved for ' . $n . ' students (' . epe_fmt_date( $date ) . '). Parents can see it now.' . ( $tl && epe_homework_kit( epe_get_lesson( $tl ) ) ? ' Now give the homework: <a href="' . esc_url( epe_tab_url( 'homework', array( 'hw_lesson' => $tl, 'target' => 'group:' . $gid ) ) ) . '">Ready Homework For This Lesson</a>' : '' ) );
} );

/** Card for the student detail page. */
function epe_student_attendance_card( $sid ) {
	global $wpdb;
	$list = $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'attendance' ) . ' WHERE student_id = %d ORDER BY class_date DESC LIMIT 60', $sid ) );
	if ( ! $list ) return epe_card( 'Attendance', '<p class="epe-muted">No attendance marked yet.</p>' );
	$c = array( 'present' => 0, 'late' => 0, 'absent' => 0 );
	foreach ( $list as $r ) if ( isset( $c[ $r->status ] ) ) $c[ $r->status ]++;
	$tot  = array_sum( $c );
	$h    = '<div class="epe-stats">' . epe_stat( round( 100 * ( $c['present'] + $c['late'] ) / $tot ) . '%', 'Classes attended', 'green' ) . epe_stat( $c['present'], 'Present', 'purple' ) . epe_stat( $c['late'], 'Late', 'orange' ) . epe_stat( $c['absent'], 'Absent', 'pink' ) . '</div>';
	$rows = array();
	$lab  = epe_att_labels();
	foreach ( array_slice( $list, 0, 10 ) as $r ) $rows[] = array( esc_html( epe_fmt_date( $r->class_date ) ), esc_html( epe_group_label( epe_get_group( $r->group_id ) ) ), esc_html( isset( $lab[ $r->status ] ) ? $lab[ $r->status ] : $r->status ) );
	return epe_card( 'Attendance', $h . epe_table_html( array( 'Date', 'Class', '' ), $rows ) );
}

function epe_classlog_get( $gid, $date ) {
	global $wpdb;
	return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'classlog' ) . ' WHERE group_id = %d AND class_date = %s', $gid, $date ) );
}

/** Classwork stars, note and skill marks of each student for one class. */
function epe_class_extra( $gid, $date ) {
	global $wpdb;
	$out = array();
	foreach ( $wpdb->get_results( $wpdb->prepare( 'SELECT student_id, classwork, remark FROM ' . epe_table( 'attendance' ) . ' WHERE group_id = %d AND class_date = %s', $gid, $date ) ) as $r ) $out[ (int) $r->student_id ] = array( 'cw' => (int) $r->classwork, 'remark' => $r->remark, 'marks' => array() );
	foreach ( $wpdb->get_results( $wpdb->prepare( 'SELECT student_id, skill, score FROM ' . epe_table( 'marks' ) . ' WHERE group_id = %d AND class_date = %s', $gid, $date ) ) as $r ) {
		if ( ! isset( $out[ (int) $r->student_id ] ) ) $out[ (int) $r->student_id ] = array( 'cw' => 0, 'remark' => '', 'marks' => array() );
		$out[ (int) $r->student_id ]['marks'][ $r->skill ] = (int) $r->score;
	}
	return $out;
}

/** Class report for parents and students: each class with what was learned, attendance, classwork and the teacher's note. */
function epe_class_report_html( $sid ) {
	global $wpdb;
	$list = $wpdb->get_results( $wpdb->prepare(
		'SELECT a.*, c.learned, c.words FROM ' . epe_table( 'attendance' ) . ' a LEFT JOIN ' . epe_table( 'classlog' ) . ' c ON c.group_id = a.group_id AND c.class_date = a.class_date WHERE a.student_id = %d ORDER BY a.class_date DESC LIMIT 60', $sid ) );
	if ( ! $list ) return epe_card( 'Class report', '<p class="epe-muted">No classes marked yet. After each class the teacher writes what was learned and gives classwork stars — it shows here.</p>' );
	$c = array( 'present' => 0, 'late' => 0, 'absent' => 0 );
	$cw = array();
	foreach ( $list as $r ) { if ( isset( $c[ $r->status ] ) ) $c[ $r->status ]++; if ( $r->classwork ) $cw[] = (int) $r->classwork; }
	$tot = array_sum( $c );
	$hw  = epe_student_homework( $sid );
	$hwd = 0; $hwg = array();
	foreach ( $hw as $x ) { if ( $x->sub_id ) $hwd++; $p = epe_grade_to_pct( $x->grade ); if ( null !== $p && 'reviewed' === $x->sub_status ) $hwg[] = $p; }

	$h  = '<div class="epe-sc-stats">'
		. '<div class="epe-sc-stat is-green">' . epe_icon( 'check', 22 ) . '<strong>' . ( $tot ? round( 100 * ( $c['present'] + $c['late'] ) / $tot ) : 0 ) . '<small>%</small></strong><span>Classes attended</span></div>'
		. '<div class="epe-sc-stat is-orange">' . epe_icon( 'star', 22 ) . '<strong>' . ( $cw ? number_format( array_sum( $cw ) / count( $cw ), 1 ) : '—' ) . '<small>/3</small></strong><span>Classwork stars (average)</span></div>'
		. '<div class="epe-sc-stat is-purple">' . epe_icon( 'homework', 22 ) . '<strong>' . (int) $hwd . '<small>/' . count( $hw ) . '</small></strong><span>Homework done</span></div>'
		. '<div class="epe-sc-stat is-pink">' . epe_icon( 'chart', 22 ) . '<strong>' . ( $hwg ? round( array_sum( $hwg ) / count( $hwg ) ) : '—' ) . '<small>' . ( $hwg ? '%' : '' ) . '</small></strong><span>Homework marks (average)</span></div>'
		. '</div>';
	$lab = array( 'present' => array( 'Present', 'is-pass' ), 'late' => array( 'Late', 'is-retry' ), 'absent' => array( 'Absent', 'is-absent' ) );
	$marks = array();
	foreach ( $wpdb->get_results( $wpdb->prepare( 'SELECT skill, score, group_id, class_date FROM ' . epe_table( 'marks' ) . ' WHERE student_id = %d', $sid ) ) as $m ) $marks[ $m->group_id . '|' . $m->class_date ][] = $m;
	$h .= '<div class="epe-diary">';
	foreach ( array_slice( $list, 0, 15 ) as $r ) {
		$st  = isset( $lab[ $r->status ] ) ? $lab[ $r->status ] : array( $r->status, '' );
		$h  .= '<article class="epe-diary-item"><div class="epe-diary-date"><strong>' . esc_html( wp_date( 'j', strtotime( $r->class_date ) ) ) . '</strong><span>' . esc_html( wp_date( 'M', strtotime( $r->class_date ) ) ) . '</span></div><div class="epe-diary-body">'
			. '<p class="epe-diary-meta"><span class="epe-sc-tag ' . $st[1] . '">' . esc_html( $st[0] ) . '</span> ' . esc_html( epe_group_label( epe_get_group( $r->group_id ) ) ) . ( $r->classwork ? ' · Classwork ' . epe_stars_html( (int) $r->classwork, 15 ) : '' ) . '</p>'
			. ( $r->learned ? '<p><strong>We learned:</strong> ' . nl2br( esc_html( $r->learned ) ) . '</p>' : '' )
			. ( $r->words ? '<p class="epe-muted"><strong>New words:</strong> ' . esc_html( $r->words ) . '</p>' : '' );
		$k = $r->group_id . '|' . $r->class_date;
		if ( ! empty( $marks[ $k ] ) ) {
			$h .= '<p class="epe-diary-marks">';
			foreach ( $marks[ $k ] as $m ) $h .= '<span>' . esc_html( epe_skill_names()[ $m->skill ][0] ) . ' <b>' . (int) round( $m->score / 10 ) . '/10</b></span>';
			$h .= '</p>';
		}
		$h .= ( $r->remark ? '<blockquote class="epe-diary-note">' . esc_html( $r->remark ) . '</blockquote>' : '' ) . '</div></article>';
	}
	return epe_card( 'Class report', $h . '</div>' );
}
