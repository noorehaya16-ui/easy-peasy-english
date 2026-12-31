<?php
/**
 * Game post type, categories, settings and the one shared "save a game" function
 * used by both the admin editor and the REST API.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epg_register_content() {
	register_post_type( 'epg_game', array(
		'labels'          => array(
			'name' => 'Games', 'singular_name' => 'Game', 'add_new' => 'Add Game', 'add_new_item' => 'Add New Game',
			'edit_item' => 'Edit Game', 'all_items' => 'All Games', 'search_items' => 'Search Games', 'not_found' => 'No games yet.',
			'menu_name' => 'Games',
		),
		'public'          => true,
		'show_in_rest'    => false,
		'has_archive'     => false,
		'menu_icon'       => 'dashicons-games',
		'menu_position'   => 26,
		'supports'        => array( 'title', 'editor', 'thumbnail', 'excerpt' ),
		'rewrite'         => array( 'slug' => apply_filters( 'epg_slug', 'game' ), 'with_front' => false ),
		'capability_type' => 'post',
	) );
	register_taxonomy( 'epg_cat', 'epg_game', array(
		'labels'            => array( 'name' => 'Game Categories', 'singular_name' => 'Game Category', 'menu_name' => 'Categories' ),
		'public'            => true,
		'hierarchical'      => true,
		'show_admin_column' => true,
		'show_in_rest'      => false,
		'rewrite'           => array( 'slug' => 'game-category', 'with_front' => false ),
	) );
}
add_action( 'init', 'epg_register_content' );

function epg_settings() {
	return wp_parse_args( (array) get_option( 'epg_settings', array() ), array(
		'color'       => '#682872',
		'color2'      => '#bc3265',
		'login_url'   => '',
		'members_msg' => 'This game is for members. Please log in to play.',
		'credit'      => '',
		'signup'      => 'yes',
		'premium_url' => home_url( '/enroll/' ),
		'premium_msg' => 'More levels are for our course students. Join an Easy Peasy English course to open every level.',
	) );
}

function epg_meta( $id ) {
	$type = get_post_meta( $id, '_epg_type', true );
	return array(
		'type'    => $type ? $type : 'quiz',
		'content' => (string) get_post_meta( $id, '_epg_content', true ),
		'access'  => 'members' === get_post_meta( $id, '_epg_access', true ) ? 'members' : 'public',
		'timer'   => (int) get_post_meta( $id, '_epg_timer', true ),
		'ext'     => (string) get_post_meta( $id, '_epg_ext', true ),
	);
}

/**
 * Create ( $id = 0 ) or update a game.
 * $a keys: title, type, content, description, categories (array of names), access, timer, status, ext_id.
 * Returns the post ID or WP_Error. Content that does not make a playable game is refused.
 */
function epg_save_game( $a, $id = 0 ) {
	$types = epg_types();
	$cur   = $id ? epg_meta( $id ) : null;
	$type  = isset( $a['type'] ) ? sanitize_key( $a['type'] ) : ( $cur ? $cur['type'] : '' );
	if ( ! isset( $types[ $type ] ) ) return new WP_Error( 'epg_type', 'Unknown game type. Use one of: ' . implode( ', ', array_keys( $types ) ), array( 'status' => 400 ) );

	$content = isset( $a['content'] ) ? str_replace( array( "\r\n", "\r" ), "\n", (string) $a['content'] ) : ( $cur ? $cur['content'] : '' );
	$content = wp_check_invalid_utf8( $content );
	$parsed  = epg_parse( $type, $content );
	if ( ! $parsed['ok'] ) return new WP_Error( 'epg_content', 'The game content is not right: ' . implode( ' ', array_slice( $parsed['errors'], 0, 5 ) ), array( 'status' => 400 ) );

	$post = array( 'post_type' => 'epg_game' );
	if ( isset( $a['title'] ) ) {
		$post['post_title'] = sanitize_text_field( $a['title'] );
		if ( '' === $post['post_title'] ) return new WP_Error( 'epg_title', 'A title is needed.', array( 'status' => 400 ) );
	} elseif ( ! $id ) {
		return new WP_Error( 'epg_title', 'A title is needed.', array( 'status' => 400 ) );
	}
	if ( isset( $a['description'] ) ) $post['post_content'] = wp_kses_post( $a['description'] );
	if ( isset( $a['status'] ) ) $post['post_status'] = in_array( $a['status'], array( 'publish', 'draft', 'pending' ), true ) ? $a['status'] : 'draft';
	elseif ( ! $id ) $post['post_status'] = 'draft';

	if ( $id ) {
		$post['ID'] = $id;
		$r = wp_update_post( wp_slash( $post ), true );
	} else {
		$r = wp_insert_post( wp_slash( $post ), true );
	}
	if ( is_wp_error( $r ) ) return $r;
	$id = (int) $r;

	update_post_meta( $id, '_epg_type', $type );
	update_post_meta( $id, '_epg_content', wp_slash( $content ) );
	update_post_meta( $id, '_epg_count', count( $parsed['items'] ) );
	if ( isset( $a['access'] ) ) update_post_meta( $id, '_epg_access', 'members' === $a['access'] ? 'members' : 'public' );
	if ( isset( $a['timer'] ) ) update_post_meta( $id, '_epg_timer', max( 0, min( 600, (int) $a['timer'] ) ) );
	if ( ! empty( $a['ext_id'] ) ) update_post_meta( $id, '_epg_ext', substr( sanitize_key( $a['ext_id'] ), 0, 40 ) );
	if ( isset( $a['categories'] ) && is_array( $a['categories'] ) ) {
		$term_ids = array();
		foreach ( array_slice( $a['categories'], 0, 6 ) as $name ) {
			/* "Kids > Vocabulary" puts the game in a sub-category. */
			$parent = 0;
			foreach ( array_slice( explode( '>', (string) $name ), 0, 3 ) as $part ) {
				$part = sanitize_text_field( $part );
				if ( '' === $part ) continue;
				$t = term_exists( $part, 'epg_cat', $parent );
				if ( ! $t ) $t = wp_insert_term( $part, 'epg_cat', array( 'parent' => $parent ) );
				if ( is_wp_error( $t ) ) { $parent = -1; break; }
				$parent = (int) ( is_array( $t ) ? $t['term_id'] : $t );
			}
			if ( $parent > 0 ) $term_ids[] = $parent;
		}
		wp_set_object_terms( $id, $term_ids, 'epg_cat' );
	}
	if ( isset( $a['cover_id'] ) ) {
		$cid = (int) $a['cover_id'];
		if ( $cid && wp_attachment_is_image( $cid ) ) set_post_thumbnail( $id, $cid );
		elseif ( ! $cid ) delete_post_thumbnail( $id );
	}
	do_action( 'epg_game_saved', $id );
	return $id;
}

/** Data handed to the player script. */
function epg_game_payload( $id ) {
	$m      = epg_meta( $id );
	$types  = epg_types();
	$parsed = epg_parse( $m['type'], $m['content'] );
	return array(
		'id'     => (int) $id,
		'title'  => get_the_title( $id ),
		'type'   => $m['type'],
		'label'  => $types[ $m['type'] ]['label'],
		'icon'   => epg_icon( $m['type'], 56 ),
		'cover'  => (string) get_the_post_thumbnail_url( $id, 'large' ),
		'how'    => $types[ $m['type'] ]['how'],
		'scored' => $types[ $m['type'] ]['scored'],
		'timer'  => $m['timer'],
		'items'  => $parsed['items'],
	);
}

/** What the browser gets for this player: only the levels this player may open. */
function epg_player_payload( $id ) {
	$d      = epg_game_payload( $id );
	$types  = epg_types();
	$format = $types[ $d['type'] ]['format'];
	$s      = epg_settings();
	$tier   = epg_tier();
	$levels = epg_levels( $format, $d['items'] );
	$d['how_ur']  = isset( $types[ $d['type'] ]['how_ur'] ) ? $types[ $d['type'] ]['how_ur'] : '';
	$d['tier']    = $tier;
	$d['word']    = epg_item_word( $format );
	$d['premium'] = array(
		'url'   => $s['premium_url'],
		'msg'   => $s['premium_msg'],
		'trial' => (string) apply_filters( 'epg_trial_url', 'https://wa.me/923162138218?text=' . rawurlencode( 'Assalam o Alaikum! I would like to book a trial class.' ) ),
		'login' => is_user_logged_in() ? '' : ( $s['login_url'] ? $s['login_url'] : wp_login_url( get_permalink( $id ) ) ),
	);
	$d['levels']  = array();
	foreach ( $levels as $i => $lv ) {
		$open = 'paid' === $tier || 0 === $i;
		if ( 'guest' === $tier && 'yes' === $s['signup'] ) $open = false;
		$d['levels'][] = array( 'n' => epg_level_size( $format, $lv ), 'open' => $open, 'items' => $open ? $lv : array() );
	}
	$d['items']  = array();
	$d['signup'] = 'guest' === $tier && 'yes' === $s['signup'];
	if ( $d['signup'] ) {
		$d['rest']  = esc_url_raw( rest_url( 'epg/v1/' ) );
		$d['login'] = $s['login_url'] ? $s['login_url'] : wp_login_url( get_permalink( $id ) );
	} elseif ( is_user_logged_in() ) {
		$d['rest']  = esc_url_raw( rest_url( 'epg/v1/' ) );
		$d['nonce'] = wp_create_nonce( 'wp_rest' );
	}
	return $d;
}
