<?php
/**
 * "Forgot password?" for students, parents and teachers.
 * Most families have no email (or emails do not arrive), so a request goes to the admin,
 * who sends a new password on WhatsApp with one click. Accounts that have an email also
 * get WordPress's normal reset link.
 * The answer is always the same, so nobody can find out which usernames exist.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_school_wa() {
	return epe_wa_number( get_option( 'epe_school_wa', '923162138218' ) );
}

function epe_pw_requests() {
	$r = get_option( 'epe_pw_requests', array() );
	return is_array( $r ) ? $r : array();
}

/** Find an LMS account by username, email or WhatsApp number. Returns user ID or 0. */
function epe_find_account( $who ) {
	$who = trim( (string) $who );
	if ( '' === $who ) return 0;
	$u = get_user_by( 'login', $who );
	if ( ! $u && is_email( $who ) ) $u = get_user_by( 'email', $who );
	if ( ! $u ) {
		$num = epe_wa_number( $who );
		if ( strlen( $num ) >= 10 ) {
			foreach ( get_users( array( 'role__in' => array( 'epe_parent', 'epe_student', 'epe_teacher' ), 'meta_key' => 'epe_phone', 'fields' => 'ID', 'number' => 300 ) ) as $id ) {
				if ( epe_wa_number( get_user_meta( $id, 'epe_phone', true ) ) === $num ) {
					$c = get_userdata( $id );
					if ( ! $u || in_array( 'epe_parent', (array) $c->roles, true ) ) $u = $c; // a parent number wins over a child's copy
				}
			}
		}
	}
	if ( $u && ! array_intersect( array( 'epe_parent', 'epe_student', 'epe_teacher' ), (array) $u->roles ) ) return 0; // never the admin / website staff
	return $u ? (int) $u->ID : 0;
}

/** True when the name/email typed belongs to a website admin or staff account (not a student, parent or teacher). */
function epe_is_staff_name( $who ) {
	$who = trim( (string) $who );
	$u   = get_user_by( 'login', $who );
	if ( ! $u && is_email( $who ) ) $u = get_user_by( 'email', $who );
	return $u && ! array_intersect( array( 'epe_parent', 'epe_student', 'epe_teacher' ), (array) $u->roles );
}

function epe_forgot_box() {
	$sent = isset( $_GET['epe_login'] ) && 'help-sent' === $_GET['epe_login'];
	$h    = '<div class="epe-login">' . epe_logo_html( true ) . '<h2>Forgot your password?</h2>';
	if ( $sent ) {
		$who = isset( $_GET['who'] ) ? sanitize_text_field( wp_unslash( $_GET['who'] ) ) : '';
		$wa  = 'https://wa.me/' . epe_school_wa() . '?text=' . rawurlencode( "Assalam o Alaikum! I forgot my Easy Peasy English portal password.\nUsername / number: " . $who );
		$h  .= '<div class="epe-notice epe-notice-success">✅ Your request is saved.</div>';
		$h  .= '<p><strong>Last step:</strong> tap the green button and press <strong>Send</strong> in WhatsApp, so we can send your new password quickly.</p>';
		$h  .= '<p><a class="epe-btn epe-btn-big epe-btn-wa epe-wa-main" target="_blank" rel="noopener" href="' . esc_attr( $wa ) . '">💬 Send on WhatsApp</a></p>';
		$h  .= '<p class="epe-muted">If your account (or your parent\'s account) has an email address, we also sent a link to make a new password there. Please check the spam folder too.</p>';
		return $h . '<p><a href="' . esc_url( epe_login_url() ) . '">← Back to login</a></p></div>';
	}
	$h .= '<p>Write your <strong>username</strong> or your <strong>WhatsApp number</strong>. We will send you a new password on WhatsApp.</p>';
	$h .= '<form class="epe-form" method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '"><input type="hidden" name="action" value="epe_forgot">' . wp_nonce_field( 'epe_forgot', '_wpnonce', false, false );
	$h .= '<div style="position:absolute;left:-9999px" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></div>';
	$h .= epe_field( 'Username or WhatsApp number', epe_input( 'who', '', 'text', 'required autocomplete="username" placeholder="e.g. ayesha123 or 03xx xxxxxxx"' ) );
	$h .= epe_field( 'Your WhatsApp number (so we can reply)', epe_input( 'phone', '', 'tel', 'placeholder="03xx xxxxxxx"' ) );
	$h .= '<button class="epe-btn epe-btn-big">Send request</button></form>';
	return $h . '<p><a href="' . esc_url( epe_login_url() ) . '">← Back to login</a></p></div>';
}

/**
 * Email a "make a new password" link to the account's own email or, for a child with no email,
 * to the parents' emails. Returns 'sent', 'failed' or 'none' (no email to send to).
 */
function epe_send_reset_link( $uid ) {
	$u = get_userdata( $uid );
	if ( ! $u || epe_is_admin( $uid ) || user_can( $u, 'edit_posts' ) ) return 'none';
	$to = array();
	if ( is_email( $u->user_email ) ) $to[] = $u->user_email;
	if ( ! $to && epe_is_student( $uid ) ) {
		foreach ( epe_student_parent_ids( $uid ) as $pid ) { $p = get_userdata( $pid ); if ( $p && is_email( $p->user_email ) ) $to[] = $p->user_email; }
	}
	if ( ! $to ) return 'none';
	$key = get_password_reset_key( $u );
	if ( is_wp_error( $key ) ) return 'failed';
	$link = network_site_url( 'wp-login.php?action=rp&key=' . $key . '&login=' . rawurlencode( $u->user_login ), 'login' );
	$body = "Assalam o Alaikum!\n\nSomeone asked for a new Easy Peasy English portal password for:\n"
		. 'Name: ' . $u->display_name . "\nUsername: " . $u->user_login . "\n\n"
		. "Open this link to make a new password (it works for 24 hours):\n" . $link . "\n\n"
		. 'Then log in here: ' . epe_login_url() . "\n\nIf you did not ask for this, you can ignore this email.\n\nEasy Peasy English";
	return wp_mail( array_unique( $to ), 'Make a new password — Easy Peasy English portal', $body ) ? 'sent' : 'failed';
}

/** Tell the school by email that someone needs a new password. */
function epe_notify_admin_pw_request( $who, $phone, $uid, $mail, $staff = false ) {
	$admin = get_option( 'admin_email' );
	if ( ! is_email( $admin ) ) return;
	$u    = $uid ? get_userdata( $uid ) : null;
	$open = add_query_arg( 'epe_back', 'requests', epe_login_url() );
	if ( $staff ) {
		$body = "Someone pressed \"Forgot password?\" on the portal and typed the WEBSITE ADMIN name: " . $who . "\n\n"
			. "For safety the admin password can NOT be changed from the portal, so nothing was changed.\n"
			. "- If it was you: log in to WordPress and change it in Users > Profile, or use WordPress \"Lost your password\".\n"
			. "- If it was not you: you can ignore this. Your password is still the same.\n\n"
			. "Remove the request here (log in first): " . $open . "\n";
		wp_mail( $admin, '🔑 Someone typed the admin name in "Forgot password"', $body );
		return;
	}
	$body = "Someone pressed \"Forgot password?\" on the Easy Peasy English portal.\n\n"
		. 'They wrote: ' . $who . "\n"
		. ( $phone ? 'WhatsApp number: ' . $phone . "\n" : '' )
		. 'Account: ' . ( $u ? $u->display_name . ' (' . $u->user_login . ')' : 'no student, parent or teacher account has this name or number' ) . "\n"
		. 'Reset link by email: ' . array( 'sent' => 'sent to their email', 'failed' => 'could NOT be sent', 'none' => 'no email on this account' )[ $mail ] . "\n\n"
		. "To send a new password on WhatsApp:\n1. Open this link and log in with YOUR admin account: " . $open . "\n"
		. "2. You will land on Dashboard > Password requests. Tap \"New password on WhatsApp\".\n";
	wp_mail( $admin, '🔑 Password request: ' . ( $u ? $u->display_name : $who ), $body );
}

function epe_handle_forgot() {
	if ( ! wp_verify_nonce( epe_post( '_wpnonce' ), 'epe_forgot' ) ) { wp_safe_redirect( add_query_arg( 'epe_login', 'forgot', epe_login_url() ) ); exit; }
	if ( '' !== (string) epe_post( 'website' ) ) wp_die( 'Spam detected.' );
	$who   = substr( epe_post_text( 'who' ), 0, 80 );
	$phone = substr( epe_post_text( 'phone' ), 0, 30 );
	$back  = add_query_arg( array( 'epe_login' => 'help-sent', 'who' => rawurlencode( $who ) ), epe_login_url() );
	if ( '' === $who ) { wp_safe_redirect( add_query_arg( 'epe_login', 'forgot', epe_login_url() ) ); exit; }

	// Flood guard: at most 10 requests an hour from one connection, 60 an hour in total.
	$ipk = 'epe_fg_' . md5( epe_client_ip() );
	$n   = (int) get_transient( $ipk );
	$all = (int) get_transient( 'epe_fg_all' );
	if ( $n >= 10 || $all >= 60 ) { wp_safe_redirect( $back ); exit; }
	set_transient( $ipk, $n + 1, HOUR_IN_SECONDS );
	set_transient( 'epe_fg_all', $all + 1, HOUR_IN_SECONDS );

	$uid  = epe_find_account( $who );
	$list = epe_pw_requests();
	foreach ( $list as $k => $r ) if ( ( $uid && (int) $r['uid'] === $uid ) || ( ! $uid && strtolower( $r['who'] ) === strtolower( $who ) ) ) unset( $list[ $k ] );
	array_unshift( $list, array( 'id' => wp_generate_password( 8, false ), 'who' => $who, 'phone' => $phone, 'uid' => $uid, 'staff' => ( ! $uid && epe_is_staff_name( $who ) ) ? 1 : 0, 'time' => epe_now() ) );
	update_option( 'epe_pw_requests', array_slice( array_values( $list ), 0, 50 ), false );

	$mail = $uid ? epe_send_reset_link( $uid ) : 'none';
	$list[0]['mail'] = $mail;
	update_option( 'epe_pw_requests', array_slice( array_values( $list ), 0, 50 ), false );
	epe_notify_admin_pw_request( $who, $phone, $uid, $mail, ! empty( $list[0]['staff'] ) );
	wp_safe_redirect( $back );
	exit;
}
add_action( 'admin_post_nopriv_epe_forgot', 'epe_handle_forgot' );
add_action( 'admin_post_epe_forgot', 'epe_handle_forgot' );

/** Remove requests for this user once the admin has sent a new password. */
function epe_pw_requests_clear( $uid ) {
	$list = array_values( array_filter( epe_pw_requests(), function ( $r ) use ( $uid ) { return (int) $r['uid'] !== (int) $uid; } ) );
	update_option( 'epe_pw_requests', $list, false );
}
add_action( 'wp_set_password', function ( $pw, $uid ) { epe_pw_requests_clear( $uid ); }, 20, 2 );

epe_handler( 'epe_pw_request_done', 'admin', function () {
	$id = epe_post_text( 'req' );
	update_option( 'epe_pw_requests', array_values( array_filter( epe_pw_requests(), function ( $r ) use ( $id ) { return $r['id'] !== $id; } ) ), false );
	epe_done( 'Request removed.' );
} );

epe_handler( 'epe_school_wa', 'admin', function () {
	$n = epe_wa_number( epe_post_text( 'school_wa' ) );
	if ( strlen( $n ) < 10 ) epe_fail( 'Please enter a full WhatsApp number.' );
	update_option( 'epe_school_wa', $n );
	epe_done( 'School WhatsApp number saved.' );
} );

/** Admin card: who asked for a new password. */
function epe_pw_requests_card( $always = false ) {
	$list = epe_pw_requests();
	if ( ! $list && ! $always ) return '';
	$rows = array();
	foreach ( $list as $r ) {
		$u    = $r['uid'] ? get_userdata( $r['uid'] ) : null;
		if ( $u && ! array_intersect( array( 'epe_parent', 'epe_student', 'epe_teacher' ), (array) $u->roles ) ) { $u = null; $r['staff'] = 1; } // older requests for the admin account
		$acc  = $u ? '<a href="' . esc_url( epe_tab_url( epe_is_parent( $u->ID ) ? 'parents' : ( epe_is_teacher( $u->ID ) ? 'teachers' : 'students' ), epe_is_student( $u->ID ) ? array( 'id' => $u->ID ) : array() ) ) . '">' . esc_html( $u->display_name ) . '</a><br><small>' . esc_html( $u->user_login ) . '</small>'
			: ( ! empty( $r['staff'] ) ? '<span class="epe-warn">🛡️ Website admin account</span><br><small>For safety it can’t be changed here. If this was you, change it in WordPress → Users → Profile. If not, tap Done.</small>'
			: '<span class="epe-warn">No account found</span><br><small>No student, parent or teacher has this name or number. Tap Chat to ask them.</small>' );
		$act  = ( $u ? epe_whatsapp_password_button( $u->ID ) . ' ' : '' )
			. ( $r['phone'] ? '<a class="epe-btn epe-btn-small epe-btn-light" target="_blank" rel="noopener" href="https://wa.me/' . esc_attr( epe_wa_number( $r['phone'] ) ) . '">Chat</a> ' : '' )
			. epe_button_form( 'epe_pw_request_done', array( 'req' => $r['id'] ), 'Done', '', 'epe-btn epe-btn-small epe-btn-light' );
		$ms     = isset( $r['mail'] ) ? array( 'sent' => '📧 reset link emailed', 'failed' => '⚠️ email failed', 'none' => 'no email' )[ $r['mail'] ] : '';
		$rows[] = array( esc_html( $r['who'] ) . ( $r['phone'] ? '<br><small>📱 ' . esc_html( $r['phone'] ) . '</small>' : '' ) . ( $ms ? '<br><small>' . esc_html( $ms ) . '</small>' : '' ), $acc, esc_html( epe_fmt_date( $r['time'] ) ), $act );
	}
	$h  = '<p class="epe-muted">People who pressed “Forgot password?”. “New password (WhatsApp + email)” makes a new password, opens WhatsApp with their login details and also emails them; the request then disappears.</p>';
	$h .= epe_table_html( array( 'They wrote', 'Account', 'When', '' ), $rows, 'No requests.' );
	return epe_card( '🔑 Password requests (' . count( $list ) . ')', $h );
}

epe_handler( 'epe_test_email', 'admin', function () {
	$to  = wp_get_current_user()->user_email;
	$err = '';
	$cb  = function ( $e ) use ( &$err ) { $err = $e->get_error_message(); };
	add_action( 'wp_mail_failed', $cb );
	$ok = is_email( $to ) && wp_mail( $to, 'Test email — Easy Peasy English portal', "If you can read this, the portal can send emails.\n\nEasy Peasy English" );
	remove_action( 'wp_mail_failed', $cb );
	if ( $ok ) epe_done( 'Test email sent to ' . $to . '. If it does not arrive in a few minutes (check spam too), the email settings (WP Mail SMTP) need fixing.' );
	epe_fail( 'The test email could not be sent' . ( $err ? ': ' . $err : '.' ) . ' Please check WP Mail SMTP settings.' );
} );

function epe_school_wa_form() {
	return epe_form( 'epe_school_wa', false, 'epe-inline-form' ) . epe_field( 'School WhatsApp number (for “Message us on WhatsApp” buttons)', epe_input( 'school_wa', epe_school_wa(), 'tel' ) ) . ' <button class="epe-btn epe-btn-small">Save</button></form>'
		. epe_form( 'epe_test_email', false, 'epe-inline-form' ) . '<button class="epe-btn epe-btn-small epe-btn-light">📧 Send me a test email</button> <small class="epe-muted">Checks that reminder, login and password emails can be sent.</small></form>';
}
