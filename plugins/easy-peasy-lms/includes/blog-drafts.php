<?php
/**
 * Admin "📝 Blogs" tab in the LMS portal / app: see blog drafts and publish them from the phone.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_blog_cat_names( $pid ) {
	$names = wp_list_pluck( (array) get_the_category( $pid ), 'name' );
	return $names ? implode( ', ', $names ) : '—';
}

function epe_blog_thumb( $pid ) {
	$img = get_the_post_thumbnail( $pid, 'medium', array( 'class' => 'epe-blog-img', 'loading' => 'lazy', 'alt' => '' ) );
	return $img ? $img : '<div class="epe-blog-img epe-blog-noimg">🖼️ No image</div>';
}

function epe_view_admin_blogs() {
	if ( ! current_user_can( 'publish_posts' ) ) {
		return '<div class="epe-notice epe-notice-error">Only the site owner can publish blogs.</div>';
	}
	$drafts = get_posts( array( 'post_type' => 'post', 'post_status' => 'draft', 'numberposts' => 60, 'orderby' => 'date', 'order' => 'DESC' ) );

	$h  = '<p class="epe-muted">Read a draft with 👁️ <strong>Preview</strong>, then press ✅ <strong>Publish</strong>. The website cache is cleared automatically.</p>';
	$list = '';
	foreach ( $drafts as $p ) {
		$text  = wp_strip_all_tags( strip_shortcodes( $p->post_content ) );
		$words = count( preg_split( '/\s+/u', trim( $text ), -1, PREG_SPLIT_NO_EMPTY ) );
		$rtl   = preg_match( '/\p{Arabic}/u', $p->post_title ) ? ' dir="rtl"' : '';
		$list .= '<div class="epe-blog-item">' . epe_blog_thumb( $p->ID )
			. '<div class="epe-blog-body">'
			. '<strong class="epe-blog-title"' . $rtl . '>' . esc_html( $p->post_title ? $p->post_title : '(no title)' ) . '</strong>'
			. '<small class="epe-muted">' . esc_html( epe_blog_cat_names( $p->ID ) ) . ' · ' . esc_html( epe_fmt_date( $p->post_date ) ) . ' · ' . (int) $words . ' words'
			. ( has_post_thumbnail( $p->ID ) ? '' : ' · <span class="epe-warn">no image</span>' ) . '</small>'
			. '<div class="epe-blog-actions">'
			. '<a class="epe-btn epe-btn-small epe-btn-light" href="' . esc_url( get_preview_post_link( $p ) ) . '" target="_blank" rel="noopener">👁️ Preview</a> '
			. epe_button_form( 'epe_publish_blog', array( 'post_id' => $p->ID ), '✅ Publish', 'Publish this blog on the website now?' ) . ' '
			. '<a class="epe-btn epe-btn-small epe-btn-light" href="' . esc_url( get_edit_post_link( $p->ID, 'url' ) ) . '">✏️ Edit</a>'
			. '</div></div></div>';
	}
	$h .= epe_card( '📝 Drafts waiting (' . count( $drafts ) . ')', $list ? '<div class="epe-blog-list">' . $list . '</div>' : '<p class="epe-muted">No drafts right now. 🎉</p>' );

	$pub  = get_posts( array( 'post_type' => 'post', 'post_status' => 'publish', 'numberposts' => 5, 'orderby' => 'date', 'order' => 'DESC' ) );
	$rows = array();
	foreach ( $pub as $p ) {
		$rows[] = array( '<a href="' . esc_url( get_permalink( $p ) ) . '" target="_blank" rel="noopener">' . esc_html( $p->post_title ) . '</a>', esc_html( epe_fmt_date( $p->post_date ) ) );
	}
	$h .= epe_card( '🌐 Recently published', epe_table_html( array( 'Blog', 'Published' ), $rows, 'Nothing published yet.' ) );
	return $h;
}

epe_handler( 'epe_publish_blog', 'admin', function () {
	$pid = (int) epe_post( 'post_id' );
	$p   = $pid ? get_post( $pid ) : null;
	if ( ! $p || 'post' !== $p->post_type ) epe_fail( 'Blog not found.' );
	if ( ! current_user_can( 'publish_post', $pid ) ) epe_fail( 'You cannot publish this blog.' );
	if ( 'publish' === $p->post_status ) epe_done( 'This blog is already published.' );
	if ( 'draft' !== $p->post_status && 'pending' !== $p->post_status ) epe_fail( 'Only drafts can be published here.' );
	$r = wp_update_post( array( 'ID' => $pid, 'post_status' => 'publish', 'post_date' => current_time( 'mysql' ), 'post_date_gmt' => current_time( 'mysql', true ), 'edit_date' => true ), true );
	if ( is_wp_error( $r ) ) epe_fail( 'Could not publish: ' . $r->get_error_message() );
	do_action( 'litespeed_purge_all' );
	epe_done( '✅ Published: “' . get_the_title( $pid ) . '”. It is now live on the website.' );
} );
