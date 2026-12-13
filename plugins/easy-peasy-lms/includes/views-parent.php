<?php
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_view_parent() {
	$pid  = get_current_user_id();
	$kids = epe_parent_child_ids( $pid );
	if ( isset( $_GET['child'] ) && in_array( (int) $_GET['child'], $kids, true ) ) {
		$sid = (int) $_GET['child'];
		$cls = '';
		foreach ( epe_student_groups( $sid ) as $g ) if ( 'active' === $g->status ) $cls .= epe_class_card( $g );
		return '<p><a href="' . esc_url( epe_tab_url( 'children' ) ) . '">← All my children</a></p>' . epe_view_student_detail( $sid ) . ( $cls ? epe_card( 'Classes', $cls ) : '' ) . epe_room_student_recordings( $sid );
	}
	if ( ! $kids ) return epe_card( '', '<p class="epe-muted">No children are linked to your account yet. Please contact Easy Peasy English.</p>' );

	$h = '';
	foreach ( $kids as $sid ) if ( 'active' === epe_student_state( $sid ) ) $h .= epe_room_banner( epe_student_groups( $sid ), count( $kids ) > 1 ? epe_name( $sid ) : '', false ) . epe_live_class_banner( epe_student_groups( $sid ), count( $kids ) > 1 ? epe_name( $sid ) : '' );
	$h .= '<div class="epe-children">';
	foreach ( $kids as $sid ) {
		$sum = epe_student_summary( $sid );
		$h  .= '<a class="epe-child" href="' . esc_url( epe_tab_url( 'children', array( 'child' => $sid ) ) ) . '"><div class="epe-avatar">' . esc_html( mb_strtoupper( mb_substr( epe_name( $sid ), 0, 1 ) ) ) . '</div>'
			. '<strong>' . esc_html( epe_name( $sid ) ) . '</strong><small>' . esc_html( epe_level_label( get_user_meta( $sid, 'epe_level', true ) ) ) . '</small> ' . epe_state_badge( epe_student_state( $sid ) )
			. epe_progress_bar( $sum['pct'] )
			. '<ul><li>📖 ' . (int) $sum['completed'] . ' of ' . (int) $sum['released_count'] . ' lessons done</li><li>✏️ ' . (int) $sum['submitted'] . ' homework submitted</li><li>⏳ ' . (int) $sum['pending'] . ' homework pending</li><li>💬 ' . (int) $sum['reviewed'] . ' teacher feedback</li></ul>'
			. '<span class="epe-btn epe-btn-small">View details</span></a>';
	}
	return $h . '</div>';
}
