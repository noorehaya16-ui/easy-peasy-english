<?php
if ( ! defined( 'ABSPATH' ) ) exit;

/** Can the current user see this student's records? */
function epe_can_view_student( $sid, $uid = 0 ) {
	$uid = $uid ? $uid : get_current_user_id();
	$sid = (int) $sid;
	if ( ! $uid || ! epe_is_student( $sid ) ) return false;
	if ( epe_is_admin( $uid ) ) return true;
	if ( $uid === $sid ) return true;
	if ( epe_is_parent( $uid ) ) return in_array( $sid, epe_parent_child_ids( $uid ), true );
	if ( epe_teacher_active( $uid ) ) return in_array( $sid, epe_teacher_student_ids( $uid ), true );
	return false;
}

/** Students in the teacher's groups. */
function epe_teacher_student_ids( $tid ) {
	$ids = array();
	foreach ( epe_get_groups( $tid ) as $g ) {
		$ids = array_merge( $ids, epe_group_student_ids( $g->id ) );
	}
	return array_values( array_unique( array_map( 'intval', $ids ) ) );
}

function epe_teacher_owns_group( $gid, $uid = 0 ) {
	$uid = $uid ? $uid : get_current_user_id();
	if ( epe_is_admin( $uid ) ) return (bool) epe_get_group( $gid );
	$g = epe_get_group( $gid );
	return $g && epe_teacher_active( $uid ) && (int) $g->teacher_id === (int) $uid;
}

/** May the current staff member assign things to this target? */
function epe_can_target( $type, $id, $uid = 0 ) {
	$uid = $uid ? $uid : get_current_user_id();
	if ( 'group' === $type ) return epe_teacher_owns_group( $id, $uid );
	if ( 'student' === $type ) {
		if ( ! epe_is_student( $id ) ) return false;
		return epe_is_admin( $uid ) || ( epe_teacher_active( $uid ) && in_array( (int) $id, epe_teacher_student_ids( $uid ), true ) );
	}
	return false;
}

function epe_can_manage_homework( $hw, $uid = 0 ) {
	$uid = $uid ? $uid : get_current_user_id();
	if ( ! $hw ) return false;
	if ( epe_is_admin( $uid ) ) return true;
	return epe_teacher_active( $uid ) && ( (int) $hw->created_by === (int) $uid || epe_can_target( $hw->target_type, $hw->target_id, $uid ) );
}

/** Keep LMS users out of wp-admin and the admin bar. */
add_action( 'admin_init', function () {
	if ( wp_doing_ajax() || ! is_user_logged_in() || current_user_can( 'edit_posts' ) || epe_is_admin() ) return;
	if ( isset( $_SERVER['SCRIPT_NAME'] ) && false !== strpos( wp_unslash( $_SERVER['SCRIPT_NAME'] ), 'admin-post.php' ) ) return;
	if ( epe_is_teacher() || epe_is_student() || epe_is_parent() ) {
		wp_safe_redirect( epe_portal_url() );
		exit;
	}
} );

add_filter( 'show_admin_bar', function ( $show ) {
	if ( is_user_logged_in() && ! current_user_can( 'edit_posts' ) && ( epe_is_teacher() || epe_is_student() || epe_is_parent() ) ) return false;
	return $show;
} );

add_filter( 'login_redirect', function ( $redirect, $requested, $user ) {
	if ( $user instanceof WP_User && array_intersect( array( 'epe_teacher', 'epe_student', 'epe_parent' ), (array) $user->roles ) ) {
		return epe_portal_url();
	}
	return $redirect;
}, 10, 3 );

/** Suspended or archived teachers cannot log in. */
add_filter( 'wp_authenticate_user', function ( $user ) {
	if ( $user instanceof WP_User && in_array( 'epe_teacher', (array) $user->roles, true ) && 'active' !== epe_teacher_status( $user->ID ) ) {
		return new WP_Error( 'epe_paused', 'Your teacher account is paused. Please contact Easy Peasy English.' );
	}
	return $user;
} );
