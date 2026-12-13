<?php
/**
 * REST API so new games can be added without updating the plugin.
 * Admins only (manage_options). No delete endpoint on purpose.
 *   GET  /wp-json/epg/v1/types
 *   GET  /wp-json/epg/v1/games?search=&page=
 *   POST /wp-json/epg/v1/games          { title, type, content, description?, categories?[], access?, timer?, status?, ext_id?, cover_id? }
 *   categories: "Kids > Vocabulary" puts the game in a sub-category; cover_id: a Media Library image id (0 removes it).
 *   POST /wp-json/epg/v1/games/<id>     same fields, only the ones sent are changed
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** "Kids > Vocabulary" for a sub-category. */
function epg_term_path( $t ) {
	$names = array( $t->name );
	$p = $t->parent; $n = 0;
	while ( $p && $n++ < 3 ) { $pt = get_term( $p, 'epg_cat' ); if ( ! $pt || is_wp_error( $pt ) ) break; array_unshift( $names, $pt->name ); $p = $pt->parent; }
	return implode( ' > ', $names );
}

function epg_rest_can() {
	return current_user_can( 'manage_options' );
}

function epg_rest_game( $id ) {
	$m = epg_meta( $id );
	$t = get_the_terms( $id, 'epg_cat' );
	return array(
		'id'         => (int) $id,
		'title'      => get_the_title( $id ),
		'type'       => $m['type'],
		'status'     => get_post_status( $id ),
		'access'     => $m['access'],
		'timer'      => $m['timer'],
		'items'      => (int) get_post_meta( $id, '_epg_count', true ),
		'categories' => is_array( $t ) ? array_map( 'epg_term_path', $t ) : array(),
		'cover'      => (string) get_the_post_thumbnail_url( $id, 'large' ),
		'ext_id'     => $m['ext'],
		'link'       => get_permalink( $id ),
		'date'       => get_post_field( 'post_date', $id ),
	);
}

add_action( 'rest_api_init', function () {
	register_rest_route( 'epg/v1', '/types', array(
		'methods'             => 'GET',
		'permission_callback' => 'epg_rest_can',
		'callback'            => function () {
			return array( 'version' => EPG_VERSION, 'types' => epg_types(), 'formats' => epg_formats() );
		},
	) );

	register_rest_route( 'epg/v1', '/games', array(
		array(
			'methods'             => 'GET',
			'permission_callback' => 'epg_rest_can',
			'callback'            => function ( WP_REST_Request $r ) {
				$q = new WP_Query( array(
					'post_type'      => 'epg_game',
					'post_status'    => array( 'publish', 'draft', 'pending' ),
					'posts_per_page' => 100,
					'paged'          => max( 1, (int) $r->get_param( 'page' ) ),
					's'              => sanitize_text_field( (string) $r->get_param( 'search' ) ),
					'orderby'        => 'date',
					'order'          => 'DESC',
					'fields'         => 'ids',
				) );
				return array( 'total' => (int) $q->found_posts, 'pages' => (int) $q->max_num_pages, 'games' => array_map( 'epg_rest_game', $q->posts ) );
			},
		),
		array(
			'methods'             => 'POST',
			'permission_callback' => 'epg_rest_can',
			'callback'            => function ( WP_REST_Request $r ) {
				$a     = (array) $r->get_json_params();
				$title = isset( $a['title'] ) ? sanitize_text_field( $a['title'] ) : '';
				$type  = isset( $a['type'] ) ? sanitize_key( $a['type'] ) : '';
				if ( $title ) {
					$dupe = get_posts( array( 'post_type' => 'epg_game', 'post_status' => 'any', 'title' => $title, 'fields' => 'ids', 'numberposts' => 5 ) );
					foreach ( $dupe as $d ) {
						if ( get_post_meta( $d, '_epg_type', true ) === $type ) return new WP_Error( 'epg_dupe', 'A ' . $type . ' game with this title already exists (id ' . $d . ').', array( 'status' => 409, 'id' => $d ) );
					}
				}
				$id = epg_save_game( $a );
				if ( is_wp_error( $id ) ) return $id;
				return epg_rest_game( $id );
			},
		),
	) );

	register_rest_route( 'epg/v1', '/games/(?P<id>\d+)', array(
		'methods'             => 'POST',
		'permission_callback' => 'epg_rest_can',
		'callback'            => function ( WP_REST_Request $r ) {
			$id = (int) $r['id'];
			if ( 'epg_game' !== get_post_type( $id ) ) return new WP_Error( 'epg_404', 'Game not found.', array( 'status' => 404 ) );
			$id = epg_save_game( (array) $r->get_json_params(), $id );
			if ( is_wp_error( $id ) ) return $id;
			return epg_rest_game( $id );
		},
	) );
} );
