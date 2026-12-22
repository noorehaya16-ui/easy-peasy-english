<?php
/**
 * Free sign-up, free and premium levels, and the list of players.
 *
 * Guests see the game page and how to play, then sign up free (name, email, password) to play.
 * Free players get the first level of every game. The other levels are shown blurred with a lock
 * and open for course students (Easy Peasy LMS students), teachers and admins.
 * Locked levels are never sent to the browser of a player who cannot open them.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** guest, free or paid */
function epg_tier( $uid = 0 ) {
	$uid = $uid ? (int) $uid : get_current_user_id();
	if ( ! $uid ) return 'guest';
	$paid = user_can( $uid, 'edit_posts' )
		|| ( function_exists( 'epe_is_student' ) && epe_is_student( $uid ) )
		|| ( function_exists( 'epe_is_staff' ) && epe_is_staff( $uid ) );
	return apply_filters( 'epg_is_paid', $paid, $uid ) ? 'paid' : 'free';
}

/**
 * Splits a game's items into levels (1 to 3). Level 1 is the first part, so write easy items first.
 * Groups keep all groups in every level and share out their items. "Put in order" is one level.
 */
function epg_levels( $format, $items ) {
	$n = count( $items );
	if ( 'order' === $format || $n < 2 ) return array( $items );
	if ( 'groups' === $format ) {
		$min = PHP_INT_MAX;
		foreach ( $items as $g ) $min = min( $min, count( $g['items'] ) );
		$k = max( 1, min( 3, intdiv( $min, 2 ) ) );
		if ( 1 === $k ) return array( $items );
		$levels = array_fill( 0, $k, array() );
		foreach ( $items as $g ) {
			$parts = epg_chunks( $g['items'], $k );
			foreach ( $parts as $i => $p ) $levels[ $i ][] = array( 'g' => $g['g'], 'items' => $p );
		}
		return $levels;
	}
	$per = 'list' === $format ? 3 : 4; // smallest level
	$k   = max( 1, min( 3, intdiv( $n, $per ) ) );
	return epg_chunks( $items, $k );
}

/** $a cut into $k nearly equal parts, in order. */
function epg_chunks( $a, $k ) {
	$out = array(); $n = count( $a ); $start = 0;
	for ( $i = 0; $i < $k; $i++ ) {
		$len = intdiv( $n, $k ) + ( $i < $n % $k ? 1 : 0 );
		$out[] = array_slice( $a, $start, $len );
		$start += $len;
	}
	return $out;
}

/** How many items a level has (for the locked cards). */
function epg_level_size( $format, $level ) {
	if ( 'groups' === $format ) { $c = 0; foreach ( $level as $g ) $c += count( $g['items'] ); return $c; }
	return count( $level );
}

function epg_item_word( $format ) {
	$w = array( 'quiz' => 'questions', 'truefalse' => 'sentences', 'pairs' => 'pairs', 'words' => 'words', 'sentences' => 'sentences', 'gaps' => 'sentences', 'groups' => 'words', 'list' => 'cards', 'order' => 'steps' );
	return isset( $w[ $format ] ) ? $w[ $format ] : 'items';
}

/* ---------- Sign up and log in (REST, for visitors) ---------- */

function epg_ip_key( $what ) {
	$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	return 'epg_' . $what . '_' . md5( $ip );
}
function epg_too_many( $what, $max, $secs ) {
	$k = epg_ip_key( $what );
	$n = (int) get_transient( $k );
	if ( $n >= $max ) return true;
	set_transient( $k, $n + 1, $secs );
	return false;
}

add_action( 'rest_api_init', function () {
	register_rest_route( 'epg/v1', '/signup', array(
		'methods'             => 'POST',
		'permission_callback' => '__return_true',
		'callback'            => 'epg_rest_signup',
	) );
	register_rest_route( 'epg/v1', '/login', array(
		'methods'             => 'POST',
		'permission_callback' => '__return_true',
		'callback'            => 'epg_rest_login',
	) );
	register_rest_route( 'epg/v1', '/check', array(
		'methods'             => 'POST',
		'permission_callback' => 'is_user_logged_in',
		'callback'            => 'epg_rest_check',
	) );
	register_rest_route( 'epg/v1', '/played', array(
		'methods'             => 'POST',
		'permission_callback' => 'is_user_logged_in',
		'callback'            => function ( WP_REST_Request $r ) {
			$uid = get_current_user_id();
			update_user_meta( $uid, 'epg_plays', (int) get_user_meta( $uid, 'epg_plays', true ) + 1 );
			update_user_meta( $uid, 'epg_last_play', time() );
			$gid = (int) $r->get_param( 'id' );
			if ( $gid && 'epg_game' === get_post_type( $gid ) ) update_user_meta( $uid, 'epg_last_game', $gid );
			return array( 'ok' => true );
		},
	) );
} );

function epg_rest_signup( WP_REST_Request $r ) {
	if ( is_user_logged_in() ) return array( 'ok' => true );
	if ( '' !== trim( (string) $r->get_param( 'website' ) ) ) return new WP_Error( 'epg_bot', 'Please try again.', array( 'status' => 400 ) ); // honeypot
	$name  = sanitize_text_field( (string) $r->get_param( 'name' ) );
	$email = sanitize_email( (string) $r->get_param( 'email' ) );
	$pass  = (string) $r->get_param( 'password' );
	$phone = preg_replace( '/[^0-9+ ]/', '', (string) $r->get_param( 'phone' ) );
	$game  = (int) $r->get_param( 'game' );
	if ( strlen( $name ) < 2 ) return new WP_Error( 'epg_name', 'Please write your name.', array( 'status' => 400 ) );
	if ( ! is_email( $email ) ) return new WP_Error( 'epg_email', 'Please write a correct email address.', array( 'status' => 400 ) );
	if ( strlen( $pass ) < 6 ) return new WP_Error( 'epg_pass', 'The password needs at least 6 letters or numbers.', array( 'status' => 400 ) );
	$old = email_exists( $email );
	if ( $old && epg_unconfirmed( $old ) ) { // signed up before but never confirmed: take the new details and send a new link
		$c = get_user_meta( $old, 'epw_confirm', true );
		if ( is_array( $c ) && $c['sent'] > time() - MINUTE_IN_SECONDS ) return new WP_Error( 'epg_wait', 'We just sent a link to this email. Please look in your Inbox and in Spam, or try again after one minute.', array( 'status' => 429 ) );
		wp_update_user( array( 'ID' => $old, 'user_pass' => $pass, 'display_name' => $name, 'first_name' => $name ) );
		if ( ! get_user_meta( $old, 'epg_player', true ) ) update_user_meta( $old, 'epg_player', time() );
		if ( $phone ) update_user_meta( $old, 'epg_phone', substr( $phone, 0, 20 ) );
		if ( $game ) update_user_meta( $old, 'epg_from_game', $game );
		if ( ! epg_send_confirm( $old ) ) return new WP_Error( 'epg_mail', 'The email could not be sent. Please try again later or message us on WhatsApp.', array( 'status' => 500 ) );
		return array( 'ok' => true, 'confirm' => true );
	}
	if ( $old ) return new WP_Error( 'epg_exists', 'This email already has an account. Please log in.', array( 'status' => 409 ) );
	if ( epg_too_many( 'signup', 6, HOUR_IN_SECONDS ) ) return new WP_Error( 'epg_slow', 'Too many sign-ups from here. Please try again later.', array( 'status' => 429 ) );
	$base = sanitize_user( strtolower( strtok( $email, '@' ) ), true );
	if ( strlen( $base ) < 3 ) $base = 'player';
	$login = $base; $i = 1;
	while ( username_exists( $login ) ) $login = $base . ( ++$i );
	$uid = wp_insert_user( array(
		'user_login'   => $login,
		'user_email'   => $email,
		'user_pass'    => $pass,
		'display_name' => $name,
		'first_name'   => $name,
		'role'         => 'subscriber',
	) );
	if ( is_wp_error( $uid ) ) return new WP_Error( 'epg_fail', 'Sign-up did not work. Please try again.', array( 'status' => 400 ) );
	update_user_meta( $uid, 'epg_player', time() );
	if ( $phone ) update_user_meta( $uid, 'epg_phone', substr( $phone, 0, 20 ) );
	if ( $game ) update_user_meta( $uid, 'epg_from_game', $game );
	do_action( 'epg_player_signup', $uid, $game );
	if ( epg_send_confirm( $uid ) ) return array( 'ok' => true, 'confirm' => true );
	// The website could not send email at all: do not lock the person out, open the account.
	delete_user_meta( $uid, 'epw_confirm' );
	wp_set_current_user( $uid );
	wp_set_auth_cookie( $uid, true, is_ssl() );
	return array( 'ok' => true );
}

function epg_rest_login( WP_REST_Request $r ) {
	if ( is_user_logged_in() ) return array( 'ok' => true );
	if ( epg_too_many( 'login', 12, 10 * MINUTE_IN_SECONDS ) ) return new WP_Error( 'epg_slow', 'Too many tries. Please wait a few minutes.', array( 'status' => 429 ) );
	$who  = sanitize_text_field( (string) $r->get_param( 'email' ) );
	$pass = (string) $r->get_param( 'password' );
	if ( is_email( $who ) ) { $u = get_user_by( 'email', $who ); if ( $u ) $who = $u->user_login; }
	unset( $_SERVER['HTTP_REFERER'] ); // the portal sends failed log-ins back to the page they came from; this form needs an answer instead
	$u = wp_signon( array( 'user_login' => $who, 'user_password' => $pass, 'remember' => true ), is_ssl() );
	if ( is_wp_error( $u ) && 'epw_unconfirmed' === $u->get_error_code() ) return new WP_Error( 'epw_unconfirmed', $u->get_error_message(), array( 'status' => 403 ) );
	if ( is_wp_error( $u ) ) return new WP_Error( 'epg_login', 'The email or password is not right.', array( 'status' => 403 ) );
	return array( 'ok' => true );
}

/* Players who only signed up for games do not see the WordPress admin bar. */
add_filter( 'show_admin_bar', function ( $show ) {
	if ( ! is_user_logged_in() ) return $show;
	$u = wp_get_current_user();
	if ( get_user_meta( $u->ID, 'epg_player', true ) && ! user_can( $u, 'edit_posts' ) ) return false;
	return $show;
} );

/* ---------- Admin: Players list and CSV ---------- */

add_action( 'admin_menu', function () {
	add_submenu_page( 'edit.php?post_type=epg_game', 'Game Players', 'Players', 'list_users', 'epg-players', 'epg_players_page' );
} );

function epg_players_query( $paged = 1, $per = 100 ) {
	return new WP_User_Query( array(
		'meta_key' => 'epg_player',
		'orderby'  => 'meta_value_num',
		'order'    => 'DESC',
		'number'   => $per,
		'paged'    => $paged,
	) );
}

function epg_players_page() {
	if ( ! current_user_can( 'list_users' ) ) return;
	$paged = isset( $_GET['paged'] ) ? max( 1, (int) $_GET['paged'] ) : 1;
	$q     = epg_players_query( $paged );
	$csv   = wp_nonce_url( admin_url( 'admin-post.php?action=epg_players_csv' ), 'epg_csv' );
	echo '<div class="wrap"><h1>Game Players <a class="page-title-action" href="' . esc_url( $csv ) . '">Download CSV</a></h1>';
	echo '<p>People who signed up free to play games. ' . (int) $q->get_total() . ' in total.</p>';
	echo '<table class="widefat striped"><thead><tr><th>Name</th><th>Email</th><th>WhatsApp</th><th>Signed up</th><th>Games played</th><th>Last game</th></tr></thead><tbody>';
	foreach ( $q->get_results() as $u ) {
		$last = (int) get_user_meta( $u->ID, 'epg_last_game', true );
		echo '<tr><td>' . esc_html( $u->display_name ) . '</td><td><a href="mailto:' . esc_attr( $u->user_email ) . '">' . esc_html( $u->user_email ) . '</a>' . ( epg_unconfirmed( $u->ID ) ? '<br><em>Email not confirmed yet</em>' : '' ) . '</td>'
			. '<td>' . esc_html( (string) get_user_meta( $u->ID, 'epg_phone', true ) ) . '</td>'
			. '<td>' . esc_html( wp_date( 'j M Y', (int) get_user_meta( $u->ID, 'epg_player', true ) ) ) . '</td>'
			. '<td>' . (int) get_user_meta( $u->ID, 'epg_plays', true ) . '</td>'
			. '<td>' . ( $last ? esc_html( get_the_title( $last ) ) : '' ) . '</td></tr>';
	}
	if ( ! $q->get_results() ) echo '<tr><td colspan="6">No players yet.</td></tr>';
	echo '</tbody></table>';
	$pages = (int) ceil( $q->get_total() / 100 );
	if ( $pages > 1 ) echo '<p>' . paginate_links( array( 'base' => add_query_arg( 'paged', '%#%' ), 'total' => $pages, 'current' => $paged ) ) . '</p>';
	echo '</div>';
}

add_action( 'admin_post_epg_players_csv', function () {
	if ( ! current_user_can( 'list_users' ) || ! check_admin_referer( 'epg_csv' ) ) wp_die( 'Not allowed.' );
	nocache_headers();
	header( 'Content-Type: text/csv; charset=utf-8' );
	header( 'Content-Disposition: attachment; filename=game-players-' . gmdate( 'Y-m-d' ) . '.csv' );
	$out = fopen( 'php://output', 'w' );
	fputcsv( $out, array( 'Name', 'Email', 'WhatsApp', 'Signed up', 'Games played' ) );
	$paged = 1;
	do {
		$q = epg_players_query( $paged, 500 );
		foreach ( $q->get_results() as $u ) {
			$cells = array( $u->display_name, $u->user_email, (string) get_user_meta( $u->ID, 'epg_phone', true ), wp_date( 'Y-m-d', (int) get_user_meta( $u->ID, 'epg_player', true ) ), (int) get_user_meta( $u->ID, 'epg_plays', true ) );
			/* Stop spreadsheet formulas. */
			$cells = array_map( function ( $c ) { $c = (string) $c; return preg_match( '/^[=+\-@]/', $c ) ? "'" . $c : $c; }, $cells );
			fputcsv( $out, $cells );
		}
		$paged++;
	} while ( count( $q->get_results() ) === 500 );
	fclose( $out );
	exit;
} );

/* ---------- Speaking games: check what the player said ---------- */

/** Tidy a speech transcript: capital first letter and an end mark, so only real mistakes are shown. */
function epg_tidy_speech( $t ) {
	$t = trim( preg_replace( '/\s+/u', ' ', $t ) );
	if ( '' === $t ) return $t;
	$t = preg_replace_callback( '/\bi\b/u', function () { return 'I'; }, $t );
	$t = mb_strtoupper( mb_substr( $t, 0, 1 ) ) . mb_substr( $t, 1 );
	if ( ! preg_match( '/[.!?]$/u', $t ) ) $t .= '.';
	return $t;
}

function epg_rest_check( WP_REST_Request $r ) {
	$text = sanitize_textarea_field( (string) $r->get_param( 'text' ) );
	$text = epg_tidy_speech( mb_substr( $text, 0, 1500 ) );
	if ( mb_strlen( $text ) < 2 ) return new WP_Error( 'epg_empty', 'Please say or write something first.', array( 'status' => 400 ) );
	$uid = get_current_user_id();
	$k   = 'epg_chk_' . $uid;
	$n   = (int) get_transient( $k );
	if ( $n >= 60 ) return new WP_Error( 'epg_slow', 'You checked a lot today. Please try again in a while.', array( 'status' => 429 ) );
	set_transient( $k, $n + 1, HOUR_IN_SECONDS );
	/* Another checker can be used with this filter. */
	$pre = apply_filters( 'epg_check_text', null, $text );
	if ( is_array( $pre ) ) return $pre;
	$res = wp_remote_post( 'https://api.languagetool.org/v2/check', array(
		'timeout' => 12,
		'body'    => array(
			'text'          => $text,
			'language'      => 'en-US',
			'disabledRules' => 'UPPERCASE_SENTENCE_START,PUNCTUATION_PARAGRAPH_END,WHITESPACE_RULE,COMMA_PARENTHESIS_WHITESPACE,EN_QUOTES,DASH_RULE',
		),
	) );
	if ( is_wp_error( $res ) || 200 !== wp_remote_retrieve_response_code( $res ) ) return new WP_Error( 'epg_checker', 'The English checker is busy. Please try again in a minute.', array( 'status' => 503 ) );
	$j   = json_decode( wp_remote_retrieve_body( $res ), true );
	$out = array();
	foreach ( (array) ( isset( $j['matches'] ) ? $j['matches'] : array() ) as $m ) {
		$rep = isset( $m['replacements'][0]['value'] ) ? (string) $m['replacements'][0]['value'] : '';
		$out[] = array(
			'o'   => (int) $m['offset'],
			'l'   => (int) $m['length'],
			'msg' => wp_strip_all_tags( (string) ( isset( $m['shortMessage'] ) && $m['shortMessage'] ? $m['message'] : $m['message'] ) ),
			'fix' => $rep,
		);
		if ( count( $out ) >= 12 ) break;
	}
	return array( 'text' => $text, 'matches' => $out );
}
