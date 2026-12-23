<?php
/**
 * Email confirmation for new WordPower accounts (0.3.4).
 * A new account stays closed until the person opens the link in the email. The link works for 2 days; a new one can be asked for.
 * User meta: epw_confirm = array( hash, expires, sent ) while the email is not confirmed. Accounts made before 0.3.4 do not have it.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epw_unconfirmed( $uid ) { return (bool) get_user_meta( $uid, 'epw_confirm', true ); }

/** The page the app is on. */
function epw_app_url() {
	$p = get_page_by_path( 'wordpower' );
	return $p && 'publish' === $p->post_status ? get_permalink( $p ) : home_url( '/wordpower/' );
}

/** Make a new link and send it. Returns false when the website could not send the email. */
function epw_send_confirm( $uid ) {
	$u = get_userdata( $uid );
	if ( ! $u ) return false;
	$key = wp_generate_password( 32, false );
	update_user_meta( $uid, 'epw_confirm', array( 'hash' => hash( 'sha256', $key ), 'expires' => time() + 2 * DAY_IN_SECONDS, 'sent' => time() ) );
	$url  = add_query_arg( 'epw_confirm', $uid . '-' . $key, epw_app_url() );
	$name = preg_match( '#[/@:]|\.\S#', $u->display_name ) ? 'Learner' : esc_html( mb_substr( $u->display_name, 0, 40 ) ); // no links in the greeting: nobody can use this email for spam
	$html = '<div style="background:#fdeaf1;padding:24px 12px;font-family:Arial,sans-serif;color:#3f1d5c"><div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:20px;padding:28px">'
		. '<p style="margin:0 0 14px;font-size:20px;font-weight:bold;color:#5b2a86">Easy Peasy English WordPower</p>'
		. '<p style="font-size:16px;line-height:1.6;margin:0 0 12px">Assalam o Alaikum ' . $name . ',</p>'
		. '<p style="font-size:16px;line-height:1.6;margin:0 0 18px">Thank you for joining WordPower. Please press the button to confirm your email. Then you can log in and start learning.</p>'
		. '<p style="margin:0 0 18px"><a href="' . esc_url( $url ) . '" style="display:inline-block;background:#5b2a86;color:#ffffff;text-decoration:none;font-weight:bold;font-size:17px;border-radius:12px;padding:14px 26px">Confirm My Email</a></p>'
		. '<p dir="rtl" style="font-size:17px;line-height:2;margin:0 0 18px;text-align:right">اپنی ای میل کی تصدیق کے لیے اوپر والا بٹن دبائیں۔ اس کے بعد لاگ اِن کر کے سیکھنا شروع کریں۔</p>'
		. '<p style="font-size:13px;line-height:1.6;color:#6e5f80;margin:0 0 8px">If the button does not work, open this link:<br><a href="' . esc_url( $url ) . '" style="color:#5b2a86;word-break:break-all">' . esc_html( $url ) . '</a></p>'
		. '<p style="font-size:13px;line-height:1.6;color:#6e5f80;margin:0">The link works for 2 days. If you did not make this account, please ignore this email.</p></div></div>';
	return (bool) wp_mail( $u->user_email, 'Confirm Your Email - Easy Peasy WordPower', $html, array( 'Content-Type: text/html; charset=UTF-8' ) );
}

/** The link in the email: confirm, then open the app with a message. */
add_action( 'template_redirect', function () {
	if ( empty( $_GET['epw_confirm'] ) || ! is_string( $_GET['epw_confirm'] ) ) return;
	nocache_headers();
	do_action( 'litespeed_control_set_nocache', 'wordpower email link' );
	$say = 'bad';
	if ( preg_match( '/^(\d+)-([A-Za-z0-9]{32})$/', wp_unslash( $_GET['epw_confirm'] ), $m ) && get_userdata( (int) $m[1] ) ) {
		$c = get_user_meta( (int) $m[1], 'epw_confirm', true );
		if ( ! is_array( $c ) ) {
			$say = get_user_meta( (int) $m[1], 'epw_confirmed', true ) ? 'done' : 'bad'; // the link was opened a second time
		} elseif ( hash_equals( $c['hash'], hash( 'sha256', $m[2] ) ) ) {
			if ( $c['expires'] >= time() ) {
				delete_user_meta( (int) $m[1], 'epw_confirm' );
				update_user_meta( (int) $m[1], 'epw_confirmed', time() );
				$say = 'done';
			} else {
				$say = 'old';
			}
		}
	}
	wp_safe_redirect( add_query_arg( 'epw_mail', $say, epw_app_url() ) . '#epw-signup' );
	exit;
}, 1 );

/** No log-in anywhere on the website before the email is confirmed (the password must be right to see this message). */
add_filter( 'wp_authenticate_user', function ( $user, $password = '' ) {
	if ( $user instanceof WP_User && epw_unconfirmed( $user->ID ) && wp_check_password( $password, $user->user_pass, $user->ID ) ) {
		return new WP_Error( 'epw_unconfirmed', 'Please confirm your email first. We sent you a link. Look in your Inbox and in Spam.' );
	}
	return $user;
}, 20, 2 );

/** A new password through the email link also proves that the email is theirs. */
add_action( 'after_password_reset', function ( $user ) {
	if ( epw_unconfirmed( $user->ID ) ) { delete_user_meta( $user->ID, 'epw_confirm' ); update_user_meta( $user->ID, 'epw_confirmed', time() ); }
} );

add_action( 'rest_api_init', function () {
	register_rest_route( 'epw/v1', '/resend', array( 'methods' => 'POST', 'callback' => 'epw_rest_resend', 'permission_callback' => '__return_true' ) );
} );

/** Send the link again. The answer is the same for every address, so nobody can find out who has an account. */
function epw_rest_resend( WP_REST_Request $req ) {
	if ( epw_too_many( 'resend', 10 ) ) return new WP_Error( 'epw_slow', 'Too many tries. Please wait an hour.', array( 'status' => 429 ) );
	$u = get_user_by( 'email', sanitize_email( (string) $req['email'] ) );
	$c = $u ? get_user_meta( $u->ID, 'epw_confirm', true ) : '';
	if ( is_array( $c ) && $c['sent'] < time() - MINUTE_IN_SECONDS ) epw_send_confirm( $u->ID );
	return rest_ensure_response( array( 'ok' => true, 'message' => 'If this email is waiting to be confirmed, a new link is on its way. Look in your Inbox and in Spam.' ) );
}
