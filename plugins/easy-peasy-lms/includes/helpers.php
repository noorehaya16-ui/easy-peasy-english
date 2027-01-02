<?php
if ( ! defined( 'ABSPATH' ) ) exit;

/** Course levels and their topic library. */
function epe_levels() {
	return array(
		'pre-a1' => array( 'label' => 'Pre A1', 'ages' => '3–5 years', 'topics' => array( 'Alphabets', 'Phonics', 'Colors', 'Shapes', 'Fruits and Vegetables', 'Animals', 'Listening', 'Vocabulary Games' ) ),
		'phonics' => array( 'label' => 'Phonics (42 sounds)', 'ages' => '3–6 years', 'topics' => array( 'Group 1', 'Group 2', 'Group 3', 'Group 4', 'Group 5', 'Group 6', 'Group 7', 'Blending' ) ),
		'a1'     => array( 'label' => 'A1', 'ages' => '6–9 years', 'topics' => array( 'Grammar', 'Vocabulary', 'Reading', 'Writing', 'Listening', 'Speaking' ) ),
		'a2'     => array( 'label' => 'A2', 'ages' => '10–13 years', 'topics' => array( 'Grammar', 'Reading Comprehension', 'Creative Writing', 'Listening', 'Speaking Activities' ) ),
		'b1'     => array( 'label' => 'B1', 'ages' => 'Adults', 'topics' => array( 'Everyday English', 'Conversation', 'Fluency', 'Pronunciation', 'Listening Practice' ) ),
		'b2'     => array( 'label' => 'B2', 'ages' => 'Adults', 'topics' => array( 'Everyday English', 'Conversation', 'Grammar', 'Vocabulary', 'Reading', 'Writing', 'Listening Practice' ) ), // 1.30.0
		'c1'     => array( 'label' => 'C1', 'ages' => 'Adults', 'topics' => array( 'Everyday English', 'Conversation', 'Grammar', 'Vocabulary', 'Reading', 'Writing', 'Listening Practice' ) ),
		'ielts'  => array( 'label' => 'IELTS Preparation', 'ages' => 'Adults', 'topics' => array( 'Listening', 'Reading', 'Writing Task 1', 'Writing Task 2', 'Speaking', 'Grammar for IELTS', 'Vocabulary for IELTS' ) ),
		'basic'    => array( 'label' => 'Basic English Course', 'ages' => 'Adults · 4 weeks', 'topics' => array( 'Week 1 – Communication & Grammar Basics', 'Week 2 – Tenses in Daily Life', 'Week 3 – Pronouns', 'Week 4 – Prepositions, Articles & Punctuation' ) ),
		'spoken'   => array( 'label' => 'Spoken English Course', 'ages' => 'Adults · 8 weeks', 'topics' => array( 'Week 1 – Getting Comfortable', 'Week 2 – Fluency & Intonation', 'Week 3 – Idioms & Phrasal Verbs', 'Week 4 – Conversation Skills', 'Week 5 – Vocabulary & Role Plays', 'Week 6 – Culture, Debates & Storytelling', 'Week 7 – Accents & Listening', 'Week 8 – Professional Communication & Interviews' ) ),
		'business-starter' => array( 'label' => 'Business English: Starter (A2)', 'ages' => 'Professionals · basic English · 8 weeks', 'topics' => epe_business_topics() ),
		'business' => array( 'label' => 'Business English: Intermediate (B1)', 'ages' => 'Professionals · 8 weeks', 'topics' => array( 'Week 1 – Introduction to Business English', 'Week 2 – Meetings & Negotiations', 'Week 3 – Business Writing', 'Week 4 – Presentations & Public Speaking', 'Week 5 – Business Vocabulary & Expressions', 'Week 6 – Cross-Cultural Communication', 'Week 7 – Customer Service & Client Relations', 'Week 8 – Professional Development & Networking' ) ),
		'business-advanced' => array( 'label' => 'Business English: Advanced (B2)', 'ages' => 'Professionals · confident English · 8 weeks', 'topics' => epe_business_topics() ),
	);
}

/** The 8 weeks every Business English level follows (Starter, Intermediate, Advanced). */
function epe_business_topics() {
	return array( 'Week 1 – Introduction to Business English', 'Week 2 – Meetings & Negotiations', 'Week 3 – Business Writing', 'Week 4 – Presentations & Public Speaking', 'Week 5 – Business Vocabulary & Expressions', 'Week 6 – Cross-Cultural Communication', 'Week 7 – Customer Service & Client Relations', 'Week 8 – Professional Development & Networking' );
}

function epe_level_label( $level ) {
	$l = epe_levels();
	return isset( $l[ $level ] ) ? $l[ $level ]['label'] : $level;
}

function epe_valid_level( $level ) {
	return array_key_exists( $level, epe_levels() ) ? $level : '';
}

function epe_now() {
	return current_time( 'mysql' );
}

function epe_today() {
	return current_time( 'Y-m-d' );
}

function epe_clean_date( $d ) {
	$d = sanitize_text_field( (string) $d );
	return preg_match( '/^\d{4}-\d{2}-\d{2}$/', $d ) ? $d : '';
}

function epe_fmt_date( $d ) {
	if ( ! $d || '0000-00-00' === substr( $d, 0, 10 ) ) return '—';
	return date_i18n( 'j M Y', strtotime( $d ) );
}

/* ---------- Roles ---------- */

function epe_is_admin( $uid = 0 ) {
	return user_can( $uid ? $uid : get_current_user_id(), 'epe_manage' );
}
function epe_is_teacher( $uid = 0 ) {
	$u = get_userdata( $uid ? $uid : get_current_user_id() );
	return $u && in_array( 'epe_teacher', (array) $u->roles, true );
}
function epe_is_student( $uid = 0 ) {
	$u = get_userdata( $uid ? $uid : get_current_user_id() );
	return $u && in_array( 'epe_student', (array) $u->roles, true );
}
function epe_is_parent( $uid = 0 ) {
	$u = get_userdata( $uid ? $uid : get_current_user_id() );
	return $u && in_array( 'epe_parent', (array) $u->roles, true );
}
function epe_is_staff( $uid = 0 ) {
	return epe_is_admin( $uid ) || epe_teacher_active( $uid );
}

/** Teacher account status: active, suspended or archived. */
function epe_teacher_status( $uid ) {
	$s = get_user_meta( $uid, 'epe_status', true );
	return in_array( $s, array( 'suspended', 'archived' ), true ) ? $s : 'active';
}

function epe_teacher_active( $uid = 0 ) {
	$uid = $uid ? $uid : get_current_user_id();
	return epe_is_teacher( $uid ) && 'active' === epe_teacher_status( $uid );
}

function epe_users( $role, $include = null ) {
	$args = array( 'role' => $role, 'orderby' => 'display_name', 'order' => 'ASC' );
	if ( null !== $include ) {
		if ( empty( $include ) ) return array();
		$args['include'] = array_map( 'intval', $include );
	}
	return get_users( $args );
}

function epe_name( $uid ) {
	$u = get_userdata( $uid );
	return $u ? $u->display_name : '(deleted user)';
}

/* ---------- Student meta ---------- */

function epe_student_meta( $sid ) {
	return array(
		'level'  => get_user_meta( $sid, 'epe_level', true ),
		'start'  => get_user_meta( $sid, 'epe_start', true ),
		'expiry' => get_user_meta( $sid, 'epe_expiry', true ),
		'status' => get_user_meta( $sid, 'epe_status', true ) ?: 'active',
	);
}

/** One of: active, not-started, expired, suspended, archived. */
function epe_student_state( $sid ) {
	$m     = epe_student_meta( $sid );
	$today = epe_today();
	if ( 'active' !== $m['status'] ) return $m['status'];
	if ( $m['start'] && $today < $m['start'] ) return 'not-started';
	if ( $m['expiry'] && $today > $m['expiry'] ) return 'expired';
	return 'active';
}

function epe_state_badge( $state ) {
	$labels = array(
		'active'      => 'Active',
		'not-started' => 'Starts later',
		'expired'     => 'Expired',
		'suspended'   => 'Suspended',
		'archived'    => 'Archived',
		'pending'     => 'Fee check',
	);
	$label = isset( $labels[ $state ] ) ? $labels[ $state ] : $state;
	return '<span class="epe-badge epe-badge-' . esc_attr( $state ) . '">' . esc_html( $label ) . '</span>';
}

/* ---------- Groups ---------- */

function epe_get_group( $id ) {
	global $wpdb;
	return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'groups' ) . ' WHERE id = %d', $id ) );
}

function epe_get_groups( $teacher_id = 0 ) {
	global $wpdb;
	$t = epe_table( 'groups' );
	if ( $teacher_id ) {
		return $wpdb->get_results( $wpdb->prepare( "SELECT * FROM $t WHERE teacher_id = %d ORDER BY class_time, name", $teacher_id ) );
	}
	return $wpdb->get_results( "SELECT * FROM $t ORDER BY class_time, name" );
}

function epe_group_student_ids( $gid ) {
	global $wpdb;
	return array_map( 'intval', $wpdb->get_col( $wpdb->prepare( 'SELECT student_id FROM ' . epe_table( 'group_students' ) . ' WHERE group_id = %d', $gid ) ) );
}

function epe_student_group_ids( $sid ) {
	global $wpdb;
	return array_map( 'intval', $wpdb->get_col( $wpdb->prepare( 'SELECT group_id FROM ' . epe_table( 'group_students' ) . ' WHERE student_id = %d', $sid ) ) );
}

function epe_student_groups( $sid ) {
	$ids = epe_student_group_ids( $sid );
	return array_values( array_filter( array_map( 'epe_get_group', $ids ) ) );
}

function epe_group_label( $g ) {
	return $g ? trim( $g->name . ( $g->class_time ? ' · ' . $g->class_time : '' ) ) : '(deleted group)';
}

/* ---------- Parents ---------- */

function epe_parent_child_ids( $pid ) {
	global $wpdb;
	return array_map( 'intval', $wpdb->get_col( $wpdb->prepare( 'SELECT student_id FROM ' . epe_table( 'parent_child' ) . ' WHERE parent_id = %d', $pid ) ) );
}

function epe_student_parent_ids( $sid ) {
	global $wpdb;
	return array_map( 'intval', $wpdb->get_col( $wpdb->prepare( 'SELECT parent_id FROM ' . epe_table( 'parent_child' ) . ' WHERE student_id = %d', $sid ) ) );
}

/* ---------- Lessons ---------- */

function epe_get_lesson( $id ) {
	global $wpdb;
	return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'lessons' ) . ' WHERE id = %d', $id ) );
}

function epe_get_lessons( $level = '' ) {
	global $wpdb;
	$t = epe_table( 'lessons' );
	if ( $level ) {
		return $wpdb->get_results( $wpdb->prepare( "SELECT * FROM $t WHERE level = %s ORDER BY sort_order, id", $level ) );
	}
	return $wpdb->get_results( "SELECT * FROM $t ORDER BY level, sort_order, id" );
}

/** Lessons released to a student (directly or through any of their groups). Includes future-dated ones. */
function epe_student_releases( $sid ) {
	global $wpdb;
	// Group work counts only from the day the student joined that group ("day 1" for new students).
	$where = $wpdb->prepare(
		"(r.target_type = 'student' AND r.target_id = %d)
		 OR (r.target_type = 'group' AND EXISTS (SELECT 1 FROM " . epe_table( 'group_students' ) . " gs
		     WHERE gs.group_id = r.target_id AND gs.student_id = %d
		     AND ( ( r.available_from IS NOT NULL AND r.available_from >= DATE(gs.joined_at) ) OR r.released_at >= gs.joined_at ) ))",
		$sid, $sid
	);
	$rows = $wpdb->get_results(
		'SELECT l.*, MIN(COALESCE(r.available_from, DATE(r.released_at))) AS available_from
		 FROM ' . epe_table( 'releases' ) . ' r JOIN ' . epe_table( 'lessons' ) . " l ON l.id = r.lesson_id
		 WHERE $where GROUP BY l.id ORDER BY l.level, l.sort_order, l.id"
	);
	$rows = $rows ? $rows : array();
	// 1.11.0: a lesson's own quizzes and games come with it (games added later reach students who already have the lesson)
	if ( $rows && function_exists( 'epe_lesson_numbers' ) ) {
		$have = array(); $from = array(); $levels = array();
		foreach ( $rows as $r ) { $have[ (int) $r->id ] = true; $from[ (int) $r->id ] = $r->available_from; $levels[ $r->level ] = true; }
		$add = array();
		foreach ( array_keys( $levels ) as $lv ) {
			foreach ( epe_lesson_numbers( $lv ) as $id => $x ) {
				if ( ! empty( $x['parent'] ) && isset( $have[ (int) $x['parent'] ] ) && ! isset( $have[ (int) $id ] ) ) $add[ (int) $id ] = $from[ (int) $x['parent'] ];
			}
		}
		if ( $add ) {
			$extra = $wpdb->get_results( 'SELECT * FROM ' . epe_table( 'lessons' ) . ' WHERE id IN (' . implode( ',', array_map( 'intval', array_keys( $add ) ) ) . ')' );
			foreach ( (array) $extra as $e ) { $e->available_from = $add[ (int) $e->id ]; $rows[] = $e; }
		}
	}
	return $rows;
}

/** Lessons the student can open today. */
function epe_student_available_lessons( $sid ) {
	$today = epe_today();
	return array_values( array_filter( epe_student_releases( $sid ), function ( $l ) use ( $today ) {
		return ! $l->available_from || $l->available_from <= $today;
	} ) );
}

function epe_lesson_released_to( $lesson_id, $sid ) {
	foreach ( epe_student_available_lessons( $sid ) as $l ) {
		if ( (int) $l->id === (int) $lesson_id ) return true;
	}
	return false;
}

function epe_completed_lesson_ids( $sid ) {
	global $wpdb;
	return array_map( 'intval', $wpdb->get_col( $wpdb->prepare( 'SELECT lesson_id FROM ' . epe_table( 'progress' ) . ' WHERE student_id = %d', $sid ) ) );
}

/* ---------- Homework ---------- */

function epe_get_homework( $id ) {
	global $wpdb;
	return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'homework' ) . ' WHERE id = %d', $id ) );
}

function epe_student_homework( $sid ) {
	global $wpdb;
	$where = $wpdb->prepare(
		"(h.target_type = 'student' AND h.target_id = %d)
		 OR (h.target_type = 'group' AND EXISTS (SELECT 1 FROM " . epe_table( 'group_students' ) . " gs
		     WHERE gs.group_id = h.target_id AND gs.student_id = %d AND h.created_at >= gs.joined_at ))",
		$sid, $sid
	);
	return $wpdb->get_results( $wpdb->prepare(
		'SELECT h.*, s.id AS sub_id, s.status AS sub_status, s.submitted_at, s.feedback, s.grade, s.reviewed_at, s.feedback_file_path
		 FROM ' . epe_table( 'homework' ) . ' h LEFT JOIN ' . epe_table( 'submissions' ) . " s ON s.homework_id = h.id AND s.student_id = %d
		 WHERE $where ORDER BY h.created_at DESC",
		$sid
	) );
}

function epe_homework_student_ids( $hw ) {
	if ( 'student' === $hw->target_type ) return array( (int) $hw->target_id );
	global $wpdb;
	// Students who joined the group after this homework was given are not expected to do it.
	return array_map( 'intval', $wpdb->get_col( $wpdb->prepare( 'SELECT student_id FROM ' . epe_table( 'group_students' ) . ' WHERE group_id = %d AND joined_at <= %s', $hw->target_id, $hw->created_at ) ) );
}

/** When the student joined a group (MySQL datetime), or '' if not a member. */
function epe_group_joined_at( $gid, $sid ) {
	global $wpdb;
	return (string) $wpdb->get_var( $wpdb->prepare( 'SELECT joined_at FROM ' . epe_table( 'group_students' ) . ' WHERE group_id = %d AND student_id = %d', $gid, $sid ) );
}

function epe_get_submission( $id ) {
	global $wpdb;
	return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'submissions' ) . ' WHERE id = %d', $id ) );
}

function epe_target_label( $type, $id ) {
	if ( 'group' === $type ) return 'Group: ' . epe_group_label( epe_get_group( $id ) );
	return 'Student: ' . epe_name( $id );
}

/** Progress summary used by teacher, parent and admin views. */
function epe_student_summary( $sid ) {
	// Count real lessons only: quizzes and games that come with a lesson are scored in the scorecard.
	$released  = array_values( array_filter( epe_student_available_lessons( $sid ), function ( $l ) { return ! epe_is_activity( $l ); } ) );
	$done      = epe_completed_lesson_ids( $sid );
	$rel_ids   = array_map( function ( $l ) { return (int) $l->id; }, $released );
	$completed = count( array_intersect( $rel_ids, $done ) );
	$hw        = epe_student_homework( $sid );
	$submitted = 0; $reviewed = 0; $pending = 0;
	foreach ( $hw as $h ) {
		if ( $h->sub_id ) {
			$submitted++;
			if ( 'reviewed' === $h->sub_status ) $reviewed++;
		} else {
			$pending++;
		}
	}
	$total = count( $rel_ids ) + count( $hw );
	$pct   = $total ? (int) round( 100 * ( $completed + $submitted ) / $total ) : 0;
	return compact( 'released', 'completed', 'submitted', 'reviewed', 'pending', 'pct' ) + array( 'released_count' => count( $rel_ids ), 'homework_count' => count( $hw ) );
}
