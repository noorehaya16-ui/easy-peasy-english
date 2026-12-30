<?php
/** Posts, settings and secrets. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epso_can() { return current_user_can( 'manage_options' ); }

add_action( 'init', 'epso_register_type' );
function epso_register_type() {
	register_post_type( 'epso_post', array( 'public' => false, 'show_ui' => false, 'show_in_rest' => false, 'rewrite' => false, 'query_var' => false, 'supports' => array( 'title' ) ) );
}

/* ---------- Secrets: kept encrypted with the site's own keys, never sent to the browser ---------- */

function epso_seal( $text ) {
	$iv  = random_bytes( 12 );
	$tag = '';
	$out = openssl_encrypt( $text, 'aes-256-gcm', hash( 'sha256', wp_salt( 'auth' ) . 'epso', true ), OPENSSL_RAW_DATA, $iv, $tag );
	return base64_encode( $iv . $tag . $out );
}

function epso_unseal( $sealed ) {
	$raw = base64_decode( (string) $sealed, true );
	if ( ! $raw || strlen( $raw ) < 29 ) return '';
	$out = openssl_decrypt( substr( $raw, 28 ), 'aes-256-gcm', hash( 'sha256', wp_salt( 'auth' ) . 'epso', true ), OPENSSL_RAW_DATA, substr( $raw, 0, 12 ), substr( $raw, 12, 16 ) );
	return false === $out ? '' : $out;
}

function epso_secret( $name ) {
	$all = get_option( 'epso_secrets', array() );
	return isset( $all[ $name ] ) ? epso_unseal( $all[ $name ] ) : '';
}

function epso_set_secret( $name, $value ) {
	$all = get_option( 'epso_secrets', array() );
	if ( '' === $value ) unset( $all[ $name ] );
	else $all[ $name ] = epso_seal( $value );
	update_option( 'epso_secrets', $all, false );
}

/* ---------- Posts ---------- */

/** States: draft, scheduled, publishing, published, partly, failed. */
function epso_get( $id ) {
	$p = get_post( $id );
	if ( ! $p || 'epso_post' !== $p->post_type || 'publish' !== $p->post_status ) return null;
	$d = json_decode( (string) get_post_meta( $id, '_epso_data', true ), true );
	$d = is_array( $d ) ? $d : array();
	$media = array();
	foreach ( (array) ( $d['media'] ?? array() ) as $mid ) {
		$m = epso_media_item( $mid );
		if ( $m ) $media[] = $m;
	}
	return array(
		'id' => (int) $id, 'title' => $p->post_title, 'caption' => (string) ( $d['caption'] ?? '' ), 'link' => (string) ( $d['link'] ?? '' ),
		'media' => $media, 'card' => $d['card'] ?? null, 'targets' => (array) ( $d['targets'] ?? array() ),
		'state' => get_post_meta( $id, '_epso_state', true ) ?: 'draft', 'at' => (int) get_post_meta( $id, '_epso_at', true ),
		'plan' => (int) get_post_meta( $id, '_epso_plan', true ), // Auto Pilot: the day it is meant for
		'kind' => isset( EPSO_KINDS[ $d['kind'] ?? '' ] ) ? $d['kind'] : 'picture', 'slides' => (array) ( $d['slides'] ?? array() ),
		'voice' => ! empty( $d['voice'] ) ? epso_media_item( $d['voice'] ) : null, 'times' => (array) ( $d['times'] ?? array() ), 'tune' => ! isset( $d['tune'] ) || $d['tune'],
		'made' => $d['made'] ?? null, 'caption_ig' => (string) ( $d['caption_ig'] ?? '' ), 'yt' => (object) ( $d['yt'] ?? array() ),
		'script' => (int) get_post_meta( $id, '_epso_script', true ), // My Plan: the number of its script
		'series' => (string) get_post_meta( $id, '_epso_series', true ), 'stats' => (object) epso_stats( $id ),
		'results' => (object) epso_results( $id ), 'source' => (string) ( $d['source'] ?? '' ),
	);
}

function epso_results( $id ) {
	$r = json_decode( (string) get_post_meta( $id, '_epso_results', true ), true );
	return is_array( $r ) ? $r : array();
}

function epso_set_results( $id, $r ) { update_post_meta( $id, '_epso_results', wp_slash( wp_json_encode( $r ) ) ); }

/** A card is the text and look of a designed picture. Only known keys are kept. */
function epso_clean_card( $c ) {
	if ( ! is_array( $c ) ) return null;
	$points = array();
	foreach ( array_slice( (array) ( $c['points'] ?? array() ), 0, 6 ) as $x ) {
		$x = is_scalar( $x ) ? sanitize_text_field( (string) $x ) : '';
		if ( '' !== $x ) $points[] = $x;
	}
	return array(
		'style'    => in_array( $c['style'] ?? '', array( 'bold', 'list', 'compare', 'quote', 'word' ), true ) ? $c['style'] : 'bold',
		'color'    => in_array( $c['color'] ?? '', array( 'purple', 'pink', 'blush', 'cream' ), true ) ? $c['color'] : 'purple',
		'size'     => in_array( $c['size'] ?? '', array( 'square', 'portrait', 'landscape' ), true ) ? $c['size'] : 'portrait',
		'tag'      => sanitize_text_field( $c['tag'] ?? '' ),
		'headline' => sanitize_text_field( $c['headline'] ?? '' ),
		'sub'      => sanitize_text_field( $c['sub'] ?? '' ),
		'points'   => $points,
		'say'      => sanitize_text_field( $c['say'] ?? '' ), // spoken words (reels and long videos)
		'on'       => ! isset( $c['on'] ) || (bool) $c['on'], // put this design in the post
		'media'    => (int) ( $c['media'] ?? 0 ), // the picture made from it
	);
}

/** What a post is made of: a single picture (or her own media), a carousel, a reel (9:16) or a long video (16:9). */
const EPSO_KINDS = array( 'picture' => 1, 'carousel' => 10, 'reel' => 15, 'video' => 60 ); // most slides

function epso_media_item( $mid ) {
	$url = wp_get_attachment_url( $mid );
	if ( ! $url ) return null;
	return array(
		'id' => (int) $mid, 'url' => $url,
		'thumb' => wp_attachment_is_image( $mid ) ? ( wp_get_attachment_image_url( $mid, 'medium' ) ?: $url ) : '',
		'type' => wp_attachment_is( 'video', $mid ) ? 'video' : 'image',
	);
}

/** Create or change a post. Only the keys that are sent are changed. Returns id or WP_Error. */
function epso_save( $in, $id = 0 ) {
	$old = $id ? epso_get( $id ) : null;
	if ( $id && ! $old ) return new WP_Error( 'epso_missing', 'This post was not found.', array( 'status' => 404 ) );
	if ( $old && ! in_array( $old['state'], array( 'draft', 'scheduled', 'failed' ), true ) ) {
		return new WP_Error( 'epso_locked', 'This post is already published, so it cannot be changed here. Use Duplicate.', array( 'status' => 409 ) );
	}
	$d = $id ? (array) json_decode( (string) get_post_meta( $id, '_epso_data', true ), true ) : array( 'targets' => array( 'facebook', 'instagram' ) );
	if ( isset( $in['caption'] ) ) $d['caption'] = trim( sanitize_textarea_field( (string) $in['caption'] ) );
	if ( isset( $in['link'] ) ) $d['link'] = esc_url_raw( (string) $in['link'], array( 'http', 'https' ) );
	if ( isset( $in['source'] ) ) $d['source'] = sanitize_key( $in['source'] );
	if ( array_key_exists( 'card', $in ) ) $d['card'] = epso_clean_card( $in['card'] );
	if ( isset( $in['targets'] ) ) $d['targets'] = array_values( array_intersect( array( 'facebook', 'instagram', 'youtube' ), (array) $in['targets'] ) );
	if ( isset( $in['caption_ig'] ) ) $d['caption_ig'] = trim( sanitize_textarea_field( (string) $in['caption_ig'] ) );
	if ( isset( $in['kind'] ) && isset( EPSO_KINDS[ $in['kind'] ] ) ) $d['kind'] = $in['kind'];
	if ( isset( $in['slides'] ) && is_array( $in['slides'] ) ) {
		$d['slides'] = array();
		foreach ( array_slice( $in['slides'], 0, EPSO_KINDS[ $d['kind'] ?? 'picture' ] ) as $s ) {
			$s = epso_clean_card( $s );
			if ( ! $s ) continue;
			unset( $s['on'], $s['media'] );
			$d['slides'][] = $s;
		}
	}
	if ( isset( $in['voice'] ) ) {
		$v = (int) $in['voice'];
		$d['voice'] = $v && preg_match( '#^(audio|video)/#', (string) get_post_mime_type( $v ) ) ? $v : 0;
	}
	if ( isset( $in['times'] ) ) $d['times'] = array_map( 'floatval', array_slice( array_filter( (array) $in['times'], 'is_numeric' ), 0, 60 ) );
	if ( isset( $in['tune'] ) ) $d['tune'] = (bool) $in['tune'];
	if ( isset( $in['yt'] ) && is_array( $in['yt'] ) ) {
		$d['yt'] = array(
			'title' => trim( str_replace( array( '<', '>' ), '', mb_substr( sanitize_text_field( $in['yt']['title'] ?? '' ), 0, 100 ) ) ),
			'tags' => mb_substr( sanitize_text_field( $in['yt']['tags'] ?? '' ), 0, 400 ), 'kids' => ! empty( $in['yt']['kids'] ),
		);
	}
	// Which files the studio made from the slides, and from which words, so they are made again only after a change.
	if ( isset( $in['made'] ) && is_array( $in['made'] ) ) $d['made'] = array( 'key' => sanitize_text_field( $in['made']['key'] ?? '' ), 'ids' => array_map( 'intval', (array) ( $in['made']['ids'] ?? array() ) ) );
	if ( isset( $in['media'] ) ) {
		$d['media'] = array();
		foreach ( array_slice( (array) $in['media'], 0, 10 ) as $mid ) {
			if ( 'attachment' === get_post_type( (int) $mid ) ) $d['media'][] = (int) $mid;
		}
	}
	$title = sanitize_text_field( $in['title'] ?? ( $old['title'] ?? '' ) );
	if ( '' === $title ) $title = sanitize_text_field( $d['card']['headline'] ?? '' ) ?: sanitize_text_field( $d['slides'][0]['headline'] ?? '' ) ?: wp_html_excerpt( $d['caption'] ?? '', 60 );
	if ( '' === $title ) $title = 'Untitled Post';
	$new = wp_insert_post( wp_slash( array( 'ID' => $id, 'post_type' => 'epso_post', 'post_status' => 'publish', 'post_title' => $title ) ), true );
	if ( is_wp_error( $new ) ) return $new;
	update_post_meta( $new, '_epso_data', wp_slash( wp_json_encode( $d ) ) );
	if ( ! $id ) update_post_meta( $new, '_epso_state', 'draft' );
	return $new;
}

/* ---------- Two small tables: messages (each one is claimed before it is answered) and link clicks ---------- */

add_action( 'init', 'epso_tables', 5 );
function epso_tables() {
	if ( '1' === get_option( 'epso_db' ) ) return;
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$c = $wpdb->get_charset_collate();
	dbDelta( "CREATE TABLE {$wpdb->prefix}epso_talk (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  ref varchar(120) NOT NULL,
  place varchar(20) NOT NULL,
  kind varchar(10) NOT NULL,
  who varchar(190) NOT NULL DEFAULT '',
  who_id varchar(80) NOT NULL DEFAULT '',
  words text NOT NULL,
  post_text text NOT NULL,
  link text NOT NULL,
  at bigint(20) NOT NULL DEFAULT 0,
  state varchar(20) NOT NULL DEFAULT 'new',
  reply text NOT NULL,
  dm text NOT NULL,
  note text NOT NULL,
  PRIMARY KEY  (id),
  UNIQUE KEY ref (ref),
  KEY state (state)
) $c;" );
	dbDelta( "CREATE TABLE {$wpdb->prefix}epso_clicks (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  day date NOT NULL,
  target varchar(20) NOT NULL,
  source varchar(40) NOT NULL,
  n int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY  (id),
  UNIQUE KEY one (day,target,source)
) $c;" );
	update_option( 'epso_db', '1' );
}

/** Change the state only if it is still $from. One database statement, so two visitors can never both win. */
function epso_claim( $id, $from, $to ) {
	global $wpdb;
	$n = $wpdb->query( $wpdb->prepare(
		"UPDATE {$wpdb->postmeta} SET meta_value = %s WHERE post_id = %d AND meta_key = '_epso_state' AND meta_value = %s", $to, $id, $from
	) );
	wp_cache_delete( $id, 'post_meta' );
	return 1 === (int) $n;
}

function epso_ids( $state, $due = false ) {
	$q = array( array( 'key' => '_epso_state', 'value' => $state ) );
	if ( $due ) $q[] = array( 'key' => '_epso_at', 'value' => time(), 'compare' => '<=', 'type' => 'NUMERIC' );
	return get_posts( array( 'post_type' => 'epso_post', 'post_status' => 'publish', 'fields' => 'ids', 'posts_per_page' => 10, 'orderby' => 'ID', 'order' => 'ASC', 'meta_query' => $q ) );
}

function epso_deactivate() {
	wp_clear_scheduled_hook( 'epso_tick' );
}
