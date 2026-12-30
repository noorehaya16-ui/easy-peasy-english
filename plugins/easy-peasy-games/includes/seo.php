<?php
/**
 * Google for the games: titles, descriptions and sharing pictures of the category pages, short titles for games,
 * and links between games so that Google (and players) find every one of them.
 *
 * Text written by hand in Yoast always wins. A new category or game gets its text by itself.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** The level of a category ("A1", "B2", "" when unknown), whether it is for kids, and its skill ("Grammar", or "" for a whole level). */
function epg_seo_term_parts( $t ) {
	$top = $t;
	while ( $top->parent ) {
		$up = get_term( $top->parent, 'epg_cat' );
		if ( ! $up || is_wp_error( $up ) ) break;
		$top = $up;
	}
	$name = html_entity_decode( $top->name, ENT_QUOTES, 'UTF-8' );
	return array(
		'level' => preg_match( '/\b(Pre A1|A1|A2|B1|B2|C1|C2)\b/i', $name, $m ) ? $m[1] : '',
		'kids'  => false !== stripos( $name, 'kid' ),
		'skill' => (int) $top->term_id === (int) $t->term_id ? '' : html_entity_decode( $t->name, ENT_QUOTES, 'UTF-8' ),
	);
}

/** array( title, description ) of a category page. */
function epg_seo_term( $t ) {
	static $list = null;
	if ( null === $list ) $list = include EPG_DIR . 'includes/seo-categories.php';
	if ( isset( $list[ $t->slug ] ) ) return $list[ $t->slug ];
	$p     = epg_seo_term_parts( $t );
	$skill = preg_replace( '/\s*\bEnglish\b\s*/i', ' ', $p['skill'] );
	$skill = trim( $skill );
	$what  = trim( ( 'Business' === $skill ? 'Business English' : 'English' . ( $skill ? ' ' . $skill : '' ) ) . ' Games' );
	$lower = 'Business' === $skill ? 'Business English games' : 'English ' . ( $skill ? strtolower( $skill ) . ' ' : '' ) . 'games';
	return array(
		$what . ( $p['kids'] ? ' For Kids' : ' For Adults' ) . ( $p['level'] ? ' (' . $p['level'] . ')' : '' ),
		ucfirst( $lower ) . ( $p['kids'] ? ' for children' : ' for adults' ) . ( $p['level'] ? ' at ' . $p['level'] . ' level' : '' ) . '. Choose a game and practise online on your phone or computer.',
	);
}

function epg_seo_current_term() {
	if ( ! is_tax( 'epg_cat' ) ) return null;
	$t = get_queried_object();
	return $t instanceof WP_Term ? $t : null;
}

/** What was written by hand in Yoast for this category (key: title or desc). */
function epg_seo_own( $t, $key ) {
	$m = get_option( 'wpseo_taxonomy_meta' );
	return is_array( $m ) && ! empty( $m['epg_cat'][ $t->term_id ][ 'wpseo_' . $key ] );
}

function epg_seo_site( $title ) {
	$site = html_entity_decode( get_bloginfo( 'name' ), ENT_QUOTES, 'UTF-8' );
	$full = $title . ' - ' . $site;
	return mb_strlen( $full ) > 65 ? $title : $full;
}

function epg_seo_title( $title ) {
	$t = epg_seo_current_term();
	if ( $t ) {
		if ( epg_seo_own( $t, 'title' ) ) return $title;
		$page = max( 1, (int) get_query_var( 'paged' ) );
		return epg_seo_site( epg_seo_term( $t )[0] . ( $page > 1 ? ' - Page ' . $page : '' ) );
	}
	if ( is_singular( 'epg_game' ) && ! get_post_meta( get_queried_object_id(), '_yoast_wpseo_title', true ) ) {
		return epg_seo_site( html_entity_decode( get_the_title( get_queried_object_id() ), ENT_QUOTES, 'UTF-8' ) );
	}
	return $title;
}
add_filter( 'wpseo_title', 'epg_seo_title', 20 );
add_filter( 'wpseo_opengraph_title', 'epg_seo_title', 20 );

function epg_seo_desc( $desc ) {
	$t = epg_seo_current_term();
	if ( $t ) return epg_seo_own( $t, 'desc' ) ? $desc : epg_seo_term( $t )[1];
	if ( '' === trim( (string) $desc ) && is_singular( 'epg_game' ) ) {
		$d = trim( preg_replace( '/\s+/', ' ', html_entity_decode( wp_strip_all_tags( get_post_field( 'post_content', get_queried_object_id() ) ), ENT_QUOTES, 'UTF-8' ) ) );
		$i = strpos( $d, 'This game helps' );
		return mb_substr( false === $i ? $d : substr( $d, $i ), 0, 155 );
	}
	return $desc;
}
add_filter( 'wpseo_metadesc', 'epg_seo_desc', 20 );
add_filter( 'wpseo_opengraph_desc', function ( $desc ) {
	return epg_seo_current_term() ? epg_seo_desc( $desc ) : $desc;
}, 20 );

/** "Game Category: Grammar" on the page becomes the full name of the category page. */
function epg_seo_heading( $title ) {
	$t = epg_seo_current_term();
	return $t ? esc_html( epg_seo_term( $t )[0] ) : $title;
}
add_filter( 'get_the_archive_title', 'epg_seo_heading', 20 );
add_filter( 'elementor/utils/get_the_archive_title', 'epg_seo_heading', 20 );

/** Sharing picture of a category: the cover of its newest game. */
add_filter( 'wpseo_add_opengraph_additional_images', function ( $images ) {
	$t = epg_seo_current_term();
	if ( ! $t || ! is_object( $images ) || ! method_exists( $images, 'add_image_by_id' ) || ( method_exists( $images, 'has_images' ) && $images->has_images() ) ) return $images;
	$ids = get_posts( array( 'post_type' => 'epg_game', 'post_status' => 'publish', 'numberposts' => 1, 'fields' => 'ids', 'meta_key' => '_thumbnail_id',
		'tax_query' => array( array( 'taxonomy' => 'epg_cat', 'field' => 'term_id', 'terms' => $t->term_id ) ) ) );
	if ( $ids ) $images->add_image_by_id( get_post_thumbnail_id( $ids[0] ) );
	return $images;
}, 10 );

/** Category pages show up to 60 games (they had no second page, so older games were hidden). */
add_action( 'pre_get_posts', function ( $q ) {
	if ( ! is_admin() && $q->is_main_query() && $q->is_tax( 'epg_cat' ) ) $q->set( 'posts_per_page', 60 );
} );

/** Says to Google that a game is a learning exercise, and for which level. */
add_filter( 'wpseo_schema_graph', function ( $graph ) {
	if ( ! is_array( $graph ) || ! is_singular( 'epg_game' ) ) return $graph;
	$id    = get_queried_object_id();
	$terms = get_the_terms( $id, 'epg_cat' );
	$p     = is_array( $terms ) && $terms ? epg_seo_term_parts( $terms[0] ) : array( 'level' => '', 'kids' => false, 'skill' => '' );
	$node  = array(
		'@type'                => array( 'LearningResource', 'Game' ),
		'@id'                  => get_permalink( $id ) . '#game',
		'name'                 => html_entity_decode( get_the_title( $id ), ENT_QUOTES, 'UTF-8' ),
		'url'                  => get_permalink( $id ),
		'inLanguage'           => 'en',
		'learningResourceType' => 'Game',
		'teaches'              => trim( 'English ' . $p['skill'] ),
		'provider'             => array( '@id' => home_url( '/#organization' ) ),
	);
	if ( 'Business English' === $p['skill'] ) $node['teaches'] = 'Business English';
	if ( $p['level'] ) $node['educationalLevel'] = $p['level'];
	$graph[] = $node;
	return $graph;
}, 20 );

/** Up to 4 games of the same category. Every game points to the next ones in the list, so each game is linked from others. */
function epg_related_ids( $id, $t ) {
	$get = function ( $term ) {
		return array_map( 'intval', get_posts( array( 'post_type' => 'epg_game', 'post_status' => 'publish', 'numberposts' => -1, 'fields' => 'ids', 'orderby' => 'ID', 'order' => 'ASC',
			'tax_query' => array( array( 'taxonomy' => 'epg_cat', 'field' => 'term_id', 'terms' => $term ) ) ) ) );
	};
	$out = array();
	foreach ( array_filter( array( (int) $t->term_id, (int) $t->parent ) ) as $term ) {
		$all = $get( $term );
		$i   = array_search( (int) $id, $all, true );
		if ( false === $i ) continue;
		foreach ( array_merge( array_slice( $all, $i + 1 ), array_slice( $all, 0, $i ) ) as $x ) {
			if ( ! in_array( $x, $out, true ) ) $out[] = $x;
			if ( count( $out ) >= 4 ) return $out;
		}
	}
	return $out;
}

function epg_term_link_html( $t ) {
	$url = get_term_link( $t );
	return is_wp_error( $url ) ? '' : '<a class="ezg-chip" href="' . esc_url( $url ) . '">' . esc_html( epg_seo_term( $t )[0] ) . '</a>';
}

/** Under a game: more games of the same kind and links to its category pages. */
add_filter( 'the_content', function ( $content ) {
	if ( ! is_singular( 'epg_game' ) || ! in_the_loop() || ! is_main_query() ) return $content;
	$terms = get_the_terms( get_the_ID(), 'epg_cat' );
	if ( ! is_array( $terms ) || ! $terms ) return $content;
	$t = $terms[0];
	foreach ( $terms as $x ) if ( $x->parent ) { $t = $x; break; }
	$cards = '';
	foreach ( epg_related_ids( get_the_ID(), $t ) as $id ) $cards .= epg_card_html( get_post( $id ) );
	$links = epg_term_link_html( $t );
	if ( $t->parent ) {
		$up = get_term( $t->parent, 'epg_cat' );
		if ( $up && ! is_wp_error( $up ) ) $links .= epg_term_link_html( $up );
	}
	$links .= '<a class="ezg-chip" href="' . esc_url( home_url( '/games/' ) ) . '">All English Games</a>';
	return $content . '<div class="ezg-wrap ezg-more"><h2 class="ezg-more-title">More Games Like This</h2>'
		. ( $cards ? '<div class="ezg-grid">' . $cards . '</div>' : '' ) . '<nav class="ezg-chips" aria-label="More games">' . $links . '</nav></div>';
}, 30 );

/** Under the list of all games: a link to every category page. */
function epg_browse_html( $kids ) {
	if ( empty( $kids[0] ) ) return '';
	$h = '<section class="ezg-browse"><h2 class="ezg-more-title">Find Games By Level</h2>';
	foreach ( $kids[0] as $top ) {
		$h .= '<nav class="ezg-chips" aria-label="' . esc_attr( epg_seo_term( $top )[0] ) . '">' . epg_term_link_html( $top );
		if ( ! empty( $kids[ $top->term_id ] ) ) foreach ( $kids[ $top->term_id ] as $t ) {
			$url = get_term_link( $t );
			if ( ! is_wp_error( $url ) ) $h .= '<a class="ezg-chip" href="' . esc_url( $url ) . '">' . esc_html( $t->name ) . '</a>';
		}
		$h .= '</nav>';
	}
	return $h . '</section>';
}
