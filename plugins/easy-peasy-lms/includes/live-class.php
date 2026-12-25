<?php
/**
 * Live class: the big "Join Live Class" button on student/parent dashboards
 * and the WhatsApp "send class link / reminder" buttons for staff.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPE_JOIN_EARLY_MIN', 15 );  // button turns "live" this many minutes before class
define( 'EPE_CLASS_LENGTH_MIN', 60 ); // and stays live this long after the start

/** Parse "3:00 PM", "3 pm", "15:00", "3pm" → minutes after midnight, or null. */
function epe_parse_class_time( $s ) {
	if ( ! preg_match( '/(\d{1,2})(?:[:.](\d{2}))?\s*([ap])?\.?\s*m?\.?/i', (string) $s, $m ) ) return null;
	$h  = (int) $m[1];
	$mi = isset( $m[2] ) && '' !== $m[2] ? (int) $m[2] : 0;
	$ap = isset( $m[3] ) ? strtolower( $m[3] ) : '';
	if ( $h > 23 || $mi > 59 ) return null;
	if ( 'p' === $ap && $h < 12 ) $h += 12;
	if ( 'a' === $ap && 12 === $h ) $h = 0;
	if ( '' === $ap && $h >= 1 && $h <= 7 ) $h += 12; // "3:00" with no AM/PM = afternoon class
	return $h * 60 + $mi;
}

/** Parse "Monday to Thursday", "Mon–Fri", "Mon, Wed & Fri", "Daily" → array of ISO weekdays (1=Mon), or null if unknown (= every day). */
function epe_parse_class_days( $s ) {
	$s = strtolower( (string) $s );
	if ( '' === trim( $s ) || preg_match( '/daily|every\s*day|all\s*days/', $s ) ) return null;
	$map = array( 'mon' => 1, 'tue' => 2, 'wed' => 3, 'thu' => 4, 'fri' => 5, 'sat' => 6, 'sun' => 7 );
	if ( ! preg_match_all( '/\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*/', $s, $m, PREG_OFFSET_CAPTURE ) ) return null;
	$days = array();
	$prev = null;
	$prev_end = 0;
	foreach ( $m[1] as $i => $tok ) {
		$d   = $map[ $tok[0] ];
		$sep = substr( $s, $prev_end, $m[0][ $i ][1] - $prev_end );
		if ( null !== $prev && preg_match( '/^\s*(to|till|until|-|–|—)\s*$/u', $sep ) ) {
			for ( $x = $prev; $x !== $d; $x = $x % 7 + 1 ) $days[ $x ] = true;
		}
		$days[ $d ] = true;
		$prev       = $d;
		$prev_end   = $m[0][ $i ][1] + strlen( $m[0][ $i ][0] );
	}
	return array_keys( $days );
}

/**
 * Where a group's class stands right now (site timezone).
 * Returns array( 'state' => live|today|'' , 'secs_to_live' => int ).
 */
function epe_class_status( $g ) {
	$out = array( 'state' => '', 'secs_to_live' => 0 );
	$min = epe_parse_class_time( $g->class_time );
	if ( null === $min ) return $out;
	$now  = new DateTime( 'now', wp_timezone() );
	$days = epe_parse_class_days( isset( $g->days ) ? $g->days : '' );
	if ( null !== $days && ! in_array( (int) $now->format( 'N' ), $days, true ) ) return $out;
	$now_min = (int) $now->format( 'G' ) * 60 + (int) $now->format( 'i' );
	if ( $now_min >= $min - EPE_JOIN_EARLY_MIN && $now_min <= $min + EPE_CLASS_LENGTH_MIN ) {
		$out['state'] = 'live';
	} elseif ( $now_min < $min - EPE_JOIN_EARLY_MIN ) {
		$out['state']        = 'today';
		$out['secs_to_live'] = ( $min - EPE_JOIN_EARLY_MIN - $now_min ) * 60 - (int) $now->format( 's' );
	}
	return $out;
}

/** The next class of a group, for the waiting room: array( label "3:00 PM", day "Today", secs until the start; minus = the time has passed ) or null when the time is not known. */
function epe_class_next( $g ) {
	$min = epe_parse_class_time( $g->class_time );
	if ( null === $min ) return null;
	$now  = new DateTime( 'now', wp_timezone() );
	$days = epe_parse_class_days( isset( $g->days ) ? $g->days : '' );
	for ( $i = 0; $i < 8; $i++ ) {
		$at = ( clone $now )->modify( "+$i day" )->setTime( intdiv( $min, 60 ), $min % 60 );
		if ( null !== $days && ! in_array( (int) $at->format( 'N' ), $days, true ) ) continue;
		$secs = $at->getTimestamp() - $now->getTimestamp();
		if ( $secs < -EPE_CLASS_LENGTH_MIN * 60 ) continue; // that class is over
		return array( 'label' => $at->format( 'g:i A' ), 'day' => 0 === $i ? 'Today' : ( 1 === $i ? 'Tomorrow' : $at->format( 'l' ) ), 'secs' => $secs );
	}
	return null;
}

/** Big banner(s) at the top of a dashboard for these groups. $who = name shown for parents ("Ali's class"). */
function epe_live_class_banner( $groups, $who = '' ) {
	$h      = '';
	$reload = 0;
	foreach ( $groups as $g ) {
		if ( 'active' !== $g->status || ! $g->meet_link ) continue;
		$st = epe_class_status( $g );
		$for = $who ? esc_html( $who ) . '’s class · ' : '';
		if ( 'live' === $st['state'] ) {
			$h .= '<div class="epe-live epe-live-on"><div><p class="epe-kicker">🔴 ' . $for . 'Live now</p><h3>' . esc_html( $g->name ) . ' — ' . esc_html( $g->class_time ) . '</h3><p>Your class is starting. Tap the button to join.</p></div>'
				. '<a class="epe-btn epe-btn-big epe-btn-live" href="' . esc_url( $g->meet_link ) . '" target="_blank" rel="noopener">🎥 Join Live Class</a></div>';
		} elseif ( 'today' === $st['state'] ) {
			$h .= '<div class="epe-live"><div><p class="epe-kicker">📅 ' . $for . 'Class today</p><h3>' . esc_html( $g->name ) . ' — ' . esc_html( $g->class_time ) . '</h3><p>The join button turns on ' . EPE_JOIN_EARLY_MIN . ' minutes before class.</p></div>'
				. '<a class="epe-btn epe-btn-big epe-btn-light" href="' . esc_url( $g->meet_link ) . '" target="_blank" rel="noopener">🎥 Join class</a></div>';
			if ( $st['secs_to_live'] > 0 && ( ! $reload || $st['secs_to_live'] < $reload ) ) $reload = $st['secs_to_live'];
		}
	}
	// Refresh the page by itself when the class goes live (only if it is within 6 hours).
	if ( $reload && $reload < 6 * HOUR_IN_SECONDS ) $h .= '<script>setTimeout(function(){location.reload();},' . (int) ( $reload + 5 ) * 1000 . ');</script>';
	return $h;
}

/** WhatsApp share buttons for a group (staff). No phone number: WhatsApp lets you pick the class group. */
function epe_group_whatsapp_buttons( $g ) {
	$when = trim( $g->class_time . ( $g->days ? ' (' . $g->days . ')' : '' ) );
	$h    = '<div class="epe-wa-row">';
	if ( $g->meet_link ) {
		$t  = "📚 Easy Peasy English — {$g->name}\n🕒 Class time: {$when}\n\n🎥 Join class: {$g->meet_link}\n\nYou can also join from your portal: " . epe_login_url();
		$h .= '<a class="epe-btn epe-btn-small epe-btn-wa" target="_blank" rel="noopener" href="' . esc_attr( epe_whatsapp_url( '', $t ) ) . '">💬 Send class link</a> ';
	}
	$t  = "⏰ Reminder: {$g->name} class starts at {$g->class_time} today.\n\nPlease open your Easy Peasy English portal and tap \"🎥 Join Live Class\":\n" . epe_login_url();
	$h .= '<a class="epe-btn epe-btn-small epe-btn-wa" target="_blank" rel="noopener" href="' . esc_attr( epe_whatsapp_url( '', $t ) ) . '">💬 Send reminder (portal)</a>';
	return $h . '</div>';
}

/* ---------- Email reminder before class ---------- */

define( 'EPE_REMIND_MIN', 10 ); // minutes before class

function epe_reminders_on() {
	return '0' !== (string) get_option( 'epe_class_reminders', '1' );
}

add_filter( 'cron_schedules', function ( $s ) {
	$s['epe_every_minute'] = array( 'interval' => 60, 'display' => 'Every minute (Easy Peasy LMS)' );
	return $s;
} );

add_action( 'init', function () {
	if ( ! wp_next_scheduled( 'epe_class_reminders' ) ) wp_schedule_event( time() + 60, 'epe_every_minute', 'epe_class_reminders' );
} );
add_action( 'epe_class_reminders', 'epe_send_class_reminders' );

/** Runs every minute (WP-Cron). Emails each group's active students and their parents once, in the 10 minutes before class. */
function epe_send_class_reminders() {
	if ( ! epe_reminders_on() ) return;
	$now  = new DateTime( 'now', wp_timezone() );
	$today = $now->format( 'Y-m-d' );
	$now_min = (int) $now->format( 'G' ) * 60 + (int) $now->format( 'i' );
	$sent = (array) get_option( 'epe_reminded', array() );
	foreach ( epe_get_groups() as $g ) {
		if ( 'active' !== $g->status || ! $g->meet_link ) continue;
		if ( isset( $sent[ $g->id ] ) && $sent[ $g->id ] === $today ) continue;
		$min = epe_parse_class_time( $g->class_time );
		if ( null === $min ) continue;
		$days = epe_parse_class_days( $g->days );
		if ( null !== $days && ! in_array( (int) $now->format( 'N' ), $days, true ) ) continue;
		$left = $min - $now_min;
		if ( $left < 0 || $left > EPE_REMIND_MIN ) continue;

		$sent[ $g->id ] = $today; // mark first, so a slow mail server can never cause double emails
		update_option( 'epe_reminded', $sent, false );

		$to = array(); // email => list of student names
		foreach ( epe_group_student_ids( $g->id ) as $sid ) {
			if ( 'active' !== epe_student_state( $sid ) ) continue;
			$who = array( $sid );
			foreach ( epe_student_parent_ids( $sid ) as $p ) $who[] = $p;
			foreach ( $who as $uid ) {
				$u = get_userdata( $uid );
				if ( $u && is_email( $u->user_email ) ) $to[ strtolower( $u->user_email ) ][] = epe_name( $sid );
			}
		}
		$count = 0;
		foreach ( $to as $email => $names ) {
			$names = array_unique( $names );
			$body  = "Assalam o Alaikum!\n\n⏰ " . implode( ' & ', $names ) . "'s class starts in " . max( 1, $left ) . " minutes.\n\n"
				. "Class: {$g->name}\nTime: {$g->class_time}\n\n🎥 Join class: {$g->meet_link}\n\nOr open the portal and tap \"Join Live Class\": " . epe_login_url()
				. "\n\nEasy Peasy English — Learn & Have Fun";
			if ( wp_mail( $email, '⏰ Class in ' . max( 1, $left ) . ' minutes — ' . $g->name, $body ) ) $count++;
		}
		update_option( 'epe_reminder_log', array( 'group' => $g->id, 'time' => $now->format( 'Y-m-d H:i' ), 'sent' => $count, 'total' => count( $to ) ), false );
	}
}

epe_handler( 'epe_reminders_toggle', 'admin', function () {
	update_option( 'epe_class_reminders', epe_post( 'on' ) ? '1' : '0' );
	epe_done( epe_post( 'on' ) ? 'Class reminder emails are ON.' : 'Class reminder emails are OFF.' );
} );

/** Small panel on the admin Groups tab. */
function epe_reminders_panel() {
	$on  = epe_reminders_on();
	$log = get_option( 'epe_reminder_log' );
	$h   = '<p>📧 An email goes to every active student and their parents <strong>' . EPE_REMIND_MIN . ' minutes before each class</strong> (on the group’s class days, if the group has a Google Meet link). Status: ' . ( $on ? '<strong class="epe-badge epe-badge-active">ON</strong>' : '<strong class="epe-badge">OFF</strong>' ) . '</p>';
	if ( $log && is_array( $log ) ) $h .= '<p class="epe-muted">Last reminder: ' . esc_html( epe_group_label( epe_get_group( $log['group'] ) ) . ' · ' . $log['time'] . ' · ' . $log['sent'] . ' of ' . $log['total'] . ' emails sent' ) . '</p>';
	$h .= epe_button_form( 'epe_reminders_toggle', array( 'on' => $on ? '' : '1' ), $on ? 'Turn reminders OFF' : 'Turn reminders ON', '', 'epe-btn epe-btn-small' . ( $on ? ' epe-btn-light' : '' ) );
	return epe_card( '⏰ Class reminder emails', $h );
}
