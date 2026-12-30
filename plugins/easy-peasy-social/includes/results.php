<?php
/** Numbers from Facebook, Instagram and YouTube, and what the school can learn from them. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epso_stats( $id ) {
	$s = json_decode( (string) get_post_meta( $id, '_epso_stats', true ), true );
	return is_array( $s ) ? $s : array();
}

/** A few posts at a time: new posts every 6 hours, older ones once a day, for 60 days. */
function epso_stats_tick( $max = 4 ) {
	if ( epso_yt_on() || ( epso_account() && ! get_option( 'epso_reconnect' ) ) ) epso_growth_tick();
	$ids = get_posts( array( 'post_type' => 'epso_post', 'post_status' => 'publish', 'fields' => 'ids', 'posts_per_page' => 150, 'orderby' => 'ID', 'order' => 'DESC', 'meta_query' => array(
		array( 'key' => '_epso_state', 'value' => array( 'published', 'partly' ), 'compare' => 'IN' ), array( 'key' => '_epso_at', 'value' => time() - 60 * DAY_IN_SECONDS, 'compare' => '>', 'type' => 'NUMERIC' ),
	) ) );
	foreach ( $ids as $id ) {
		$age  = time() - (int) get_post_meta( $id, '_epso_at', true );
		$last = (int) get_post_meta( $id, '_epso_stats_at', true );
		if ( $age < HOUR_IN_SECONDS || time() - $last < ( $age < 4 * DAY_IN_SECONDS ? 6 : 24 ) * HOUR_IN_SECONDS ) continue;
		if ( $max-- < 1 ) break;
		update_post_meta( $id, '_epso_stats_at', time() );
		$p = epso_get( $id );
		$s = epso_stats( $id );
		foreach ( epso_results( $id ) as $t => $r ) {
			if ( 'done' !== $r['state'] || empty( $r['id'] ) ) continue;
			$x = 'youtube' === $t ? epso_stats_youtube( $r['id'] ) : ( epso_more()['talk'] && epso_account() ? ( 'instagram' === $t ? epso_stats_instagram( $r['id'], 'video' === ( $p['media'][0]['type'] ?? '' ) ) : epso_stats_facebook( $r['id'] ) ) : null );
			if ( is_array( $x ) ) $s[ $t ] = $x;
			elseif ( is_wp_error( $x ) ) update_option( 'epso_stats_note', ucfirst( $t ) . ': ' . $x->get_error_message(), false );
		}
		update_post_meta( $id, '_epso_stats', wp_slash( wp_json_encode( $s ) ) );
	}
}

function epso_metrics( $id, $names, $token ) {
	$r = epso_graph( 'GET', "$id/insights", array( 'metric' => implode( ',', $names ) ), $token );
	if ( is_wp_error( $r ) ) return $r;
	$out = array();
	foreach ( (array) ( $r['data'] ?? array() ) as $m ) {
		$v = $m['total_value']['value'] ?? ( $m['values'][0]['value'] ?? null );
		if ( is_numeric( $v ) ) $out[ $m['name'] ] = (int) $v;
	}
	return $out;
}
function epso_stats_instagram( $id, $video ) {
	$token = epso_secret( 'page_token' );
	$m     = array( 'reach', 'likes', 'comments', 'saved', 'shares', 'views' );
	if ( ! $video ) $m[] = 'follows';
	$x = epso_metrics( $id, $m, $token );
	if ( is_wp_error( $x ) && 'epso_meta' === $x->get_error_code() ) $x = epso_metrics( $id, array( 'reach', 'likes', 'comments', 'saved', 'shares' ), $token ); // Meta changes this list from time to time
	if ( is_wp_error( $x ) ) return $x;
	return array( 'reach' => $x['reach'] ?? 0, 'views' => $x['views'] ?? 0, 'likes' => $x['likes'] ?? 0, 'comments' => $x['comments'] ?? 0, 'saves' => $x['saved'] ?? 0, 'shares' => $x['shares'] ?? 0, 'follows' => $x['follows'] ?? 0 );
}
function epso_stats_facebook( $id ) {
	$token = epso_secret( 'page_token' );
	if ( false === strpos( $id, '_' ) ) $id = epso_account()['page_id'] . '_' . $id; // a video gives back only its own number
	$a = epso_graph( 'GET', $id, array( 'fields' => 'shares,reactions.summary(true).limit(0),comments.summary(true).limit(0)' ), $token );
	if ( is_wp_error( $a ) ) return $a;
	$out = array( 'reach' => 0, 'views' => 0, 'likes' => (int) ( $a['reactions']['summary']['total_count'] ?? 0 ), 'comments' => (int) ( $a['comments']['summary']['total_count'] ?? 0 ), 'shares' => (int) ( $a['shares']['count'] ?? 0 ), 'saves' => 0, 'follows' => 0 );
	$x   = epso_metrics( $id, array( 'post_total_media_view_unique', 'post_media_view' ), $token );
	if ( is_wp_error( $x ) ) update_option( 'epso_stats_note', 'Facebook: ' . $x->get_error_message(), false );
	else { $out['reach'] = $x['post_total_media_view_unique'] ?? 0; $out['views'] = $x['post_media_view'] ?? 0; }
	return $out;
}
function epso_yt_get( $path ) {
	$t = epso_yt_token();
	return is_wp_error( $t ) ? $t : epso_google( 'GET', 'https://www.googleapis.com/youtube/v3/' . $path, array( 'headers' => array( 'Authorization' => "Bearer $t" ) ) );
}
function epso_stats_youtube( $id ) {
	if ( ! epso_yt_on() ) return null;
	$r = epso_yt_get( 'videos?part=statistics&id=' . rawurlencode( $id ) );
	if ( is_wp_error( $r ) ) return $r;
	$x = $r['body']['items'][0]['statistics'] ?? array();
	return array( 'reach' => 0, 'views' => (int) ( $x['viewCount'] ?? 0 ), 'likes' => (int) ( $x['likeCount'] ?? 0 ), 'comments' => (int) ( $x['commentCount'] ?? 0 ), 'shares' => 0, 'saves' => 0, 'follows' => 0 );
}

/** Followers, once a day. */
function epso_growth_tick() {
	$g   = get_option( 'epso_growth', array() );
	$day = wp_date( 'Y-m-d' );
	if ( isset( $g[ $day ] ) || get_transient( 'epso_growth_wait' ) ) return;
	set_transient( 'epso_growth_wait', 1, HOUR_IN_SECONDS );
	$x = array();
	$a = epso_account();
	if ( $a && ! get_option( 'epso_reconnect' ) ) {
		$r = epso_graph( 'GET', $a['page_id'], array( 'fields' => 'followers_count' ), epso_secret( 'page_token' ) );
		if ( ! is_wp_error( $r ) && isset( $r['followers_count'] ) ) $x['facebook'] = (int) $r['followers_count'];
		if ( $a['ig_id'] ) {
			$r = epso_graph( 'GET', $a['ig_id'], array( 'fields' => 'followers_count' ), epso_secret( 'page_token' ) );
			if ( ! is_wp_error( $r ) && isset( $r['followers_count'] ) ) $x['instagram'] = (int) $r['followers_count'];
		}
	}
	if ( epso_yt_on() ) {
		$r = epso_yt_get( 'channels?part=statistics&mine=true' );
		if ( ! is_wp_error( $r ) && isset( $r['body']['items'][0]['statistics']['subscriberCount'] ) ) $x['youtube'] = (int) $r['body']['items'][0]['statistics']['subscriberCount'];
	}
	if ( ! $x ) return;
	$g[ $day ] = $x;
	update_option( 'epso_growth', array_slice( $g, -400, null, true ), false );
}

/** All published posts with their numbers added up. "score" counts saves and shares more: they show that a post helped. */
function epso_scored() {
	$out = array();
	foreach ( get_posts( array( 'post_type' => 'epso_post', 'post_status' => 'publish', 'fields' => 'ids', 'posts_per_page' => 300, 'meta_query' => array( array( 'key' => '_epso_state', 'value' => array( 'published', 'partly' ), 'compare' => 'IN' ) ) ) ) as $id ) {
		$p = epso_get( $id );
		$n = array_fill_keys( array( 'reach', 'views', 'likes', 'comments', 'saves', 'shares', 'follows' ), 0 );
		foreach ( (array) $p['stats'] as $s ) foreach ( $n as $k => $v ) $n[ $k ] += (int) ( $s[ $k ] ?? 0 );
		$seen  = max( $n['reach'], $n['views'] );
		$kind  = 'picture' === $p['kind'] && 'video' === ( $p['media'][0]['type'] ?? '' ) ? 'reel' : $p['kind'];
		$out[] = array( 'id' => $id, 'title' => $p['title'], 'kind' => $kind, 'at' => $p['at'], 'hour' => (int) wp_date( 'G', $p['at'] ), 'has' => (bool) (array) $p['stats'], 'seen' => $seen, 'score' => $seen + 10 * ( $n['saves'] + $n['shares'] ) + 3 * $n['comments'] + $n['likes'] ) + $n;
	}
	usort( $out, function ( $a, $b ) { return $b['score'] <=> $a['score']; } );
	return $out;
}

/** Averages by kind and by hour. Posts younger than 2 days are not fair to compare; fewer than 3 posts prove nothing. */
function epso_learn() {
	$all = array_values( array_filter( epso_scored(), function ( $x ) { return $x['has'] && 'video' !== $x['kind'] && $x['at'] < time() - 2 * DAY_IN_SECONDS && $x['at'] > time() - 90 * DAY_IN_SECONDS; } ) );
	$avg = function ( $key ) use ( $all ) {
		$g = array();
		foreach ( $all as $x ) $g[ $x[ $key ] ][] = $x['seen'];
		$out = array();
		foreach ( $g as $k => $v ) if ( count( $v ) >= 3 ) $out[] = array( 'what' => $k, 'posts' => count( $v ), 'seen' => (int) round( array_sum( $v ) / count( $v ) ) );
		usort( $out, function ( $a, $b ) { return $b['seen'] <=> $a['seen']; } );
		return $out;
	};
	$short = function ( $x ) { return array( 'title' => $x['title'], 'kind' => $x['kind'], 'seen' => $x['seen'], 'saves' => $x['saves'], 'shares' => $x['shares'], 'comments' => $x['comments'] ); };
	return array( 'posts' => count( $all ), 'by_kind' => $avg( 'kind' ), 'by_hour' => $avg( 'hour' ), 'best' => array_map( $short, array_slice( $all, 0, 5 ) ), 'weak' => count( $all ) >= 10 ? array_map( $short, array_slice( $all, -5 ) ) : array() );
}

function epso_r_results() {
	$g     = get_option( 'epso_growth', array() );
	$from  = array();
	$limit = wp_date( 'Y-m-d', time() - 30 * DAY_IN_SECONDS );
	foreach ( $g as $day => $x ) if ( $day >= $limit ) $from += $x; // the first number of the last 30 days for each place
	return array( 'now' => (object) ( $g ? end( $g ) : array() ), 'before' => (object) $from, 'posts' => epso_scored(), 'learn' => epso_learn(), 'clicks' => epso_clicks( 30 ), 'note' => (string) get_option( 'epso_stats_note', '' ) );
}
function epso_r_results_now() {
	delete_option( 'epso_stats_note' );
	epso_stats_tick( 8 );
	return epso_r_results();
}

/* ---------- Special days and the blog: ideas for posts ---------- */

/** Days from today on. Days that depend on the moon are marked "expected". */
function epso_days( $ahead ) {
	$d   = json_decode( file_get_contents( EPSO_DIR . 'data/days.json' ), true );
	$out = array();
	for ( $i = 0; $i <= $ahead; $i++ ) {
		$t = time() + $i * DAY_IN_SECONDS;
		foreach ( array( wp_date( 'm-d', $t ), wp_date( 'Y-m-d', $t ) ) as $k ) if ( isset( $d[ $k ] ) ) $out[] = array( 'day' => wp_date( 'Y-m-d', $t ), 'name' => $d[ $k ] );
	}
	return $out;
}

/** The newest blog posts with their first useful list. */
function epso_blog( $n = 10 ) {
	$out = array();
	foreach ( get_posts( array( 'posts_per_page' => $n ) ) as $p ) {
		$points = array();
		if ( preg_match_all( '#<ul[^>]*>(.*?)</ul>#s', $p->post_content, $lists ) ) {
			foreach ( $lists[1] as $l ) {
				if ( preg_match( '#easypeasyeng\.net|href=#', $l ) ) continue; // that is the list of courses
				preg_match_all( '#<li[^>]*>(.*?)</li>#s', $l, $li );
				$points = array_map( function ( $x ) { return trim( html_entity_decode( wp_strip_all_tags( $x ), ENT_QUOTES, 'UTF-8' ) ); }, $li[1] );
				if ( count( $points ) > 2 ) break;
			}
		}
		$out[] = array( 'id' => $p->ID, 'title' => html_entity_decode( get_the_title( $p ), ENT_QUOTES, 'UTF-8' ), 'link' => get_permalink( $p ), 'about' => html_entity_decode( wp_strip_all_tags( $p->post_excerpt ), ENT_QUOTES, 'UTF-8' ), 'points' => array_slice( array_values( array_filter( $points ) ), 0, 9 ) );
	}
	return $out;
}
function epso_r_blog() { return epso_blog( 12 ); }
