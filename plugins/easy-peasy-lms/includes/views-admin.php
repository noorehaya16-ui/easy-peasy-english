<?php
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_group_options( $only_active = true ) {
	$o = array();
	foreach ( epe_get_groups() as $g ) {
		if ( $only_active && 'active' !== $g->status ) continue;
		$o[ $g->id ] = epe_group_label( $g ) . ' (' . epe_level_label( $g->level ) . ')';
	}
	return $o;
}

function epe_user_options( $role ) {
	$o = array();
	foreach ( epe_users( $role ) as $u ) $o[ $u->ID ] = $u->display_name . ' (' . $u->user_login . ')';
	return $o;
}

function epe_view_admin_overview() {
	global $wpdb;
	$students = epe_users( 'epe_student' );
	$states   = array( 'active' => 0, 'expired' => 0, 'suspended' => 0 );
	$expiring = array();
	$soon     = gmdate( 'Y-m-d', strtotime( epe_today() . ' +14 days' ) );
	foreach ( $students as $s ) {
		$st = epe_student_state( $s->ID );
		if ( isset( $states[ $st ] ) ) $states[ $st ]++;
		$exp = get_user_meta( $s->ID, 'epe_expiry', true );
		if ( 'active' === $st && $exp && $exp <= $soon ) $expiring[] = array( '<a href="' . esc_url( epe_tab_url( 'students', array( 'id' => $s->ID ) ) ) . '">' . esc_html( $s->display_name ) . '</a>', esc_html( epe_fmt_date( $exp ) ) );
	}
	$pending = (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . epe_table( 'submissions' ) . " WHERE status = 'submitted'" );

	$h  = '<div class="epe-stats">';
	$h .= epe_stat( $states['active'], 'Active students', 'purple' );
	$h .= epe_stat( count( epe_users( 'epe_teacher' ) ), 'Teachers', 'pink' );
	$h .= epe_stat( count( epe_users( 'epe_parent' ) ), 'Parents', 'blue' );
	$h .= epe_stat( count( epe_get_groups() ), 'Groups', 'green' );
	$h .= epe_stat( (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . epe_table( 'lessons' ) ), 'Lessons in library', 'orange' );
	$h .= epe_stat( $pending, 'Homework to review', 'pink' );
	$h .= '</div>';

	$quick  = '<div class="epe-quick">';
	$quick .= '<a class="epe-btn" href="' . esc_url( epe_tab_url( 'students', array( 'add' => 1 ) ) ) . '">+ Add student</a>';
	$quick .= '<a class="epe-btn epe-btn-light" href="' . esc_url( epe_tab_url( 'teachers' ) ) . '">+ Add teacher</a>';
	$quick .= '<a class="epe-btn epe-btn-light" href="' . esc_url( epe_tab_url( 'parents' ) ) . '">+ Add parent</a>';
	$quick .= '<a class="epe-btn epe-btn-light" href="' . esc_url( epe_tab_url( 'groups' ) ) . '">+ Create group</a>';
	$quick .= '<a class="epe-btn epe-btn-light" href="' . esc_url( epe_tab_url( 'library' ) ) . '">+ Add lesson</a></div>';
	$h .= epe_card( 'Quick actions', $quick );

	$h .= '<div class="epe-grid2">';
	$h .= epe_card( 'Access expiring in the next 14 days', epe_table_html( array( 'Student', 'Expires' ), $expiring, 'No student access expires in the next 14 days.' ) );
	$g_rows = array();
	foreach ( epe_get_groups() as $g ) {
		if ( 'active' !== $g->status ) continue;
		$g_rows[] = array( esc_html( $g->class_time ), esc_html( $g->name ), esc_html( epe_level_label( $g->level ) ), esc_html( $g->teacher_id ? epe_name( $g->teacher_id ) : '—' ), count( epe_group_student_ids( $g->id ) ) );
	}
	$h .= epe_card( 'Class timetable', epe_table_html( array( 'Time', 'Group', 'Level', 'Teacher', 'Students' ), $g_rows, 'No groups yet.' ) );
	$h .= '</div>';
	if ( $states['expired'] || $states['suspended'] ) {
		$h .= '<p class="epe-muted">' . (int) $states['expired'] . ' expired and ' . (int) $states['suspended'] . ' suspended students — their records are kept. Renew them from the Students tab.</p>';
	}
	return epe_signups_card() . epe_pw_requests_card() . $h;
}

function epe_admin_student_edit_form( $sid ) {
	$u   = get_userdata( $sid );
	$m   = epe_student_meta( $sid );
	$f   = epe_form( 'epe_update_student' ) . '<input type="hidden" name="student_id" value="' . (int) $sid . '"><div class="epe-grid2">';
	$f  .= epe_field( 'Full name', epe_input( 'display_name', $u->display_name, 'text', 'required' ) );
	$f  .= epe_field( 'Email (optional)', epe_input( 'email', $u->user_email, 'email' ) );
	$f  .= epe_field( 'Level', epe_select( 'level', epe_level_options(), $m['level'], 'Choose level' ) );
	$f  .= epe_field( 'Account status', epe_select( 'status', array( 'active' => 'Active', 'suspended' => 'Suspended', 'archived' => 'Archived (left the institute)' ), $m['status'] ) );
	$f  .= epe_field( 'Access start date', epe_input( 'start', $m['start'], 'date' ) );
	$f  .= epe_field( 'Access expiry date', epe_input( 'expiry', $m['expiry'], 'date' ), 'To renew, set a new expiry date. Old records stay.' );
	$f  .= epe_field( 'Set a new password (optional)', epe_input( 'new_password', '', 'text', 'autocomplete="off"' ) );
	$f  .= '</div>' . epe_field( 'Groups', epe_checkboxes( 'groups', epe_group_options( false ), epe_student_group_ids( $sid ) ) );
	$f  .= '<button class="epe-btn">Save student</button></form>';

	$parents = array();
	foreach ( epe_student_parent_ids( $sid ) as $pid ) {
		$parents[] = esc_html( epe_name( $pid ) ) . ' ' . epe_button_form( 'epe_unlink_child', array( 'parent_id' => $pid, 'student_id' => $sid ), 'Unlink' );
	}
	$link = epe_form( 'epe_link_child', false, 'epe-inline-form' ) . '<input type="hidden" name="student_id" value="' . (int) $sid . '">' . epe_select( 'parent_id', epe_user_options( 'epe_parent' ), '', 'Link a parent…', 'required' ) . ' <button class="epe-btn epe-btn-small">Link</button></form>';
	$f  .= '<h4>Parents</h4><p>' . ( $parents ? implode( ' &nbsp; ', $parents ) : '<span class="epe-muted">No parent linked.</span>' ) . '</p>' . $link;
	$src = get_user_meta( $sid, 'epe_source', true );
	return '<p>' . epe_whatsapp_password_button( $sid ) . ' ' . epe_pause_button( $sid, $m['status'] ) . ( $src ? ' <small class="epe-muted">Account created by ' . esc_html( $src ) . '</small>' : ' <small class="epe-muted">Account created by admin</small>' ) . '</p>'
		. epe_details( '✏️ Edit student, renew access, groups and parents', $f )
		. epe_details( '🗑️ Delete student', epe_delete_student_form( $sid ) );
}

/** ⏸️ Pause / ▶️ Resume button for a student or teacher. */
function epe_pause_button( $uid, $state ) {
	if ( 'suspended' === $state ) return epe_button_form( 'epe_set_status', array( 'user_id' => $uid, 'status' => 'active' ), '▶️ Resume', '', 'epe-btn epe-btn-small' );
	if ( 'archived' === $state ) return '';
	return epe_button_form( 'epe_set_status', array( 'user_id' => $uid, 'status' => 'suspended' ), '⏸️ Pause', 'Pause this account? They will not be able to use lessons and homework until you press Resume. Nothing is deleted.', 'epe-btn epe-btn-small epe-btn-light' );
}

function epe_delete_teacher_form( $t, $move ) {
	$h  = '<div class="epe-notice epe-notice-warn">⚠️ This deletes the login of <strong>' . esc_html( $t->display_name ) . '</strong> for good. Her lessons, homework and feedback stay. If she is only on leave, use ⏸️ Pause instead.</div>';
	$h .= epe_form( 'epe_delete_teacher', false, 'epe-form epe-del-form' ) . '<input type="hidden" name="teacher_id" value="' . (int) $t->ID . '">';
	$h .= epe_field( 'Give her classes to', epe_select( 'transfer_to', $move, '', 'No teacher for now' ) );
	$h .= '<p class="epe-del-help">To confirm, type <strong>DELETE</strong> in the box:</p>' . epe_input( 'confirm_word', '', 'text', 'required autocomplete="off" aria-label="Type DELETE to confirm" pattern="[Dd][Ee][Ll][Ee][Tt][Ee]" title="Type DELETE" placeholder="DELETE"' ) . ' ';
	$h .= '<button class="epe-btn epe-btn-small epe-btn-danger" onclick="return confirm(\'Delete this teacher account for good?\')">🗑️ Delete teacher</button></form>';
	return $h;
}

function epe_delete_student_form( $sid ) {
	$u = get_userdata( $sid );
	if ( ! $u || array_diff( (array) $u->roles, array( 'epe_student' ) ) ) return '<p class="epe-muted">This account is not only a student, so it cannot be deleted here.</p>';
	$h  = '<div class="epe-notice epe-notice-warn">⚠️ This deletes <strong>' . esc_html( $u->display_name ) . '</strong> (' . esc_html( $u->user_login ) . ') for good: login, homework, feedback, quiz scores, progress and attendance. It cannot be undone.<br>'
		. 'If the student only <strong>left the institute</strong>, use ✏️ Edit student → Account status: <strong>Archived</strong> instead — they can no longer use the LMS but their records stay.</div>';
	$h .= '<p class="epe-del-help">To confirm, type <strong>DELETE</strong> in the box:</p>';
	$h .= epe_form( 'epe_delete_student', false, 'epe-inline-form epe-del-form' ) . '<input type="hidden" name="student_id" value="' . (int) $sid . '">';
	$h .= epe_input( 'confirm_word', '', 'text', 'required autocomplete="off" aria-label="Type DELETE to confirm" pattern="[Dd][Ee][Ll][Ee][Tt][Ee]" title="Type DELETE" placeholder="DELETE"' ) . ' ';
	$h .= '<button class="epe-btn epe-btn-small epe-btn-danger" onclick="return confirm(\'Delete this student and ALL their records for good?\')">🗑️ Delete student</button></form>';
	return $h;
}

function epe_add_student_form() {
	$f  = epe_form( 'epe_add_student' ) . '<div class="epe-grid2">';
	$f .= epe_field( 'Full name', epe_input( 'display_name', '', 'text', 'required' ) );
	$f .= epe_field( 'Username', epe_input( 'username', '', 'text', 'required autocomplete="off" placeholder="e.g. ayesha.k"' ), 'The student logs in with this.' );
	$f .= epe_field( 'Password', epe_input( 'password', '', 'text', 'autocomplete="off" placeholder="Leave empty to create one"' ) );
	$f .= epe_field( 'Email (optional)', epe_input( 'email', '', 'email' ), 'Children do not need an email.' );
	$f .= epe_field( 'Level', epe_select( 'level', epe_level_options(), '', 'Choose level', 'required' ) );
	$f .= epe_field( 'Parent (optional)', epe_select( 'parent_id', epe_user_options( 'epe_parent' ), '', 'No parent / add later' ) );
	$f .= epe_field( 'Access start date', epe_input( 'start', epe_today(), 'date' ) );
	$f .= epe_field( 'Access expiry date', epe_input( 'expiry', '', 'date' ), 'After this date lessons and homework close, but records are kept.' );
	$f .= '</div>' . epe_field( 'Groups', epe_checkboxes( 'groups', epe_group_options() ) );
	return $f . '<button class="epe-btn">Create student account</button></form>';
}

function epe_view_admin_students() {
	if ( isset( $_GET['id'] ) ) {
		return '<p><a href="' . esc_url( epe_tab_url( 'students' ) ) . '">← All students</a></p>' . epe_view_student_detail( (int) $_GET['id'], true );
	}
	$level = isset( $_GET['level'] ) ? epe_valid_level( sanitize_key( $_GET['level'] ) ) : '';
	$q     = isset( $_GET['q'] ) ? sanitize_text_field( wp_unslash( $_GET['q'] ) ) : '';

	$h  = epe_signups_card() . epe_pw_requests_card() . epe_details( '+ Add a new student', epe_add_student_form(), ! empty( $_GET['add'] ) );
	$filter  = '<form class="epe-filter" method="get" action="' . esc_url( epe_portal_url() ) . '"><input type="hidden" name="tab" value="students">';
	$pid = (int) get_option( 'epe_page_portal' );
	if ( $pid && ! get_option( 'permalink_structure' ) ) $filter .= '<input type="hidden" name="page_id" value="' . $pid . '">';
	$filter .= epe_input( 'q', $q, 'search', 'placeholder="Search name or username"' ) . ' ' . epe_select( 'level', epe_level_options(), $level, 'All levels' ) . ' <button class="epe-btn epe-btn-small">Filter</button></form>';

	$rows = array();
	foreach ( epe_users( 'epe_student' ) as $s ) {
		$m = epe_student_meta( $s->ID );
		if ( $level && $m['level'] !== $level ) continue;
		if ( $q && false === stripos( $s->display_name . ' ' . $s->user_login, $q ) ) continue;
		$sum    = epe_student_summary( $s->ID );
		$rows[] = array(
			'<a href="' . esc_url( epe_tab_url( 'students', array( 'id' => $s->ID ) ) ) . '"><strong>' . esc_html( $s->display_name ) . '</strong></a><br><small>' . esc_html( $s->user_login ) . '</small>',
			esc_html( epe_level_label( $m['level'] ) ),
			esc_html( implode( ', ', array_map( 'epe_group_label', epe_student_groups( $s->ID ) ) ) ),
			esc_html( epe_fmt_date( $m['expiry'] ) ),
			epe_state_badge( epe_student_state( $s->ID ) ),
			epe_progress_bar( $sum['pct'] ),
			epe_pause_button( $s->ID, $m['status'] ),
		);
	}
	return $h . epe_card( 'Students (' . count( $rows ) . ')', $filter . epe_table_html( array( 'Student', 'Level', 'Groups', 'Access until', 'Status', 'Progress', '' ), $rows, 'No students found.' ) . '<p class="epe-muted">⏸️ Pause stops a student for a while (e.g. fee not paid) — nothing is deleted. To delete a student for good, open their name → 🗑️ Delete student.</p>' );
}

function epe_view_admin_teachers() {
	$f  = epe_form( 'epe_add_teacher' ) . '<div class="epe-grid2">';
	$f .= epe_field( 'Full name', epe_input( 'display_name', '', 'text', 'required' ) );
	$f .= epe_field( 'Username', epe_input( 'username', '', 'text', 'required autocomplete="off"' ) );
	$f .= epe_field( 'Email', epe_input( 'email', '', 'email' ) );
	$f .= epe_field( 'Password', epe_input( 'password', '', 'text', 'autocomplete="off" placeholder="Leave empty to create one"' ) );
	$f .= '</div><button class="epe-btn">Create teacher account</button></form>';
	$h  = epe_details( '+ Add a teacher', $f );

	$rows   = array();
	$others = epe_user_options( 'epe_teacher' );
	foreach ( get_users( array( 'role' => 'administrator' ) ) as $a ) $others[ $a->ID ] = $a->display_name . ' (admin)';
	foreach ( epe_users( 'epe_teacher' ) as $t ) {
		$groups = array_map( 'epe_group_label', epe_get_groups( $t->ID ) );
		$status = epe_teacher_status( $t->ID );
		$f  = epe_form( 'epe_update_teacher' ) . '<input type="hidden" name="teacher_id" value="' . (int) $t->ID . '"><div class="epe-grid2">';
		$f .= epe_field( 'Full name', epe_input( 'display_name', $t->display_name, 'text', 'required' ) );
		$f .= epe_field( 'Email', epe_input( 'email', $t->user_email, 'email' ) );
		$f .= epe_field( 'Account status', epe_select( 'status', array( 'active' => 'Active', 'suspended' => 'Suspended (paused)', 'archived' => 'Archived (left the institute)' ), $status ), 'Suspended or archived teachers cannot log in. Their lessons and feedback stay.' );
		$f .= epe_field( 'Set a new password (optional)', epe_input( 'new_password', '', 'text', 'autocomplete="off"' ) );
		$move = array_diff_key( $others, array( $t->ID => 1 ) );
		$f .= epe_field( 'Move all her classes to', epe_select( 'transfer_to', $move, '', $groups ? 'Keep her classes' : 'She has no classes' ), 'Groups, students and homework move to the new teacher.' );
		$f .= '</div><button class="epe-btn">Save teacher</button></form>';
		$rows[] = array(
			'<strong>' . esc_html( $t->display_name ) . '</strong><br><small>' . esc_html( $t->user_login . ( $t->user_email ? ' · ' . $t->user_email : '' ) ) . '</small>',
			epe_state_badge( $status ),
			esc_html( $groups ? implode( ', ', $groups ) : '—' ),
			count( epe_teacher_student_ids( $t->ID ) ),
			epe_pause_button( $t->ID, $status ) . epe_details( '✏️ Edit teacher', $f ) . epe_details( '🗑️ Delete teacher', epe_delete_teacher_form( $t, $move ) ),
		);
	}
	return $h . epe_card( 'Teachers', epe_table_html( array( 'Teacher', 'Status', 'Classes (groups)', 'Students', '' ), $rows, 'No teachers yet.' ) . '<p class="epe-muted">Assign classes to a teacher from the Groups tab, or move them all at once with Edit teacher.</p>' );
}

function epe_view_admin_parents() {
	$f  = epe_form( 'epe_add_parent' ) . '<div class="epe-grid2">';
	$f .= epe_field( 'Full name', epe_input( 'display_name', '', 'text', 'required' ) );
	$f .= epe_field( 'Username', epe_input( 'username', '', 'text', 'required autocomplete="off"' ) );
	$f .= epe_field( 'Email', epe_input( 'email', '', 'email' ) );
	$f .= epe_field( 'Phone / WhatsApp', epe_input( 'phone', '' ) );
	$f .= epe_field( 'Password', epe_input( 'password', '', 'text', 'autocomplete="off" placeholder="Leave empty to create one"' ) );
	$f .= '</div>' . epe_field( 'Children', epe_checkboxes( 'children', epe_user_options( 'epe_student' ) ) );
	$f .= '<button class="epe-btn">Create parent account</button></form>';
	$h  = epe_details( '+ Add a parent', $f );

	$rows = array();
	$students = epe_user_options( 'epe_student' );
	foreach ( epe_users( 'epe_parent' ) as $p ) {
		$kids = array();
		foreach ( epe_parent_child_ids( $p->ID ) as $sid ) {
			$kids[] = '<a href="' . esc_url( epe_tab_url( 'students', array( 'id' => $sid ) ) ) . '">' . esc_html( epe_name( $sid ) ) . '</a> ' . epe_button_form( 'epe_unlink_child', array( 'parent_id' => $p->ID, 'student_id' => $sid ), '×', 'Unlink this child?' );
		}
		$link = epe_form( 'epe_link_child', false, 'epe-inline-form' ) . '<input type="hidden" name="parent_id" value="' . (int) $p->ID . '">' . epe_select( 'student_id', $students, '', 'Add child…', 'required' ) . ' <button class="epe-btn epe-btn-small">Link</button></form>';
		$rows[] = array(
			'<strong>' . esc_html( $p->display_name ) . '</strong><br><small>' . esc_html( $p->user_login . ( get_user_meta( $p->ID, 'epe_phone', true ) ? ' · ' . get_user_meta( $p->ID, 'epe_phone', true ) : '' ) ) . '</small>',
			( $kids ? implode( '<br>', $kids ) : '<span class="epe-muted">No children linked</span>' ) . $link,
			epe_whatsapp_password_button( $p->ID ) . ' ' . epe_button_form( 'epe_reset_password', array( 'user_id' => $p->ID ), 'New password', 'Create a new password for this parent?' ),
		);
	}
	return epe_pw_requests_card() . $h . epe_card( 'Parents', epe_table_html( array( 'Parent', 'Children', '' ), $rows, 'No parent accounts yet.' ) );
}

function epe_group_form( $g = null ) {
	if ( ! epe_is_admin() ) return epe_teacher_group_form( $g );
	$teachers = array();
	foreach ( epe_users( 'epe_teacher' ) as $t ) $teachers[ $t->ID ] = $t->display_name . ' (' . $t->user_login . ')' . ( 'active' !== epe_teacher_status( $t->ID ) ? ' — paused' : '' );
	foreach ( get_users( array( 'role' => 'administrator' ) ) as $a ) $teachers[ $a->ID ] = $a->display_name . ' (admin)';
	$f  = epe_form( 'epe_save_group' );
	if ( $g ) $f .= '<input type="hidden" name="group_id" value="' . (int) $g->id . '">';
	$f .= '<div class="epe-grid2">';
	$f .= epe_field( 'Group name', epe_input( 'name', $g ? $g->name : '', 'text', 'required placeholder="e.g. Pre A1 – 3 PM"' ) );
	$f .= epe_field( 'Level', epe_select( 'level', epe_level_options(), $g ? $g->level : '', 'Choose level', 'required' ) );
	$f .= epe_field( 'Teacher', epe_select( 'teacher_id', $teachers, $g ? $g->teacher_id : '', 'Choose teacher' ) );
	$f .= epe_field( 'Class time', epe_input( 'class_time', $g ? $g->class_time : '', 'text', 'placeholder="3:00 PM"' ) );
	$f .= epe_field( 'Days', epe_input( 'days', $g ? $g->days : 'Monday to Thursday', 'text' ) );
	$f .= epe_field( 'Google Meet link', epe_input( 'meet_link', $g ? $g->meet_link : '', 'url', 'placeholder="https://meet.google.com/…"' ) );
	$f .= epe_group_form_field( $g );
	if ( $g ) $f .= epe_field( 'Status', epe_select( 'status', array( 'active' => 'Active', 'archived' => 'Archived' ), $g->status ) );
	return $f . '</div><button class="epe-btn">' . ( $g ? 'Save Group' : 'Create Group' ) . '</button></form>';
}

/** 1.11.0: the same form for a teacher (the teacher is always themselves). */
function epe_teacher_group_form( $g = null ) {
	$f  = epe_form( 'epe_save_group' );
	if ( $g ) $f .= '<input type="hidden" name="group_id" value="' . (int) $g->id . '">';
	$f .= '<div class="epe-grid2">';
	$f .= epe_field( 'Group name', epe_input( 'name', $g ? $g->name : '', 'text', 'required placeholder="e.g. Pre A1 – 3 PM"' ) );
	$f .= epe_field( 'Level', epe_select( 'level', epe_level_options(), $g ? $g->level : '', 'Choose level', 'required' ) );
	$f .= epe_field( 'Class time', epe_input( 'class_time', $g ? $g->class_time : '', 'text', 'placeholder="3:00 PM"' ) );
	$f .= epe_field( 'Days', epe_input( 'days', $g ? $g->days : 'Monday to Thursday', 'text' ) );
	$f .= epe_field( 'Google Meet link', epe_input( 'meet_link', $g ? $g->meet_link : '', 'url', 'placeholder="https://meet.google.com/…"' ) );
	$f .= epe_group_form_field( $g );
	if ( $g ) $f .= epe_field( 'Status', epe_select( 'status', array( 'active' => 'Active', 'archived' => 'Archived' ), $g->status ) );
	return $f . '</div><button class="epe-btn">' . ( $g ? 'Save Group' : 'Create Group' ) . '</button></form>';
}

function epe_view_admin_groups() {
	$h = epe_reminders_panel() . epe_room_settings_card() . epe_details( '+ Create a group', epe_group_form() );
	$all_students = epe_user_options( 'epe_student' );
	foreach ( epe_get_groups() as $g ) {
		$ids   = epe_group_student_ids( $g->id );
		$body  = '<p class="epe-kicker">' . esc_html( epe_level_label( $g->level ) . ' · ' . ( $g->days ? $g->days : '' ) . ' · Teacher: ' . ( $g->teacher_id ? epe_name( $g->teacher_id ) : 'not set' ) ) . ( 'active' !== $g->status ? ' ' . epe_state_badge( 'archived' ) : '' ) . '</p>';
		$body .= $g->meet_link ? '<p>🎥 <a href="' . esc_url( $g->meet_link ) . '" target="_blank" rel="noopener">' . esc_html( $g->meet_link ) . '</a></p>' : '<p class="epe-muted">No Google Meet link yet — add it in ✏️ Edit group.</p>';
		$body .= 'active' === $g->status ? epe_group_whatsapp_buttons( $g ) : '';
		$list  = array();
		foreach ( $ids as $sid ) {
			$j      = epe_group_joined_at( $g->id, $sid );
			$list[] = '<li><a href="' . esc_url( epe_tab_url( 'students', array( 'id' => $sid ) ) ) . '">' . esc_html( epe_name( $sid ) ) . '</a> ' . epe_state_badge( epe_student_state( $sid ) )
				. ( $j > '2001' ? ' <small class="epe-muted">joined ' . esc_html( epe_fmt_date( $j ) ) . '</small>' : '' ) . ' ' . epe_button_form( 'epe_group_remove_student', array( 'group_id' => $g->id, 'student_id' => $sid ), 'Remove', 'Remove this student from the group?' ) . '</li>';
		}
		$body .= '<ul class="epe-people">' . ( $list ? implode( '', $list ) : '<li class="epe-muted">No students yet.</li>' ) . '</ul>';
		$add = array_diff_key( $all_students, array_flip( $ids ) );
		$body .= epe_details( '+ Add students', '<p class="epe-muted">New students start from today: they only see lessons and homework given from now on.</p>' . epe_form( 'epe_group_add_students' ) . '<input type="hidden" name="group_id" value="' . (int) $g->id . '">' . epe_checkboxes( 'students', $add ) . '<button class="epe-btn epe-btn-small">Add to group</button></form>' );
		$body .= epe_room_teacher_box( $g ) . epe_attendance_panel( $g );
		$body .= epe_details( '✏️ Edit group', epe_group_form( $g ) );
		$rec   = epe_group_records( $g->id );
		$body .= ( $rec['submissions'] || $rec['attendance'] )
			? '<p class="epe-muted epe-group-del">🗑️ This group has homework answers or attendance, so it can\'t be deleted. To hide it: ✏️ Edit group → Status: Archived.</p>'
			: '<div class="epe-group-del">' . epe_button_form( 'epe_delete_group', array( 'group_id' => $g->id ), '🗑️ Delete group', 'Delete the group "' . $g->name . '"?' . ( $rec['students'] ? ' Its ' . $rec['students'] . ' students will only be taken out of this group — their accounts stay.' : '' ) . ' This cannot be undone.', 'epe-btn epe-btn-small epe-btn-danger' ) . '</div>';
		$h    .= epe_card( epe_group_label( $g ) . ' — ' . count( $ids ) . ' students', $body );
	}
	return $h;
}

function epe_view_admin_reports() {
	$level = isset( $_GET['level'] ) ? epe_valid_level( sanitize_key( $_GET['level'] ) ) : '';
	$pills = '<div class="epe-pills"><a class="epe-pill' . ( ! $level ? ' is-active' : '' ) . '" href="' . esc_url( epe_tab_url( 'reports' ) ) . '">All levels</a>';
	foreach ( epe_levels() as $k => $lv ) $pills .= '<a class="epe-pill' . ( $k === $level ? ' is-active' : '' ) . '" href="' . esc_url( epe_tab_url( 'reports', array( 'level' => $k ) ) ) . '">' . esc_html( $lv['label'] ) . '</a>';
	$pills .= '</div>';
	$rows = array();
	foreach ( epe_users( 'epe_student' ) as $s ) {
		$m = epe_student_meta( $s->ID );
		if ( $level && $m['level'] !== $level ) continue;
		$sum = epe_student_summary( $s->ID );
		$rows[] = array(
			'<a href="' . esc_url( epe_tab_url( 'students', array( 'id' => $s->ID ) ) ) . '">' . esc_html( $s->display_name ) . '</a>',
			esc_html( epe_level_label( $m['level'] ) ),
			$sum['completed'] . ' / ' . $sum['released_count'],
			$sum['submitted'] . ' / ' . $sum['homework_count'],
			(int) $sum['reviewed'],
			epe_progress_bar( $sum['pct'] ),
			epe_state_badge( epe_student_state( $s->ID ) ),
		);
	}
	return $pills . epe_card( 'Progress & performance', epe_table_html( array( 'Student', 'Level', 'Lessons done', 'Homework submitted', 'Reviewed', 'Progress', 'Status' ), $rows, 'No students yet.' ) . '<p class="epe-muted">Attendance reports will be added in a later phase.</p>' );
}
