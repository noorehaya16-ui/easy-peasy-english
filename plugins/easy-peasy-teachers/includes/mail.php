<?php
/** Emails to applicants and to the school. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epta_mail_html( $title, $body, $btn = '', $url = '' ) {
	$p = '';
	foreach ( preg_split( '/\n{2,}/', trim( $body ) ) as $x ) $p .= '<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#33203a">' . nl2br( make_clickable( esc_html( $x ) ) ) . '</p>';
	$b = $btn && $url ? '<p style="margin:24px 0"><a href="' . esc_url( $url ) . '" style="display:inline-block;background:#682872;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:14px 26px;border-radius:12px">' . esc_html( $btn ) . '</a></p>' : '';
	return '<!doctype html><html><body style="margin:0;background:#f7f1f8;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">'
		. '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">'
		. '<tr><td style="background:#682872;padding:18px 28px;color:#ffffff;font-weight:bold;font-size:18px">Easy Peasy English</td></tr>'
		. '<tr><td style="padding:28px"><h1 style="margin:0 0 18px;font-size:23px;line-height:1.3;color:#682872">' . esc_html( $title ) . '</h1>' . $p . $b . '</td></tr>'
		. '<tr><td style="padding:16px 28px;background:#fbf6fb;font-size:13px;line-height:1.5;color:#6d5a74">' . esc_html( epta_opt( 'email' ) ) . ' &middot; WhatsApp +' . esc_html( epta_opt( 'whatsapp' ) ) . '</td></tr></table></td></tr></table></body></html>';
}
function epta_mail( $to, $subject, $title, $body, $btn = '', $url = '', $reply = '', $app_id = 0 ) {
	$h  = array( 'Content-Type: text/html; charset=UTF-8' );
	if ( $reply && is_email( $reply ) ) $h[] = 'Reply-To: ' . $reply;
	$ok = false;
	try { $ok = (bool) wp_mail( $to, $subject, epta_mail_html( $title, $body, $btn, $url ), $h ); } catch ( \Throwable $e ) { $ok = false; } // a mail problem must never lose an application
	if ( ! $ok && $app_id ) epta_log( $app_id, 'system', 'This email could not be sent: "' . $subject . '". Please use WhatsApp.', 'warn' );
	return $ok;
}
function epta_first( $app ) { $p = preg_split( '/\s+/', trim( $app->name ) ); return $p[0]; }

function epta_team_mail( $app, $subject, $title, $body ) {
	$to = sanitize_email( (string) epta_opt( 'notify' ) );
	if ( ! $to ) $to = get_option( 'admin_email' );
	return epta_mail( $to, $subject, $title, $body, 'Open The Application', epta_admin_url( array( 'app' => $app->id ) ), $app->email, $app->id );
}
function epta_mail_received( $app ) {
	return epta_mail( $app->email, 'We Have Your Application (' . epta_ref( $app->id ) . ')', 'Thank You, ' . epta_first( $app ),
		"Assalam o Alaikum " . epta_first( $app ) . ",\n\nWe have your application to teach with Easy Peasy English. Your application number is " . epta_ref( $app->id ) . ".\n\n" . ( epta_speaking_open( $app ) ? "Your next step is the speaking test: three questions that you answer on camera. It takes about 5 minutes, and you can start it from your application page.\n\n" : '' ) . "Our team will read it and watch your video. You can see where your application is at any time with your private link. Please do not share this link.",
		'See My Application', epta_status_url( $app ), epta_opt( 'email' ), $app->id );
}
function epta_mail_new( $app ) {
	$d = $app->data;
	return epta_team_mail( $app, 'New Teacher Application: ' . $app->name, 'New Teacher Application',
		$app->name . ' from ' . $app->city . " wants to teach.\n\nWhatsApp: +" . $app->phone . "\nEmail: " . $app->email . "\nExperience: " . epta_answer_text( 'experience', $d['experience'] ) . "\nEducation: " . epta_answer_text( 'education', $d['education'] ) . "\nTEFL or TESOL: " . epta_answer_text( 'tefl', $d['tefl'] ) . ( $app->quiz >= 0 ? "\nEnglish check: " . $app->quiz . ' out of 10' : '' ) . "\nWants to teach: " . epta_answer_text( 'courses', $d['courses'] ) );
}
function epta_mail_reminder( $app ) {
	$m    = $app->meet;
	$what = epta_status_name( $app->status );
	$when = epta_when( $app->meet_at ) . ' (Pakistan time)';
	$link = ! empty( $m['link'] ) ? "\n\nMeeting link: " . $m['link'] : '';
	epta_mail( $app->email, 'Reminder: Your ' . $what . ' With Easy Peasy English', 'Your ' . $what . ' Is Soon', 'Assalam o Alaikum ' . epta_first( $app ) . ",\n\nYour " . strtolower( $what ) . ' is on ' . $when . '.' . $link . "\n\nPlease check your internet, camera and mic a few minutes before.", 'See My Application', epta_status_url( $app ), epta_opt( 'email' ), $app->id );
	epta_team_mail( $app, 'Reminder: ' . $what . ' With ' . $app->name, $what . ' With ' . $app->name, 'Time: ' . $when . $link );
}

/** The first text of the message for each step; the team can change it before sending. */
function epta_templates() {
	$hi = "Assalam o Alaikum {first},\n\n";
	return array(
		'review'    => array( 'Your Application Is Being Read', $hi . "Our team is now reading your application. We will write to you again soon, in sha Allah." ),
		'info'      => array( 'We Need Something From You', $hi . "Thank you for your application. Before we go on, please add this on your application page:\n\n- " ),
		'speaking'  => array( 'Your Speaking Test', $hi . "The next step is your speaking test. You will get three questions, one at a time, and answer them on camera. It takes about 5 minutes. Please open your application page in a quiet place and start when you are ready." ),
		'interview' => array( 'Interview With Easy Peasy English', $hi . "We liked your application and we would like to meet you online. Please open your application page and choose the time that suits you." ),
		'lesson'    => array( 'Your Sample Lesson', $hi . "Thank you for meeting us. The next step is a short sample lesson for our team. Please open your application page and choose the time that suits you." ),
		'waiting'   => array( 'Your Application', $hi . "Thank you for your application. We liked it, but we do not have a class for you right now. We have kept your name on our list and will contact you when a class opens." ),
		'hired'     => array( 'Welcome To Easy Peasy English', $hi . "Congratulations! We are happy to have you in our team of teachers. We will contact you on WhatsApp with the next steps." ),
		'rejected'  => array( 'Your Application', $hi . "Thank you for your time and your interest in Easy Peasy English. We are sorry, we cannot offer you a place this time. We wish you all the best." ),
	);
}
