<?php
/** Admin: Story Books page with writers, unlock codes, books and settings. */
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'admin_menu', function () {
	add_menu_page( 'Story Books', 'Story Books', 'manage_options', 'epsb', 'epsb_admin_page', 'dashicons-book', 59 );
} );

add_action( 'admin_init', function () {
	register_setting( 'epsb', 'epsb_settings', array( 'sanitize_callback' => function ( $v ) {
		$v = (array) $v;
		return array(
			'free_pages' => max( 1, min( EPSB_MAX_PAGES, absint( $v['free_pages'] ?? 3 ) ) ),
			'free_books' => max( 1, min( EPSB_MAX_BOOKS, absint( $v['free_books'] ?? 1 ) ) ),
			'students'   => empty( $v['students'] ) ? 0 : 1,
			'price'      => sanitize_text_field( $v['price'] ?? '' ),
			'whatsapp'   => preg_replace( '/\D/', '', (string) ( $v['whatsapp'] ?? '' ) ),
		);
	} ) );
} );

add_action( 'admin_post_epsb_do', function () {
	if ( ! current_user_can( 'manage_options' ) || ! check_admin_referer( 'epsb_do' ) ) wp_die( 'Not allowed.' );
	global $wpdb;
	$do = sanitize_key( $_POST['do'] ?? '' ); $days = min( 3650, absint( $_POST['days'] ?? 0 ) ); $msg = '';
	if ( 'grant' === $do || 'revoke' === $do ) {
		$who = trim( sanitize_text_field( wp_unslash( $_POST['who'] ?? '' ) ) );
		$u   = is_email( $who ) ? get_user_by( 'email', $who ) : ( ctype_digit( $who ) ? get_user_by( 'id', (int) $who ) : get_user_by( 'login', $who ) );
		if ( ! $u ) $msg = 'Writer not found. Use the email, the username or the Writer ID.';
		elseif ( 'revoke' === $do ) { delete_user_meta( $u->ID, 'epsb_until' ); $msg = $u->display_name . ': full books are closed now. Finished pages stay safe.'; }
		else { $x = epsb_grant( $u->ID, $days ); $msg = $u->display_name . ': full books are open ' . ( 'forever' === $x ? 'with no end date.' : 'until ' . $x . '.' ); }
	} elseif ( 'codes' === $do ) {
		$n = max( 1, min( 50, absint( $_POST['count'] ?? 1 ) ) ); $made = array(); $abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
		for ( $i = 0; $i < $n; $i++ ) {
			$code = 'EPE'; for ( $j = 0; $j < 9; $j++ ) $code .= $abc[ random_int( 0, strlen( $abc ) - 1 ) ];
			if ( $wpdb->insert( epsb_t( 'codes' ), array( 'code' => $code, 'days' => $days, 'note' => mb_substr( sanitize_text_field( wp_unslash( $_POST['note'] ?? '' ) ), 0, 120 ), 'created' => current_time( 'mysql' ) ) ) ) $made[] = $code;
		}
		$msg = 'New codes: ' . implode( ', ', $made );
	} elseif ( 'delcode' === $do ) {
		$wpdb->delete( epsb_t( 'codes' ), array( 'code' => sanitize_text_field( wp_unslash( $_POST['code'] ?? '' ) ), 'used_by' => 0 ) );
		$msg = 'Code removed.';
	}
	set_transient( 'epsb_msg_' . get_current_user_id(), $msg, 60 );
	wp_safe_redirect( admin_url( 'admin.php?page=epsb' ) );
	exit;
} );

function epsb_form( $do, $inner, $button, $class = 'button button-primary' ) {
	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" style="display:inline-block;margin:0 12px 8px 0"><input type="hidden" name="action" value="epsb_do"><input type="hidden" name="do" value="' . esc_attr( $do ) . '">';
	wp_nonce_field( 'epsb_do' );
	echo $inner . ' <button class="' . esc_attr( $class ) . '">' . esc_html( $button ) . '</button></form>'; // phpcs:ignore
}

function epsb_admin_page() {
	global $wpdb;
	$s = epsb_settings(); $url = epsb_app_url(); $tb = epsb_t( 'books' );
	$msg = get_transient( 'epsb_msg_' . get_current_user_id() ); delete_transient( 'epsb_msg_' . get_current_user_id() );
	$sum = $wpdb->get_row( "SELECT COUNT(*) n, COUNT(DISTINCT user_id) w, COALESCE(SUM(pages),0) p FROM $tb WHERE deleted IS NULL" );
	$days = '<select name="days"><option value="30">1 Month</option><option value="90">3 Months</option><option value="180">6 Months</option><option value="365">1 Year</option><option value="0">No End Date</option></select>';
	echo '<div class="wrap"><h1>Easy Peasy Story Book</h1>';
	if ( $msg ) echo '<div class="notice notice-success"><p>' . esc_html( $msg ) . '</p></div>';
	echo '<p>Books: <strong>' . (int) $sum->n . '</strong> &middot; Writers: <strong>' . (int) $sum->w . '</strong> &middot; Pages: <strong>' . (int) $sum->p . '</strong></p>';
	echo '<p>App: <a href="' . esc_url( $url ) . '" target="_blank">' . esc_html( $url ) . '</a>. Add this link to your menu. The shortcode <code>[easy_peasy_storybook]</code> shows a button card on any page.</p>';

	echo '<h2>Open Full Books For A Writer</h2><p>After the payment, write the email, username or Writer ID (the writer sends it on WhatsApp from the app).</p>';
	epsb_form( 'grant', '<input name="who" placeholder="Email or Writer ID" required> ' . $days, 'Open Full Books' );
	epsb_form( 'revoke', '<input name="who" placeholder="Email or Writer ID" required>', 'Close Full Books', 'button' );

	echo '<h2>Unlock Codes</h2><p>Or make a code and send it to the writer. One code works one time.</p>';
	epsb_form( 'codes', '<input type="number" name="count" value="1" min="1" max="50" style="width:70px"> ' . $days . ' <input name="note" placeholder="Note (optional)">', 'Make Codes' );
	$codes = $wpdb->get_results( "SELECT * FROM " . epsb_t( 'codes' ) . " ORDER BY created DESC LIMIT 100" );
	if ( $codes ) {
		echo '<table class="widefat striped" style="max-width:900px"><thead><tr><th>Code</th><th>Opens For</th><th>Note</th><th>Made</th><th>Used By</th><th></th></tr></thead><tbody>';
		foreach ( $codes as $c ) {
			$u = $c->used_by ? get_userdata( $c->used_by ) : null;
			echo '<tr><td><code>' . esc_html( $c->code ) . '</code></td><td>' . ( $c->days ? (int) $c->days . ' days' : 'No end date' ) . '</td><td>' . esc_html( $c->note ) . '</td><td>' . esc_html( substr( $c->created, 0, 10 ) ) . '</td><td>' . ( $c->used_by ? esc_html( ( $u ? $u->display_name : 'Deleted user' ) . ', ' . substr( (string) $c->used_at, 0, 10 ) ) : 'Not used' ) . '</td><td>';
			if ( ! $c->used_by ) epsb_form( 'delcode', '<input type="hidden" name="code" value="' . esc_attr( $c->code ) . '">', 'Remove', 'button-link-delete button-link' );
			echo '</td></tr>';
		}
		echo '</tbody></table>';
	}

	echo '<h2>Newest Books</h2>';
	$books = $wpdb->get_results( "SELECT * FROM $tb WHERE deleted IS NULL ORDER BY updated DESC LIMIT 100" );
	if ( ! $books ) echo '<p>No books yet.</p>';
	else {
		echo '<table class="widefat striped" style="max-width:1100px"><thead><tr><th>Title</th><th>Author Name</th><th>Account</th><th>Level</th><th>Pages</th><th>Words</th><th>Changed</th><th>Full Books</th><th></th></tr></thead><tbody>';
		foreach ( $books as $b ) {
			$u = get_userdata( $b->user_id ); $a = epsb_access( $b->user_id );
			echo '<tr><td><strong>' . esc_html( $b->title ? $b->title : 'No Title Yet' ) . '</strong></td><td>' . esc_html( $b->author ) . '</td><td>' . ( $u ? esc_html( $u->display_name ) . ' (ID ' . (int) $u->ID . ')' : '' ) . '</td><td>' . esc_html( 'PreA1' === $b->level ? 'Pre A1' : $b->level ) . '</td><td>' . (int) $b->pages . '</td><td>' . (int) $b->words . '</td><td>' . esc_html( substr( $b->updated, 0, 10 ) ) . '</td><td>' . ( $a['full'] ? esc_html( $a['until'] ? 'Until ' . $a['until'] : 'Open' ) : 'Free pages only' ) . '</td><td><a href="' . esc_url( add_query_arg( 'read', $b->uid, $url ) ) . '" target="_blank">Read</a></td></tr>';
		}
		echo '</tbody></table>';
	}

	echo '<h2>Settings</h2><form method="post" action="options.php">';
	settings_fields( 'epsb' );
	echo '<table class="form-table">';
	echo '<tr><th>Free Books For Each Writer</th><td><input type="number" min="1" max="' . (int) EPSB_MAX_BOOKS . '" name="epsb_settings[free_books]" value="' . (int) $s['free_books'] . '"> <span class="description">A deleted book does not count. The Full Writer Pass opens up to ' . (int) EPSB_MAX_BOOKS . ' books.</span></td></tr>';
	echo '<tr><th>Free Pages In Each Book</th><td><input type="number" min="1" max="' . (int) EPSB_MAX_PAGES . '" name="epsb_settings[free_pages]" value="' . (int) $s['free_pages'] . '"> <span class="description">Full books can have up to ' . (int) EPSB_MAX_PAGES . ' pages.</span></td></tr>';
	echo '<tr><th>Course Students</th><td><label><input type="checkbox" name="epsb_settings[students]" value="1"' . checked( $s['students'], 1, false ) . '> Learning Portal students write full books without a code</label></td></tr>';
	echo '<tr><th>Price Text</th><td><input class="regular-text" name="epsb_settings[price]" value="' . esc_attr( $s['price'] ) . '"> <p class="description">Shown on the unlock screen. If it is empty, the app says: Ask us on WhatsApp for the price.</p></td></tr>';
	echo '<tr><th>WhatsApp Number</th><td><input name="epsb_settings[whatsapp]" value="' . esc_attr( $s['whatsapp'] ) . '"> <span class="description">With country code, only numbers.</span></td></tr></table>';
	submit_button();
	echo '</form></div>';
}
