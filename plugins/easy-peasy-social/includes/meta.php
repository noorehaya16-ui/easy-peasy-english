<?php
/** Facebook Page and Instagram: connecting, and calls to Meta's Graph API. */
if ( ! defined( 'ABSPATH' ) ) exit;

const EPSO_SCOPES = array(
	'base' => 'pages_show_list,pages_read_engagement,pages_manage_posts,business_management,instagram_basic,instagram_content_publish',
	'talk' => 'read_insights,pages_read_user_content,pages_manage_engagement,instagram_manage_comments,instagram_manage_insights', // results and comments
	'dm'   => 'pages_messaging,instagram_manage_messages', // messages
);

/** Which extra parts the owner has switched on. Results and comments are on at first, messages are off. */
function epso_more() { return wp_parse_args( get_option( 'epso_more', array() ), array( 'talk' => true, 'dm' => false ) ); }
function epso_scopes() {
	$s = EPSO_SCOPES['base'];
	foreach ( epso_more() as $k => $on ) if ( $on && isset( EPSO_SCOPES[ $k ] ) ) $s .= ',' . EPSO_SCOPES[ $k ];
	return $s;
}

function epso_studio_url( $args = array() ) { return add_query_arg( $args, home_url( '/social-studio/' ) ); }

/**
 * One Graph API call. Error codes: epso_auth (connect again), epso_unsure (no answer: Meta may or may not have done it),
 * epso_meta (Meta said no).
 */
function epso_graph( $method, $path, $params, $token = '' ) {
	$url = 'https://graph.facebook.com/' . EPSO_GRAPH . '/' . ltrim( $path, '/' );
	if ( $token ) {
		$params['access_token'] = $token;
		$secret = epso_secret( 'app_secret' );
		if ( $secret ) $params['appsecret_proof'] = hash_hmac( 'sha256', $token, $secret );
	}
	$args = array( 'timeout' => 60, 'redirection' => 0 );
	if ( 'GET' === $method ) $res = wp_remote_get( $url . '?' . http_build_query( $params ), $args );
	else $res = wp_remote_post( $url, $args + array( 'body' => $params ) );
	if ( is_wp_error( $res ) ) return new WP_Error( 'epso_unsure', 'No answer from Meta: ' . $res->get_error_message() );
	$body = json_decode( wp_remote_retrieve_body( $res ), true );
	$code = (int) wp_remote_retrieve_response_code( $res );
	if ( isset( $body['error'] ) ) {
		$e   = $body['error'];
		$msg = trim( ( $e['error_user_msg'] ?? '' ) ?: ( $e['message'] ?? 'Unknown error' ) );
		if ( 190 === (int) ( $e['code'] ?? 0 ) ) {
			update_option( 'epso_reconnect', 1, false );
			return new WP_Error( 'epso_auth', 'The connection has ended. Open Accounts and connect again. (' . $msg . ')' );
		}
		return new WP_Error( 'epso_meta', 'Meta: ' . $msg );
	}
	if ( $code >= 500 || ! is_array( $body ) ) return new WP_Error( 'epso_unsure', 'Meta gave an unclear answer (' . $code . ').' );
	if ( $code >= 400 ) return new WP_Error( 'epso_meta', 'Meta refused the request (' . $code . ').' );
	return $body;
}

/** The connected Page (id, name, ig_id, ig_name) or null. The token stays in epso_secrets. */
function epso_account() {
	$a = get_option( 'epso_account', null );
	return is_array( $a ) && ! empty( $a['page_id'] ) ? $a : null;
}

function epso_login_url() {
	$state = wp_generate_password( 32, false );
	set_transient( 'epso_state_' . get_current_user_id(), $state, 15 * MINUTE_IN_SECONDS );
	$q = array( 'client_id' => get_option( 'epso_app_id', '' ), 'redirect_uri' => epso_studio_url(), 'state' => $state, 'response_type' => 'code' );
	$config = get_option( 'epso_config_id', '' );
	if ( $config ) $q['config_id'] = $config; // Facebook Login for Business
	else $q['scope'] = epso_scopes();
	return 'https://www.facebook.com/' . EPSO_GRAPH . '/dialog/oauth?' . http_build_query( $q );
}

/** Meta sends the owner back here with a code. Returns true or WP_Error. */
function epso_finish_login( $code, $state ) {
	$key  = 'epso_state_' . get_current_user_id();
	$want = get_transient( $key );
	delete_transient( $key );
	if ( ! $want || ! hash_equals( $want, $state ) ) return new WP_Error( 'epso_state', 'The connection took too long or came from another window. Please try again.' );

	$app = array( 'client_id' => get_option( 'epso_app_id', '' ), 'client_secret' => epso_secret( 'app_secret' ) );
	$t   = epso_graph( 'GET', 'oauth/access_token', $app + array( 'redirect_uri' => epso_studio_url(), 'code' => $code ) );
	if ( is_wp_error( $t ) ) return $t;
	$long = epso_graph( 'GET', 'oauth/access_token', $app + array( 'grant_type' => 'fb_exchange_token', 'fb_exchange_token' => $t['access_token'] ?? '' ) );
	if ( is_wp_error( $long ) ) return $long;

	$pages = epso_graph( 'GET', 'me/accounts', array( 'fields' => 'id,name,access_token,instagram_business_account{id,username}', 'limit' => 100 ), $long['access_token'] ?? '' );
	if ( is_wp_error( $pages ) ) return $pages;
	$list = array();
	foreach ( (array) ( $pages['data'] ?? array() ) as $p ) {
		if ( empty( $p['access_token'] ) ) continue;
		$list[] = array(
			'page_id' => (string) $p['id'], 'page_name' => (string) $p['name'], 'token' => $p['access_token'],
			'ig_id' => (string) ( $p['instagram_business_account']['id'] ?? '' ), 'ig_name' => (string) ( $p['instagram_business_account']['username'] ?? '' ),
		);
	}
	if ( ! $list ) return new WP_Error( 'epso_nopage', 'No Facebook Page was shared. Connect again and tick your Page and your Instagram account in the Facebook window.' );
	epso_set_secret( 'pages', wp_json_encode( $list ) );
	if ( 1 === count( $list ) ) epso_choose_page( $list[0]['page_id'] );
	else delete_option( 'epso_account' );
	return true;
}

/** Pages waiting for a choice, without tokens. */
function epso_page_choices() {
	$out = array();
	foreach ( (array) json_decode( epso_secret( 'pages' ), true ) as $p ) {
		unset( $p['token'] );
		$out[] = $p;
	}
	return $out;
}

function epso_choose_page( $page_id ) {
	foreach ( (array) json_decode( epso_secret( 'pages' ), true ) as $p ) {
		if ( (string) $page_id !== $p['page_id'] ) continue;
		epso_set_secret( 'page_token', $p['token'] );
		unset( $p['token'] );
		update_option( 'epso_account', $p, false );
		delete_option( 'epso_reconnect' );
		delete_option( 'epso_talk_note' );
		return true;
	}
	return new WP_Error( 'epso_nopage', 'This Page was not found. Please connect again.', array( 'status' => 404 ) );
}

function epso_disconnect() {
	epso_set_secret( 'pages', '' );
	epso_set_secret( 'page_token', '' );
	delete_option( 'epso_account' );
	delete_option( 'epso_reconnect' );
}
