<?php
/**
 * Publishing. Each target (facebook, instagram) has its own result:
 *   waiting  > nothing sent yet
 *   preparing > Instagram is getting the picture or video ready (container id kept)
 *   sending  > the final "publish" call is on its way
 *   done / failed
 * The rule: the final call is never made twice. If the answer is lost, the post is marked failed with a
 * "check first" note, and only the owner can send it again.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

add_filter( 'cron_schedules', 'epso_schedules' );
function epso_schedules( $s ) {
	$s['epso_five'] = array( 'interval' => 300, 'display' => 'Every 5 Minutes (Easy Peasy Social)' );
	return $s;
}

add_action( 'init', 'epso_plan_tick' );
function epso_plan_tick() {
	if ( ! wp_next_scheduled( 'epso_tick' ) ) wp_schedule_event( time() + 60, 'epso_five', 'epso_tick' );
}

add_action( 'epso_tick', 'epso_tick' );
add_action( 'epso_soon', 'epso_tick' );
function epso_tick() {
	update_option( 'epso_last_tick', time(), false );
	foreach ( epso_ids( 'scheduled', true ) as $id ) {
		if ( epso_claim( $id, 'scheduled', 'publishing' ) ) epso_run( $id );
	}
	foreach ( epso_ids( 'publishing' ) as $id ) epso_run( $id );
	// Not urgent, and never in the way of publishing.
	epso_talk_tick();
	epso_stats_tick();
	epso_research_tick();
	epso_sites_tick();
}

/** What stops this post from going out? Returns a list of sentences, empty when it is ready. */
function epso_problems( $p ) {
	$out = array();
	$acc = epso_account();
	$meta_on = array_diff( $p['targets'], array( 'youtube' ) );
	if ( ! $p['targets'] ) return array( 'Choose where this post goes.' );
	if ( ! $acc && $meta_on ) return array( 'Connect Facebook and Instagram first (Accounts).' );
	if ( $meta_on && get_option( 'epso_reconnect' ) ) $out[] = 'The connection has ended. Open Accounts and connect again.';
	$videos = count( array_filter( $p['media'], function ( $m ) { return 'video' === $m['type']; } ) );
	if ( in_array( $p['kind'], array( 'reel', 'video' ), true ) && ! $videos ) $out[] = 'The video is not made yet. Open this post and press Save, or approve it in the studio.';
	if ( 'carousel' === $p['kind'] && count( $p['media'] ) < 2 ) $out[] = 'A carousel needs at least 2 pictures.';
	if ( in_array( 'youtube', $p['targets'], true ) ) {
		if ( ! epso_yt_on() ) $out[] = 'Connect YouTube first (Accounts), or untick YouTube.';
		if ( ! $videos ) $out[] = 'YouTube needs a video.';
	}
	if ( 'video' === $p['kind'] && in_array( 'instagram', $p['targets'], true ) ) $out[] = 'A long wide video does not fit Instagram. Untick Instagram, or make a reel.';
	if ( $videos && count( $p['media'] ) > 1 ) $out[] = 'A video must be alone in a post, without pictures or a second video.';
	if ( in_array( 'facebook', $p['targets'], true ) && ! $p['media'] && '' === $p['caption'] && '' === $p['link'] ) $out[] = 'Write a caption or add a picture.';
	if ( in_array( 'instagram', $p['targets'], true ) ) {
		if ( empty( $acc['ig_id'] ) ) $out[] = 'No Instagram professional account is linked to your Facebook Page. Link it, connect again, or untick Instagram.';
		if ( ! $p['media'] ) $out[] = 'Instagram needs a picture or a video.';
		$words = $p['caption_ig'] ?: $p['caption'];
		if ( mb_strlen( $words ) > 2200 ) $out[] = 'The caption is too long for Instagram (2,200 characters at most).';
		if ( preg_match_all( '/#[\p{L}\p{N}_]+/u', $words ) > 30 ) $out[] = 'Instagram allows 30 hashtags at most.';
		foreach ( $p['media'] as $i => $m ) {
			if ( 'image' !== $m['type'] ) continue;
			$meta = wp_get_attachment_metadata( $m['id'] );
			if ( empty( $meta['width'] ) || empty( $meta['height'] ) ) continue;
			$r = $meta['width'] / $meta['height'];
			if ( $r < 0.795 || $r > 1.915 ) $out[] = 'Picture ' . ( $i + 1 ) . ' has a shape Instagram does not take. Use square, portrait (4:5) or landscape.';
		}
	}
	return $out;
}

/** Instagram only takes JPEG, so other pictures get a JPEG copy next to the original. Returns a URL or WP_Error. */
function epso_jpeg_url( $mid ) {
	if ( 'image/jpeg' === get_post_mime_type( $mid ) ) return wp_get_attachment_url( $mid );
	$src = get_attached_file( $mid );
	$dst = preg_replace( '/\.[^.]+$/', '', $src ) . '-epso.jpg';
	if ( ! file_exists( $dst ) ) {
		$ed = wp_get_image_editor( $src );
		if ( is_wp_error( $ed ) ) return $ed;
		$ed->set_quality( 92 );
		$ok = $ed->save( $dst, 'image/jpeg' );
		if ( is_wp_error( $ok ) ) return $ok;
		$dst = $ok['path'];
	}
	return dirname( wp_get_attachment_url( $mid ) ) . '/' . rawurlencode( basename( $dst ) );
}

function epso_run( $id ) {
	// Only one worker per post: INSERT IGNORE is one atomic statement. A lock left by a crash ends after 10 minutes.
	global $wpdb;
	$lock = 'epso_lock_' . (int) $id;
	$sql  = $wpdb->prepare( "INSERT IGNORE INTO {$wpdb->options} (option_name, option_value, autoload) VALUES (%s, %s, 'no')", $lock, time() );
	if ( ! $wpdb->query( $sql ) ) {
		$since = (int) $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", $lock ) );
		if ( time() - $since < 600 ) return;
		$wpdb->delete( $wpdb->options, array( 'option_name' => $lock ) );
		if ( ! $wpdb->query( $sql ) ) return;
	}
	if ( function_exists( 'set_time_limit' ) ) @set_time_limit( 280 );
	ignore_user_abort( true );
	wp_cache_delete( $id, 'post_meta' );
	$p = epso_get( $id );
	if ( $p && 'publishing' === $p['state'] ) {
		$r        = epso_results( $id );
		$problems = $r ? array() : epso_problems( $p );
		foreach ( $p['targets'] as $t ) {
			if ( ! isset( $r[ $t ] ) ) $r[ $t ] = array( 'state' => 'waiting' );
			if ( 'sending' === $r[ $t ]['state'] && 'youtube' !== $t ) $r[ $t ] = epso_unsure_result( 'The website stopped while sending.' );
			if ( $problems ) $r[ $t ] = array( 'state' => 'failed', 'error' => implode( ' ', $problems ) );
		}
		epso_set_results( $id, $r );
		foreach ( $p['targets'] as $t ) {
			if ( in_array( $r[ $t ]['state'], array( 'done', 'failed' ), true ) ) continue;
			$save = function ( $x ) use ( $id, $t, &$r ) { $r[ $t ] = $x; epso_set_results( $id, $r ); };
			$save( 'youtube' === $t ? epso_to_youtube( $p, $r[ $t ], $save ) : ( 'facebook' === $t ? epso_to_facebook( $p, $save ) : epso_to_instagram( $p, $r[ $t ], $save ) ) );
		}
		$states = array_unique( array_column( array_intersect_key( $r, array_flip( $p['targets'] ) ), 'state' ) );
		if ( ! array_diff( $states, array( 'done', 'failed' ) ) ) {
			$final = array( 'done' ) === array_values( $states ) ? 'published' : ( in_array( 'done', $states, true ) ? 'partly' : 'failed' );
			epso_claim( $id, 'publishing', $final );
			if ( 'published' !== $final ) epso_tell_owner( $p, $r );
		}
	}
	$wpdb->delete( $wpdb->options, array( 'option_name' => $lock ) );
}

function epso_unsure_result( $why ) {
	return array( 'state' => 'failed', 'unsure' => true, 'error' => rtrim( $why, '. ' ) . '. It may already be live. Look at your page first, then try again only if it is not there.' );
}

/** Turn an error from the final call into a result. */
function epso_fail( WP_Error $e, $final = false ) {
	if ( $final && 'epso_unsure' === $e->get_error_code() ) return epso_unsure_result( $e->get_error_message() );
	return array( 'state' => 'failed', 'error' => $e->get_error_message() );
}

function epso_to_facebook( $p, $save ) {
	$page  = epso_account()['page_id'];
	$token = epso_secret( 'page_token' );
	$text  = epso_tracked( $p['caption'], 'fb' . $p['id'] ); // links that count their clicks
	$media = $p['media'];
	if ( $media && $p['link'] ) $text = trim( $text . "\n\n" . $p['link'] );

	if ( ! $media ) {
		$path = "$page/feed";
		$body = array_filter( array( 'message' => $text, 'link' => $p['link'] ) );
	} elseif ( 'video' === $media[0]['type'] ) {
		$path = "$page/videos";
		$body = array( 'file_url' => $media[0]['url'], 'description' => $text );
	} elseif ( 1 === count( $media ) ) {
		$path = "$page/photos";
		$body = array( 'url' => $media[0]['url'], 'message' => $text );
	} else {
		$path = "$page/feed";
		$body = array( 'message' => $text );
		foreach ( $media as $i => $m ) {
			$ph = epso_graph( 'POST', "$page/photos", array( 'url' => $m['url'], 'published' => 'false' ), $token );
			if ( is_wp_error( $ph ) ) return epso_fail( $ph );
			$body[ "attached_media[$i]" ] = wp_json_encode( array( 'media_fbid' => $ph['id'] ) );
		}
	}
	$save( array( 'state' => 'sending' ) );
	$res = epso_graph( 'POST', $path, $body, $token );
	if ( is_wp_error( $res ) ) return epso_fail( $res, true );
	$pid = $res['post_id'] ?? ( $res['id'] ?? '' );
	return array( 'state' => 'done', 'id' => $pid, 'link' => 'https://www.facebook.com/' . $pid );
}

function epso_to_instagram( $p, $r, $save ) {
	$ig    = epso_account()['ig_id'];
	if ( $p['caption_ig'] ) $p['caption'] = $p['caption_ig'];
	$token = epso_secret( 'page_token' );

	if ( 'waiting' === $r['state'] ) {
		$media = $p['media'];
		if ( 'video' === $media[0]['type'] ) {
			$c = epso_graph( 'POST', "$ig/media", array( 'media_type' => 'REELS', 'video_url' => $media[0]['url'], 'caption' => $p['caption'] ), $token );
		} else {
			$urls = array();
			foreach ( $media as $m ) {
				$u = epso_jpeg_url( $m['id'] );
				if ( is_wp_error( $u ) ) return epso_fail( $u );
				$urls[] = $u;
			}
			if ( 1 === count( $urls ) ) {
				$c = epso_graph( 'POST', "$ig/media", array( 'image_url' => $urls[0], 'caption' => $p['caption'] ), $token );
			} else {
				$kids = array();
				foreach ( $urls as $u ) {
					$k = epso_graph( 'POST', "$ig/media", array( 'image_url' => $u, 'is_carousel_item' => 'true' ), $token );
					if ( is_wp_error( $k ) ) return epso_fail( $k );
					$kids[] = $k['id'];
				}
				$c = epso_graph( 'POST', "$ig/media", array( 'media_type' => 'CAROUSEL', 'children' => implode( ',', $kids ), 'caption' => $p['caption'] ), $token );
			}
		}
		if ( is_wp_error( $c ) ) return epso_fail( $c );
		$r = array( 'state' => 'preparing', 'container' => $c['id'], 'since' => time() );
		$save( $r );
	}

	// Wait a little here; a long video is finished by a later tick.
	$status = '';
	for ( $i = 0; $i < 8; $i++ ) {
		$s = epso_graph( 'GET', $r['container'], array( 'fields' => 'status_code,status' ), $token );
		if ( is_wp_error( $s ) && 'epso_unsure' !== $s->get_error_code() ) return epso_fail( $s );
		$status = is_wp_error( $s ) ? '' : ( $s['status_code'] ?? '' );
		if ( 'IN_PROGRESS' !== $status && '' !== $status ) break;
		if ( $i < 7 ) sleep( (int) apply_filters( 'epso_wait', 4 ) );
	}
	if ( in_array( $status, array( 'ERROR', 'EXPIRED' ), true ) ) return array( 'state' => 'failed', 'error' => 'Instagram could not use this picture or video. ' . ( $s['status'] ?? '' ) );
	if ( 'PUBLISHED' === $status ) return array( 'state' => 'done', 'id' => '', 'link' => 'https://www.instagram.com/' . epso_account()['ig_name'] . '/' );
	if ( 'FINISHED' !== $status ) {
		if ( time() - (int) $r['since'] > 2 * HOUR_IN_SECONDS ) return array( 'state' => 'failed', 'error' => 'Instagram did not finish preparing this video in 2 hours. Try a shorter MP4 video.' );
		return $r;
	}
	$save( array( 'state' => 'sending' ) );
	$res = epso_graph( 'POST', "$ig/media_publish", array( 'creation_id' => $r['container'] ), $token );
	if ( is_wp_error( $res ) ) return epso_fail( $res, true );
	$l = epso_graph( 'GET', $res['id'], array( 'fields' => 'permalink' ), $token );
	return array( 'state' => 'done', 'id' => $res['id'], 'link' => is_wp_error( $l ) ? '' : ( $l['permalink'] ?? '' ) );
}

function epso_tell_owner( $p, $r ) {
	$lines = array();
	foreach ( $r as $t => $x ) $lines[] = ucfirst( $t ) . ': ' . ( 'done' === $x['state'] ? 'Published' : 'Not published. ' . ( $x['error'] ?? '' ) );
	wp_mail( get_option( 'admin_email' ), 'Social Post Needs Your Attention: ' . $p['title'], implode( "\n", $lines ) . "\n\n" . epso_studio_url() );
}
