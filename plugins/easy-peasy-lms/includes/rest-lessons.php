<?php
/**
 * Admin-only REST endpoints so the daily lesson writer can add lessons to the library.
 * Lessons added here are NOT shown to students until a teacher releases them to a group.
 * GET /lessons/<id> reads one lesson in full (content, quiz or game lines, words, games).
 * POST /lessons/<id> changes only the fields it is sent (picture, title, description, content, order, level, topic, or the
 * quiz or game lines), and writes only those that are really different. "dry_run": true shows what would
 * change without changing anything. There is no delete endpoint.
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
				} elseif ( 'game' === $kind && '' !== epe_game_type( $data['activity'] ) ) {
					$check = epe_check_typed_game( $data['activity'] );
					if ( is_wp_error( $check ) ) return $check;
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
		array(
			'methods'             => 'GET',
			'permission_callback' => $can,
			'callback'            => function ( WP_REST_Request $r ) {
				$l = epe_get_lesson( (int) $r['id'] );
				if ( ! $l ) return new WP_Error( 'epe_404', 'Lesson not found.', array( 'status' => 404 ) );
				$json = function ( $v ) { $d = $v ? json_decode( $v, true ) : null; return is_array( $d ) ? $d : null; };
				return array(
					'id' => (int) $l->id, 'level' => $l->level, 'topic' => $l->topic, 'title' => $l->title, 'kind' => $l->kind,
					'ext_id' => $l->ext_id, 'description' => (string) $l->description, 'content' => (string) $l->content,
					'activity' => (string) $l->activity, 'image' => $l->image, 'image_credit' => $l->image_credit,
					'sort_order' => (int) $l->sort_order, 'pattern' => $l->pattern,
					'words' => $json( $l->words ), 'games' => $json( $l->games ), 'plan' => $json( $l->plan ),
					'created_at' => $l->created_at,
				);
			},
		),
		array(
			'methods'             => 'POST',
			'permission_callback' => $can,
			'callback'            => function ( WP_REST_Request $r ) {
				global $wpdb;
				$l = epe_get_lesson( (int) $r['id'] );
				if ( ! $l ) return new WP_Error( 'epe_404', 'Lesson not found.', array( 'status' => 404 ) );
				$p   = (array) $r->get_json_params();
				$new = array();
				if ( array_key_exists( 'image', $p ) ) $new['image'] = epe_rest_image_url( $p['image'] );
				if ( array_key_exists( 'image_credit', $p ) ) $new['image_credit'] = sanitize_text_field( (string) $p['image_credit'] );
				if ( isset( $p['description'] ) ) $new['description'] = sanitize_textarea_field( (string) $p['description'] );
				if ( isset( $p['content'] ) ) $new['content'] = wp_kses( (string) $p['content'], epe_lesson_kses() );
				if ( isset( $p['sort_order'] ) ) $new['sort_order'] = (int) $p['sort_order'];
				if ( isset( $p['level'] ) ) {
					$lv = epe_valid_level( sanitize_key( (string) $p['level'] ) );
					if ( ! $lv ) return new WP_Error( 'epe_bad_level', 'Unknown level. Nothing was changed.', array( 'status' => 400 ) );
					$new['level'] = $lv;
				}
				if ( isset( $p['topic'] ) ) $new['topic'] = substr( sanitize_text_field( (string) $p['topic'] ), 0, 100 );
				// 1.11.0: kids lesson packs (new words, sentence pattern, games inside the lesson)
				if ( isset( $p['pattern'] ) ) $new['pattern'] = substr( sanitize_text_field( (string) $p['pattern'] ), 0, 255 );
				if ( isset( $p['words'] ) ) {
					if ( ! is_array( $p['words'] ) ) return new WP_Error( 'epe_bad_words', 'words must be a list. Nothing was changed.', array( 'status' => 400 ) );
					$new['words'] = wp_json_encode( array_values( epe_pack_clean( $p['words'] ) ) );
				}
				if ( isset( $p['games'] ) ) {
					$known = array( 'flashcards', 'listen_and_tap', 'first_sound_match', 'sentence_builder', 'speak_and_record', 'story_order', 'memory_match', 'reading_quiz', 'sound_show', 'trace', 'sound_pick', 'picture_sound', 'blend_it' );
					if ( ! is_array( $p['games'] ) ) return new WP_Error( 'epe_bad_games', 'games must be a list. Nothing was changed.', array( 'status' => 400 ) );
					foreach ( $p['games'] as $i => $g ) {
						if ( ! is_array( $g ) || empty( $g['game_type'] ) || ! in_array( $g['game_type'], $known, true ) ) return new WP_Error( 'epe_bad_games', 'Game ' . ( $i + 1 ) . ' has an unknown game_type. Nothing was changed.', array( 'status' => 400 ) );
					}
					$new['games'] = wp_json_encode( array_values( epe_pack_clean( $p['games'] ) ) );
				}
				$to_level = isset( $new['level'] ) ? $new['level'] : $l->level;
				if ( isset( $p['title'] ) || $to_level !== $l->level ) {
					$t = isset( $p['title'] ) ? sanitize_text_field( (string) $p['title'] ) : $l->title;
					if ( '' === $t ) return new WP_Error( 'epe_bad_lesson', 'The title cannot be empty.', array( 'status' => 400 ) );
					$dupe = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . epe_table( 'lessons' ) . ' WHERE level = %s AND title = %s AND id <> %d', $to_level, $t, $l->id ) );
					if ( $dupe ) return new WP_Error( 'epe_dupe_lesson', 'Another lesson in this level has this title (id ' . $dupe . ').', array( 'status' => 409 ) );
					$new['title'] = $t;
				}
				$items = null;
				if ( isset( $p['activity'] ) ) {
					// Quiz questions or game words. Checked the same way as when a quiz or game is added.
					$a = sanitize_textarea_field( (string) $p['activity'] );
					if ( in_array( $l->kind, array( 'quiz', 'listening' ), true ) ) {
						$items = count( epe_parse_quiz( $a ) );
						if ( ! $items ) return new WP_Error( 'epe_bad_quiz', 'No quiz questions could be read from activity. Nothing was changed.', array( 'status' => 400 ) );
					} elseif ( 'game' === $l->kind && '' !== epe_game_type( $a ) ) {
						$items = epe_check_typed_game( $a );
						if ( is_wp_error( $items ) ) return $items;
					} elseif ( 'game' === $l->kind ) {
						$items = count( epe_parse_words( $a ) );
						if ( $items < 2 ) return new WP_Error( 'epe_bad_game', 'A game needs at least 2 lines like "cat = a small pet animal". Nothing was changed.', array( 'status' => 400 ) );
					} else {
						return new WP_Error( 'epe_no_activity', 'This lesson is not a quiz or game, so it has no activity. Nothing was changed.', array( 'status' => 400 ) );
					}
					$new['activity'] = $a;
				}
				if ( ! $new ) return new WP_Error( 'epe_nothing', 'Nothing to change.', array( 'status' => 400 ) );
				// Write only the fields that are really different. Everything else stays exactly as it is.
				$set = array();
				foreach ( $new as $k => $v ) if ( (string) $l->$k !== (string) $v ) $set[ $k ] = $v;
				$dry = ! empty( $p['dry_run'] );
				if ( $set && ! $dry ) {
					$wpdb->update( epe_table( 'lessons' ), $set, array( 'id' => $l->id ) );
					$l = epe_get_lesson( $l->id );
				}
				return array(
					'id' => (int) $l->id, 'title' => $l->title, 'image' => $l->image, 'label' => epe_lesson_label( $l ),
					'changed' => array_keys( $set ), 'unchanged' => array_values( array_diff( array_keys( $new ), array_keys( $set ) ) ),
					'dry_run' => $dry, 'items' => $items,
				);
			},
		),
	) );
} );

function epe_rest_image_url( $u ) {
	$u = esc_url_raw( trim( (string) $u ), array( 'https', 'http' ) );
	return strlen( $u ) <= 255 ? $u : '';
}
