<?php
/**
 * Assigned Work (1.12.0): one page with everything given to a group or a student,
 * what was already taught, and what comes next, so no lesson or homework is repeated by mistake.
 * "Taught" marks live in their own table, so they stay when a lesson is taken back.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** The groups a student is in: group id => day joined. */
function epe_student_group_days( $sid ) {
	global $wpdb;
	$o = array();
	foreach ( $wpdb->get_results( $wpdb->prepare( 'SELECT group_id, joined_at FROM ' . epe_table( 'group_students' ) . ' WHERE student_id = %d', $sid ) ) as $r ) $o[ (int) $r->group_id ] = $r->joined_at;
	return $o;
}

/** Is a group release seen by a student who joined at $joined? (same rule as epe_student_releases) */
function epe_release_reaches( $r, $joined ) {
	return ( $r->available_from && $r->available_from >= substr( $joined, 0, 10 ) ) || $r->released_at >= $joined;
}

/** Lessons given to a group or a student: lesson id => release row (for a student also what came with the groups). */
function epe_target_releases( $type, $id ) {
	global $wpdb;
	$t    = epe_table( 'releases' );
	$out  = array();
	$days = 'student' === $type ? epe_student_group_days( $id ) : array();
	foreach ( $days as $gid => $joined ) {
		foreach ( $wpdb->get_results( $wpdb->prepare( "SELECT * FROM $t WHERE target_type = 'group' AND target_id = %d", $gid ) ) as $r ) {
			if ( epe_release_reaches( $r, $joined ) ) $out[ (int) $r->lesson_id ] = $r;
		}
	}
	foreach ( $wpdb->get_results( $wpdb->prepare( "SELECT * FROM $t WHERE target_type = %s AND target_id = %d ORDER BY id", $type, $id ) ) as $r ) $out[ (int) $r->lesson_id ] = $r;
	return $out;
}

function epe_release_day( $r ) { return $r->available_from ? $r->available_from : substr( $r->released_at, 0, 10 ); }

/** Lessons already taught to a group or a student: lesson id => day (the latest). */
function epe_target_taught( $type, $id ) {
	global $wpdb;
	$t   = epe_table( 'taught' );
	$out = array();
	if ( 'student' === $type ) {
		foreach ( epe_student_group_days( $id ) as $gid => $joined ) {
			foreach ( $wpdb->get_results( $wpdb->prepare( "SELECT lesson_id, taught_on FROM $t WHERE target_type = 'group' AND target_id = %d AND taught_on >= %s", $gid, substr( $joined, 0, 10 ) ) ) as $r ) {
				$out[ (int) $r->lesson_id ] = max( isset( $out[ (int) $r->lesson_id ] ) ? $out[ (int) $r->lesson_id ] : '', $r->taught_on );
			}
		}
	}
	foreach ( $wpdb->get_results( $wpdb->prepare( "SELECT lesson_id, taught_on FROM $t WHERE target_type = %s AND target_id = %d", $type, $id ) ) as $r ) {
		$out[ (int) $r->lesson_id ] = max( isset( $out[ (int) $r->lesson_id ] ) ? $out[ (int) $r->lesson_id ] : '', $r->taught_on );
	}
	return $out;
}

/** Homework rows given to a group or a student (newest first). */
function epe_target_homework( $type, $id ) {
	if ( 'student' === $type ) return epe_student_homework( $id );
	global $wpdb;
	return $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'homework' ) . " WHERE target_type = 'group' AND target_id = %d ORDER BY created_at DESC", $id ) );
}

/** Quizzes and games follow their lesson: the lesson id they belong to, or 0. */
function epe_lesson_parent_id( $l ) {
	$n = epe_lesson_numbers( $l->level );
	return empty( $n[ (int) $l->id ]['parent'] ) ? 0 : (int) $n[ (int) $l->id ]['parent'];
}

/** All of it for one target: given, taught and homework, each lesson id => day. */
function epe_target_history( $type, $id ) {
	$h = array( 'given' => array(), 'taught' => epe_target_taught( $type, $id ), 'homework' => array() );
	foreach ( epe_target_releases( $type, $id ) as $lid => $r ) $h['given'][ $lid ] = epe_release_day( $r );
	foreach ( epe_target_homework( $type, $id ) as $hw ) {
		if ( $hw->lesson_id && ! isset( $h['homework'][ (int) $hw->lesson_id ] ) ) $h['homework'][ (int) $hw->lesson_id ] = substr( $hw->created_at, 0, 10 );
	}
	return $h;
}

/** The same homework given before to this target (same lesson, or same title), or null. */
function epe_homework_repeat( $type, $id, $lesson_id, $title ) {
	$norm = function ( $s ) { return strtolower( trim( preg_replace( '/\s+/', ' ', (string) $s ) ) ); };
	foreach ( epe_target_homework( $type, $id ) as $hw ) {
		if ( ( $lesson_id && (int) $hw->lesson_id === (int) $lesson_id ) || $norm( $hw->title ) === $norm( $title ) ) return $hw;
	}
	return null;
}

/** Write down that a lesson was taught (once per target and day). */
function epe_mark_taught( $lesson_id, $type, $id, $day ) {
	global $wpdb;
	$t = epe_table( 'taught' );
	if ( $wpdb->get_var( $wpdb->prepare( "SELECT id FROM $t WHERE lesson_id = %d AND target_type = %s AND target_id = %d AND taught_on = %s", $lesson_id, $type, $id, $day ) ) ) return;
	$wpdb->insert( $t, array( 'lesson_id' => $lesson_id, 'target_type' => $type, 'target_id' => $id, 'taught_on' => $day, 'taught_by' => get_current_user_id() ) );
}

/** The group or student chosen on the page (?for=group:5), as array( type, id ) or null. */
function epe_chosen_target() {
	$v = isset( $_GET['for'] ) ? sanitize_text_field( wp_unslash( $_GET['for'] ) ) : '';
	if ( ! preg_match( '/^(group|student):(\d+)$/', $v, $m ) || ! epe_can_target( $m[1], (int) $m[2] ) ) return null;
	return array( $m[1], (int) $m[2] );
}

/** Small "choose the class" form that keeps the page. */
function epe_target_picker( $label, $extra = '', $drop = array() ) {
	$cur = epe_chosen_target();
	$h   = '<form class="epe-inline-form epe-for-form" method="get">';
	foreach ( $_GET as $k => $v ) if ( ! in_array( $k, array_merge( array( 'for' ), $drop ), true ) && is_string( $v ) ) $h .= '<input type="hidden" name="' . esc_attr( $k ) . '" value="' . esc_attr( wp_unslash( $v ) ) . '">';
	return $h . '<label>' . esc_html( $label ) . ' ' . epe_select( 'for', epe_target_options(), $cur ? $cur[0] . ':' . $cur[1] : '', 'Choose group or student', 'onchange="this.form.submit()"' ) . '</label>' . $extra . '<noscript><button class="epe-btn epe-btn-small">Show</button></noscript></form>';
}

/** Badges for the library: Taught, Given, Homework Given. */
function epe_history_badges( $lid, $hist, $parent = 0 ) {
	if ( ! $hist ) return '';
	$h = '';
	if ( isset( $hist['taught'][ $lid ] ) ) $h .= ' <span class="epe-badge epe-badge-ok">Taught ' . esc_html( epe_fmt_date( $hist['taught'][ $lid ] ) ) . '</span>';
	if ( isset( $hist['given'][ $lid ] ) ) $h .= ' <span class="epe-badge epe-badge-new">Given ' . esc_html( epe_fmt_date( $hist['given'][ $lid ] ) ) . '</span>';
	elseif ( $parent && isset( $hist['given'][ $parent ] ) ) $h .= ' <span class="epe-badge epe-badge-new">Given With Its Lesson</span>';
	if ( isset( $hist['homework'][ $lid ] ) ) $h .= ' <span class="epe-badge epe-badge-new">Homework Given ' . esc_html( epe_fmt_date( $hist['homework'][ $lid ] ) ) . '</span>';
	return $h;
}

/* ---------- The page ---------- */

function epe_view_assigned() {
	$t = epe_chosen_target();
	$h = epe_card( 'Assigned Work', '<p class="epe-muted">Everything you have given to a class or a student, in one place. Choose one to see its lessons and homework.</p>' . epe_target_picker( 'Class or student' ) );
	return $h . ( $t ? epe_assigned_target( $t[0], $t[1] ) : epe_assigned_overview() );
}

/** All groups in one table. */
function epe_assigned_overview() {
	$rows = array();
	foreach ( epe_is_admin() ? epe_get_groups() : epe_get_groups( get_current_user_id() ) as $g ) {
		if ( 'active' !== $g->status ) continue;
		$given = 0; $taught = epe_target_taught( 'group', $g->id ); $tn = 0;
		foreach ( epe_target_releases( 'group', $g->id ) as $lid => $r ) {
			$l = epe_get_lesson( $lid );
			if ( ! $l || epe_is_activity( $l ) ) continue;
			$given++;
			if ( isset( $taught[ $lid ] ) ) $tn++;
		}
		$url    = epe_tab_url( 'assigned', array( 'for' => 'group:' . $g->id ) );
		$rows[] = array(
			'<div><a href="' . esc_url( $url ) . '"><strong>' . esc_html( epe_group_label( $g ) ) . '</strong></a><br><small>' . esc_html( epe_level_label( $g->level ) ) . '</small></div>',
			(int) $given, (int) $tn, count( epe_target_homework( 'group', $g->id ) ),
			'<a class="epe-btn epe-btn-small" href="' . esc_url( $url ) . '">Open</a>',
		);
	}
	return epe_card( 'All Classes', epe_table_html( array( 'Class', 'Lessons Given', 'Taught', 'Homework Given', '' ), $rows, 'No classes yet.' ) );
}

function epe_assigned_target( $type, $id ) {
	global $wpdb;
	$for      = $type . ':' . $id;
	$rel      = epe_target_releases( $type, $id );
	$taught   = epe_target_taught( $type, $id );
	$homework = epe_target_homework( $type, $id );
	$members  = 'group' === $type ? epe_group_student_ids( $id ) : array( $id );
	$group    = 'group' === $type ? epe_get_group( $id ) : null;
	$level    = $group ? $group->level : (string) get_user_meta( $id, 'epe_level', true );
	$today    = epe_today();

	// How many students finished each lesson.
	$done = array();
	if ( $members ) {
		foreach ( $wpdb->get_results( 'SELECT lesson_id, COUNT(*) n FROM ' . epe_table( 'progress' ) . ' WHERE student_id IN (' . implode( ',', array_map( 'intval', $members ) ) . ') GROUP BY lesson_id' ) as $r ) $done[ (int) $r->lesson_id ] = (int) $r->n;
	}

	// Quizzes and games given with their lesson are counted on the lesson's own row.
	$lessons = array(); $games = array();
	foreach ( $rel as $lid => $r ) {
		$l = epe_get_lesson( $lid );
		if ( ! $l ) continue;
		$p = epe_lesson_parent_id( $l );
		if ( $p && isset( $rel[ $p ] ) && $rel[ $p ]->target_type === $r->target_type ) { $games[ $p ] = ( isset( $games[ $p ] ) ? $games[ $p ] : 0 ) + 1; continue; }
		$lessons[] = array( $l, $r );
	}
	usort( $lessons, function ( $a, $b ) { return strcmp( epe_release_day( $b[1] ), epe_release_day( $a[1] ) ) ?: (int) $b[1]->id - (int) $a[1]->id; } );

	$rows = array(); $n_taught = 0;
	foreach ( $lessons as $x ) {
		list( $l, $r ) = $x;
		$lid  = (int) $l->id;
		$day  = epe_release_day( $r );
		$mine = $r->target_type === $type; // on a student's page, group lessons are changed on the group's page
		if ( isset( $taught[ $lid ] ) ) {
			$n_taught++;
			$st = '<span class="epe-badge epe-badge-ok">Taught ' . esc_html( epe_fmt_date( $taught[ $lid ] ) ) . '</span>';
		} else {
			$st = '<span class="epe-badge epe-badge-new">' . ( $day > $today ? 'Opens ' . esc_html( epe_fmt_date( $day ) ) : 'Not Taught Yet' ) . '</span>';
		}
		$act = '';
		if ( $mine ) {
			$f    = array( 'lesson_id' => $lid, 'target' => $for );
			$act  = '<div class="epe-row-acts">' . ( isset( $taught[ $lid ] ) ? epe_button_form( 'epe_untaught', $f, 'Not Taught' ) : epe_button_form( 'epe_taught', $f, 'Mark Taught' ) );
			$act .= '<a class="epe-btn epe-btn-small" href="' . esc_url( epe_tab_url( 'homework', array( 'hw_lesson' => $lid, 'target' => $for ) ) ) . '">Give Homework</a>';
			$act .= epe_button_form( 'epe_unrelease', array( 'release_id' => $r->id, 'with_games' => 1 ), 'Remove', 'Take this lesson back? Students will not see it any more. Their marks stay saved, and you can give it again later.', 'epe-btn epe-btn-small epe-btn-danger' ) . '</div>';
		} else {
			$act = '<a href="' . esc_url( epe_tab_url( 'assigned', array( 'for' => 'group:' . (int) $r->target_id ) ) ) . '">Given to the group</a>';
		}
		$rows[] = array(
			'<div><a href="' . esc_url( epe_tab_url( 'library', array( 'lesson' => $lid ) ) ) . '"><strong>' . esc_html( epe_lesson_short_title( $l ) ) . '</strong></a><br><small>' . esc_html( trim( epe_level_label( $l->level ) . ' · ' . epe_lesson_label( $l ), ' ·' ) . ( isset( $games[ $lid ] ) ? ' · with ' . $games[ $lid ] . ' quizzes and games' : '' ) ) . '</small></div>',
			esc_html( epe_fmt_date( $day ) ), $st,
			( isset( $done[ $lid ] ) ? $done[ $lid ] : 0 ) . ' / ' . count( $members ), $act,
		);
	}

	$hrows = array();
	foreach ( $homework as $hw ) {
		$ids  = epe_homework_student_ids( $hw );
		$subs = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . epe_table( 'submissions' ) . ' WHERE homework_id = %d', $hw->id ) );
		$l    = $hw->lesson_id ? epe_get_lesson( $hw->lesson_id ) : null;
		$own  = $hw->target_type === $type && epe_can_manage_homework( $hw );
		$hrows[] = array(
			'<div><strong>' . esc_html( $hw->title ) . '</strong>' . ( $l ? '<br><small>Lesson: ' . esc_html( epe_lesson_short_title( $l ) ) . '</small>' : '' ) . '</div>',
			esc_html( epe_fmt_date( substr( $hw->created_at, 0, 10 ) ) ), esc_html( epe_fmt_date( $hw->due_date ) ),
			'<a href="' . esc_url( epe_tab_url( 'review', array( 'hw' => $hw->id ) ) ) . '">' . $subs . ' / ' . count( $ids ) . ' submitted</a>',
			$own ? epe_button_form( 'epe_delete_homework', array( 'homework_id' => $hw->id ), 'Remove', $subs ? 'Students have already sent ' . $subs . ' answer(s). Remove this homework and the answers? They go to the Trash.' : 'Remove this homework? It goes to the Trash.', 'epe-btn epe-btn-small epe-btn-danger' ) : '<span class="epe-muted">Given to the group</span>',
		);
	}

	// The next lessons of the level that were never given or taught.
	$next = array(); $all = $level ? epe_get_lessons( $level ) : array();
	$num  = $level ? epe_lesson_numbers( $level ) : array();
	$key  = function ( $l ) use ( $num ) { $x = isset( $num[ (int) $l->id ] ) ? $num[ (int) $l->id ] : array( 'unit' => 99, 'n' => 0 ); return $x['unit'] * 10000 + (int) $x['n']; };
	usort( $all, function ( $a, $b ) use ( $key ) { return $key( $a ) - $key( $b ) ?: (int) $a->id - (int) $b->id; } );
	foreach ( $all as $l ) {
		if ( epe_is_activity( $l ) || isset( $rel[ (int) $l->id ] ) || isset( $taught[ (int) $l->id ] ) ) continue;
		$next[] = '<li><a href="' . esc_url( epe_tab_url( 'library', array( 'lesson' => $l->id ) ) ) . '">' . esc_html( epe_lesson_short_title( $l ) ) . '</a> <small>' . esc_html( epe_lesson_label( $l ) ) . '</small></li>';
		if ( count( $next ) >= 5 ) break;
	}

	$h  = '<h2 class="epe-for-title">' . esc_html( epe_target_label( $type, $id ) ) . '</h2>';
	$h .= '<div class="epe-stats">' . epe_stat( count( $lessons ), 'Lessons Given', 'purple' ) . epe_stat( $n_taught, 'Taught', 'green' ) . epe_stat( count( $lessons ) - $n_taught, 'Not Taught Yet', 'orange' ) . epe_stat( count( $homework ), 'Homework Given', 'pink' ) . '</div>';
	$h .= epe_card( 'Next Lessons (Not Given Yet)', ( $next ? '<ul class="epe-link-list">' . implode( '', $next ) . '</ul>' : '<p class="epe-muted">No new lessons left in this level.</p>' )
		. '<p><a class="epe-btn" href="' . esc_url( epe_tab_url( 'library', array_filter( array( 'level' => $level, 'for' => $for, 'left' => 1 ) ) ) ) . '">Give New Lessons</a></p>' );
	$h .= epe_card( 'Lessons Given', epe_table_html( array( 'Lesson', 'Given On', 'Status', 'Finished By', '' ), $rows, 'No lessons given yet.' ) );
	$h .= epe_card( 'Homework Given', epe_table_html( array( 'Homework', 'Given On', 'Due', 'Submissions', '' ), $hrows, 'No homework given yet.' )
		. '<p><a class="epe-btn" href="' . esc_url( epe_tab_url( 'homework', array( 'target' => $for ) ) ) . '">Give New Homework</a></p>' );
	return $h;
}

/* ---------- Taught marks ---------- */

epe_handler( 'epe_taught', 'staff', function () {
	$t = epe_post_target();
	$l = epe_get_lesson( (int) epe_post( 'lesson_id' ) );
	if ( ! $l || ! $t || ! epe_can_target( $t[0], $t[1] ) ) epe_fail( 'Lesson not found.' );
	epe_mark_taught( $l->id, $t[0], $t[1], epe_today() );
	epe_done( 'Marked as taught: ' . esc_html( epe_lesson_short_title( $l ) ) . '.' );
} );

epe_handler( 'epe_untaught', 'staff', function () {
	global $wpdb;
	$t = epe_post_target();
	$l = epe_get_lesson( (int) epe_post( 'lesson_id' ) );
	if ( ! $l || ! $t || ! epe_can_target( $t[0], $t[1] ) ) epe_fail( 'Lesson not found.' );
	$wpdb->delete( epe_table( 'taught' ), array( 'lesson_id' => $l->id, 'target_type' => $t[0], 'target_id' => $t[1] ) );
	epe_done( 'Taught mark taken off: ' . esc_html( epe_lesson_short_title( $l ) ) . '.' );
} );

/** For the class report: "Lesson taught" list of the group's given lessons that are not taught yet. */
function epe_taught_field( $g, $date ) {
	global $wpdb;
	$opts = array(); $taught = epe_target_taught( 'group', $g->id );
	foreach ( epe_target_releases( 'group', $g->id ) as $lid => $r ) {
		$l = epe_get_lesson( $lid );
		if ( $l && ! epe_is_activity( $l ) && ! isset( $taught[ $lid ] ) && epe_release_day( $r ) <= epe_today() ) $opts[ $lid ] = epe_lesson_short_title( $l );
	}
	$got = array();
	foreach ( $wpdb->get_col( $wpdb->prepare( 'SELECT lesson_id FROM ' . epe_table( 'taught' ) . " WHERE target_type = 'group' AND target_id = %d AND taught_on = %s", $g->id, $date ) ) as $lid ) { $l = epe_get_lesson( $lid ); if ( $l ) $got[] = epe_lesson_short_title( $l ); }
	if ( ! $opts && ! $got ) return '';
	return ( $got ? '<p class="epe-muted">Taught on this day: <strong>' . esc_html( implode( ', ', $got ) ) . '</strong></p>' : '' )
		. ( $opts ? epe_field( 'Lesson you taught (optional)', epe_select( 'taught_lesson', $opts, '', 'Choose lesson' ), 'It will be marked as Taught in Assigned Work, so it is not repeated by mistake.' ) : '' );
}
