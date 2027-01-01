<?php
/**
 * Series: posts in parts, so people follow to see the next one (data/series.json, more parts from a Claude task).
 * Asks: "3 more posts like this good one", "this sentence in English", "new parts". The daily Claude task reads them here,
 * writes the posts and sends them back as drafts. Nothing is published without approval.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

const EPSO_ASKS_MAX = 40; // asks that may wait at one time

/** All series with every part that is written, the first ones and the ones Claude added. */
function epso_series_all() {
	$more = (array) get_option( 'epso_series_more', array() );
	$out  = array();
	foreach ( (array) json_decode( (string) file_get_contents( EPSO_DIR . 'data/series.json' ), true ) as $s ) {
		$s['parts'] = array_merge( $s['parts'], (array) ( $more[ $s['key'] ] ?? array() ) );
		$out[ $s['key'] ] = $s;
	}
	return $out;
}

/** Parts that are already a post: "series|number" => post id. A deleted post can be made again. */
function epso_series_made() {
	$out = array();
	foreach ( get_posts( array( 'post_type' => 'epso_post', 'post_status' => 'publish', 'fields' => 'ids', 'posts_per_page' => -1, 'meta_key' => '_epso_part' ) ) as $id ) $out[ get_post_meta( $id, '_epso_part', true ) ] = $id;
	return $out;
}

function epso_asks() { return array_values( (array) get_option( 'epso_asks', array() ) ); }

function epso_grow_view() {
	$made = epso_series_made();
	$list = array();
	foreach ( epso_series_all() as $key => $s ) {
		$parts = array();
		foreach ( $s['parts'] as $i => $p ) {
			$id      = $made[ $key . '|' . ( $i + 1 ) ] ?? 0;
			$parts[] = array( 'no' => $i + 1, 'title' => $p['title'], 'kind' => $p['kind'], 'caption' => $p['caption'], 'slides' => $p['slides'], 'post' => $id, 'state' => $id ? get_post_meta( $id, '_epso_state', true ) : '' );
		}
		$list[] = array( 'key' => $key, 'name' => $s['name'], 'about' => $s['about'], 'parts' => $parts );
	}
	return array( 'series' => $list, 'asks' => epso_asks() );
}
function epso_r_grow() { return epso_grow_view(); }

/** The next part that is not a post yet becomes a draft with the next free day. */
function epso_r_grow_next( $req ) {
	$key = (string) ( epso_body( $req )['series'] ?? '' );
	$s   = epso_series_all()[ $key ] ?? null;
	if ( ! $s ) return new WP_Error( 'epso_bad', 'Choose a series.', array( 'status' => 400 ) );
	$made = epso_series_made();
	foreach ( $s['parts'] as $i => $p ) {
		if ( isset( $made[ $key . '|' . ( $i + 1 ) ] ) ) continue;
		$slots = epso_free_slots( 60 );
		if ( ! $slots ) return new WP_Error( 'epso_full', 'There is no free day in the next 60 days.', array( 'status' => 409 ) );
		unset( $p['series'] ); // that word belongs to the day counter of Auto Pilot
		$new = epso_store_written( array( $p ), 'series', $slots );
		if ( is_wp_error( $new ) ) return $new;
		update_post_meta( $new[0]['id'], '_epso_part', $key . '|' . ( $i + 1 ) );
		return array( 'grow' => epso_grow_view(), 'post' => $new[0] );
	}
	return new WP_Error( 'epso_none', 'Every part is used. Ask Claude for new parts.', array( 'status' => 409 ) );
}

function epso_r_grow_ask( $req ) {
	$b    = epso_body( $req );
	$asks = epso_asks();
	$type = $b['type'] ?? '';
	$new  = array( 'type' => $type );
	if ( 'series' === $type ) {
		if ( ! isset( epso_series_all()[ $b['series'] ?? '' ] ) ) return new WP_Error( 'epso_bad', 'Choose a series.', array( 'status' => 400 ) );
		$new['series'] = $b['series'];
	} elseif ( 'hit' === $type ) {
		$p = epso_get( (int) ( $b['post'] ?? 0 ) );
		if ( ! $p || ! in_array( $p['state'], array( 'published', 'partly' ), true ) ) return new WP_Error( 'epso_bad', 'Choose a published post.', array( 'status' => 400 ) );
		$new += array( 'post' => $p['id'], 'text' => $p['title'] );
	} elseif ( 'sentence' === $type ) {
		// Only the words are kept, never who wrote them.
		$text = is_string( $b['text'] ?? null ) ? trim( mb_substr( sanitize_text_field( $b['text'] ), 0, 200 ) ) : '';
		if ( mb_strlen( $text ) < 3 ) return new WP_Error( 'epso_bad', 'Write the sentence first.', array( 'status' => 400 ) );
		$new['text'] = $text;
	} else return new WP_Error( 'epso_bad', 'This is not possible.', array( 'status' => 400 ) );
	foreach ( $asks as $a ) if ( array_intersect_key( $a, $new ) == $new ) return new WP_Error( 'epso_again', 'This is already on the list.', array( 'status' => 409 ) );
	if ( count( $asks ) >= EPSO_ASKS_MAX ) return new WP_Error( 'epso_full', 'The list is full. Wait until Claude has written these.', array( 'status' => 409 ) );
	$no = (int) get_option( 'epso_asks_no', 0 ) + 1;
	update_option( 'epso_asks_no', $no, false );
	$asks[] = $new + array( 'id' => $no, 'at' => time() );
	update_option( 'epso_asks', $asks, false );
	return epso_grow_view();
}

function epso_asks_drop( $ids ) {
	update_option( 'epso_asks', array_values( array_filter( epso_asks(), function ( $a ) use ( $ids ) { return ! in_array( $a['id'], $ids, true ); } ) ), false );
}
function epso_r_grow_drop( $req ) { epso_asks_drop( array( (int) $req['id'] ) ); return epso_grow_view(); }

/** Everything the Claude task needs to write what was asked for. */
function epso_r_grow_work() {
	$all  = epso_series_all();
	$asks = array();
	foreach ( epso_asks() as $a ) {
		if ( 'series' === $a['type'] ) $a += array( 'name' => $all[ $a['series'] ]['name'] ?? '', 'about' => $all[ $a['series'] ]['about'] ?? '', 'next_part' => count( $all[ $a['series'] ]['parts'] ?? array() ) + 1, 'used' => wp_list_pluck( $all[ $a['series'] ]['parts'] ?? array(), 'title' ), 'example' => $all[ $a['series'] ]['parts'][0] ?? $all['ammi']['parts'][0] );
		if ( 'hit' === $a['type'] ) {
			$p = epso_get( $a['post'] );
			if ( ! $p ) continue;
			$n = array();
			foreach ( epso_scored() as $x ) if ( $x['id'] === $p['id'] ) $n = array_intersect_key( $x, array_flip( array( 'seen', 'likes', 'comments', 'saves', 'shares' ) ) );
			$a['original'] = array( 'title' => $p['title'], 'kind' => $p['kind'], 'caption' => $p['caption'], 'card' => $p['card'], 'slides' => $p['slides'], 'numbers' => $n );
		}
		$asks[] = $a;
	}
	$recent = get_posts( array( 'post_type' => 'epso_post', 'post_status' => array( 'publish', 'trash' ), 'posts_per_page' => 90 ) );
	return array( 'asks' => $asks, 'rules' => epso_ai_rules(), 'used_titles' => wp_list_pluck( $recent, 'post_title' ) );
}

/** The task sends back what it wrote: {"asks":[ids],"posts":[...]}. Parts go to the series, other posts wait on Approve. */
function epso_r_grow_done( $req ) {
	$b     = epso_body( $req );
	$ids   = array_map( 'intval', (array) ( $b['asks'] ?? array() ) );
	$asks  = array_values( array_filter( epso_asks(), function ( $a ) use ( $ids ) { return in_array( $a['id'], $ids, true ); } ) );
	$types = array_unique( wp_list_pluck( $asks, 'type' ) );
	if ( ! $ids || count( $asks ) !== count( array_unique( $ids ) ) ) return new WP_Error( 'epso_gone', 'These asks are not on the list any more.', array( 'status' => 409 ) );
	if ( count( $types ) > 1 || ( 'sentence' !== $types[0] && count( $asks ) > 1 ) ) return new WP_Error( 'epso_bad', 'Only sentences can be answered together.', array( 'status' => 400 ) );
	$posts = array_values( (array) ( $b['posts'] ?? array() ) );
	if ( ! $posts || count( $posts ) > 10 ) return new WP_Error( 'epso_bad', 'Send 1 to 10 posts.', array( 'status' => 400 ) );
	// Everything is checked first, so a bad post never leaves half of them behind.
	foreach ( $posts as $i => $x ) {
		$ok = is_array( $x );
		foreach ( array( 'title', 'headline', 'caption' ) as $k ) $ok = $ok && is_string( $x[ $k ] ?? null ) && '' !== trim( $x[ $k ] );
		$kind = $ok ? ( $x['kind'] ?? '' ) : '';
		$ok   = $ok && in_array( $kind, array( 'picture', 'carousel', 'reel' ), true ) && ( 'picture' !== $kind || 'series' !== $types[0] );
		if ( $ok && 'picture' !== $kind ) {
			$ok = is_array( $x['slides'] ?? null ) && count( $x['slides'] ) >= 3 && count( $x['slides'] ) <= 10;
			if ( $ok ) foreach ( $x['slides'] as $s ) $ok = $ok && is_array( $s ) && is_string( $s['headline'] ?? null ) && '' !== trim( $s['headline'] );
		}
		if ( ! $ok ) return new WP_Error( 'epso_bad', 'Post ' . ( $i + 1 ) . ' needs kind, title, headline, caption and 3 to 10 slides with headlines.', array( 'status' => 400 ) );
	}
	if ( 'series' === $types[0] ) {
		$keep = array_flip( array( 'kind', 'title', 'headline', 'caption', 'caption_ig', 'hashtags', 'yt_title', 'yt_tags', 'slides' ) );
		$more = (array) get_option( 'epso_series_more', array() );
		foreach ( $posts as $x ) {
			$x = array_intersect_key( $x, $keep );
			foreach ( array( 'title', 'headline' ) as $k ) $x[ $k ] = sanitize_text_field( $x[ $k ] );
			$x['caption'] = sanitize_textarea_field( $x['caption'] );
			$x['slides']  = array_map( 'epso_clean_card', $x['slides'] );
			$more[ $asks[0]['series'] ][] = $x;
		}
		update_option( 'epso_series_more', $more, false );
		epso_asks_drop( $ids );
		return array( 'parts' => count( $posts ) );
	}
	$slots = epso_free_slots( 60 );
	if ( count( $slots ) < count( $posts ) ) return new WP_Error( 'epso_full', 'There are not enough free days.', array( 'status' => 409 ) );
	foreach ( $posts as &$x ) unset( $x['series'] );
	unset( $x );
	$made = epso_store_written( $posts, 'grow', $slots );
	if ( is_wp_error( $made ) ) return $made;
	epso_asks_drop( $ids );
	return $made;
}
