<?php
/** REST API: /wp-json/epso/v1/... The last word of each route says who may use it: owner, manage or make (see team.php). */
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'rest_api_init', 'epso_routes' );
function epso_routes() {
	$routes = array(
		array( 'GET', '/state', 'epso_r_state', 'make' ),
		array( 'GET', '/posts', 'epso_r_list', 'make' ),
		array( 'POST', '/posts', 'epso_r_create', 'make' ),
		array( 'POST', '/posts/(?P<id>\d+)', 'epso_r_update', 'make' ),
		array( 'DELETE', '/posts/(?P<id>\d+)', 'epso_r_delete', 'make' ),
		array( 'POST', '/posts/(?P<id>\d+)/schedule', 'epso_r_schedule', 'manage' ),
		array( 'POST', '/posts/(?P<id>\d+)/unschedule', 'epso_r_unschedule', 'manage' ),
		array( 'POST', '/posts/(?P<id>\d+)/publish', 'epso_r_publish', 'manage' ),
		array( 'POST', '/posts/(?P<id>\d+)/retry', 'epso_r_retry', 'manage' ),
		array( 'POST', '/posts/(?P<id>\d+)/approve', 'epso_r_approve', 'manage' ),
		array( 'GET', '/autopilot', 'epso_r_auto_get', 'make' ),
		array( 'POST', '/autopilot', 'epso_r_auto_post', 'make' ),
		array( 'POST', '/autopilot/settings', 'epso_r_auto_set', 'owner' ),
		array( 'GET', '/plan', 'epso_r_plan_get', 'make' ),
		array( 'POST', '/plan', 'epso_r_plan_add', 'make' ),
		array( 'POST', '/plan/start', 'epso_r_plan_start', 'manage' ),
		array( 'GET', '/research', 'epso_r_research', 'make' ),
		array( 'POST', '/research', 'epso_r_research_add', 'make' ),
		array( 'POST', '/research/now', 'epso_r_research_now', 'make' ),
		array( 'GET', '/rivals', 'epso_r_rivals', 'make' ),
		array( 'GET', '/rivals/posts', 'epso_r_rival_posts', 'make' ),
		array( 'POST', '/research/watch', 'epso_r_watch', 'make' ),
		array( 'GET', '/grow', 'epso_r_grow', 'make' ),
		array( 'POST', '/grow/next', 'epso_r_grow_next', 'make' ),
		array( 'POST', '/grow/ask', 'epso_r_grow_ask', 'make' ),
		array( 'DELETE', '/grow/ask/(?P<id>\d+)', 'epso_r_grow_drop', 'make' ),
		array( 'GET', '/grow/work', 'epso_r_grow_work', 'owner' ),
		array( 'POST', '/grow/done', 'epso_r_grow_done', 'owner' ),
		array( 'GET', '/talk', 'epso_r_talk', 'manage' ),
		array( 'POST', '/talk/now', 'epso_r_talk_now', 'manage' ),
		array( 'POST', '/talk/write', 'epso_r_talk_write', 'manage' ),
		array( 'POST', '/talk/settings', 'epso_r_talk_set', 'manage' ),
		array( 'POST', '/talk/(?P<id>\d+)', 'epso_r_talk_save', 'manage' ),
		array( 'POST', '/talk/(?P<id>\d+)/send', 'epso_r_talk_send', 'manage' ),
		array( 'GET', '/results', 'epso_r_results', 'make' ),
		array( 'POST', '/results/now', 'epso_r_results_now', 'make' ),
		array( 'GET', '/blog', 'epso_r_blog', 'make' ),
		array( 'POST', '/youtube/connect', 'epso_r_yt_connect', 'owner' ),
		array( 'POST', '/youtube/disconnect', 'epso_r_yt_disconnect', 'owner' ),
		array( 'POST', '/ai', 'epso_r_ai', 'make' ),
		array( 'POST', '/settings', 'epso_r_settings', 'owner' ),
		array( 'POST', '/connect', 'epso_r_connect', 'owner' ),
		array( 'POST', '/page', 'epso_r_page', 'owner' ),
		array( 'POST', '/disconnect', 'epso_r_disconnect', 'owner' ),
		array( 'POST', '/posts/(?P<id>\d+)/ask', 'epso_r_ask', 'make' ),
		array( 'GET', '/team', 'epso_r_team', 'owner' ),
		array( 'POST', '/team', 'epso_r_team_add', 'owner' ),
		array( 'POST', '/team/(?P<id>\d+)', 'epso_r_team_change', 'owner' ),
		array( 'POST', '/team/(?P<id>\d+)/link', 'epso_r_team_link', 'owner' ),
		array( 'DELETE', '/team/(?P<id>\d+)', 'epso_r_team_remove', 'owner' ),
	);
	$who = array( 'owner' => 'epso_is_owner', 'manage' => 'epso_can_manage', 'make' => 'epso_can' );
	foreach ( $routes as $r ) register_rest_route( 'epso/v1', $r[1], array( 'methods' => $r[0], 'callback' => $r[2], 'permission_callback' => $who[ $r[3] ] ) );
}

function epso_state() {
	$s = epso_state_all();
	$s['me'] = epso_role();
	// The setup of the accounts is only for the owner.
	if ( 'owner' !== $s['me'] ) $s = array_merge( $s, array( 'choices' => array(), 'app_id' => '', 'config_id' => '', 'yt_id' => '', 'scopes' => '' ) );
	return $s;
}
function epso_state_all() {
	return array(
		'account' => epso_account(), 'choices' => epso_account() ? array() : epso_page_choices(), 'reconnect' => (bool) get_option( 'epso_reconnect' ),
		'app_id' => (string) get_option( 'epso_app_id', '' ), 'config_id' => (string) get_option( 'epso_config_id', '' ),
		'has_secret' => '' !== epso_secret( 'app_secret' ), 'has_ai' => '' !== epso_secret( 'ai_key' ),
		'youtube' => epso_yt_on() ? get_option( 'epso_yt_channel' ) : null, 'yt_id' => (string) get_option( 'epso_yt_id', '' ), 'has_yt_secret' => '' !== epso_secret( 'yt_secret' ),
		'more' => epso_more(), 'scopes' => str_replace( ',', ', ', epso_scopes() ), 'waiting' => epso_waiting(),
		'auto' => epso_auto(),
		'last_tick' => (int) get_option( 'epso_last_tick', 0 ), 'redirect' => epso_studio_url(),
	);
}
/** How many comments and messages wait for an answer. */
function epso_waiting() { global $wpdb; return (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . epso_talk_table() . " WHERE state IN ('new','failed','check')" ); }
function epso_r_yt_connect() {
	if ( ! get_option( 'epso_yt_id' ) || ! epso_secret( 'yt_secret' ) ) return new WP_Error( 'epso_noapp', 'Save the Client ID and Client Secret first.', array( 'status' => 400 ) );
	return array( 'url' => epso_yt_login_url() );
}
function epso_r_yt_disconnect() { epso_yt_disconnect(); return epso_state(); }
function epso_r_state() { return epso_state(); }

function epso_full( $id ) {
	$p = epso_get( $id );
	$p['warnings'] = epso_warnings( $p );
	return $p;
}

function epso_r_list() {
	// Everything still to do, and the newest 200 of the rest.
	$ids = array();
	foreach ( array( array( 'draft', 'scheduled', 'publishing', 'failed', 'partly' ), array( 'published' ) ) as $i => $states ) {
		$ids = array_merge( $ids, get_posts( array( 'post_type' => 'epso_post', 'post_status' => 'publish', 'fields' => 'ids', 'posts_per_page' => $i ? 200 : 500, 'meta_query' => array( array( 'key' => '_epso_state', 'value' => $states, 'compare' => 'IN' ) ) ) ) );
	}
	return array_map( 'epso_full', $ids );
}

function epso_body( $req ) { $b = $req->get_json_params(); return is_array( $b ) ? $b : array(); }

function epso_r_create( $req ) {
	$id = epso_save( epso_body( $req ) );
	return is_wp_error( $id ) ? $id : epso_full( $id );
}
function epso_r_update( $req ) {
	if ( $no = epso_maker_stop( (int) $req['id'] ) ) return $no;
	$id = epso_save( epso_body( $req ), (int) $req['id'] );
	return is_wp_error( $id ) ? $id : epso_full( $id );
}
function epso_r_delete( $req ) {
	$p = epso_get( (int) $req['id'] );
	if ( ! $p ) return epso_missing();
	if ( $no = epso_maker_stop( $p['id'] ) ) return $no;
	if ( 'publishing' === $p['state'] ) return new WP_Error( 'epso_busy', 'This post is being published right now.', array( 'status' => 409 ) );
	wp_trash_post( $p['id'] );
	return array( 'ok' => true );
}
function epso_missing() { return new WP_Error( 'epso_missing', 'This post was not found.', array( 'status' => 404 ) ); }

function epso_ready( $id ) {
	$p = epso_get( $id );
	if ( ! $p ) return epso_missing();
	$bad = epso_problems( $p );
	return $bad ? new WP_Error( 'epso_notready', implode( ' ', $bad ), array( 'status' => 400 ) ) : $p;
}

function epso_r_schedule( $req ) {
	return epso_schedule( (int) $req['id'], (int) ( epso_body( $req )['at'] ?? 0 ) );
}
function epso_schedule( $id, $at ) {
	if ( $at < time() + 60 ) return new WP_Error( 'epso_past', 'Choose a time in the future.', array( 'status' => 400 ) );
	$p = epso_ready( $id );
	if ( is_wp_error( $p ) ) return $p;
	if ( ! in_array( $p['state'], array( 'draft', 'scheduled' ), true ) ) return new WP_Error( 'epso_locked', 'This post cannot be scheduled now.', array( 'status' => 409 ) );
	if ( ! epso_claim( $id, $p['state'], 'draft' ) && 'draft' !== get_post_meta( $id, '_epso_state', true ) ) return new WP_Error( 'epso_locked', 'This post is already being published.', array( 'status' => 409 ) );
	update_post_meta( $id, '_epso_at', $at );
	update_post_meta( $id, '_epso_state', 'scheduled' );
	wp_schedule_single_event( $at + 5, 'epso_soon', array( $id ) );
	return epso_full( $id );
}
function epso_r_unschedule( $req ) {
	$id = (int) $req['id'];
	if ( ! epso_get( $id ) ) return epso_missing();
	if ( ! epso_claim( $id, 'scheduled', 'draft' ) ) return new WP_Error( 'epso_locked', 'This post is not waiting any more.', array( 'status' => 409 ) );
	delete_post_meta( $id, '_epso_at' );
	return epso_full( $id );
}

function epso_r_publish( $req ) {
	$id = (int) $req['id'];
	$p  = epso_ready( $id );
	if ( is_wp_error( $p ) ) return $p;
	if ( ! in_array( $p['state'], array( 'draft', 'scheduled' ), true ) || ! epso_claim( $id, $p['state'], 'publishing' ) ) return new WP_Error( 'epso_locked', 'This post is already on its way or published.', array( 'status' => 409 ) );
	update_post_meta( $id, '_epso_at', time() );
	epso_run( $id );
	return epso_full( $id );
}

/** Send again, only to the places that failed. */
function epso_r_retry( $req ) {
	$id = (int) $req['id'];
	$p  = epso_ready( $id );
	if ( is_wp_error( $p ) ) return $p;
	if ( ! in_array( $p['state'], array( 'failed', 'partly' ), true ) || ! epso_claim( $id, $p['state'], 'publishing' ) ) return new WP_Error( 'epso_locked', 'There is nothing to send again.', array( 'status' => 409 ) );
	$r = array_filter( epso_results( $id ), function ( $x ) { return 'done' === $x['state']; } );
	epso_set_results( $id, $r );
	epso_run( $id );
	return epso_full( $id );
}

function epso_r_ai( $req ) {
	$b     = epso_body( $req );
	$posts = epso_ai_write( mb_substr( sanitize_textarea_field( $b['topic'] ?? '' ), 0, 600 ), sanitize_key( $b['language'] ?? 'mix' ), max( 1, min( 'video' === ( $b['kind'] ?? '' ) ? 1 : 7, (int) ( $b['count'] ?? 3 ) ) ), sanitize_key( $b['audience'] ?? 'all' ), isset( EPSO_KINDS[ $b['kind'] ?? '' ] ) ? $b['kind'] : 'picture' );
	if ( is_wp_error( $posts ) ) return $posts;
	return epso_store_written( $posts, 'claude' );
}

function epso_r_settings( $req ) {
	$b = epso_body( $req );
	foreach ( array( 'app_id', 'config_id' ) as $k ) {
		if ( ! isset( $b[ $k ] ) ) continue;
		$v = trim( (string) $b[ $k ] );
		if ( '' !== $v && ! ctype_digit( $v ) ) return new WP_Error( 'epso_bad', 'The App ID and Configuration ID have only numbers.', array( 'status' => 400 ) );
		update_option( 'epso_' . $k, $v, false );
	}
	if ( isset( $b['yt_id'] ) ) update_option( 'epso_yt_id', sanitize_text_field( $b['yt_id'] ), false );
	if ( isset( $b['more'] ) && is_array( $b['more'] ) ) update_option( 'epso_more', array( 'talk' => ! empty( $b['more']['talk'] ), 'dm' => ! empty( $b['more']['dm'] ) && ! empty( $b['more']['talk'] ) ), false );
	foreach ( array( 'app_secret', 'ai_key', 'yt_secret' ) as $k ) {
		if ( isset( $b[ $k ] ) && is_string( $b[ $k ] ) ) epso_set_secret( $k, trim( $b[ $k ] ) );
	}
	return epso_state();
}

function epso_r_connect() {
	if ( ! get_option( 'epso_app_id' ) || ! epso_secret( 'app_secret' ) ) return new WP_Error( 'epso_noapp', 'Save the App ID and App Secret first.', array( 'status' => 400 ) );
	return array( 'url' => epso_login_url() );
}
function epso_r_page( $req ) {
	$ok = epso_choose_page( (string) ( epso_body( $req )['page_id'] ?? '' ) );
	return is_wp_error( $ok ) ? $ok : epso_state();
}
function epso_r_disconnect() { epso_disconnect(); return epso_state(); }
