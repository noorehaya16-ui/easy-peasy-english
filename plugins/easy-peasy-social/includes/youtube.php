<?php
/** YouTube: connecting with the owner's own Google app, and uploading in pieces that can be continued after a break. */
if ( ! defined( 'ABSPATH' ) ) exit;

const EPSO_YT_PIECE = 8388608; // 8 MB (Google wants a multiple of 256 KB)

function epso_yt_on() { return (bool) get_option( 'epso_yt_channel' ) && '' !== epso_secret( 'yt_refresh' ); }

function epso_yt_login_url() {
	$state = 'yt' . wp_generate_password( 32, false );
	set_transient( 'epso_yt_state_' . get_current_user_id(), $state, 15 * MINUTE_IN_SECONDS );
	return 'https://accounts.google.com/o/oauth2/v2/auth?' . http_build_query( array(
		'client_id' => get_option( 'epso_yt_id', '' ), 'redirect_uri' => epso_studio_url(), 'response_type' => 'code', 'state' => $state,
		'scope' => 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly', 'access_type' => 'offline', 'prompt' => 'consent',
	) );
}

/** One call to Google. Codes: epso_unsure (no clear answer), epso_auth (connect again), epso_google (Google said no). */
function epso_google( $method, $url, $args = array() ) {
	$res = wp_remote_request( $url, $args + array( 'method' => $method, 'timeout' => 90, 'redirection' => 0 ) );
	if ( is_wp_error( $res ) ) return new WP_Error( 'epso_unsure', 'No answer from Google: ' . $res->get_error_message() );
	$code = (int) wp_remote_retrieve_response_code( $res );
	$body = json_decode( wp_remote_retrieve_body( $res ), true );
	if ( $code >= 500 ) return new WP_Error( 'epso_unsure', "Google gave an unclear answer ($code)." );
	if ( $code >= 400 ) {
		$why = is_array( $body['error'] ?? null ) ? ( $body['error']['message'] ?? '' ) : ( $body['error_description'] ?? ( $body['error'] ?? '' ) );
		$end = 401 === $code || 'invalid_grant' === ( $body['error'] ?? '' );
		return new WP_Error( $end ? 'epso_auth' : 'epso_google', ( $end ? 'The YouTube connection has ended. Open Accounts and connect YouTube again. ' : 'YouTube: ' ) . wp_strip_all_tags( $why ?: "error $code" ), array( 'code' => $code ) );
	}
	return array( 'code' => $code, 'body' => is_array( $body ) ? $body : array(), 'location' => (string) wp_remote_retrieve_header( $res, 'location' ), 'range' => (string) wp_remote_retrieve_header( $res, 'range' ) );
}

function epso_yt_finish( $code, $state ) {
	$key  = 'epso_yt_state_' . get_current_user_id();
	$want = get_transient( $key );
	delete_transient( $key );
	if ( ! $want || ! hash_equals( $want, $state ) ) return new WP_Error( 'epso_state', 'The connection took too long or came from another window. Please try again.' );
	$r = epso_google( 'POST', 'https://oauth2.googleapis.com/token', array( 'body' => array( 'code' => $code, 'client_id' => get_option( 'epso_yt_id', '' ), 'client_secret' => epso_secret( 'yt_secret' ), 'redirect_uri' => epso_studio_url(), 'grant_type' => 'authorization_code' ) ) );
	if ( is_wp_error( $r ) ) return $r;
	if ( empty( $r['body']['refresh_token'] ) ) return new WP_Error( 'epso_google', 'Google did not give a lasting connection. Please connect YouTube again.' );
	$c = epso_google( 'GET', 'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', array( 'headers' => array( 'Authorization' => 'Bearer ' . $r['body']['access_token'] ) ) );
	if ( is_wp_error( $c ) ) return $c;
	if ( empty( $c['body']['items'][0]['id'] ) ) return new WP_Error( 'epso_google', 'This Google account has no YouTube channel. Make a channel first, or choose the account that has it.' );
	epso_set_secret( 'yt_refresh', $r['body']['refresh_token'] );
	epso_set_secret( 'yt_access', '' );
	update_option( 'epso_yt_channel', array( 'id' => $c['body']['items'][0]['id'], 'name' => sanitize_text_field( $c['body']['items'][0]['snippet']['title'] ?? 'YouTube' ) ), false );
	return true;
}

function epso_yt_token() {
	$a = json_decode( epso_secret( 'yt_access' ), true );
	if ( $a && $a['until'] > time() + 120 ) return $a['token'];
	$r = epso_google( 'POST', 'https://oauth2.googleapis.com/token', array( 'body' => array( 'client_id' => get_option( 'epso_yt_id', '' ), 'client_secret' => epso_secret( 'yt_secret' ), 'refresh_token' => epso_secret( 'yt_refresh' ), 'grant_type' => 'refresh_token' ) ) );
	if ( is_wp_error( $r ) ) return $r;
	epso_set_secret( 'yt_access', wp_json_encode( array( 'token' => $r['body']['access_token'], 'until' => time() + (int) ( $r['body']['expires_in'] ?? 3000 ) ) ) );
	return $r['body']['access_token'];
}

function epso_yt_disconnect() {
	epso_set_secret( 'yt_refresh', '' );
	epso_set_secret( 'yt_access', '' );
	delete_option( 'epso_yt_channel' );
}

/**
 * Google keeps one upload address per video. We always ask it how much has arrived before we go on,
 * so a break can never put the same video up twice.
 */
function epso_to_youtube( $p, $r, $save ) {
	$token = epso_yt_token();
	if ( is_wp_error( $token ) ) return 'epso_unsure' === $token->get_error_code() && 'preparing' === $r['state'] ? $r : epso_fail( $token );
	$file = get_attached_file( $p['media'][0]['id'] );
	$size = $file && file_exists( $file ) ? filesize( $file ) : 0;
	if ( ! $size ) return array( 'state' => 'failed', 'error' => 'The video file is not on the website any more.' );
	$type = get_post_mime_type( $p['media'][0]['id'] ) ?: 'video/mp4';
	$done = function ( $x ) { return array( 'state' => 'done', 'id' => $x['body']['id'], 'link' => 'https://www.youtube.com/watch?v=' . $x['body']['id'] ); };

	if ( empty( $r['upload'] ) ) {
		$yt    = (array) $p['yt'];
		$title = ( $yt['title'] ?? '' ) ?: mb_substr( str_replace( array( '<', '>' ), '', $p['title'] ), 0, 100 );
		$body  = array(
			'snippet' => array( 'title' => $title, 'description' => mb_substr( str_replace( array( '<', '>' ), '', epso_tracked( $p['caption'], 'yt' . $p['id'] ) ), 0, 4900 ), 'categoryId' => '27', 'tags' => array_values( array_filter( array_map( 'trim', explode( ',', $yt['tags'] ?? '' ) ) ) ) ),
			'status'  => array( 'privacyStatus' => 'public', 'selfDeclaredMadeForKids' => ! empty( $yt['kids'] ) ),
		);
		$s = epso_google( 'POST', 'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', array(
			'headers' => array( 'Authorization' => "Bearer $token", 'Content-Type' => 'application/json; charset=UTF-8', 'X-Upload-Content-Length' => $size, 'X-Upload-Content-Type' => $type ),
			'body' => wp_json_encode( $body ),
		) );
		if ( is_wp_error( $s ) ) return epso_fail( $s );
		if ( 0 !== strpos( $s['location'], 'https://' ) ) return array( 'state' => 'failed', 'error' => 'YouTube gave no upload address. Please try again.' );
		$r = array( 'state' => 'preparing', 'upload' => $s['location'], 'since' => time() );
		$save( $r );
		$at = 0;
	} else {
		$q = epso_google( 'PUT', $r['upload'], array( 'headers' => array( 'Authorization' => "Bearer $token", 'Content-Length' => 0, 'Content-Range' => "bytes */$size" ) ) );
		if ( is_wp_error( $q ) ) {
			if ( 'epso_unsure' === $q->get_error_code() && time() - (int) $r['since'] < DAY_IN_SECONDS ) return $r;
			return epso_unsure_result( $q->get_error_message() );
		}
		if ( $q['code'] < 300 && ! empty( $q['body']['id'] ) ) return $done( $q );
		$at = preg_match( '/-(\d+)$/', $q['range'], $m ) ? (int) $m[1] + 1 : 0;
	}
	$until = time() + 100;
	$fh    = fopen( $file, 'rb' );
	while ( $at < $size && time() < $until ) {
		fseek( $fh, $at );
		$part = fread( $fh, EPSO_YT_PIECE );
		$last = $at + strlen( $part ) - 1;
		$x    = epso_google( 'PUT', $r['upload'], array( 'headers' => array( 'Authorization' => "Bearer $token", 'Content-Type' => $type, 'Content-Range' => "bytes $at-$last/$size" ), 'body' => $part ) );
		if ( is_wp_error( $x ) ) {
			fclose( $fh );
			return 'epso_unsure' === $x->get_error_code() ? $r : epso_fail( $x ); // the next tick asks how much arrived
		}
		if ( $x['code'] < 300 ) {
			fclose( $fh );
			return empty( $x['body']['id'] ) ? epso_unsure_result( 'YouTube gave an unclear answer' ) : $done( $x );
		}
		$at = preg_match( '/-(\d+)$/', $x['range'], $m ) ? (int) $m[1] + 1 : 0;
	}
	fclose( $fh );
	return $r;
}
