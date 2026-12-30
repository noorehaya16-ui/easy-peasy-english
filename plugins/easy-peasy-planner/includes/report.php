<?php
/**
 * Progress reports by email. A student (or a parent, for kids) gives an email address and confirms it by a link.
 * After that: "send now" from the planner, and an automatic weekly report. Reports are built from the progress the
 * student has backed up online with the access code. Nothing is sent to an address that has not confirmed it.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** Midnight of today in Pakistan, as the students see it. */
function epp_today() { return strtotime( ( new DateTime( 'now', new DateTimeZone( 'Asia/Karachi' ) ) )->format( 'Y-m-d' ) . ' 00:00:00 UTC' ); }
function epp_subs() { $o = get_option( 'epp_subs', array() ); return is_array( $o ) ? $o : array(); }
function epp_sub_key( $type, $code ) { return md5( $type . '|' . strtoupper( $code ) ); }
function epp_sub_mask( $email ) { $p = explode( '@', $email ); return substr( $p[0], 0, 2 ) . '***@' . ( $p[1] ?? '' ); }

add_action( 'rest_api_init', function () {
	$any = '__return_true';
	register_rest_route( 'epp/v1', '/report/status', array( 'methods' => 'GET', 'permission_callback' => $any, 'callback' => function ( $r ) {
		$t = epp_req_type( $r ); $code = strtoupper( trim( (string) epp_req_code( $r ) ) );
		if ( ! epp_check_code( $code, $t, epp_req_dev( $r ) ) ) return new WP_REST_Response( array( 'ok' => false ), 403 );
		$s = epp_subs(); $k = epp_sub_key( $t, $code );
		if ( empty( $s[ $k ] ) ) return array( 'ok' => true, 'subscribed' => false );
		return array( 'ok' => true, 'subscribed' => true, 'verified' => ! empty( $s[ $k ]['verified'] ), 'email' => epp_sub_mask( $s[ $k ]['email'] ), 'weekly' => 'weekly' === $s[ $k ]['freq'] );
	} ) );
	register_rest_route( 'epp/v1', '/report/subscribe', array( 'methods' => 'POST', 'permission_callback' => $any, 'callback' => 'epp_rest_report_subscribe' ) );
	register_rest_route( 'epp/v1', '/report/send', array( 'methods' => 'POST', 'permission_callback' => $any, 'callback' => 'epp_rest_report_send' ) );
	register_rest_route( 'epp/v1', '/report/stop', array( 'methods' => 'POST', 'permission_callback' => $any, 'callback' => function ( $r ) {
		$t = epp_req_type( $r ); $code = strtoupper( trim( (string) epp_req_code( $r ) ) );
		if ( ! epp_check_code( $code, $t, epp_req_dev( $r ) ) ) return new WP_REST_Response( array( 'ok' => false ), 403 );
		$s = epp_subs(); unset( $s[ epp_sub_key( $t, $code ) ] ); update_option( 'epp_subs', $s, false ); return array( 'ok' => true );
	} ) );
} );

function epp_rest_report_subscribe( $r ) {
	$t = epp_req_type( $r ); $code = strtoupper( trim( (string) epp_req_code( $r ) ) );
	if ( ! epp_check_code( $code, $t, epp_req_dev( $r ) ) ) return new WP_REST_Response( array( 'ok' => false, 'msg' => 'Reports are for students with an access code.' ), 403 );
	if ( ! epp_throttle( 'rsub', 5 ) ) return new WP_REST_Response( array( 'ok' => false, 'msg' => 'Please wait a minute and try again.' ), 429 );
	$email = sanitize_email( (string) $r->get_param( 'email' ) ); if ( ! is_email( $email ) ) return array( 'ok' => false, 'msg' => 'Please write a correct email address.' );
	$name = sanitize_text_field( (string) $r->get_param( 'name' ) ); $weekly = (bool) $r->get_param( 'weekly' );
	$s = epp_subs(); $k = epp_sub_key( $t, $code ); $cur = isset( $s[ $k ] ) ? $s[ $k ] : array();
	$same = ! empty( $cur ) && strtolower( $cur['email'] ) === strtolower( $email ) && ! empty( $cur['verified'] );
	$s[ $k ] = array( 'type' => $t, 'code' => $code, 'email' => $email, 'name' => $name, 'freq' => $weekly ? 'weekly' : 'off', 'verified' => $same ? 1 : 0, 'token' => $same ? $cur['token'] : wp_generate_password( 24, false ), 'last' => $cur['last'] ?? '' );
	update_option( 'epp_subs', $s, false );
	if ( ! $same ) {
		$link = add_query_arg( array( 'epp_report' => 'confirm', 't' => $s[ $k ]['token'], 'k' => $k ), home_url( '/' ) );
		epp_mail( $email, 'Please Confirm Your Planner Progress Reports', epp_email_wrap( 'Confirm Your Email', '<p>Hello' . ( $name ? ' ' . esc_html( $name ) : '' ) . ',</p><p>Someone (we hope you) asked to receive progress reports from the Easy Peasy English ' . ( 'kids' === $t ? 'Kids ' : '' ) . 'Planner at this email address.</p><p style="margin:22px 0"><a href="' . esc_url( $link ) . '" style="background:#682872;color:#fff;padding:13px 22px;border-radius:12px;text-decoration:none;font-weight:700">Yes, Send Me The Reports</a></p><p style="color:#7a6a80;font-size:13px">If this was not you, just ignore this email. Nothing will be sent.</p>' ) );
	}
	return array( 'ok' => true, 'verified' => (bool) $same, 'msg' => $same ? 'Saved.' : 'Please open your email inbox and tap the confirm button.' );
}

function epp_rest_report_send( $r ) {
	$t = epp_req_type( $r ); $code = strtoupper( trim( (string) epp_req_code( $r ) ) );
	if ( ! epp_check_code( $code, $t, epp_req_dev( $r ) ) ) return new WP_REST_Response( array( 'ok' => false ), 403 );
	$s = epp_subs(); $k = epp_sub_key( $t, $code );
	if ( empty( $s[ $k ] ) || empty( $s[ $k ]['verified'] ) ) return array( 'ok' => false, 'msg' => 'Please confirm your email first.' );
	$tk = 'epp_rs_' . $k; if ( get_transient( $tk ) ) return array( 'ok' => false, 'msg' => 'A report was sent a moment ago. Please try again in a few minutes.' );
	set_transient( $tk, 1, 5 * MINUTE_IN_SECONDS );
	$ok = epp_send_report( $s[ $k ] );
	return array( 'ok' => (bool) $ok, 'msg' => $ok ? 'Report sent. Please check your inbox.' : 'The email could not be sent. Please try again later.' );
}

/* ---------- confirm and stop links ---------- */
add_action( 'template_redirect', function () {
	if ( empty( $_GET['epp_report'] ) ) return;
	$act = sanitize_key( $_GET['epp_report'] ); $tok = sanitize_text_field( wp_unslash( $_GET['t'] ?? '' ) ); $k = sanitize_text_field( wp_unslash( $_GET['k'] ?? '' ) );
	$s = epp_subs(); $msg = 'This link is not valid any more.';
	if ( $k && isset( $s[ $k ] ) && hash_equals( (string) $s[ $k ]['token'], $tok ) ) {
		if ( 'confirm' === $act ) { $s[ $k ]['verified'] = 1; update_option( 'epp_subs', $s, false ); $msg = 'Thank you. Your email is confirmed. Progress reports will come to you.'; }
		if ( 'stop' === $act ) { unset( $s[ $k ] ); update_option( 'epp_subs', $s, false ); $msg = 'Done. You will not get progress reports any more.'; }
	}
	status_header( 200 ); nocache_headers();
	echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Easy Peasy English</title><body style="margin:0;font-family:Arial,sans-serif;background:#f6f0e9;display:grid;place-items:center;min-height:100vh"><div style="background:#fff;border-radius:20px;padding:34px;max-width:420px;text-align:center;box-shadow:0 20px 40px -20px rgba(60,20,70,.4)"><img src="' . esc_url( EPP_URL . 'assets/logo.png' ) . '" width="200" alt="Easy Peasy English" style="display:block;margin:0 auto 14px;height:auto"><h2 style="color:#682872;font-family:Georgia">Easy Peasy English</h2><p>' . esc_html( $msg ) . '</p><p><a href="' . esc_url( home_url( '/' ) ) . '" style="color:#bc3265">Back To The Website</a></p></div>';
	exit;
} );

/* ---------- building the report ---------- */
function epp_report_data( $sub ) {
	$t = $sub['type']; $meta = epp_data( $t . '-meta' ); $total = (int) $meta['units'] * (int) $meta['unit_days'];
	$st = get_option( 'epp_state_' . $t . '_' . md5( $sub['code'] ) );
	$state = $st && ! empty( $st['json'] ) ? json_decode( $st['json'], true ) : array(); $days = isset( $state['days'] ) && is_array( $state['days'] ) ? $state['days'] : array();
	$done = 0; $mins = 0; $words = 0; $wmins = 0; $wdone = 0; $wwords = 0; $moods = array(); $dates = array(); $from = gmdate( 'Y-m-d', epp_today() - 6 * DAY_IN_SECONDS );
	foreach ( $days as $n => $d ) {
		if ( empty( $d['done'] ) ) continue; $done++; $m = (int) ( $d['mins'] ?? 0 ); $mins += $m;
		$w = 0; if ( ! empty( $d['words'] ) && is_array( $d['words'] ) ) foreach ( $d['words'] as $x ) if ( ! empty( $x['w'] ) ) $w++; $words += $w;
		$dt = $d['dt'] ?? ''; if ( $dt ) $dates[ $dt ] = 1;
		if ( $dt && $dt >= $from ) { $wdone++; $wmins += $m; $wwords += $w; if ( ! empty( $d['mood'] ) ) $moods[] = (int) $d['mood']; }
	}
	if ( 'kids' === $t ) { // children tick words or learn them on cards
		$kw = array(); foreach ( (array) ( $state['unit'] ?? array() ) as $u ) foreach ( (array) ( $u['kw'] ?? array() ) as $w => $on ) if ( $on ) $kw[ strtolower( $w ) ] = 1;
		foreach ( (array) ( $state['rev'] ?? array() ) as $w => $v ) if ( ( $v['box'] ?? 0 ) >= 1 ) $kw[ $w ] = 1; $words = count( $kw );
	}
	$streak = 0; $c = epp_today(); if ( empty( $dates[ gmdate( 'Y-m-d', $c ) ] ) ) $c = strtotime( '-1 day', $c );
	while ( ! empty( $dates[ gmdate( 'Y-m-d', $c ) ] ) ) { $streak++; $c = strtotime( '-1 day', $c ); }
	$last = $dates ? max( array_keys( $dates ) ) : '';
	return array( 'total' => $total, 'done' => $done, 'mins' => $mins, 'words' => $words, 'wdone' => $wdone, 'wmins' => $wmins, 'wwords' => $wwords, 'wmood' => $moods ? round( array_sum( $moods ) / count( $moods ), 1 ) : 0, 'streak' => $streak, 'last' => $last, 'pct' => $total ? round( 100 * $done / $total ) : 0, 'name' => $state['profile']['name'] ?? $sub['name'], 'has' => ! empty( $days ) );
}

function epp_email_wrap( $title, $body ) {
	return '<!doctype html><html><body style="margin:0;background:#f6f0e9;padding:24px 10px;font-family:Arial,Helvetica,sans-serif;color:#25172b"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center"><table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 18px 36px -22px rgba(60,20,70,.5)"><tr><td style="background:#4b1b54;padding:22px 26px"><table role="presentation" width="100%"><tr><td width="46"><div style="width:46px;height:46px;border-radius:12px;background:#fff;text-align:center"><img src="' . esc_url( EPP_URL . 'assets/logo-mark.png' ) . '" width="32" alt="EP" style="display:block;margin:0 auto;padding-top:7px;height:auto"></div></td><td style="color:#fff;font-family:Georgia,serif;font-size:19px;padding-left:12px">Easy Peasy English<br><span style="font:12px Arial;letter-spacing:.1em;color:#f0c9d8">LEARN &amp; HAVE FUN</span></td></tr></table></td></tr><tr><td style="padding:26px"><h2 style="margin:0 0 12px;font-family:Georgia,serif;color:#682872;font-size:22px">' . esc_html( $title ) . '</h2>' . $body . '</td></tr><tr><td style="background:#faf6f1;padding:16px 26px;color:#7a6a80;font-size:12px">Easy Peasy English &middot; easypeasyeng.net</td></tr></table></td></tr></table></body></html>';
}

function epp_stat_cell( $n, $label, $c ) { return '<td align="center" style="background:' . $c . ';border-radius:14px;padding:14px 6px"><div style="font:700 24px monospace;color:#682872">' . esc_html( $n ) . '</div><div style="font:11px Arial;letter-spacing:.06em;text-transform:uppercase;color:#7a6a80">' . esc_html( $label ) . '</div></td>'; }

function epp_report_html( $sub, $d ) {
	$kids = 'kids' === $sub['type']; $who = $d['name'] ? esc_html( $d['name'] ) : ( $kids ? 'your child' : 'you' );
	$link = 'kids' === $sub['type'] ? get_permalink( epp_settings()['kids_page'] ) : get_permalink( epp_settings()['adults_page'] );
	if ( ! $link ) $link = home_url( '/' );
	if ( ! $d['has'] ) $msg = 'No progress has been backed up yet. Open the planner, do a page, and the next report will have real numbers.';
	elseif ( $d['wdone'] >= 5 ) $msg = 'A very strong week: ' . $d['wdone'] . ' days of practice. This is how fluency is built.';
	elseif ( $d['wdone'] >= 2 ) $msg = 'A good week with ' . $d['wdone'] . ' days of practice. A few more days next week will make a real difference.';
	else $msg = 'This was a quiet week. One short page tomorrow is enough to start again. Small steps count.';
	$cells = '<table role="presentation" width="100%" cellspacing="8"><tr>' . epp_stat_cell( $d['wdone'], 'Days This Week', '#fbeff4' ) . epp_stat_cell( $d['wmins'], 'Minutes This Week', '#fff3c4' ) . ( $kids ? epp_stat_cell( $d['words'], 'Words Known', '#d9f6ea' ) : epp_stat_cell( $d['wwords'], 'New Words', '#d9f6ea' ) ) . epp_stat_cell( $d['streak'], 'Day Streak', '#e0eeff' ) . '</tr></table>';
	$bar = '<div style="margin:18px 0 6px;font:12px Arial;letter-spacing:.06em;text-transform:uppercase;color:#7a6a80">Whole Journey: ' . (int) $d['done'] . ' Of ' . (int) $d['total'] . ' Days (' . (int) $d['pct'] . '%)</div><div style="height:12px;background:#efe4da;border-radius:99px;overflow:hidden"><div style="height:12px;width:' . max( 2, (int) $d['pct'] ) . '%;background:#bc3265;border-radius:99px"></div></div>';
	$extra = '<p style="margin:16px 0 4px">Total practice so far: <b>' . (int) $d['mins'] . ' minutes</b> and <b>' . (int) $d['words'] . ' words</b> ' . ( $kids ? 'known' : 'saved' ) . '.' . ( $d['wmood'] ? ' Average feeling this week: <b>' . esc_html( $d['wmood'] ) . ' / 5</b>.' : '' ) . ( $d['last'] ? ' Last practice: <b>' . esc_html( $d['last'] ) . '</b>.' : '' ) . '</p>';
	$btn = '<p style="margin:22px 0"><a href="' . esc_url( $link ) . '" style="background:#682872;color:#fff;padding:13px 22px;border-radius:12px;text-decoration:none;font-weight:700">Open The Planner</a></p>';
	$stop = add_query_arg( array( 'epp_report' => 'stop', 't' => $sub['token'], 'k' => epp_sub_key( $sub['type'], $sub['code'] ) ), home_url( '/' ) );
	$foot = '<p style="color:#7a6a80;font-size:12px;margin-top:24px">You get this report because you asked for it. <a href="' . esc_url( $stop ) . '" style="color:#bc3265">Stop these emails</a>.</p>';
	return epp_email_wrap( 'Weekly Progress For ' . ( $d['name'] ? $d['name'] : ( $kids ? 'Your Child' : 'You' ) ), '<p style="font-size:15px;line-height:1.6">' . esc_html( $msg ) . '</p>' . $cells . $bar . $extra . $btn . $foot );
}

function epp_mail( $to, $subject, $html ) {
	$h = array( 'Content-Type: text/html; charset=UTF-8' ); // sender comes from the site's mail settings, so the owner's own address is not shown
	return wp_mail( $to, $subject, $html, $h );
}

function epp_send_report( $sub ) {
	$d = epp_report_data( $sub );
	$ok = epp_mail( $sub['email'], 'Your Planner Progress Report', epp_report_html( $sub, $d ) );
	if ( $ok ) { $s = epp_subs(); $k = epp_sub_key( $sub['type'], $sub['code'] ); if ( isset( $s[ $k ] ) ) { $s[ $k ]['last'] = gmdate( 'Y-m-d' ); update_option( 'epp_subs', $s, false ); } }
	return $ok;
}

/* ---------- weekly schedule (Sunday evening Pakistan time) ---------- */
add_action( 'init', function () {
	if ( ! wp_next_scheduled( 'epp_weekly_reports' ) ) { $t = strtotime( 'next sunday 15:00 UTC' ); wp_schedule_event( $t ? $t : time() + DAY_IN_SECONDS, 'weekly', 'epp_weekly_reports' ); }
} );
add_action( 'epp_weekly_reports', function () {
	foreach ( epp_subs() as $sub ) { if ( empty( $sub['verified'] ) || 'weekly' !== $sub['freq'] ) continue; if ( ! epp_check_code( $sub['code'], $sub['type'] ) ) continue; epp_send_report( $sub ); }
} );
