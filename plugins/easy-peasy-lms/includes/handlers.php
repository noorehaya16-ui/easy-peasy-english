<?php
if ( ! defined( 'ABSPATH' ) ) exit;

/* ---------- Plumbing ---------- */

function epe_notice( $msg, $type = 'success' ) {
	$uid  = get_current_user_id();
	$list = get_transient( 'epe_notice_' . $uid );
	$list = is_array( $list ) ? $list : array();
	$list[] = array( 'msg' => $msg, 'type' => $type );
	set_transient( 'epe_notice_' . $uid, $list, 10 * MINUTE_IN_SECONDS );
}

function epe_take_notices() {
	$uid  = get_current_user_id();
	$list = get_transient( 'epe_notice_' . $uid );
	delete_transient( 'epe_notice_' . $uid );
	return is_array( $list ) ? $list : array();
}

function epe_done( $msg = '', $type = 'success' ) {
	if ( $msg ) epe_notice( $msg, $type );
	$back = isset( $_POST['epe_back'] ) ? esc_url_raw( wp_unslash( $_POST['epe_back'] ) ) : '';
	wp_safe_redirect( $back ? $back : epe_portal_url() );
	exit;
}

function epe_fail( $msg ) {
	epe_done( $msg, 'error' );
}

function epe_post( $key, $default = '' ) {
	return isset( $_POST[ $key ] ) ? wp_unslash( $_POST[ $key ] ) : $default;
}

function epe_post_text( $key ) {
	return sanitize_text_field( epe_post( $key ) );
}

function epe_post_textarea( $key ) {
	return sanitize_textarea_field( epe_post( $key ) );
}

/** Parse "group:5" / "student:12". */
function epe_post_target( $key = 'target' ) {
	$v = epe_post_text( $key );
	if ( ! preg_match( '/^(group|student):(\d+)$/', $v, $m ) ) return null;
	return array( $m[1], (int) $m[2] );
}

/** Register an admin-post handler with login, nonce and capability checks. */
function epe_handler( $action, $who, $cb ) {
	add_action( 'admin_post_' . $action, function () use ( $action, $who, $cb ) {
		if ( ! is_user_logged_in() ) auth_redirect();
		check_admin_referer( $action );
		$ok = ( 'admin' === $who && epe_is_admin() )
			|| ( 'staff' === $who && epe_is_staff() )
			|| ( 'student' === $who && epe_is_student() );
		if ( ! $ok ) wp_die( 'You do not have permission to do this.', 'No permission', array( 'response' => 403 ) );
		call_user_func( $cb );
	} );
}

function epe_lesson_kses() {
	$allowed = wp_kses_allowed_html( 'post' );
	$allowed['iframe'] = array( 'src' => true, 'width' => true, 'height' => true, 'frameborder' => true, 'allow' => true, 'allowfullscreen' => true, 'title' => true );
	$allowed['audio']  = array( 'src' => true, 'controls' => true );
	$allowed['video']  = array( 'src' => true, 'controls' => true, 'width' => true, 'height' => true, 'poster' => true );
	$allowed['source'] = array( 'src' => true, 'type' => true );
	return $allowed;
}

function epe_set_student_groups( $sid, $gids ) {
	global $wpdb;
	$t    = epe_table( 'group_students' );
	$want = array_filter( array_unique( array_map( 'intval', (array) $gids ) ) );
	foreach ( epe_student_group_ids( $sid ) as $old ) {
		if ( ! in_array( $old, $want, true ) ) $wpdb->delete( $t, array( 'group_id' => $old, 'student_id' => $sid ) );
	}
	foreach ( $want as $gid ) epe_add_to_group( $gid, $sid );
}

/** Add a student to a group; a new member starts from today. Existing members keep their join date. */
function epe_add_to_group( $gid, $sid ) {
	global $wpdb;
	if ( ! $gid || ! epe_get_group( $gid ) ) return false;
	return (bool) $wpdb->query( $wpdb->prepare( 'INSERT IGNORE INTO ' . epe_table( 'group_students' ) . ' (group_id, student_id, joined_at) VALUES (%d, %d, %s)', $gid, $sid, epe_now() ) );
}

function epe_create_user( $role, $username, $name, $email, $password ) {
	$username = sanitize_user( $username, true );
	if ( ! $username ) return new WP_Error( 'u', 'Please enter a username (letters and numbers).' );
	if ( username_exists( $username ) ) return new WP_Error( 'u', 'The username "' . $username . '" is already taken.' );
	if ( $email && ! is_email( $email ) ) return new WP_Error( 'u', 'The email address is not valid.' );
	if ( $email && email_exists( $email ) ) return new WP_Error( 'u', 'That email address is already used by another account.' );
	$password = $password ? $password : wp_generate_password( 10, false );
	$id = wp_insert_user( array(
		'user_login'   => $username,
		'user_pass'    => $password,
		'user_email'   => $email,
		'display_name' => $name ? $name : $username,
		'first_name'   => $name,
		'role'         => $role,
	) );
	if ( is_wp_error( $id ) ) return $id;
	return array( $id, $username, $password );
}

function epe_credentials_msg( $who, $username, $password, $phone = '' ) {
	return sprintf( '%s created. Username: <strong>%s</strong> · Password: <strong>%s</strong> — copy these now; the password will not be shown again.', esc_html( $who ), esc_html( $username ), esc_html( $password ) )
		. ' <a class="epe-btn epe-btn-small epe-btn-wa" target="_blank" rel="noopener" href="' . esc_attr( epe_whatsapp_url( $phone, epe_login_details_text( $username, $password ) ) ) . '">💬 Send on WhatsApp</a>';
}

/* ---------- Admin: people ---------- */

epe_handler( 'epe_add_student', 'admin', function () {
	$r = epe_create_user( 'epe_student', epe_post_text( 'username' ), epe_post_text( 'display_name' ), sanitize_email( epe_post( 'email' ) ), epe_post( 'password' ) );
	if ( is_wp_error( $r ) ) epe_fail( $r->get_error_message() );
	list( $sid, $username, $password ) = $r;
	update_user_meta( $sid, 'epe_level', epe_valid_level( epe_post_text( 'level' ) ) );
	update_user_meta( $sid, 'epe_start', epe_clean_date( epe_post( 'start' ) ) );
	update_user_meta( $sid, 'epe_expiry', epe_clean_date( epe_post( 'expiry' ) ) );
	update_user_meta( $sid, 'epe_status', 'active' );
	epe_set_student_groups( $sid, (array) epe_post( 'groups', array() ) );
	$pid = (int) epe_post( 'parent_id' );
	if ( $pid && epe_is_parent( $pid ) ) {
		global $wpdb;
		$wpdb->replace( epe_table( 'parent_child' ), array( 'parent_id' => $pid, 'student_id' => $sid ) );
	}
	epe_done( epe_credentials_msg( 'Student', $username, $password ) );
} );

epe_handler( 'epe_update_student', 'admin', function () {
	$sid = (int) epe_post( 'student_id' );
	if ( ! epe_is_student( $sid ) ) epe_fail( 'Student not found.' );
	$name = epe_post_text( 'display_name' );
	$data = array( 'ID' => $sid, 'display_name' => $name, 'first_name' => $name );
	$email = sanitize_email( epe_post( 'email' ) );
	if ( $email !== get_userdata( $sid )->user_email ) {
		$other = $email ? email_exists( $email ) : false;
		if ( $email && ! is_email( $email ) ) epe_fail( 'The email address is not valid.' );
		if ( $other && (int) $other !== $sid ) epe_fail( 'That email address is already used by another account.' );
		$data['user_email'] = $email;
	}
	$pw = epe_post( 'new_password' );
	if ( $pw ) $data['user_pass'] = $pw;
	$res = wp_update_user( $data );
	if ( is_wp_error( $res ) ) epe_fail( $res->get_error_message() );
	update_user_meta( $sid, 'epe_level', epe_valid_level( epe_post_text( 'level' ) ) );
	update_user_meta( $sid, 'epe_start', epe_clean_date( epe_post( 'start' ) ) );
	update_user_meta( $sid, 'epe_expiry', epe_clean_date( epe_post( 'expiry' ) ) );
	$status = epe_post_text( 'status' );
	update_user_meta( $sid, 'epe_status', in_array( $status, array( 'active', 'suspended', 'archived' ), true ) ? $status : 'active' );
	epe_set_student_groups( $sid, (array) epe_post( 'groups', array() ) );
	epe_done( 'Student saved.' . ( $pw ? ' New password: <strong>' . esc_html( $pw ) . '</strong>' : '' ) );
} );

epe_handler( 'epe_add_teacher', 'admin', function () {
	$r = epe_create_user( 'epe_teacher', epe_post_text( 'username' ), epe_post_text( 'display_name' ), sanitize_email( epe_post( 'email' ) ), epe_post( 'password' ) );
	if ( is_wp_error( $r ) ) epe_fail( $r->get_error_message() );
	epe_done( epe_credentials_msg( 'Teacher', $r[1], $r[2] ) );
} );

epe_handler( 'epe_update_teacher', 'admin', function () {
	global $wpdb;
	$tid = (int) epe_post( 'teacher_id' );
	if ( ! epe_is_teacher( $tid ) ) epe_fail( 'Teacher not found.' );
	$name  = epe_post_text( 'display_name' );
	$data  = array( 'ID' => $tid, 'display_name' => $name, 'first_name' => $name );
	$email = sanitize_email( epe_post( 'email' ) );
	if ( $email !== get_userdata( $tid )->user_email ) {
		$other = $email ? email_exists( $email ) : false;
		if ( $email && ! is_email( $email ) ) epe_fail( 'The email address is not valid.' );
		if ( $other && (int) $other !== $tid ) epe_fail( 'That email address is already used by another account.' );
		$data['user_email'] = $email;
	}
	$pw = epe_post( 'new_password' );
	if ( $pw ) $data['user_pass'] = $pw;
	$res = wp_update_user( $data );
	if ( is_wp_error( $res ) ) epe_fail( $res->get_error_message() );

	$status = epe_post_text( 'status' );
	$status = in_array( $status, array( 'active', 'suspended', 'archived' ), true ) ? $status : 'active';
	update_user_meta( $tid, 'epe_status', $status );
	if ( 'active' !== $status && class_exists( 'WP_Session_Tokens' ) ) {
		WP_Session_Tokens::get_instance( $tid )->destroy_all(); // log her out everywhere now
	}

	$msg  = 'Teacher saved.';
	$move = (int) epe_post( 'transfer_to' );
	if ( $move && $move !== $tid && ( epe_is_teacher( $move ) || epe_is_admin( $move ) ) ) {
		$n    = $wpdb->update( epe_table( 'groups' ), array( 'teacher_id' => $move ), array( 'teacher_id' => $tid ) );
		$msg .= ' ' . (int) $n . ' class(es) moved to ' . esc_html( epe_name( $move ) ) . '.';
	}
	if ( 'active' !== $status ) $msg .= ' She can no longer log in.';
	if ( $pw ) $msg .= ' New password: <strong>' . esc_html( $pw ) . '</strong>';
	epe_done( $msg );
} );

epe_handler( 'epe_add_parent', 'admin', function () {
	global $wpdb;
	$r = epe_create_user( 'epe_parent', epe_post_text( 'username' ), epe_post_text( 'display_name' ), sanitize_email( epe_post( 'email' ) ), epe_post( 'password' ) );
	if ( is_wp_error( $r ) ) epe_fail( $r->get_error_message() );
	update_user_meta( $r[0], 'epe_phone', epe_post_text( 'phone' ) );
	foreach ( (array) epe_post( 'children', array() ) as $sid ) {
		$sid = (int) $sid;
		if ( epe_is_student( $sid ) ) $wpdb->replace( epe_table( 'parent_child' ), array( 'parent_id' => $r[0], 'student_id' => $sid ) );
	}
	epe_done( epe_credentials_msg( 'Parent account', $r[1], $r[2], epe_post_text( 'phone' ) ) );
} );

epe_handler( 'epe_link_child', 'admin', function () {
	global $wpdb;
	$pid = (int) epe_post( 'parent_id' );
	$sid = (int) epe_post( 'student_id' );
	if ( ! epe_is_parent( $pid ) || ! epe_is_student( $sid ) ) epe_fail( 'Choose a parent and a student.' );
	$wpdb->replace( epe_table( 'parent_child' ), array( 'parent_id' => $pid, 'student_id' => $sid ) );
	epe_done( 'Child linked to parent.' );
} );

epe_handler( 'epe_unlink_child', 'admin', function () {
	global $wpdb;
	$wpdb->delete( epe_table( 'parent_child' ), array( 'parent_id' => (int) epe_post( 'parent_id' ), 'student_id' => (int) epe_post( 'student_id' ) ) );
	epe_done( 'Child unlinked.' );
} );

epe_handler( 'epe_reset_password', 'admin', function () {
	$uid = (int) epe_post( 'user_id' );
	$u   = get_userdata( $uid );
	if ( ! $u || ! array_intersect( array( 'epe_teacher', 'epe_student', 'epe_parent' ), (array) $u->roles ) ) epe_fail( 'User not found.' );
	$pw = wp_generate_password( 10, false );
	wp_set_password( $pw, $uid );
	epe_done( 'New password for <strong>' . esc_html( $u->user_login ) . '</strong>: <strong>' . esc_html( $pw ) . '</strong>' );
} );

/* ---------- Admin: delete a student for good ---------- */

epe_handler( 'epe_delete_student', 'admin', function () {
	global $wpdb;
	$sid = (int) epe_post( 'student_id' );
	$u   = $sid ? get_userdata( $sid ) : false;
	// Only plain student accounts. Never staff, parents or the website admin.
	if ( ! $u || ! in_array( 'epe_student', (array) $u->roles, true ) || array_diff( (array) $u->roles, array( 'epe_student' ) ) || user_can( $u, 'manage_options' ) ) {
		epe_fail( 'Only student accounts can be deleted here.' );
	}
	if ( 'DELETE' !== strtoupper( trim( (string) epe_post_text( 'confirm_word' ) ) ) ) epe_fail( 'Nothing was deleted. Type DELETE in the box to confirm.' );
	$name = $u->display_name;
	// Their uploaded homework and the teacher's feedback files.
	foreach ( $wpdb->get_results( $wpdb->prepare( 'SELECT file_path, feedback_file_path FROM ' . epe_table( 'submissions' ) . ' WHERE student_id = %d', $sid ) ) as $f ) {
		epe_delete_private_file( $f->file_path );
		epe_delete_private_file( $f->feedback_file_path );
	}
	foreach ( array( 'submissions', 'progress', 'attempts', 'attendance', 'group_students', 'parent_child' ) as $t ) {
		$wpdb->delete( epe_table( $t ), array( 'student_id' => $sid ) );
	}
	$wpdb->delete( epe_table( 'releases' ), array( 'target_type' => 'student', 'target_id' => $sid ) );
	$wpdb->delete( epe_table( 'taught' ), array( 'target_type' => 'student', 'target_id' => $sid ) );
	$wpdb->delete( epe_table( 'homework' ), array( 'target_type' => 'student', 'target_id' => $sid ) );
	require_once ABSPATH . 'wp-admin/includes/user.php';
	wp_delete_user( $sid );
	epe_notice( 'Student "' . esc_html( $name ) . '" and all their records were deleted.', 'success' );
	wp_safe_redirect( epe_tab_url( 'students' ) );
	exit;
} );

/* ---------- Admin: quick Pause / Resume, and delete a teacher ---------- */

epe_handler( 'epe_set_status', 'admin', function () {
	$uid    = (int) epe_post( 'user_id' );
	$status = 'suspended' === epe_post_text( 'status' ) ? 'suspended' : 'active';
	$u      = $uid ? get_userdata( $uid ) : false;
	if ( ! $u || user_can( $u, 'manage_options' ) || ! array_intersect( array( 'epe_student', 'epe_teacher' ), (array) $u->roles ) ) epe_fail( 'Only student and teacher accounts can be paused here.' );
	update_user_meta( $uid, 'epe_status', $status );
	if ( 'suspended' === $status && class_exists( 'WP_Session_Tokens' ) && in_array( 'epe_teacher', (array) $u->roles, true ) ) {
		WP_Session_Tokens::get_instance( $uid )->destroy_all(); // a paused teacher is logged out at once
	}
	epe_done( esc_html( $u->display_name ) . ( 'suspended' === $status ? ' is now ⏸️ paused.' : ' is ▶️ active again.' ) );
} );

epe_handler( 'epe_delete_teacher', 'admin', function () {
	global $wpdb;
	$tid = (int) epe_post( 'teacher_id' );
	$u   = $tid ? get_userdata( $tid ) : false;
	if ( ! $u || ! in_array( 'epe_teacher', (array) $u->roles, true ) || array_diff( (array) $u->roles, array( 'epe_teacher' ) ) || user_can( $u, 'manage_options' ) ) epe_fail( 'Only teacher accounts can be deleted here.' );
	if ( 'DELETE' !== strtoupper( trim( (string) epe_post_text( 'confirm_word' ) ) ) ) epe_fail( 'Nothing was deleted. Type DELETE in the box to confirm.' );
	$to = (int) epe_post( 'transfer_to' );
	$to = ( $to && $to !== $tid && ( epe_is_teacher( $to ) || user_can( $to, 'manage_options' ) ) ) ? $to : 0;
	$me = get_current_user_id();
	// Classes go to the chosen teacher (or wait for a new one). Lessons, homework and feedback she made stay, under the admin.
	$wpdb->update( epe_table( 'groups' ), array( 'teacher_id' => $to ), array( 'teacher_id' => $tid ) );
	$kept = (array) get_option( 'epe_lesson_added_by', array() ); // the library still says who added them
	foreach ( (array) $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . epe_table( 'lessons' ) . " WHERE created_by = %d AND ext_id = ''", $tid ) ) as $lid ) $kept[ (int) $lid ] = $u->display_name;
	update_option( 'epe_lesson_added_by', $kept, false );
	$wpdb->update( epe_table( 'lessons' ), array( 'created_by' => $me ), array( 'created_by' => $tid ) );
	$wpdb->update( epe_table( 'homework' ), array( 'created_by' => $me ), array( 'created_by' => $tid ) );
	$name = $u->display_name;
	require_once ABSPATH . 'wp-admin/includes/user.php';
	wp_delete_user( $tid, $me );
	epe_done( 'Teacher "' . esc_html( $name ) . '" deleted. Her classes ' . ( $to ? 'moved to ' . esc_html( epe_name( $to ) ) : 'now have no teacher — choose one in the Groups tab' ) . '. Lessons, homework and feedback are kept.' );
} );

/* ---------- Admin: groups ---------- */

epe_handler( 'epe_save_group', 'staff', function () {
	global $wpdb;
	$id   = (int) epe_post( 'group_id' );
	$tid  = (int) epe_post( 'teacher_id' );
	// 1.11.0: teachers create and edit their own groups; the teacher is always themselves.
	$admin = epe_is_admin();
	if ( ! $admin ) {
		if ( $id && ! epe_teacher_owns_group( $id ) ) epe_fail( 'This is not your group.' );
		$tid = get_current_user_id();
	}
	$data = array(
		'name'       => epe_post_text( 'name' ),
		'level'      => epe_valid_level( epe_post_text( 'level' ) ),
		'teacher_id' => ( epe_is_teacher( $tid ) || ( $tid && user_can( $tid, 'administrator' ) ) ) ? $tid : 0,
		'class_time' => epe_post_text( 'class_time' ),
		'days'       => epe_post_text( 'days' ),
		'meet_link'  => esc_url_raw( epe_post( 'meet_link' ) ),
		'status'     => 'archived' === epe_post_text( 'status' ) ? 'archived' : 'active',
	);
	if ( ! $data['name'] || ! $data['level'] ) epe_fail( 'A group needs a name and a level.' );
	if ( $id ) {
		$wpdb->update( epe_table( 'groups' ), $data, array( 'id' => $id ) );
		if ( epe_post_text( 'on_form' ) ) epe_group_set_hidden( $id, 'hide' === epe_post_text( 'on_form' ) );
	} else {
		// Double tap on "Save" must not make the same group twice.
		$same = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . epe_table( 'groups' ) . ' WHERE name = %s AND level = %s AND class_time = %s AND created_at >= %s LIMIT 1', $data['name'], $data['level'], $data['class_time'], gmdate( 'Y-m-d H:i:s', strtotime( epe_now() ) - 600 ) ) );
		if ( $same ) epe_done( 'Group saved.' );
		$data['created_at'] = epe_now();
		$wpdb->insert( epe_table( 'groups' ), $data );
		if ( 'hide' === epe_post_text( 'on_form' ) && $wpdb->insert_id ) epe_group_set_hidden( $wpdb->insert_id, true );
	}
	epe_done( 'Group saved.' );
} );

/** What a group holds that would be lost if it were deleted. */
function epe_group_records( $gid ) {
	global $wpdb;
	$hw  = $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . epe_table( 'homework' ) . " WHERE target_type = 'group' AND target_id = %d", $gid ) );
	$sub = $hw ? (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . epe_table( 'submissions' ) . ' WHERE homework_id IN (' . implode( ',', array_map( 'intval', $hw ) ) . ')' ) : 0;
	return array(
		'students'    => count( epe_group_student_ids( $gid ) ),
		'homework'    => count( $hw ),
		'submissions' => $sub,
		'attendance'  => (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . epe_table( 'attendance' ) . ' WHERE group_id = %d', $gid ) ),
	);
}

epe_handler( 'epe_delete_group', 'staff', function () {
	global $wpdb;
	$gid = (int) epe_post( 'group_id' );
	$g   = $gid ? $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'groups' ) . ' WHERE id = %d', $gid ) ) : null;
	if ( ! $g ) epe_fail( 'Group not found. It may already be deleted.' );
	$r = epe_group_records( $gid );
	// Teachers may only delete their own empty groups (no students, homework or attendance).
	if ( ! epe_is_admin() ) {
		if ( ! epe_teacher_owns_group( $gid ) ) epe_fail( 'This is not your group.' );
		if ( $r['students'] || $r['homework'] || $r['attendance'] ) epe_fail( 'Only an empty group can be deleted. Remove the students first, or set the Status to Archived in Edit Group.' );
	}
	// Never lose children's work: groups with homework answers or attendance can only be archived.
	if ( $r['submissions'] || $r['attendance'] ) {
		epe_fail( 'This group has ' . $r['submissions'] . ' homework answers and ' . $r['attendance'] . ' attendance records, so it cannot be deleted. Open ✏️ Edit group and set Status to Archived to hide it — the records stay safe.' );
	}
	$hw = $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . epe_table( 'homework' ) . " WHERE target_type = 'group' AND target_id = %d", $gid ) );
	foreach ( $hw as $id ) $wpdb->delete( epe_table( 'homework' ), array( 'id' => (int) $id ) );
	$wpdb->delete( epe_table( 'releases' ), array( 'target_type' => 'group', 'target_id' => $gid ) );
	$wpdb->delete( epe_table( 'taught' ), array( 'target_type' => 'group', 'target_id' => $gid ) );
	$wpdb->delete( epe_table( 'group_students' ), array( 'group_id' => $gid ) );
	$wpdb->update( epe_table( 'invites' ), array( 'group_id' => 0 ), array( 'group_id' => $gid ) );
	$wpdb->delete( epe_table( 'groups' ), array( 'id' => $gid ) );
	epe_done( 'Group "' . esc_html( $g->name ) . '" deleted. Its students are still in the LMS (and in their other groups).' );
} );

epe_handler( 'epe_group_add_students', 'staff', function () {
	global $wpdb;
	$gid = (int) epe_post( 'group_id' );
	if ( ! epe_get_group( $gid ) ) epe_fail( 'Group not found.' );
	if ( ! epe_is_admin() && ! epe_teacher_owns_group( $gid ) ) epe_fail( 'This is not your group.' );
	$n = 0;
	foreach ( (array) epe_post( 'students', array() ) as $sid ) {
		if ( epe_is_student( (int) $sid ) && epe_add_to_group( $gid, (int) $sid ) ) $n++;
	}
	epe_done( $n . ' student(s) added to the group.' );
} );

epe_handler( 'epe_group_remove_student', 'staff', function () {
	global $wpdb;
	if ( ! epe_is_admin() && ! epe_teacher_owns_group( (int) epe_post( 'group_id' ) ) ) epe_fail( 'This is not your group.' );
	$wpdb->delete( epe_table( 'group_students' ), array( 'group_id' => (int) epe_post( 'group_id' ), 'student_id' => (int) epe_post( 'student_id' ) ) );
	epe_done( 'Student removed from the group.' );
} );

/* Teachers may update the Google Meet link of their own groups. */
epe_handler( 'epe_group_link', 'staff', function () {
	global $wpdb;
	$gid = (int) epe_post( 'group_id' );
	if ( ! epe_teacher_owns_group( $gid ) ) epe_fail( 'This is not your group.' );
	$wpdb->update( epe_table( 'groups' ), array( 'meet_link' => esc_url_raw( epe_post( 'meet_link' ) ) ), array( 'id' => $gid ) );
	epe_done( 'Class link updated.' );
} );

/* ---------- Staff: lessons ---------- */

epe_handler( 'epe_save_lesson', 'staff', function () {
	global $wpdb;
	$id  = (int) epe_post( 'lesson_id' );
	$old = $id ? epe_get_lesson( $id ) : null;
	if ( $id && ( ! $old || ( ! epe_is_admin() && (int) $old->created_by !== get_current_user_id() ) ) ) epe_fail( 'You can only edit lessons you created.' );
	$data = array(
		'level'       => epe_valid_level( epe_post_text( 'level' ) ),
		'topic'       => '' !== epe_post_text( 'new_unit' ) ? substr( epe_post_text( 'new_unit' ), 0, 100 ) : epe_post_text( 'topic' ),
		'title'       => epe_post_text( 'title' ),
		'description' => epe_post_textarea( 'description' ),
		'content'     => wp_kses( epe_post( 'content' ), epe_lesson_kses() ),
		'video_url'   => esc_url_raw( epe_post( 'video_url' ) ),
		'sort_order'  => (int) epe_post( 'sort_order' ),
		'kind'        => array_key_exists( epe_post( 'kind' ), epe_lesson_kinds() ) ? epe_post( 'kind' ) : 'lesson',
		'activity'    => sanitize_textarea_field( epe_post( 'activity' ) ),
	);
	if ( ! $data['level'] || ! $data['title'] ) epe_fail( 'A lesson needs a level and a title.' );
	$file = epe_save_upload( 'lesson_file', 'lesson' );
	if ( is_wp_error( $file ) ) epe_fail( $file->get_error_message() );
	if ( $file ) {
		if ( $old ) epe_trash_record_file( 'lessons', $old->id, 'file_path', 'file_name', $old->file_path, $old->file_name, 'Lesson file: ' . $old->title );
		$data['file_path'] = $file[0];
		$data['file_name'] = $file[1];
	} elseif ( $old && epe_post( 'remove_file' ) ) {
		epe_trash_record_file( 'lessons', $old->id, 'file_path', 'file_name', $old->file_path, $old->file_name, 'Lesson file: ' . $old->title );
		$data['file_path'] = '';
		$data['file_name'] = '';
	}
	$children = array();
	if ( $old && 'lesson' === ( $old->kind ? $old->kind : 'lesson' ) && epe_post( 'move_children' ) && ( $old->topic !== $data['topic'] || $old->level !== $data['level'] ) ) {
		// The lesson's own quiz and game (titles like "<lesson title> – Quiz") move with it.
		foreach ( epe_lesson_numbers( $old->level ) as $cid => $x ) if ( (int) $x['parent'] === (int) $old->id ) $children[] = (int) $cid;
	}
	if ( 'Other' === $data['topic'] ) $data['topic'] = '';
	if ( $id ) {
		$wpdb->update( epe_table( 'lessons' ), $data, array( 'id' => $id ) );
		foreach ( $children as $cid ) $wpdb->update( epe_table( 'lessons' ), array( 'topic' => $data['topic'], 'level' => $data['level'] ), array( 'id' => $cid ) );
	} else {
		$data['created_by'] = get_current_user_id();
		$data['created_at'] = epe_now();
		$wpdb->insert( epe_table( 'lessons' ), $data );
	}
	if ( 'game' === $data['kind'] && '' !== epe_game_type( $data['activity'] ) ) {
		$chk = epe_check_typed_game( $data['activity'] );
		if ( is_wp_error( $chk ) ) epe_notice( 'Saved, but: ' . $chk->get_error_message(), 'error' );
	} elseif ( 'game' === $data['kind'] && count( epe_parse_words( $data['activity'] ) ) < 2 ) epe_notice( 'Saved, but the game needs at least 2 lines like “cat = a small pet animal”.', 'error' );
	if ( in_array( $data['kind'], array( 'quiz', 'listening' ), true ) && ! epe_parse_quiz( $data['activity'] ) ) epe_notice( 'Saved, but no questions could be read. Please check the question format.', 'error' );
	epe_done( $id ? 'Saved.' : 'Saved. It is in the part <a href="' . esc_url( epe_tab_url( 'library', array( 'level' => $data['level'], 'part' => 'added' ) ) ) . '">Added by Teachers and Admin</a>.' );
} );

epe_handler( 'epe_rename_unit', 'admin', function () {
	global $wpdb;
	$level = epe_valid_level( epe_post_text( 'level' ) );
	$old   = epe_post_text( 'old_unit' );
	$new   = substr( epe_post_text( 'new_unit' ), 0, 100 );
	if ( ! $level || '' === $new ) epe_fail( 'Please write the new unit name.' );
	$from = 'Other' === $old ? '' : $old;
	if ( $from === $new ) epe_done( 'The name is the same, nothing changed.' );
	$n = $wpdb->query( $wpdb->prepare( 'UPDATE ' . epe_table( 'lessons' ) . ' SET topic = %s WHERE level = %s AND topic = %s', $new, $level, $from ) );
	$back = epe_tab_url( 'library', array( 'level' => $level ) );
	epe_notice( 'Unit renamed. ' . (int) $n . ' lessons, quizzes and games moved to "' . $new . '".' );
	wp_safe_redirect( $back );
	exit;
} );

epe_handler( 'epe_delete_lesson', 'staff', function () {
	global $wpdb;
	$l = epe_get_lesson( (int) epe_post( 'lesson_id' ) );
	if ( ! $l || ( ! epe_is_admin() && (int) $l->created_by !== get_current_user_id() ) ) epe_fail( 'You can only delete lessons you created.' );
	$rows = array(
		'lessons'  => epe_trash_rows( 'lessons', 'id', $l->id ),
		'releases' => epe_trash_rows( 'releases', 'lesson_id', $l->id ),
		'progress' => epe_trash_rows( 'progress', 'lesson_id', $l->id ),
		'attempts' => epe_trash_rows( 'attempts', 'lesson_id', $l->id ),
	);
	if ( ! epe_trash_add( 'lesson', $l->title, $rows, array( $l->file_path ) ) ) epe_fail( 'Could not move the lesson to the Trash, so nothing was deleted.' );
	$wpdb->delete( epe_table( 'lessons' ), array( 'id' => $l->id ) );
	$wpdb->delete( epe_table( 'releases' ), array( 'lesson_id' => $l->id ) );
	$wpdb->delete( epe_table( 'progress' ), array( 'lesson_id' => $l->id ) );
	$wpdb->delete( epe_table( 'attempts' ), array( 'lesson_id' => $l->id ) );
	epe_done( 'Lesson deleted. ' . epe_trash_moved_note() );
} );

epe_handler( 'epe_release_lessons', 'staff', function () {
	global $wpdb;
	$target = epe_post_target();
	if ( ! $target || ! epe_can_target( $target[0], $target[1] ) ) epe_fail( 'Choose one of your groups or students.' );
	$from = epe_clean_date( epe_post( 'available_from' ) );
	$n    = 0;
	$skip = 0; // 1.12.0: lessons this class already has are not given twice, unless the teacher ticks the box
	$hist = '1' === epe_post( 'again' ) ? array() : epe_target_history( $target[0], $target[1] );
	foreach ( (array) epe_post( 'lessons', array() ) as $lid ) {
		$lid = (int) $lid;
		if ( ! epe_get_lesson( $lid ) ) continue;
		if ( $hist && ( isset( $hist['given'][ $lid ] ) || isset( $hist['taught'][ $lid ] ) ) ) { $skip++; continue; }
		$exists = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . epe_table( 'releases' ) . ' WHERE lesson_id = %d AND target_type = %s AND target_id = %d', $lid, $target[0], $target[1] ) );
		$row = array( 'available_from' => $from ? $from : null, 'released_by' => get_current_user_id(), 'released_at' => epe_now() );
		if ( $exists ) {
			$wpdb->update( epe_table( 'releases' ), $row, array( 'id' => $exists ) );
		} else {
			$wpdb->insert( epe_table( 'releases' ), $row + array( 'lesson_id' => $lid, 'target_type' => $target[0], 'target_id' => $target[1] ) );
		}
		$n++;
	}
	$who  = esc_html( epe_target_label( $target[0], $target[1] ) );
	$note = $skip ? sprintf( '%d lesson(s) were skipped because %s already had them. To give them again, tick "Give again".', $skip, $who ) : '';
	if ( ! $n ) epe_fail( $note ? $note : 'Tick at least one lesson to release.' );
	epe_done( trim( sprintf( '%d lesson(s) released to %s%s.', $n, $who, $from ? ' from ' . epe_fmt_date( $from ) : '' ) . ' ' . $note ) );
} );

epe_handler( 'epe_unrelease', 'staff', function () {
	global $wpdb;
	$r = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'releases' ) . ' WHERE id = %d', (int) epe_post( 'release_id' ) ) );
	if ( ! $r || ! epe_can_target( $r->target_type, $r->target_id ) ) epe_fail( 'Release not found.' );
	$wpdb->delete( epe_table( 'releases' ), array( 'id' => $r->id ) );
	$l = epe_get_lesson( $r->lesson_id );
	if ( $l && epe_post( 'with_games' ) ) { // the quizzes and games that were given with this lesson
		foreach ( epe_lesson_numbers( $l->level ) as $gid => $x ) {
			if ( ! empty( $x['parent'] ) && (int) $x['parent'] === (int) $l->id ) $wpdb->delete( epe_table( 'releases' ), array( 'lesson_id' => (int) $gid, 'target_type' => $r->target_type, 'target_id' => $r->target_id ) );
		}
	}
	epe_done( 'Lesson removed for ' . esc_html( epe_target_label( $r->target_type, $r->target_id ) ) . '. Their marks are still saved.' );
} );

/* ---------- Staff: homework & feedback ---------- */

epe_handler( 'epe_add_homework', 'staff', function () {
	global $wpdb;
	$target = epe_post_target();
	if ( ! $target || ! epe_can_target( $target[0], $target[1] ) ) epe_fail( 'Choose one of your groups or students.' );
	$title = epe_post_text( 'title' );
	if ( ! $title ) epe_fail( 'Homework needs a title.' );
	// 1.12.0: the same homework is not given twice by mistake. The form comes back filled in, with a "Give again" box.
	$old = '1' === epe_post( 'again' ) ? null : epe_homework_repeat( $target[0], $target[1], (int) epe_post( 'lesson_id' ), $title );
	if ( $old ) {
		$d = array();
		foreach ( array( 'target', 'hw_type', 'title', 'due_date', 'lesson_id' ) as $k ) $d[ $k ] = epe_post_text( $k );
		$d['instructions'] = epe_post_textarea( 'instructions' );
		set_transient( 'epe_hw_draft_' . get_current_user_id(), $d, 10 * MINUTE_IN_SECONDS );
		epe_fail( 'Not given yet: ' . esc_html( epe_target_label( $target[0], $target[1] ) ) . ' already got "' . esc_html( $old->title ) . '" on ' . esc_html( epe_fmt_date( substr( $old->created_at, 0, 10 ) ) ) . '. Change the homework, or tick "Give again" and press Assign homework.' );
	}
	$wpdb->insert( epe_table( 'homework' ), array(
		'title'        => $title,
		'instructions' => epe_post_textarea( 'instructions' ),
		'hw_type'      => 'video' === epe_post_text( 'hw_type' ) ? 'video' : 'written',
		'lesson_id'    => (int) epe_post( 'lesson_id' ),
		'target_type'  => $target[0],
		'target_id'    => $target[1],
		'due_date'     => epe_clean_date( epe_post( 'due_date' ) ) ? epe_clean_date( epe_post( 'due_date' ) ) : null,
		'created_by'   => get_current_user_id(),
		'created_at'   => epe_now(),
	) );
	epe_done( 'Homework assigned to ' . epe_target_label( $target[0], $target[1] ) . '.' );
} );

epe_handler( 'epe_delete_homework', 'staff', function () {
	global $wpdb;
	$hw = epe_get_homework( (int) epe_post( 'homework_id' ) );
	if ( ! epe_can_manage_homework( $hw ) ) epe_fail( 'Homework not found.' );
	$subs  = epe_trash_rows( 'submissions', 'homework_id', $hw->id );
	$files = array();
	foreach ( $subs as $s ) { $files[] = $s['file_path']; $files[] = $s['feedback_file_path']; }
	if ( ! epe_trash_add( 'homework', $hw->title, array( 'homework' => epe_trash_rows( 'homework', 'id', $hw->id ), 'submissions' => $subs ), $files ) ) epe_fail( 'Could not move the homework to the Trash, so nothing was deleted.' );
	$wpdb->delete( epe_table( 'submissions' ), array( 'homework_id' => $hw->id ) );
	$wpdb->delete( epe_table( 'homework' ), array( 'id' => $hw->id ) );
	epe_done( 'Homework deleted. ' . epe_trash_moved_note() );
} );

epe_handler( 'epe_review', 'staff', function () {
	global $wpdb;
	$s  = epe_get_submission( (int) epe_post( 'submission_id' ) );
	$hw = $s ? epe_get_homework( $s->homework_id ) : null;
	if ( ! $s || ! epe_can_manage_homework( $hw ) ) epe_fail( 'Submission not found.' );
	$data = array(
		'feedback'    => epe_post_textarea( 'feedback' ),
		'grade'       => epe_post_text( 'grade' ),
		'status'      => 'reviewed',
		'reviewed_by' => get_current_user_id(),
		'reviewed_at' => epe_now(),
	);
	$file = epe_save_upload( 'feedback_file', 'submission' );
	if ( is_wp_error( $file ) ) epe_fail( $file->get_error_message() );
	if ( $file ) {
		epe_trash_record_file( 'submissions', $s->id, 'feedback_file_path', 'feedback_file_name', $s->feedback_file_path, $s->feedback_file_name, 'Old feedback file for ' . epe_name( $s->student_id ) );
		$data['feedback_file_path'] = $file[0];
		$data['feedback_file_name'] = $file[1];
	}
	$wpdb->update( epe_table( 'submissions' ), $data, array( 'id' => $s->id ) );
	epe_done( 'Feedback sent to ' . esc_html( epe_name( $s->student_id ) ) . '.' );
} );

/* ---------- Student ---------- */

epe_handler( 'epe_submit_homework', 'student', function () {
	global $wpdb;
	$sid = get_current_user_id();
	if ( 'active' !== epe_student_state( $sid ) ) epe_fail( 'Your course access is not active, so homework cannot be submitted.' );
	$hw = epe_get_homework( (int) epe_post( 'homework_id' ) );
	if ( ! $hw || ! in_array( $sid, epe_homework_student_ids( $hw ), true ) ) epe_fail( 'Homework not found.' );
	$old = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'submissions' ) . ' WHERE homework_id = %d AND student_id = %d', $hw->id, $sid ) );
	if ( $old && 'reviewed' === $old->status ) epe_fail( 'Your teacher has already reviewed this homework.' );
	if ( 'games' === $hw->hw_type ) epe_fail( 'Play the games. This homework is finished by itself.' );
	$text = epe_post_textarea( 'answer_text' );
	$file = epe_save_upload( 'answer_file', 'submission' );
	if ( is_wp_error( $file ) ) epe_fail( $file->get_error_message() );
	if ( ! $text && ! $file ) epe_fail( 'video' === $hw->hw_type ? 'Please record or choose your video.' : ( 'audio' === $hw->hw_type ? 'Please record your voice or choose a sound file.' : 'Please write your answer or attach a file.' ) );
	$data = array( 'answer_text' => $text, 'submitted_at' => epe_now(), 'status' => 'submitted' );
	if ( $file ) {
		if ( $old ) epe_delete_private_file( $old->file_path );
		$data['file_path'] = $file[0];
		$data['file_name'] = $file[1];
	}
	if ( $old ) {
		$wpdb->update( epe_table( 'submissions' ), $data, array( 'id' => $old->id ) );
	} else {
		$wpdb->insert( epe_table( 'submissions' ), $data + array( 'homework_id' => $hw->id, 'student_id' => $sid ) );
	}
	epe_done( 'Well done! Your homework has been sent to your teacher.' );
} );

epe_handler( 'epe_complete_lesson', 'student', function () {
	global $wpdb;
	$sid = get_current_user_id();
	$lid = (int) epe_post( 'lesson_id' );
	if ( 'active' !== epe_student_state( $sid ) || ! epe_lesson_released_to( $lid, $sid ) ) epe_fail( 'This lesson is not available.' );
	$wpdb->replace( epe_table( 'progress' ), array( 'student_id' => $sid, 'lesson_id' => $lid, 'completed_at' => epe_now() ) );
	epe_done( 'Lesson completed. Great job! 🌟' );
} );
