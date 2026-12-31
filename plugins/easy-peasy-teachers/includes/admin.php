<?php
/** WordPress admin: Teacher Applications (list, one application, settings, export). */
if ( ! defined( 'ABSPATH' ) ) exit;

/** Ideas for the live interview. */
function epta_interview_guide() {
	return array(
		array( 'Camera, Sound And Internet', 'Is the picture clear? Is the voice clear with headphones? Does the call stop or freeze?' ),
		array( 'Read Aloud', 'Ask for a short paragraph from one of our lessons. Listen for sounds and word stress.' ),
		array( 'Speaking Test', 'Ask two more questions about the answers in the videos, so that you hear English that was not prepared.' ),
		array( 'Work', 'Talk about experience, free times, the start date and pay.' ),
	);
}
function epta_criteria() { return array( 'english' => 'English', 'sound' => 'Pronunciation', 'energy' => 'Energy And Smile', 'teach' => 'Teaching Skill', 'setup' => 'Camera, Sound And Internet' ); }

add_action( 'admin_menu', function () {
	global $wpdb;
	$n = 0;
	if ( current_user_can( 'manage_options' ) && get_option( 'epta_db' ) ) $n = (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . epta_table( 'apps' ) . ' WHERE seen = 0' );
	add_menu_page( 'Teacher Applications', 'Teacher Applications' . ( $n ? ' <span class="awaiting-mod">' . $n . '</span>' : '' ), 'manage_options', 'epta', 'epta_admin_page', 'dashicons-welcome-learn-more', 27 );
	add_submenu_page( 'epta', 'Teacher Applications', 'Applications', 'manage_options', 'epta', 'epta_admin_page' );
	add_submenu_page( 'epta', 'Teacher Application Settings', 'Settings', 'manage_options', 'epta-settings', 'epta_settings_page' );
} );
add_action( 'admin_enqueue_scripts', function () {
	if ( ! isset( $_GET['page'] ) || ! in_array( $_GET['page'], array( 'epta', 'epta-settings' ), true ) ) return;
	wp_enqueue_style( 'epta-admin', EPTA_URL . 'assets/admin.css', array(), EPTA_VERSION );
	wp_enqueue_script( 'epta-admin', EPTA_URL . 'assets/admin.js', array(), EPTA_VERSION, true );
} );

/* ---------- Actions ---------- */
function epta_action( $name, $cb ) {
	add_action( 'admin_post_epta_' . $name, function () use ( $name, $cb ) {
		if ( ! current_user_can( 'manage_options' ) ) wp_die( 'You cannot do this.', '', array( 'response' => 403 ) );
		check_admin_referer( 'epta_' . $name );
		$app = isset( $_REQUEST['app'] ) ? epta_get( (int) $_REQUEST['app'] ) : null;
		if ( ! in_array( $name, array( 'settings', 'export', 'testmail' ), true ) && ! $app ) wp_die( 'This application was not found.' );
		call_user_func( $cb, $app );
	} );
}
function epta_p( $k ) { return isset( $_POST[ $k ] ) && is_scalar( $_POST[ $k ] ) ? wp_unslash( (string) $_POST[ $k ] ) : ''; }
/** A pasted link; "https://" is added when it is missing. */
function epta_link( $l ) {
	$l = trim( (string) $l );
	if ( '' !== $l && ! preg_match( '#^https?://#i', $l ) ) $l = 'https://' . $l;
	return esc_url_raw( $l, array( 'http', 'https' ) );
}
/** Notices are kept for the next page view of this user; parts are escaped by the caller. */
function epta_go( $url, $html, $type = 'success' ) {
	set_transient( 'epta_note_' . get_current_user_id(), array( $type, $html ), 120 );
	wp_safe_redirect( $url );
	exit;
}
function epta_notice() {
	$k = 'epta_note_' . get_current_user_id();
	$n = get_transient( $k );
	if ( ! is_array( $n ) ) return;
	delete_transient( $k );
	echo '<div class="notice notice-' . esc_attr( $n[0] ) . '"><p>' . $n[1] . '</p></div>'; // phpcs:ignore -- escaped by the caller
}
function epta_form( $name, $app = null, $cls = '', $confirm = '' ) {
	return '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" class="' . esc_attr( $cls ) . '"' . ( $confirm ? ' data-confirm="' . esc_attr( $confirm ) . '"' : '' ) . '><input type="hidden" name="action" value="epta_' . $name . '">' . ( $app ? '<input type="hidden" name="app" value="' . (int) $app->id . '">' : '' ) . wp_nonce_field( 'epta_' . $name, '_wpnonce', true, false );
}

epta_action( 'move', function ( $app ) {
	$to   = epta_p( 'to' );
	$back = epta_admin_url( array( 'app' => $app->id ) );
	if ( ! isset( epta_statuses()[ $to ] ) || in_array( $to, array( 'withdrawn', 'new' ), true ) ) epta_go( $back, 'Please choose the next step.', 'error' );
	$subject = sanitize_text_field( epta_p( 'subject' ) );
	$msg     = str_replace( '{first}', epta_first( $app ), trim( sanitize_textarea_field( epta_p( 'message' ) ) ) );
	$send    = '' !== epta_p( 'email' );
	if ( $send && ( '' === $msg || '' === $subject ) ) epta_go( $back, 'Please write a subject and a message, or untick "Send This By Email".', 'error' );
	if ( 'info' === $to && ( '' === $msg || '-' === substr( $msg, -1 ) ) ) epta_go( $back, 'Please write in the message what the applicant must send.', 'error' );
	$set = array( 'status' => $to, 'msg' => $msg, 'seen' => 1 );
	$m   = $app->meet;
	if ( in_array( $to, epta_meet_steps(), true ) ) {
		$slots = array();
		foreach ( (array) ( $_POST['slots'] ?? array() ) as $s ) { $ts = is_scalar( $s ) ? epta_parse_local( wp_unslash( $s ) ) : 0; if ( $ts > time() + 600 ) $slots[] = $ts; }
		$slots = array_values( array_unique( $slots ) ); sort( $slots );
		if ( ! $slots ) epta_go( $back, 'Please add at least one time in the future (Pakistan time).', 'error' );
		$link = epta_link( epta_p( 'link' ) );
		$m = array( 'slots' => array_slice( $slots, 0, 8 ), 'mins' => max( 10, min( 120, (int) epta_p( 'mins' ) ) ), 'link' => $link );
		$set['meet_at'] = 0; $set['reminded'] = 0;
	} else $set['meet_at'] = 0;
	if ( 'info' === $to ) $m['info_at'] = time();
	if ( 'speaking' === $to ) $set['test'] = array(); // a fresh test
	$set['meet'] = $m;
	if ( ! epta_update( $app->id, $set ) ) epta_go( $back, 'This could not be saved. Please try again.', 'error' );
	if ( 'speaking' === $to ) epta_speaking_reset( $app );
	epta_log( $app->id, 'team', 'Moved to "' . epta_status_name( $to ) . '".' . ( $msg ? "\nMessage: " . $msg : '' ) );
	$now  = epta_get( $app->id );
	$text = $msg;
	$note = esc_html( 'Moved to "' . epta_status_name( $to ) . '".' );
	if ( $send ) $note .= epta_mail( $app->email, $subject, epta_statuses()[ $to ][1], $text, 'See My Application', epta_status_url( $now ), epta_opt( 'email' ), $app->id ) ? ' The email was sent.' : ' <strong>The email could not be sent. Please use WhatsApp.</strong>';
	if ( $msg ) $note .= ' <a class="button" target="_blank" rel="noopener" href="' . esc_attr( epta_wa_url( $app->phone, $text . "\n\nYour application page: " . epta_status_url( $now ) ) ) . '">Send It On WhatsApp Too</a>';
	epta_go( $back, $note );
} );
epta_action( 'link', function ( $app ) {
	$back = epta_admin_url( array( 'app' => $app->id ) );
	$link = epta_link( epta_p( 'link' ) );
	if ( ! $link ) epta_go( $back, 'Please paste the meeting link.', 'error' );
	$m = $app->meet; $m['link'] = $link;
	epta_update( $app->id, array( 'meet' => $m ) );
	$ok = epta_mail( $app->email, 'Your Meeting Link', 'Your Meeting Link', 'Assalam o Alaikum ' . epta_first( $app ) . ",\n\nHere is the link for " . epta_when( $app->meet_at ) . " (Pakistan time):\n\n" . $link, 'See My Application', epta_status_url( $app ), epta_opt( 'email' ), $app->id );
	epta_log( $app->id, 'team', 'Sent the meeting link: ' . $link );
	epta_go( $back, 'The meeting link is saved.' . ( $ok ? ' The email was sent.' : ' <strong>The email could not be sent. Please use WhatsApp.</strong>' ), $ok ? 'success' : 'warning' );
} );
epta_action( 'score', function ( $app ) {
	$s = array(); $in = isset( $_POST['s'] ) ? (array) $_POST['s'] : array();
	foreach ( epta_criteria() as $k => $n ) { $v = isset( $in[ $k ] ) ? (int) $in[ $k ] : 0; if ( $v >= 1 && $v <= 5 ) $s[ $k ] = $v; }
	epta_update( $app->id, array( 'scores' => $s, 'score' => $s ? round( array_sum( $s ) / count( $s ), 1 ) : 0 ) );
	epta_go( epta_admin_url( array( 'app' => $app->id ) ), 'Your marks are saved.' );
} );
epta_action( 'note', function ( $app ) {
	$t = trim( sanitize_textarea_field( epta_p( 'note' ) ) );
	if ( $t ) epta_log( $app->id, 'team', $t, 'note' );
	epta_go( epta_admin_url( array( 'app' => $app->id ) ) . '#history', $t ? 'The note is saved. The applicant cannot see it.' : 'Please write a note first.', $t ? 'success' : 'error' );
} );
epta_action( 'delete', function ( $app ) {
	global $wpdb;
	foreach ( epta_files_of( $app->id ) as $f ) epta_delete_file( $f );
	$wpdb->delete( epta_table( 'log' ), array( 'app_id' => $app->id ) );
	$wpdb->delete( epta_table( 'apps' ), array( 'id' => $app->id ) );
	epta_go( epta_admin_url(), esc_html( 'The application of ' . $app->name . ' and all its files are deleted.' ) );
} );
epta_action( 'account', function ( $app ) {
	$back = epta_admin_url( array( 'app' => $app->id ) );
	if ( ! function_exists( 'epe_create_user' ) ) epta_go( $back, 'The Easy Peasy LMS plugin is not active.', 'error' );
	if ( 'hired' !== $app->status ) epta_go( $back, 'Move the applicant to "Hired" first.', 'error' );
	if ( $app->user_id && get_userdata( $app->user_id ) ) epta_go( $back, 'This teacher already has an account.', 'error' );
	$r = epe_create_user( 'epe_teacher', epta_p( 'username' ), $app->name, $app->email, '' );
	if ( is_wp_error( $r ) ) epta_go( $back, esc_html( $r->get_error_message() . ( email_exists( $app->email ) ? ' If this person was a student here, ask for another email and add the teacher in the LMS.' : '' ) ), 'error' );
	epta_update( $app->id, array( 'user_id' => (int) $r[0] ) );
	epta_log( $app->id, 'team', 'Made a teacher account: ' . $r[1] );
	$text = function_exists( 'epe_login_details_text' ) ? epe_login_details_text( $r[1], $r[2] ) : "Your Easy Peasy English portal login:\n\nUsername: {$r[1]}\nPassword: {$r[2]}";
	epta_go( $back, 'Teacher account made. Username: <strong>' . esc_html( $r[1] ) . '</strong> Password: <strong>' . esc_html( $r[2] ) . '</strong> Copy these now: the password is not shown again. <a class="button" target="_blank" rel="noopener" href="' . esc_attr( epta_wa_url( $app->phone, $text ) ) . '">Send On WhatsApp</a>' );
} );
epta_action( 'settings', function () {
	$o = epta_opts(); $was = (bool) $o['open'];
	$o['open']        = '' !== epta_p( 'open' ) ? 1 : 0;
	if ( $o['open'] && ( ! $was || ! $o['open_since'] ) ) $o['open_since'] = wp_date( 'Y-m-d', null, epta_tz() );
	$o['quiz']        = '' !== epta_p( 'quiz' ) ? 1 : 0;
	$o['speaking']    = '' !== epta_p( 'speaking' ) ? 1 : 0;
	$o['auto_update'] = '' !== epta_p( 'auto_update' ) ? 1 : 0;
	$cm               = sanitize_textarea_field( epta_p( 'closed_msg' ) );
	$o['closed_msg']  = $cm ? $cm : epta_defaults()['closed_msg'];
	$bad = '';
	foreach ( array( 'notify', 'email' ) as $k ) { $v = trim( epta_p( $k ) ); if ( '' === $v && 'notify' === $k ) $o[ $k ] = ''; elseif ( is_email( $v ) ) $o[ $k ] = sanitize_email( $v ); else $bad = 'An email address was not right and was not changed.'; }
	$w = preg_replace( '/\D+/', '', epta_p( 'whatsapp' ) );
	if ( 0 === strpos( $w, '0' ) && 11 === strlen( $w ) ) $w = '92' . substr( $w, 1 );
	if ( strlen( $w ) >= 10 && strlen( $w ) <= 15 ) $o['whatsapp'] = $w; else $bad = 'The WhatsApp number was not right and was not changed.';
	$o['meeting'] = epta_link( epta_p( 'meeting' ) );
	$c = array_values( array_intersect( array_keys( epta_courses() ), array_map( 'strval', array_filter( (array) ( $_POST['courses'] ?? array() ), 'is_scalar' ) ) ) );
	$o['courses'] = $c ? $c : array_keys( epta_courses() );
	update_option( 'epta_settings', $o );
	do_action( 'litespeed_purge_post', epta_page_id() );
	epta_go( admin_url( 'admin.php?page=epta-settings' ), 'The settings are saved. ' . esc_html( $bad ), $bad ? 'warning' : 'success' );
} );
epta_action( 'testmail', function () {
	$to = sanitize_email( (string) epta_opt( 'notify' ) ); if ( ! $to ) $to = get_option( 'admin_email' );
	$ok = epta_mail( $to, 'Test Email: Teacher Applications', 'Your Emails Work', 'If you can read this, the website can send emails about teacher applications.', '', '', '' );
	epta_go( admin_url( 'admin.php?page=epta-settings' ), $ok ? esc_html( 'A test email was sent to ' . $to . '.' ) : 'The test email could not be sent. Please check WP Mail SMTP.', $ok ? 'success' : 'error' );
} );
epta_action( 'export', function () {
	global $wpdb;
	$cell = function ( $v ) { $v = (string) $v; return preg_match( '/^[=+\-@\t\r]/', $v ) ? "'" . $v : $v; }; // no formulas in Excel
	while ( ob_get_level() ) ob_end_clean();
	nocache_headers();
	header( 'Content-Type: text/csv; charset=utf-8' );
	header( 'Content-Disposition: attachment; filename="teacher-applications-' . wp_date( 'Y-m-d', null, epta_tz() ) . '.csv"' );
	$out = fopen( 'php://output', 'w' ); fwrite( $out, "\xEF\xBB\xBF" );
	$f   = array_diff_key( epta_all_fields(), array_flip( array( 'true_info', 'privacy', 'adult' ) ) );
	fputcsv( $out, array_merge( array( 'Number', 'Date', 'Status', 'Team Marks', 'English Check' ), array_column( $f, 'l' ), array( 'Video Link' ) ), ',', '"', '' );
	foreach ( $wpdb->get_col( 'SELECT id FROM ' . epta_table( 'apps' ) . ' ORDER BY id DESC' ) as $id ) {
		$a = epta_get( $id ); $r = array( epta_ref( $a->id ), epta_when( $a->created, 'Y-m-d H:i' ), epta_status_name( $a->status ), (float) $a->score ? $a->score : '', $a->quiz >= 0 ? $a->quiz . ' of 10' : '' );
		foreach ( $f as $k => $x ) $r[] = epta_answer_text( $k, $a->data[ $k ] ?? '' );
		$r[] = $a->video_link;
		fputcsv( $out, array_map( $cell, $r ), ',', '"', '' );
	}
	fclose( $out ); exit;
} );

/* ---------- Pages ---------- */
function epta_admin_page() {
	if ( ! current_user_can( 'manage_options' ) ) return;
	echo '<div class="wrap epta">';
	if ( isset( $_GET['app'] ) ) epta_view_app( (int) $_GET['app'] ); else epta_view_list();
	echo '</div>';
}
function epta_badge( $s ) { return '<span class="epta-b epta-' . esc_attr( $s ) . '">' . esc_html( epta_status_name( $s ) ) . '</span>'; }

function epta_view_list() {
	global $wpdb;
	$t  = epta_table( 'apps' );
	$st = isset( $_GET['st'] ) ? sanitize_key( $_GET['st'] ) : '';
	$q  = isset( $_GET['q'] ) && is_string( $_GET['q'] ) ? trim( sanitize_text_field( wp_unslash( $_GET['q'] ) ) ) : '';
	$so = isset( $_GET['so'] ) ? sanitize_key( $_GET['so'] ) : 'new';
	$pg = max( 1, isset( $_GET['pg'] ) ? (int) $_GET['pg'] : 1 );
	$cnt = array();
	foreach ( $wpdb->get_results( "SELECT status, COUNT(*) n FROM $t GROUP BY status" ) as $r ) $cnt[ $r->status ] = (int) $r->n;
	echo '<h1 class="wp-heading-inline">Teacher Applications</h1> <a class="page-title-action" target="_blank" href="' . esc_url( epta_page_url() ) . '">See The Page</a> <a class="page-title-action" href="' . esc_url( wp_nonce_url( admin_url( 'admin-post.php?action=epta_export' ), 'epta_export' ) ) . '">Download For Excel</a><hr class="wp-header-end">';
	epta_notice();
	if ( ! epta_opt( 'open' ) ) echo '<div class="notice notice-warning"><p>Applications are closed. You can open them in <a href="' . esc_url( admin_url( 'admin.php?page=epta-settings' ) ) . '">Settings</a>.</p></div>';
	$up = $wpdb->get_results( $wpdb->prepare( "SELECT id, name, status, meet_at FROM $t WHERE status IN ('interview','lesson') AND meet_at > %d ORDER BY meet_at LIMIT 6", time() - 1800 ) );
	if ( $up ) {
		echo '<div class="epta-card"><h2>Next Meetings</h2><ul class="epta-up">';
		foreach ( $up as $u ) echo '<li><b>' . esc_html( epta_when( $u->meet_at ) ) . '</b> <a href="' . esc_url( epta_admin_url( array( 'app' => $u->id ) ) ) . '">' . esc_html( $u->name ) . '</a> ' . esc_html( epta_status_name( $u->status ) ) . '</li>'; // phpcs:ignore
		echo '</ul></div>';
	}
	echo '<ul class="subsubsub"><li><a' . ( $st ? '' : ' class="current"' ) . ' href="' . esc_url( epta_admin_url() ) . '">All <span class="count">(' . array_sum( $cnt ) . ')</span></a></li>';
	foreach ( epta_statuses() as $k => $s ) if ( ! empty( $cnt[ $k ] ) || $st === $k ) echo '<li> | <a' . ( $st === $k ? ' class="current"' : '' ) . ' href="' . esc_url( epta_admin_url( array( 'st' => $k ) ) ) . '">' . esc_html( $s[0] ) . ' <span class="count">(' . (int) ( $cnt[ $k ] ?? 0 ) . ')</span></a></li>';
	echo '</ul><form class="epta-find" method="get"><input type="hidden" name="page" value="epta">' . ( $st ? '<input type="hidden" name="st" value="' . esc_attr( $st ) . '">' : '' ) . '<label class="screen-reader-text" for="epta-q">Search</label><input type="search" id="epta-q" name="q" value="' . esc_attr( $q ) . '" placeholder="Name, city, email or phone"><label class="screen-reader-text" for="epta-so">Order</label><select name="so" id="epta-so">';
	foreach ( array( 'new' => 'Newest First', 'score' => 'Best Marks First', 'quiz' => 'Best English Check First' ) as $k => $n ) echo '<option value="' . $k . '"' . selected( $so, $k, false ) . '>' . $n . '</option>';
	echo '</select><button class="button">Show</button></form>';
	$w = '1=1';
	if ( isset( epta_statuses()[ $st ] ) ) $w .= $wpdb->prepare( ' AND status = %s', $st );
	if ( '' !== $q ) {
		$l  = '%' . $wpdb->esc_like( $q ) . '%';
		$pq = preg_replace( '/\D+/', '', $q );
		$w .= $wpdb->prepare( ' AND ( name LIKE %s OR email LIKE %s OR city LIKE %s', $l, $l, $l );
		if ( strlen( $pq ) >= 4 ) $w .= $wpdb->prepare( ' OR phone LIKE %s', '%' . $wpdb->esc_like( ltrim( $pq, '0' ) ) . '%' );
		if ( preg_match( '/^ept-?(\d+)$/i', $q, $m ) ) $w .= $wpdb->prepare( ' OR id = %d', (int) $m[1] - 1000 );
		$w .= ' )';
	}
	$or  = 'score' === $so ? 'score DESC, id DESC' : ( 'quiz' === $so ? 'quiz DESC, id DESC' : 'id DESC' );
	$per = 25;
	$all = (int) $wpdb->get_var( "SELECT COUNT(*) FROM $t WHERE $w" ); // phpcs:ignore -- prepared above
	$rows = $wpdb->get_results( "SELECT * FROM $t WHERE $w ORDER BY $or LIMIT $per OFFSET " . ( ( $pg - 1 ) * $per ) ); // phpcs:ignore
	if ( ! $rows ) { echo '<div class="epta-card epta-none"><h2>' . ( $q || $st ? 'Nothing Found' : 'No Applications Yet' ) . '</h2><p>' . ( $q || $st ? 'Try another word or another status.' : 'Share this page with teachers: <a target="_blank" href="' . esc_url( epta_page_url() ) . '">' . esc_html( epta_page_url() ) . '</a>' ) . '</p></div>'; return; }
	echo '<table class="wp-list-table widefat striped epta-list"><thead><tr><th>Name</th><th>Status</th><th>Experience</th><th>TEFL Or TESOL</th><th>English Check</th><th>Team Marks</th><th>Sent</th></tr></thead><tbody>';
	foreach ( $rows as $r ) {
		$r = epta_row( $r );
		echo '<tr' . ( $r->seen ? '' : ' class="epta-new"' ) . '><td data-l="Name"><a class="row-title" href="' . esc_url( epta_admin_url( array( 'app' => $r->id ) ) ) . '">' . esc_html( $r->name ) . '</a><br><span class="epta-s">' . esc_html( epta_ref( $r->id ) . ', ' . $r->city ) . '</span></td><td data-l="Status">' . epta_badge( $r->status ) . ( $r->meet_at ? '<br><span class="epta-s">' . esc_html( epta_when( $r->meet_at ) ) . '</span>' : '' ) . '</td><td data-l="Experience">' . esc_html( epta_answer_text( 'experience', $r->data['experience'] ?? '' ) ) . '</td><td data-l="TEFL Or TESOL">' . esc_html( epta_answer_text( 'tefl', $r->data['tefl'] ?? '' ) ) . '</td><td data-l="English Check">' . ( $r->quiz >= 0 ? (int) $r->quiz . ' / 10' : 'Off' ) . ( epta_speaking_done( $r ) ? '<br><span class="epta-s">Speaking Test Done</span>' : '' ) . '</td><td data-l="Team Marks">' . ( (float) $r->score ? esc_html( (float) $r->score ) . ' / 5' : 'Not Yet' ) . '</td><td data-l="Sent">' . esc_html( epta_when( $r->created, 'j M Y' ) ) . '</td></tr>';
	}
	echo '</tbody></table>';
	if ( $all > $per ) echo '<div class="tablenav"><div class="tablenav-pages">' . paginate_links( array( 'base' => add_query_arg( 'pg', '%#%' ), 'format' => '', 'current' => $pg, 'total' => (int) ceil( $all / $per ) ) ) . '</div></div>'; // phpcs:ignore
}

function epta_view_app( $id ) {
	global $wpdb;
	$a = epta_get( $id );
	echo '<p><a href="' . esc_url( epta_admin_url() ) . '">&larr; All Applications</a></p>';
	if ( ! $a ) { echo '<h1>Teacher Applications</h1>'; epta_notice(); echo '<p>This application was not found. It may be deleted.</p>'; return; }
	if ( ! $a->seen ) $wpdb->update( epta_table( 'apps' ), array( 'seen' => 1 ), array( 'id' => $a->id ) );
	$files = array();
	foreach ( epta_files_of( $a->id ) as $f ) $files[ $f->kind ][] = $f;
	echo '<div class="epta-head">' . ( ! empty( $files['photo'] ) ? '<img alt="" src="' . esc_url( epta_file_url( $files['photo'][0]->id ) ) . '">' : '' ) . '<div><h1>' . esc_html( $a->name ) . ' ' . epta_badge( $a->status ) . '</h1><p>' . esc_html( epta_ref( $a->id ) . ' · ' . $a->city . ' · Sent ' . epta_when( $a->created ) ) . '</p></div><div class="epta-act"><a class="button button-primary" target="_blank" rel="noopener" href="' . esc_attr( epta_wa_url( $a->phone, 'Assalam o Alaikum ' . epta_first( $a ) . '! ' ) ) . '">WhatsApp</a> <a class="button" href="mailto:' . esc_attr( $a->email ) . '">Email</a> <a class="button" target="_blank" href="' . esc_url( epta_status_url( $a ) ) . '">Applicant\'s Page</a></div></div><hr class="wp-header-end">';
	epta_notice();
	echo '<div class="epta-cols"><div>';

	// Video
	echo '<div class="epta-card"><h2>Intro Video</h2>';
	if ( ! empty( $files['video'] ) ) { $v = $files['video'][0]; echo '<video controls playsinline preload="metadata" src="' . esc_url( epta_file_url( $v->id ) ) . '"></video><p><a href="' . esc_url( epta_file_url( $v->id, true ) ) . '">Download The Video</a> (' . esc_html( size_format( $v->size ) ) . '). If it does not play here, download it.</p>'; }
	if ( $a->video_link ) {
		if ( preg_match( '#(?:youtu\.be/|youtube\.com/(?:watch\?(?:[^\#]*&)?v=|shorts/|embed/|live/))([A-Za-z0-9_-]{11})#', $a->video_link, $m ) ) echo '<iframe title="Intro Video" src="https://www.youtube-nocookie.com/embed/' . esc_attr( $m[1] ) . '" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
		echo '<p><a class="button" target="_blank" rel="noopener noreferrer" href="' . esc_url( $a->video_link ) . '">Open The Video Link</a> <span class="epta-s">' . esc_html( $a->video_link ) . '</span></p>';
	}
	echo '</div>';

	// Speaking test
	if ( $a->test || 'speaking' === $a->status || epta_speaking_open( $a ) ) {
		echo '<div class="epta-card"><h2>Speaking Test</h2>';
		$fs = array(); foreach ( $files['speak'] ?? array() as $f ) $fs[ (int) $f->id ] = $f;
		$n = 0;
		foreach ( (array) ( $a->test['s'] ?? array() ) as $i => $q ) {
			$f = $fs[ (int) ( $q['f'] ?? 0 ) ] ?? null; if ( ! $f ) continue; $n++;
			echo '<div class="epta-sp"><p><b>' . ( (int) $i + 1 ) . '. ' . esc_html( epta_speaking_text( $q['q'] ) ) . '</b></p><video controls playsinline preload="metadata" src="' . esc_url( epta_file_url( $f->id ) ) . '"></video><p class="epta-s"><a href="' . esc_url( epta_file_url( $f->id, true ) ) . '">Download</a>' . ( (int) $q['n'] > 1 ? ' · Opened ' . (int) $q['n'] . ' times, with a new question each time' : '' ) . '</p></div>';
		}
		if ( ! epta_speaking_done( $a ) ) echo '<p>' . ( $n ? (int) $n . ' of 3 answers are here. The applicant has not finished yet.' : 'The applicant has not taken the test yet.' ) . '</p>';
		echo '</div>';
	}

	// Documents
	echo '<div class="epta-card"><h2>Documents</h2><ul class="epta-docs">'; $any = false;
	foreach ( epta_file_kinds() as $k => $x ) if ( ! in_array( $k, array( 'video', 'speak' ), true ) && ! empty( $files[ $k ] ) ) foreach ( $files[ $k ] as $f ) { $any = true; echo '<li><div><b>' . esc_html( $x['l'] ) . '</b><span class="epta-s">' . esc_html( $f->name . ' (' . size_format( $f->size ) . ')' ) . '</span></div><span>' . ( preg_match( '#pdf|image#', $f->mime ) ? '<a class="button" target="_blank" href="' . esc_url( epta_file_url( $f->id ) ) . '">Open</a> ' : '' ) . '<a class="button" href="' . esc_url( epta_file_url( $f->id, true ) ) . '">Download</a></span></li>'; }
	echo ( $any ? '' : '<li>No documents.</li>' ) . '</ul></div>';

	// Answers
	$d = $a->data; $g = epta_fields();
	foreach ( array( 'about' => 'About', 'teaching' => 'Teaching', 'schedule' => 'Schedule And Setup', 'words' => 'In Their Own Words' ) as $gk => $gn ) {
		echo '<div class="epta-card"><h2>' . $gn . '</h2><dl>';
		foreach ( $g[ $gk ] as $k => $f ) {
			$v = epta_answer_text( $k, $d[ $k ] ?? '' );
			if ( 'adult' === $k ) $f['l'] = '18 Or Older, Lives In Pakistan';
			echo '<div' . ( 'words' === $gk ? ' class="long"' : '' ) . '><dt>' . esc_html( $f['l'] ) . '</dt><dd>' . ( '' === $v ? '<i>Empty</i>' : nl2br( esc_html( $v ) ) ) . '</dd></div>';
		}
		echo '</dl></div>';
	}
	if ( $a->quiz >= 0 ) {
		echo '<div class="epta-card"><h2>English Check: ' . (int) $a->quiz . ' Out Of 10</h2><ol class="epta-quiz">';
		foreach ( epta_quiz() as $k => $q ) { $n = $d['quiz'][ $k ] ?? -1; $ok = $n === $q[2]; echo '<li class="' . ( $ok ? 'y' : 'n' ) . '">' . esc_html( $q[0] ) . '<br><b>' . ( $ok ? 'Right: ' : 'Wrong: ' ) . esc_html( $q[1][ $n ] ?? 'No answer' ) . '</b>' . ( $ok ? '' : ' (right answer: ' . esc_html( $q[1][ $q[2] ] ) . ')' ) . '</li>'; }
		echo '</ol></div>';
	}
	echo '</div><div>';

	// Meeting
	if ( in_array( $a->status, epta_meet_steps(), true ) ) {
		$m = $a->meet; $what = epta_status_name( $a->status );
		echo '<div class="epta-card epta-meet"><h2>' . esc_html( $what ) . '</h2>';
		if ( $a->meet_at ) {
			echo '<p class="epta-when">' . esc_html( epta_when( $a->meet_at ) ) . '</p><p>' . (int) $m['mins'] . ' minutes, Pakistan time.</p><p>' . ( ! empty( $m['link'] ) ? '<a class="button button-primary" target="_blank" rel="noopener noreferrer" href="' . esc_url( $m['link'] ) . '">Join The Meeting</a> ' : '' ) . '<a class="button" target="_blank" rel="noopener noreferrer" href="' . esc_url( epta_gcal_url( $what . ': ' . $a->name, $a->meet_at, (int) $m['mins'], (string) $m['link'] ) ) . '">Add To Google Calendar</a></p>';
			echo epta_form( 'link', $a ) . '<label>' . ( empty( $m['link'] ) ? 'Add The Meeting Link' : 'Change The Meeting Link' ) . '<input type="text" inputmode="url" name="link" required placeholder="Zoom, Google Meet or class guest link"></label><button class="button">Save And Send</button></form>'; // phpcs:ignore
		} else {
			echo '<p>The applicant has not chosen a time yet. You offered:</p><ul class="epta-dots">';
			foreach ( (array) ( $m['slots'] ?? array() ) as $ts ) echo '<li>' . esc_html( epta_when( $ts ) ) . ( $ts < time() ? ' (over)' : ( epta_time_taken( (int) $ts, (int) $m['mins'], $a->id ) ? ' (taken by another applicant)' : '' ) ) . '</li>';
			echo '</ul>';
		}
		echo '</div>';
	}

	if ( 'interview' === $a->status ) {
		echo '<div class="epta-card"><h2>Interview Guide</h2><p>Only your team sees this.</p><ol>';
		foreach ( epta_interview_guide() as $q ) echo '<li><b>' . esc_html( $q[0] ) . '</b><br>' . esc_html( $q[1] ) . '</li>';
		echo '</ol></div>';
	}

	// Next step
	$first = epta_first( $a ); $tpl = array();
	foreach ( epta_templates() as $k => $x ) $tpl[ $k ] = array( $x[0], str_replace( '{first}', $first, $x[1] ) );
	echo '<div class="epta-card"><h2>Next Step</h2>' . epta_form( 'move', $a, 'epta-move' ) . '<label>Move To<select name="to" required><option value="">Please Choose</option>'; // phpcs:ignore
	foreach ( epta_statuses() as $k => $s ) if ( ! in_array( $k, array( 'new', 'withdrawn' ), true ) ) echo '<option value="' . $k . '">' . esc_html( $s[0] ) . '</option>';
	echo '</select></label><p class="epta-s" id="epta-again" hidden>The applicant gets three new questions. Old answers of the speaking test are deleted.</p><div class="epta-slots" hidden><p><b>Times You Offer</b> (Pakistan time). The applicant chooses one. A time another applicant has booked is hidden by itself.</p><div class="epta-sl">';
	$min = wp_date( 'Y-m-d\TH:i', null, epta_tz() );
	for ( $i = 0; $i < 3; $i++ ) echo '<input type="datetime-local" name="slots[]" min="' . esc_attr( $min ) . '" aria-label="Time ' . ( $i + 1 ) . '">';
	echo '</div><button type="button" class="button" data-more>Add Another Time</button><label>Minutes<input type="number" name="mins" min="10" max="120" value="30"></label><label>Meeting Link (You Can Add It Later)<input type="text" inputmode="url" name="link" value="' . esc_attr( epta_opt( 'meeting' ) ) . '" placeholder="Zoom, Google Meet or class guest link"></label></div>'
		. '<div class="epta-msg" hidden><label>Email Subject<input type="text" name="subject" maxlength="150"></label><label>Message<textarea name="message" rows="8" maxlength="3000"></textarea></label><p class="epta-s">The applicant sees this message on their page too.</p><label class="epta-tick"><input type="checkbox" name="email" value="1" checked> Send This By Email</label></div><button class="button button-primary button-large">Save</button></form><script type="application/json" id="epta-tpl">' . wp_json_encode( $tpl, JSON_HEX_TAG | JSON_HEX_AMP ) . '</script></div>'; // phpcs:ignore

	// Hired: account
	if ( 'hired' === $a->status && function_exists( 'epe_create_user' ) ) {
		echo '<div class="epta-card"><h2>Teacher Account</h2>';
		$u = $a->user_id ? get_userdata( $a->user_id ) : null;
		if ( $u ) echo '<p>This teacher has a portal account: <b>' . esc_html( $u->user_login ) . '</b></p>';
		else {
			$base = strtolower( preg_replace( '/[^A-Za-z0-9]/', '', remove_accents( $first ) ) ); $base = $base ? $base : 'teacher'; $un = $base; $i = 1;
			while ( username_exists( $un ) ) $un = $base . ( ++$i );
			echo '<p>Make the login for the Learning Portal. You can then give this teacher a class in the LMS.</p>' . epta_form( 'account', $a ) . '<label>Username<input type="text" name="username" required value="' . esc_attr( $un ) . '"></label><button class="button button-primary">Make Teacher Account</button></form>'; // phpcs:ignore
		}
		echo '</div>';
	}

	// Marks
	echo '<div class="epta-card"><h2>Your Marks' . ( (float) $a->score ? ': ' . esc_html( (float) $a->score ) . ' Out Of 5' : '' ) . '</h2>' . epta_form( 'score', $a, 'epta-score' ); // phpcs:ignore
	foreach ( epta_criteria() as $k => $n ) {
		echo '<fieldset><legend>' . esc_html( $n ) . '</legend><span>';
		for ( $i = 1; $i <= 5; $i++ ) echo '<label><input type="radio" name="s[' . $k . ']" value="' . $i . '"' . checked( (int) ( $a->scores[ $k ] ?? 0 ), $i, false ) . '><i>' . $i . '</i></label>';
		echo '</span></fieldset>';
	}
	echo '<button class="button">Save Marks</button></form></div>';

	// Notes and history
	echo '<div class="epta-card" id="history"><h2>Notes And History</h2>' . epta_form( 'note', $a ) . '<label>Private Note<textarea name="note" rows="3" maxlength="2000"></textarea></label><button class="button">Save Note</button></form><ul class="epta-log">'; // phpcs:ignore
	foreach ( epta_logs( $a->id ) as $l ) {
		$who = 'applicant' === $l->who ? 'Applicant' : ( 'system' === $l->who ? 'Website' : ( ( $u = get_userdata( $l->user_id ) ) ? $u->display_name : 'Team' ) );
		echo '<li class="k-' . esc_attr( $l->kind ) . '"><span class="epta-s">' . esc_html( epta_when( $l->at ) . ', ' . $who . ( 'note' === $l->kind ? ' (private note)' : '' ) ) . '</span>' . nl2br( esc_html( $l->body ) ) . '</li>';
	}
	echo '</ul></div>' . epta_form( 'delete', $a, 'epta-del', 'Delete this application with its documents and video for ever?' ) . '<button class="button-link button-link-delete">Delete This Application</button></form></div></div>'; // phpcs:ignore
}

function epta_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) return;
	$o = epta_opts();
	echo '<div class="wrap epta"><h1>Teacher Application Settings</h1><hr class="wp-header-end">';
	epta_notice();
	echo '<div class="epta-card epta-set">' . epta_form( 'settings' ); // phpcs:ignore
	$t = function ( $k, $l, $h = '' ) use ( $o ) { echo '<label class="epta-tick"><input type="checkbox" name="' . $k . '" value="1"' . checked( ! empty( $o[ $k ] ), true, false ) . '> <span>' . $l . ( $h ? '<small>' . $h . '</small>' : '' ) . '</span></label>'; }; // phpcs:ignore
	$t( 'open', 'Take New Applications', 'Untick this when you do not need teachers. People who already applied can still use their page.' );
	echo '<label>Message When Applications Are Closed<textarea name="closed_msg" rows="2">' . esc_textarea( $o['closed_msg'] ) . '</textarea></label><fieldset><legend>Teachers Are Needed For</legend>';
	foreach ( epta_courses() as $k => $n ) echo '<label class="epta-tick"><input type="checkbox" name="courses[]" value="' . esc_attr( $k ) . '"' . checked( in_array( $k, (array) $o['courses'], true ), true, false ) . '> <span>' . esc_html( $n ) . '</span></label>';
	echo '</fieldset>';
	$t( 'quiz', 'Ask The 10 English Questions' );
	$t( 'speaking', 'Ask For The Speaking Test', 'After the form, the applicant answers three random questions on camera.' );
	echo '<label>Send New Applications To<input type="email" name="notify" value="' . esc_attr( $o['notify'] ) . '" placeholder="Empty: the website\'s admin email"></label><label>Email Shown To Applicants<input type="email" name="email" required value="' . esc_attr( $o['email'] ) . '"></label><label>WhatsApp Shown To Applicants<input type="text" name="whatsapp" required value="' . esc_attr( $o['whatsapp'] ) . '"></label><label>Your Usual Meeting Link<input type="text" inputmode="url" name="meeting" value="' . esc_attr( $o['meeting'] ) . '" placeholder="Zoom or Google Meet. It is filled in for you at each interview."></label>';
	$t( 'auto_update', 'Install New Versions By Itself', 'When an administrator adds a newer zip of this plugin to the Media Library, WordPress installs it without a click.' );
	echo '<button class="button button-primary button-large">Save Settings</button></form></div><div class="epta-card epta-set"><h2>Emails</h2><p>Check that the website can send emails.</p>' . epta_form( 'testmail' ) . '<button class="button">Send A Test Email</button></form></div><div class="epta-card epta-set"><h2>The Page</h2><p><a target="_blank" href="' . esc_url( epta_page_url() ) . '">' . esc_html( epta_page_url() ) . '</a></p><p>For a button on any other page, use the shortcode <code>[easy_peasy_teacher_apply]</code></p></div></div>'; // phpcs:ignore
}
add_filter( 'plugin_action_links_' . plugin_basename( EPTA_FILE ), function ( $l ) {
	array_unshift( $l, '<a href="' . esc_url( epta_admin_url() ) . '">Applications</a>' );
	return $l;
} );
