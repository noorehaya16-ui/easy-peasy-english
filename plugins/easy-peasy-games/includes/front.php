<?php
/**
 * Public side: the player, [epg_game id=""] and the [epg_games] gallery.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epg_enqueue() {
	wp_enqueue_style( 'ezg-games', EPG_URL . 'assets/games.css', array(), EPG_VERSION );
	wp_enqueue_script( 'ezg-core', EPG_URL . 'assets/games-core.js', array(), EPG_VERSION, true );
	wp_enqueue_script( 'ezg-engines', EPG_URL . 'assets/games-engines.js', array( 'ezg-core' ), EPG_VERSION, true );
	wp_enqueue_script( 'ezg-engines2', EPG_URL . 'assets/games-words.js', array( 'ezg-core' ), EPG_VERSION, true );
	$s = epg_settings();
	// The old default violet and pink become the brand plum and rose (1.3.0).
	$c1 = strtolower( (string) sanitize_hex_color( $s['color'] ) );  if ( '' === $c1 || '#6c2bd9' === $c1 ) $c1 = '#682872';
	$c2 = strtolower( (string) sanitize_hex_color( $s['color2'] ) ); if ( '' === $c2 || '#ec4899' === $c2 ) $c2 = '#bc3265';
	wp_add_inline_style( 'ezg-games', '.ezg-wrap{--ezg-c1:' . $c1 . ';--ezg-c2:' . $c2 . '}' );
}

function epg_render_player( $id ) {
	$p = get_post( $id );
	if ( ! $p || 'epg_game' !== $p->post_type ) return '';
	if ( 'publish' !== $p->post_status && ! current_user_can( 'edit_post', $id ) ) return '';
	$m = epg_meta( $id );
	$s = epg_settings();
	epg_enqueue();
	if ( 'members' === $m['access'] && ! is_user_logged_in() ) {
		$login = $s['login_url'] ? $s['login_url'] : wp_login_url( get_permalink( $id ) );
		return '<div class="ezg-wrap"><div class="ezg-locked"><div class="ezg-lock-icon">' . epg_icon( 'lock', 40 ) . '</div><p>' . esc_html( $s['members_msg'] ) . '</p>'
			. '<a class="ezg-btn ezg-btn-main" href="' . esc_url( $login ) . '">Log in</a></div></div>';
	}
	$check = epg_parse( $m['type'], $m['content'] );
	if ( ! $check['items'] ) return '<div class="ezg-wrap"><p>This game is not ready yet.</p></div>';
	$data = epg_player_payload( $id );
	/* Urdu instructions and reasons need an Urdu font. */
	wp_enqueue_style( 'epg-urdu-font', 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu&display=swap', array(), null );
	$json = wp_json_encode( $data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE );
	$credit = $s['credit'] ? '<div class="ezg-credit">' . esc_html( $s['credit'] ) . '</div>' : '';
	return '<div class="ezg-wrap"><div class="ezg-game" data-epg><noscript>Please turn on JavaScript to play this game.</noscript>'
		. '<script type="application/json" class="ezg-data">' . $json . '</script></div>' . $credit . '</div>';
}

add_shortcode( 'epg_game', function ( $atts ) {
	$atts = shortcode_atts( array( 'id' => 0 ), $atts, 'epg_game' );
	return epg_render_player( (int) $atts['id'] );
} );

/* The game's own page shows the player under its description. */
add_filter( 'the_content', function ( $content ) {
	if ( ! is_singular( 'epg_game' ) || ! in_the_loop() || ! is_main_query() ) return $content;
	return $content . epg_render_player( get_the_ID() );
}, 20 );

/** Games in a category and all its sub-categories. */
function epg_cat_total( $kids, $t ) {
	$n = (int) $t->count;
	if ( ! empty( $kids[ (int) $t->term_id ] ) ) foreach ( $kids[ (int) $t->term_id ] as $c ) $n += epg_cat_total( $kids, $c );
	return $n;
}

/** Sort key: Kids before Adults, then CEFR level (Pre A1, A1, A2, B1, B2, C1), then skill, then name. */
function epg_cat_rank( $name ) {
	$n   = strtolower( $name );
	$aud = false !== strpos( $n, 'kid' ) ? 0 : ( false !== strpos( $n, 'adult' ) ? 1 : 2 );
	$lvl = 9;
	if ( false !== strpos( $n, 'pre a1' ) ) $lvl = 0;
	else foreach ( array( 'a1' => 1, 'a2' => 2, 'b1' => 3, 'b2' => 4, 'c1' => 5, 'c2' => 6 ) as $k => $v ) { if ( preg_match( '/\b' . $k . '\b/', $n ) ) { $lvl = $v; break; } }
	$sk = 9;
	foreach ( array( 'phonics' => 0, 'vocabulary' => 1, 'grammar' => 2, 'reading' => 3, 'listening' => 4, 'speaking' => 5, 'writing' => 6, 'business' => 7 ) as $k => $v ) { if ( false !== strpos( $n, $k ) ) { $sk = $v; break; } }
	return sprintf( '%d-%d-%d-%s', $aud, $lvl, $sk, $n );
}

/** Groups terms by parent, leaves out empty ones and puts them in a sensible order. */
function epg_cat_tree( $terms ) {
	$kids = array();
	foreach ( $terms as $t ) $kids[ (int) $t->parent ][] = $t;
	$out = array();
	foreach ( $kids as $p => $list ) {
		$list = array_values( array_filter( $list, function ( $t ) use ( $kids ) { return epg_cat_total( $kids, $t ) > 0; } ) );
		usort( $list, function ( $a, $b ) { return strcmp( epg_cat_rank( $a->name ), epg_cat_rank( $b->name ) ); } );
		if ( $list ) $out[ $p ] = $list;
	}
	return $out;
}

function epg_cat_options( $kids, $parent, $sel, $depth ) {
	$h = '';
	if ( empty( $kids[ $parent ] ) || $depth > 3 ) return $h;
	foreach ( $kids[ $parent ] as $t ) {
		$h .= '<option value="' . esc_attr( $t->slug ) . '"' . selected( $sel, $t->slug, false ) . '>' . str_repeat( '&nbsp;&nbsp;&nbsp;', $depth ) . esc_html( $t->name ) . '</option>';
		$h .= epg_cat_options( $kids, (int) $t->term_id, $sel, $depth + 1 );
	}
	return $h;
}

function epg_card_html( $p ) {
	$m     = epg_meta( $p->ID );
	$types = epg_types();
	$t     = isset( $types[ $m['type'] ] ) ? $types[ $m['type'] ] : $types['quiz'];
	$terms = get_the_terms( $p->ID, 'epg_cat' );
	$cats  = is_array( $terms ) ? array_map( function ( $x ) { return function_exists( 'epg_term_path' ) ? str_replace( ' > ', ' · ', epg_term_path( $x ) ) : $x->name; }, $terms ) : array();
	$nlv   = count( epg_levels( $t['format'], epg_parse( $m['type'], $m['content'] )['items'] ) );
	$lock  = $nlv > 1 ? '<span class="ezg-card-lock"><span class="ezg-card-free">Level 1 Free</span><span class="ezg-card-prem">' . epg_icon( 'crown', 13 ) . ' ' . ( $nlv - 1 ) . ' Premium ' . ( $nlv > 2 ? 'Levels' : 'Level' ) . '</span></span>' : '';
	$thumb = get_the_post_thumbnail( $p->ID, 'medium', array( 'class' => 'ezg-card-img', 'loading' => 'lazy', 'alt' => '' ) );
	if ( ! $thumb ) $thumb = '<div class="ezg-card-img ezg-card-icon" aria-hidden="true">' . epg_icon( $m['type'], 56 ) . '</div>';
	else $thumb = '<span class="ezg-card-media">' . $thumb . '</span>';
	return '<a class="ezg-card" href="' . esc_url( get_permalink( $p ) ) . '">' . $thumb
		. '<span class="ezg-card-body"><span class="ezg-card-type">' . epg_icon( $m['type'], 16 ) . esc_html( $t['label'] ) . ( 'members' === $m['access'] ? ' · Members' : '' ) . '</span>'
		. '<strong class="ezg-card-title">' . esc_html( get_the_title( $p ) ) . '</strong>'
		. ( $cats ? '<span class="ezg-card-cat">' . esc_html( implode( ', ', $cats ) ) . '</span>' : '' )
		. $lock . '</span></a>';
}

/** The flashcards page (its own page outside the game list) shown like a game. */
function epg_flashcards_url() { return (string) apply_filters( 'epg_flashcards_url', home_url( '/flashcards/' ) ); }

function epg_flashcards_card() {
	$pics = '';
	foreach ( array( 'dog', 'apple', 'cat' ) as $p ) $pics .= '<img src="' . esc_url( EPG_URL . 'assets/pics/' . $p . '.webp' ) . '" alt="" loading="lazy">';
	return '<a class="ezg-card" href="' . esc_url( epg_flashcards_url() ) . '"><span class="ezg-card-media ezg-card-pics" aria-hidden="true">' . $pics . '</span>'
		. '<span class="ezg-card-body"><span class="ezg-card-type">' . epg_icon( 'flashcards', 16 ) . 'Flash Cards</span><strong class="ezg-card-title">Picture Flashcards for Kids</strong>'
		. '<span class="ezg-card-cat">Animals, Fruits, Colors, Body</span></span></a>';
}

add_shortcode( 'epg_games', function ( $atts ) {
	$atts = shortcode_atts( array( 'category' => '', 'type' => '', 'per_page' => 12, 'filters' => 'yes' ), $atts, 'epg_games' );
	epg_enqueue();
	$types = epg_types();
	$fcat  = isset( $_GET['epg_cat'] ) ? sanitize_title( wp_unslash( $_GET['epg_cat'] ) ) : sanitize_title( $atts['category'] );
	$ftype = isset( $_GET['epg_type'] ) ? sanitize_key( wp_unslash( $_GET['epg_type'] ) ) : sanitize_key( $atts['type'] );
	$fs    = isset( $_GET['epg_s'] ) ? sanitize_text_field( wp_unslash( $_GET['epg_s'] ) ) : '';
	$page  = isset( $_GET['epg_p'] ) ? max( 1, (int) $_GET['epg_p'] ) : 1;
	$per   = max( 1, min( 48, (int) $atts['per_page'] ) );
	$for   = isset( $_GET['epg_for'] ) && in_array( $_GET['epg_for'], array( 'kids', 'adults' ), true ) ? $_GET['epg_for'] : '';
	$terms = get_terms( array( 'taxonomy' => 'epg_cat', 'hide_empty' => false, 'orderby' => 'name' ) );
	$kids  = $terms && ! is_wp_error( $terms ) ? epg_cat_tree( $terms ) : array();
	/* A chosen level also says whether we are in Kids or Adults. */
	$group = function ( $t ) { return array( 'kids', 'adults', '' )[ (int) epg_cat_rank( $t->name )[0] ]; };
	$tops  = isset( $kids[0] ) ? $kids[0] : array();
	if ( $fcat ) {
		$ft = get_term_by( 'slug', $fcat, 'epg_cat' );
		while ( $ft && $ft->parent ) $ft = get_term( $ft->parent, 'epg_cat' );
		$for = $ft && ! is_wp_error( $ft ) ? $group( $ft ) : '';
	}
	if ( $for ) $tops = array_values( array_filter( $tops, function ( $t ) use ( $group, $for ) { return $group( $t ) === $for; } ) );

	$q = array( 'post_type' => 'epg_game', 'post_status' => 'publish', 'posts_per_page' => $per, 'paged' => $page, 'orderby' => 'date', 'order' => 'DESC' );
	if ( $fs ) $q['s'] = $fs;
	if ( $ftype && isset( $types[ $ftype ] ) ) $q['meta_query'] = array( array( 'key' => '_epg_type', 'value' => $ftype ) );
	if ( $fcat ) $q['tax_query'] = array( array( 'taxonomy' => 'epg_cat', 'field' => 'slug', 'terms' => $fcat ) );
	elseif ( $for ) $q['tax_query'] = array( array( 'taxonomy' => 'epg_cat', 'field' => 'term_id', 'terms' => $tops ? wp_list_pluck( $tops, 'term_id' ) : array( 0 ) ) );
	$query = new WP_Query( $q );

	$h = '<div class="ezg-wrap ezg-gallery">';
	if ( 'no' !== $atts['filters'] ) {
		$clean = remove_query_arg( array( 'epg_p', 'epg_cat', 'epg_for', 'epg_type', 'epg_s', 'play', 'epg_mail' ) );
		$h .= '<nav class="ezg-tabs" aria-label="Kinds of games">';
		foreach ( array( '' => 'All Games', 'kids' => 'Kids Games', 'adults' => 'Adults Games' ) as $k => $l ) {
			$h .= '<a class="ezg-tab' . ( $for === $k ? ' is-on' : '' ) . '" href="' . esc_url( $k ? add_query_arg( 'epg_for', $k, $clean ) : $clean ) . '"' . ( $for === $k ? ' aria-current="true"' : '' ) . '>' . $l . '</a>';
		}
		$h .= '<a class="ezg-tab" href="' . esc_url( epg_flashcards_url() ) . '">Flashcards</a></nav>';
		$h .= '<form class="ezg-filters" method="get">';
		foreach ( $_GET as $k => $v ) {
			if ( in_array( $k, array( 'epg_cat', 'epg_type', 'epg_s', 'epg_p' ), true ) || ! is_string( $v ) ) continue;
			$h .= '<input type="hidden" name="' . esc_attr( sanitize_key( $k ) ) . '" value="' . esc_attr( wp_unslash( $v ) ) . '">';
		}
		$h .= '<input type="search" name="epg_s" placeholder="Search games…" value="' . esc_attr( $fs ) . '" aria-label="Search games">';
		$h .= '<select name="epg_type" aria-label="Game type"><option value="">All game types</option>';
		foreach ( $types as $k => $t ) $h .= '<option value="' . esc_attr( $k ) . '"' . selected( $ftype, $k, false ) . '>' . esc_html( $t['label'] ) . '</option>';
		$h .= '</select>';
		if ( $tops ) {
			$show = $kids; $show[0] = $tops;
			$h .= '<select name="epg_cat" aria-label="Category"><option value="">All categories</option>';
			$h .= epg_cat_options( $show, 0, $fcat, 0 );
			$h .= '</select>';
		}
		$h .= '<button type="submit" class="ezg-btn ezg-btn-main">Find</button></form>';
		/* Quick groups: main categories, then the sub-categories of the chosen one. */
		if ( $tops ) {
			$cur    = $fcat ? get_term_by( 'slug', $fcat, 'epg_cat' ) : null;
			$top    = $cur ? ( $cur->parent ? (int) $cur->parent : (int) $cur->term_id ) : 0;
			$link   = function ( $slug ) use ( $for ) { return esc_url( remove_query_arg( 'epg_p', $slug ? add_query_arg( 'epg_cat', $slug ) : ( $for ? add_query_arg( 'epg_for', $for, remove_query_arg( 'epg_cat' ) ) : remove_query_arg( 'epg_cat' ) ) ) ); };
			$h .= '<nav class="ezg-chips" aria-label="Game groups"><a class="ezg-chip' . ( $fcat ? '' : ' is-on' ) . '" href="' . $link( '' ) . '">All Levels</a>';
			foreach ( $tops as $t ) {
				if ( ! $t->count && empty( $kids[ $t->term_id ] ) ) continue;
				$h .= '<a class="ezg-chip' . ( $top === (int) $t->term_id ? ' is-on' : '' ) . '" href="' . $link( $t->slug ) . '">' . esc_html( $t->name ) . '</a>';
			}
			$h .= '</nav>';
			if ( $top && ! empty( $kids[ $top ] ) ) {
				$h .= '<nav class="ezg-chips ezg-subchips" aria-label="Sub-groups">';
				foreach ( $kids[ $top ] as $t ) $h .= '<a class="ezg-chip' . ( $cur && (int) $cur->term_id === (int) $t->term_id ? ' is-on' : '' ) . '" href="' . $link( $t->slug ) . '">' . esc_html( $t->name ) . '</a>';
				$h .= '</nav>';
			}
		}
	}
	$fc = 1 === $page && ! $fcat && 'adults' !== $for && ( ! $ftype || 'flashcards' === $ftype ) && ( ! $fs || false !== stripos( 'picture flashcards flash cards for kids', trim( $fs ) ) )
		&& ! $atts['category'] && ( ! $atts['type'] || 'flashcards' === $atts['type'] ) && 'no' !== $atts['filters'];
	if ( $query->have_posts() || $fc ) {
		$h .= '<div class="ezg-grid">' . ( $fc ? epg_flashcards_card() : '' );
		foreach ( $query->posts as $p ) $h .= epg_card_html( $p );
		$h .= '</div>';
	} else {
		$h .= '<p class="ezg-empty">No games found.</p>';
	}
	if ( $query->max_num_pages > 1 ) {
		$h .= '<nav class="ezg-pages">';
		for ( $i = 1; $i <= $query->max_num_pages; $i++ ) {
			$h .= $i === $page ? '<span class="ezg-cur">' . $i . '</span>' : '<a href="' . esc_url( add_query_arg( 'epg_p', $i ) ) . '">' . $i . '</a>';
		}
		$h .= '</nav>';
	}
	/* The whole list (not a search or one category): links to every category page. */
	if ( 'no' !== $atts['filters'] && ! $atts['category'] && ! $fcat && ! $fs && ! $ftype ) $h .= epg_browse_html( $kids );
	return $h . '</div>';
} );
