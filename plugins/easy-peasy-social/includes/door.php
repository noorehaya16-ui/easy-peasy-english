<?php
/** The studio's own login page: made for phones, and ready to be put on the home screen as an app. */
if ( ! defined( 'ABSPATH' ) ) exit;

/** Shown in place of the studio when nobody is logged in, or when the person is not in the team. */
function epso_door() {
	$bad = ''; $good = ''; $email = ''; $ask = isset( $_GET['password'] );
	if ( 'POST' === ( $_SERVER['REQUEST_METHOD'] ?? '' ) && isset( $_POST['epso_do'] ) ) {
		$email = trim( sanitize_text_field( wp_unslash( $_POST['email'] ?? '' ) ) );
		$from  = wp_parse_url( (string) ( $_SERVER['HTTP_ORIGIN'] ?? '' ), PHP_URL_HOST );
		if ( $from && $from !== wp_parse_url( home_url(), PHP_URL_HOST ) ) $bad = 'Please open this page again and try once more.';
		elseif ( 'password' === $_POST['epso_do'] ) {
			$ask  = true;
			$key  = 'epso_pw_' . md5( (string) ( $_SERVER['REMOTE_ADDR'] ?? '' ) );
			$n    = (int) get_transient( $key );
			if ( ! is_email( $email ) ) $bad = 'Write your full email address.';
			elseif ( $n >= 5 ) $bad = 'Too many tries. Please wait one hour.';
			else {
				set_transient( $key, $n + 1, HOUR_IN_SECONDS );
				$u = get_user_by( 'email', $email );
				if ( $u && epso_role( $u->ID ) ) retrieve_password( $u->user_login );
				$good = 'If this email is in the team, a link is on its way. Open the email (look in Spam too), make your password, then come back here and log in.'; // the same words for every email
				$ask  = false;
			}
		} else {
			$u = wp_signon( array( 'user_login' => $email, 'user_password' => (string) wp_unslash( $_POST['pass'] ?? '' ), 'remember' => true ), is_ssl() );
			if ( ! is_wp_error( $u ) ) { wp_safe_redirect( epso_studio_url() ); exit; }
			$same = array( 'incorrect_password', 'invalid_username', 'invalid_email', 'empty_password', 'empty_username' );
			$bad  = in_array( $u->get_error_code(), $same, true ) ? 'The email or the password is not right.' : wp_strip_all_tags( $u->get_error_message() );
		}
	}
	// The learning portal sends a failed login back to the page it came from, with this word in the address.
	if ( isset( $_GET['epe_login'] ) && ! $bad && ! $good ) $bad = 'locked' === $_GET['epe_login'] ? 'Too many tries. Please wait a little, then try again.' : 'The email or the password is not right.';
	$in = is_user_logged_in();
	status_header( $in ? 403 : 200 );
	header( 'Content-Type: text/html; charset=utf-8' );
	$a = EPSO_URL . 'assets/'; $v = EPSO_VERSION; $here = epso_studio_url();
	?><!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Social Studio | Easy Peasy English</title>
<link rel="manifest" href="<?php echo esc_url( $a . "app.json?v=$v" ); ?>"><meta name="theme-color" content="#682872">
<link rel="icon" href="<?php echo esc_url( $a . 'icon-192.png' ); ?>"><link rel="apple-touch-icon" href="<?php echo esc_url( $a . 'icon-192.png' ); ?>"><meta name="apple-mobile-web-app-title" content="Social Studio">
<link rel="stylesheet" href="<?php echo esc_url( $a . "studio.css?v=$v" ); ?>">
</head><body class="door"><main>
<img src="<?php echo esc_url( $a . 'icon-192.png' ); ?>" alt="" width="84" height="84"><h1>Social Studio</h1><p class="muted">Easy Peasy English</p>
<?php if ( $bad ) echo '<div class="note bad" role="alert">' . esc_html( $bad ) . '</div>'; if ( $good ) echo '<div class="note good" role="status">' . esc_html( $good ) . '</div>';
if ( $in ) : ?>
<div class="note">You are logged in as <?php echo esc_html( wp_get_current_user()->display_name ); ?>. This page is only for the school admin and the social media team.</div>
<a class="btn main" href="<?php echo esc_url( wp_logout_url( $here ) ); ?>">Use Another Account</a>
<?php elseif ( $ask ) : ?>
<form method="post" action="<?php echo esc_url( $here ); ?>"><input type="hidden" name="epso_do" value="password">
<p>Write your email. We send you a link to make your password.</p>
<label>Email<input type="email" name="email" value="<?php echo esc_attr( $email ); ?>" autocomplete="username" required></label>
<button class="btn main">Send The Link</button></form><a href="<?php echo esc_url( $here ); ?>">Back To Log In</a>
<?php else : ?>
<form method="post" action="<?php echo esc_url( $here ); ?>"><input type="hidden" name="epso_do" value="login">
<label>Email<input type="text" inputmode="email" name="email" value="<?php echo esc_attr( $email ); ?>" autocomplete="username" autocapitalize="none" required></label>
<label>Password<input type="password" name="pass" id="pass" autocomplete="current-password" required></label>
<label class="tick"><input type="checkbox" id="see"> Show Password</label>
<button class="btn main">Log In</button></form><a href="<?php echo esc_url( add_query_arg( 'password', 1, $here ) ); ?>">First Time Here, Or Forgot Your Password?</a>
<?php endif; ?>
<div class="app" id="app" hidden><button type="button" class="btn" id="get" hidden>Install The App</button><p class="muted" id="how" hidden></p></div>
</main><script>
(function(){var d=document,g=function(i){return d.getElementById(i)},see=g('see'),ask=null;
if(see)see.onchange=function(){g('pass').type=see.checked?'text':'password'};
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
g('app').hidden=false;var ios=/iPhone|iPad/.test(navigator.userAgent),how=g('how');how.hidden=false;
how.textContent=ios?'App ki tarah kholne ke liye: Safari mein Share dabayein, phir Add to Home Screen.':'App ki tarah kholne ke liye: Chrome ke 3 dots dabayein, phir Add to Home screen.';
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ask=e;how.hidden=true;g('get').hidden=false});
g('get').onclick=function(){if(ask){ask.prompt();ask=null;g('get').hidden=true}};
window.addEventListener('appinstalled',function(){g('app').hidden=true})})();
</script></body></html><?php
}
