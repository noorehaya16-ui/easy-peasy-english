<?php
/**
 * Login guard: stops password guessing on every login form of the site
 * (LMS login page and wp-login.php).
 *  - 5 wrong passwords for one username from one device/connection  → that pair waits 15 minutes.
 *  - 20 wrong passwords for one username from anywhere within 1 hour → that username waits 1 hour.
 * The site sits behind Hostinger's CDN, so the visitor IP is not always exact; locking per
 * username + IP (and never per IP alone) means one person's mistakes can never lock out everyone.
 * An admin password reset unlocks the account at once.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPE_LL_TRIES', 5 );
define( 'EPE_LL_WAIT', 15 * MINUTE_IN_SECONDS );
define( 'EPE_LL_USER_TRIES', 20 );
define( 'EPE_LL_USER_WAIT', HOUR_IN_SECONDS );

function epe_client_ip() {
	foreach ( array( 'HTTP_CF_CONNECTING_IP', 'HTTP_X_FORWARDED_FOR', 'HTTP_X_REAL_IP', 'REMOTE_ADDR' ) as $h ) {
		if ( empty( $_SERVER[ $h ] ) ) continue;
		$ip = trim( explode( ',', wp_unslash( $_SERVER[ $h ] ) )[0] );
		if ( filter_var( $ip, FILTER_VALIDATE_IP ) ) return $ip;
	}
	return '0.0.0.0';
}

/** Turn "email or username" into the account's login name, lower case. */
function epe_ll_login( $username ) {
	$username = trim( (string) $username );
	if ( is_email( $username ) ) {
		$u = get_user_by( 'email', $username );
		if ( $u ) $username = $u->user_login;
	}
	return strtolower( $username );
}

function epe_ll_keys( $login ) {
	return array(
		'pair' => 'epe_ll_p_' . md5( $login . '|' . epe_client_ip() ),
		'user' => 'epe_ll_u_' . md5( $login ),
	);
}

/** Seconds left on a lock for this login from this device, or 0. */
function epe_ll_locked( $login ) {
	if ( '' === $login ) return 0;
	$u      = get_user_by( 'login', $login );
	$unlock = $u ? (int) get_user_meta( $u->ID, 'epe_unlock_at', true ) : 0;
	$left   = 0;
	foreach ( epe_ll_keys( $login ) as $k ) {
		$lock = get_transient( $k . '_lock' );
		if ( is_array( $lock ) && $lock['at'] > $unlock && $lock['until'] > time() ) $left = max( $left, $lock['until'] - time() );
	}
	return $left;
}

// Runs after the password check, so a locked account is refused even with the right password.
add_filter( 'authenticate', function ( $user, $username ) {
	if ( '' === (string) $username ) return $user;
	$left = epe_ll_locked( epe_ll_login( $username ) );
	if ( $left ) {
		return new WP_Error( 'epe_locked', sprintf( 'Too many wrong passwords. Please wait %d minutes and try again.', ceil( $left / 60 ) ) );
	}
	return $user;
}, 99, 2 );

add_action( 'wp_login_failed', function ( $username, $error = null ) {
	if ( $error instanceof WP_Error && array_intersect( $error->get_error_codes(), array( 'epe_locked', 'epe_paused', 'empty_username', 'empty_password' ) ) ) return;
	$login = epe_ll_login( $username );
	if ( '' === $login ) return;
	$keys  = epe_ll_keys( $login );
	$rules = array( 'pair' => array( EPE_LL_TRIES, EPE_LL_WAIT ), 'user' => array( EPE_LL_USER_TRIES, EPE_LL_USER_WAIT ) );
	foreach ( $rules as $which => $r ) {
		$k = $keys[ $which ];
		$n = (int) get_transient( $k ) + 1;
		if ( $n >= $r[0] ) {
			set_transient( $k . '_lock', array( 'at' => time(), 'until' => time() + $r[1] ), $r[1] );
			delete_transient( $k );
			if ( $error instanceof WP_Error ) { // tell the person now, not only on the next try
				foreach ( $error->get_error_codes() as $c ) $error->remove( $c );
				$error->add( 'epe_locked', 'Too many wrong passwords. Please wait ' . ceil( $r[1] / 60 ) . ' minutes and try again.' );
			}
		} else {
			set_transient( $k, $n, $r[1] );
		}
	}
}, 5, 2 ); // before the LMS page redirect (priority 10)

add_action( 'wp_login', function ( $login ) {
	$keys = epe_ll_keys( strtolower( $login ) );
	delete_transient( $keys['pair'] );
} );

/** Called when an admin sets a new password: unlock at once. */
function epe_ll_unlock( $uid ) {
	update_user_meta( $uid, 'epe_unlock_at', time() );
	$u = get_userdata( $uid );
	if ( $u ) delete_transient( epe_ll_keys( strtolower( $u->user_login ) )['user'] );
}
add_action( 'after_password_reset', function ( $user ) { epe_ll_unlock( $user->ID ); } );
add_action( 'profile_update', function ( $uid, $old ) {
	$u = get_userdata( $uid );
	if ( $u && $old && $u->user_pass !== $old->user_pass ) epe_ll_unlock( $uid );
}, 10, 2 );
add_action( 'wp_set_password', function ( $password, $uid ) { epe_ll_unlock( $uid ); }, 10, 2 );
