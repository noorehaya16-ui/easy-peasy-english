<?php
/**
 * Admin-only REST endpoints so the daily lesson writer can add lessons to the library.
 * Lessons added here are NOT shown to students until a teacher releases them to a group.
 * POST /lessons/<id> changes only the picture, title, description, content or order of a lesson. There is no delete endpoint.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'rest_api_init', function () {
	$can = function () {
		return current_user_can( 'manage_options' );
	};

	register_rest_route( 'epe/v1', '/lessons', array(
		array(
			'methods'             => 'GET',
			'permission_callback' => $can,
			'callback'            => function ( WP_REST_Request $r ) {
				global $wpdb;
				$level = epe_valid_level( sanitize_key( (string) $r->get_param( 'level' ) ) );
				$sql   = 'SELECT id, level, topic, title, kind, ext_id, image, sort_order, created_at FROM ' . epe_table( 'lessons' );
				$rows  = $level
					? $wpdb->get_results( $wpdb->prepare( $sql . ' WHERE level = %s ORDER BY level, sort_order, id', $level ) )
					: $wpdb->get_results( $sql . ' ORDER BY level, sort_order, id' );
				$counts = array();
				foreach ( epe_levels() as $k => $v ) $counts[ $k ] = 0;
				foreach ( $wpdb->get_results( 'SELECT level, COUNT(*) n FROM ' . epe_table( 'lessons' ) . ' GROUP BY level' ) as $c ) $counts[ $c->level ] = (int) $c->n;
				$levels = array();
				foreach ( epe_levels() as $k => $v ) $levels[ $k ] = array( 'label' => $v['label'], 'ages' => $v['ages'], 'topics' => $v['topics'], 'count' => $counts[ $k ] );
				return array( 'levels' => $levels, 'kinds' => array_keys( epe_lesson_kinds() ), 'lessons' => $rows );
			},
		),
		array(
			'methods'             => 'POST',
			'permission_callback' => $can,
			'callback'            => function ( WP_REST_Request $r ) {
				global $wpdb;
				$kind  = (string) $r->get_param( 'kind' );
				$kind  = array_key_exists( $kind, epe_lesson_kinds() ) ? $kind : 'lesson';
				$data  = array(
					'level'       => epe_valid_level( sanitize_key( (string) $r->get_param( 'level' ) ) ),
					'topic'       => sanitize_text_field( (string) $r->get_param( 'topic' ) ),
					'title'       => sanitize_text_field( (string) $r->get_param( 'title' ) ),
					'description' => sanitize_textarea_field( (string) $r->get_param( 'description' ) ),
					'content'     => wp_kses( (string) $r->get_param( 'content' ), epe_lesson_kses() ),
					'video_url'   => '',
					'sort_order'  => (int) $r->get_param( 'sort_order' ),
					'kind'        => $kind,
					'activity'    => sanitize_textarea_field( (string) $r->get_param( 'activity' ) ),
					'ext_id'      => 'auto-' . substr( sanitize_key( (string) $r->get_param( 'ext_id' ) ), 0, 30 ),
					'image'       => epe_rest_image_url( $r->get_param( 'image' ) ),
					'image_credit'=> sanitize_text_field( (string) $r->get_param( 'image_credit' ) ),
					'created_by'  => get_current_user_id(),
					'created_at'  => epe_now(),
				);
				if ( ! $data['level'] || '' === $data['title'] ) {
					return new WP_Error( 'epe_bad_lesson', 'A lesson needs a valid level and a title.', array( 'status' => 400 ) );
				}
				$dupe = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . epe_table( 'lessons' ) . ' WHERE level = %s AND title = %s', $data['level'], $data['title'] ) );
				if ( $dupe ) {
					return new WP_Error( 'epe_dupe_lesson', 'A lesson with this title already exists in this level (id ' . $dupe . ').', array( 'status' => 409 ) );
				}
				$check = null;
				if ( in_array( $kind, array( 'quiz', 'listening' ), true ) ) {
					$check = count( epe_parse_quiz( $data['activity'] ) );
					if ( ! $check ) return new WP_Error( 'epe_bad_quiz', 'No quiz questions could be read from activity.', array( 'status' => 400 ) );
				} elseif ( 'game' === $kind ) {
					$check = count( epe_parse_words( $data['activity'] ) );
					if ( $check < 2 ) return new WP_Error( 'epe_bad_game', 'A game needs at least 2 lines like "cat = a small pet animal".', array( 'status' => 400 ) );
				}
				$wpdb->insert( epe_table( 'lessons' ), $data );
				return array( 'id' => (int) $wpdb->insert_id, 'level' => $data['level'], 'kind' => $kind, 'title' => $data['title'], 'items' => $check );
			},
		),
	) );

	register_rest_route( 'epe/v1', '/lessons/(?P<id>\d+)', array(
		'methods'             => 'POST',
		'permission_callback' => $can,
		'callback'            => function ( WP_REST_Request $r ) {
			global $wpdb;
			$l = epe_get_lesson( (int) $r['id'] );
			if ( ! $l ) return new WP_Error( 'epe_404', 'Lesson not found.', array( 'status' => 404 ) );
			$p   = (array) $r->get_json_params();
			$set = array();
			if ( array_key_exists( 'image', $p ) ) $set['image'] = epe_rest_image_url( $p['image'] );
			if ( array_key_exists( 'image_credit', $p ) ) $set['image_credit'] = sanitize_text_field( (string) $p['image_credit'] );
			if ( isset( $p['description'] ) ) $set['description'] = sanitize_textarea_field( (string) $p['description'] );
			if ( isset( $p['content'] ) ) $set['content'] = wp_kses( (string) $p['content'], epe_lesson_kses() );
			if ( isset( $p['sort_order'] ) ) $set['sort_order'] = (int) $p['sort_order'];
			if ( isset( $p['title'] ) ) {
				$t = sanitize_text_field( (string) $p['title'] );
				if ( '' === $t ) return new WP_Error( 'epe_bad_lesson', 'The title cannot be empty.', array( 'status' => 400 ) );
				$dupe = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . epe_table( 'lessons' ) . ' WHERE level = %s AND title = %s AND id <> %d', $l->level, $t, $l->id ) );
				if ( $dupe ) return new WP_Error( 'epe_dupe_lesson', 'Another lesson in this level has this title (id ' . $dupe . ').', array( 'status' => 409 ) );
				$set['title'] = $t;
			}
			if ( ! $set ) return new WP_Error( 'epe_nothing', 'Nothing to change.', array( 'status' => 400 ) );
			$wpdb->update( epe_table( 'lessons' ), $set, array( 'id' => $l->id ) );
			$l = epe_get_lesson( $l->id );
			return array( 'id' => (int) $l->id, 'title' => $l->title, 'image' => $l->image, 'label' => epe_lesson_label( $l ) );
		},
	) );
} );

function epe_rest_image_url( $u ) {
	$u = esc_url_raw( trim( (string) $u ), array( 'https', 'http' ) );
	return strlen( $u ) <= 255 ? $u : '';
}
