<?php
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_class_card( $g, $staff = false ) {
	$n = count( epe_group_student_ids( $g->id ) );
	$h = '<div class="epe-class"><div class="epe-class-time">' . esc_html( $g->class_time ? $g->class_time : '—' ) . '</div><div class="epe-class-info"><strong>' . esc_html( $g->name ) . '</strong>'
		. '<small>' . esc_html( epe_level_label( $g->level ) . ' · ' . $g->days . ( $staff ? ' · ' . $n . ' students' : ' · Teacher: ' . epe_name( $g->teacher_id ) ) ) . '</small></div>';
	$h .= $g->meet_link ? '<a class="epe-btn" href="' . esc_url( $g->meet_link ) . '" target="_blank" rel="noopener">🎥 Join class</a>' : '<span class="epe-muted">No class link yet</span>';
	return $h . '</div>';
}

function epe_view_teacher_overview() {
	global $wpdb;
	$uid    = get_current_user_id();
	$groups = array_filter( epe_get_groups( $uid ), function ( $g ) { return 'active' === $g->status; } );
	$pending = 0;
	foreach ( $wpdb->get_results( 'SELECT * FROM ' . epe_table( 'submissions' ) . " WHERE status = 'submitted'" ) as $s ) {
		if ( epe_can_manage_homework( epe_get_homework( $s->homework_id ) ) ) $pending++;
	}
	$h  = epe_new_students_card() . '<div class="epe-stats">' . epe_stat( count( $groups ), 'My classes', 'purple' ) . epe_stat( count( epe_teacher_student_ids( $uid ) ), 'My students', 'pink' );
	$h .= epe_stat( $pending, 'Homework to review', 'orange' ) . '</div>';
	$cls = '';
	foreach ( $groups as $g ) $cls .= epe_class_card( $g, true );
	$h .= epe_card( 'My classes', $cls ? $cls : '<p class="epe-muted">No classes yet. Open My Classes to create a group.</p>' );
	$h .= epe_card( 'Quick actions', '<div class="epe-quick"><a class="epe-btn" href="' . esc_url( epe_tab_url( 'review' ) ) . '">Review homework (' . $pending . ')</a><a class="epe-btn epe-btn-light" href="' . esc_url( epe_tab_url( 'homework' ) ) . '">Assign homework</a><a class="epe-btn epe-btn-light" href="' . esc_url( epe_tab_url( 'library' ) ) . '">Release lessons</a><a class="epe-btn epe-btn-light" href="' . esc_url( epe_tab_url( 'assigned' ) ) . '">Assigned Work</a></div>' );
	return $h;
}

function epe_view_teacher_groups() {
	$uid = get_current_user_id();
	$h   = '';
	$all = epe_teacher_student_options();
	foreach ( epe_get_groups( $uid ) as $g ) {
		$body = epe_class_card( $g, true );
		$body .= epe_form( 'epe_group_link', false, 'epe-inline-form' ) . '<input type="hidden" name="group_id" value="' . (int) $g->id . '">' . epe_input( 'meet_link', $g->meet_link, 'url', 'placeholder="Google Meet link"' ) . ' <button class="epe-btn epe-btn-small">Update class link</button></form>' . epe_group_whatsapp_buttons( $g ) . epe_room_teacher_box( $g ) . epe_attendance_panel( $g );
		$list = array();
		foreach ( epe_group_student_ids( $g->id ) as $sid ) {
			$sum    = epe_student_summary( $sid );
			$j      = epe_group_joined_at( $g->id, $sid );
			$list[] = array( '<a href="' . esc_url( epe_tab_url( 'students', array( 'id' => $sid ) ) ) . '">' . esc_html( epe_name( $sid ) ) . '</a>' . ( $j > '2001' ? '<br><small class="epe-muted">joined ' . esc_html( epe_fmt_date( $j ) ) . '</small>' : '' ), epe_state_badge( epe_student_state( $sid ) ), epe_progress_bar( $sum['pct'] ),
				epe_button_form( 'epe_group_remove_student', array( 'group_id' => $g->id, 'student_id' => $sid ), 'Remove', 'Remove this student from the group? The account and work stay safe.' ) );
		}
		$body .= epe_table_html( array( 'Student', 'Status', 'Progress', '' ), $list, 'No students in this group yet.' );
		$ids   = epe_group_student_ids( $g->id );
		$add   = array_diff_key( $all, array_flip( $ids ) );
		$body .= epe_details( '+ Add Students', '<p class="epe-muted">New students start from today: they only see lessons and homework given from now on.</p>' . ( $add ? epe_form( 'epe_group_add_students' ) . '<input type="hidden" name="group_id" value="' . (int) $g->id . '">' . epe_checkboxes( 'students', $add ) . '<button class="epe-btn epe-btn-small">Add To Group</button></form>' : '<p class="epe-muted">No other students yet.</p>' ) );
		$body .= epe_details( 'Edit Group', epe_teacher_group_form( $g ) );
		$rec   = epe_group_records( $g->id );
		if ( ! $rec['students'] && ! $rec['homework'] && ! $rec['attendance'] ) {
			$body .= '<div class="epe-group-del">' . epe_button_form( 'epe_delete_group', array( 'group_id' => $g->id ), 'Delete Group', 'Delete the empty group "' . $g->name . '"?', 'epe-btn epe-btn-small epe-btn-danger' ) . '</div>';
		}
		$body .= '<p><a href="' . esc_url( epe_tab_url( 'assigned', array( 'for' => 'group:' . $g->id ) ) ) . '">Assigned Work</a> · <a href="' . esc_url( epe_tab_url( 'homework', array( 'target' => 'group:' . $g->id ) ) ) . '">+ Homework for this group</a> · <a href="' . esc_url( epe_tab_url( 'library', array( 'level' => $g->level, 'for' => 'group:' . $g->id ) ) ) . '">Release ' . esc_html( epe_level_label( $g->level ) ) . ' lessons</a></p>';
		$h .= epe_card( epe_group_label( $g ), $body );
	}
	$new = epe_details( '+ Create A Group', '<p class="epe-muted">You will be the teacher of this group. The admin can see and change every group.</p>' . epe_teacher_group_form() );
	return epe_new_students_card() . $new . ( $h ? $h : epe_card( '', '<p class="epe-muted">You have no groups yet. Create one above, or ask the admin to assign your classes.</p>' ) );
}

function epe_view_teacher_students() {
	if ( isset( $_GET['id'] ) ) {
		return '<p><a href="' . esc_url( epe_tab_url( 'students' ) ) . '">← My students</a></p>' . epe_view_student_detail( (int) $_GET['id'] )
			. '<p><a class="epe-btn epe-btn-light" href="' . esc_url( epe_tab_url( 'homework', array( 'target' => 'student:' . (int) $_GET['id'] ) ) ) . '">+ Individual homework for this student</a> <a class="epe-btn epe-btn-light" href="' . esc_url( epe_tab_url( 'assigned', array( 'for' => 'student:' . (int) $_GET['id'] ) ) ) . '">Assigned Work</a></p>';
	}
	$rows = array();
	foreach ( epe_users( 'epe_student', epe_teacher_student_ids( get_current_user_id() ) ) as $s ) {
		$sum    = epe_student_summary( $s->ID );
		$rows[] = array(
			'<a href="' . esc_url( epe_tab_url( 'students', array( 'id' => $s->ID ) ) ) . '"><strong>' . esc_html( $s->display_name ) . '</strong></a>',
			esc_html( epe_level_label( get_user_meta( $s->ID, 'epe_level', true ) ) ),
			esc_html( implode( ', ', array_map( 'epe_group_label', epe_student_groups( $s->ID ) ) ) ),
			$sum['completed'] . ' / ' . $sum['released_count'],
			$sum['submitted'] . ' / ' . $sum['homework_count'],
			epe_progress_bar( $sum['pct'] ),
		);
	}
	return epe_card( 'My students & performance', epe_table_html( array( 'Student', 'Level', 'Group', 'Lessons done', 'Homework', 'Progress' ), $rows, 'No students in your groups yet.' ) );
}
