<?php
/** Admin: make and manage access codes. Payment is taken outside the site (WhatsApp), so the owner makes the code after payment. */
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'admin_menu', function () { add_menu_page( 'English Planner', 'English Planner', 'manage_options', 'epp', 'epp_admin_page', 'dashicons-calendar-alt', 60 ); } );

add_action( 'admin_init', function () {
	if ( ! current_user_can( 'manage_options' ) || empty( $_POST['epp_action'] ) ) return;
	check_admin_referer( 'epp_admin' );
	$codes = epp_codes(); $a = sanitize_key( $_POST['epp_action'] );
	if ( $a === 'make' ) {
		$n = max( 1, min( 50, absint( $_POST['count'] ?? 1 ) ) ); $t = in_array( $_POST['type'] ?? '', array( 'adults', 'kids', 'both' ), true ) ? $_POST['type'] : 'adults';
		$exp = preg_match( '/^\d{4}-\d{2}-\d{2}$/', $_POST['expires'] ?? '' ) ? $_POST['expires'] : '';
		for ( $i = 0; $i < $n; $i++ ) { $c = epp_make_code(); $codes[ $c ] = array( 'type' => $t, 'note' => sanitize_text_field( $_POST['note'] ?? '' ), 'created' => gmdate( 'Y-m-d' ), 'expires' => $exp, 'uses' => 0, 'max' => max( 1, min( 10, absint( $_POST['max'] ?? 2 ) ) ), 'devices' => array() ); }
	}
	if ( $a === 'revoke' ) { $c = sanitize_text_field( $_POST['code'] ?? '' ); if ( isset( $codes[ $c ] ) ) $codes[ $c ]['revoked'] = 1; }
	if ( $a === 'restore' ) { $c = sanitize_text_field( $_POST['code'] ?? '' ); if ( isset( $codes[ $c ] ) ) unset( $codes[ $c ]['revoked'] ); }
	if ( $a === 'reset' ) { $c = sanitize_text_field( $_POST['code'] ?? '' ); if ( isset( $codes[ $c ] ) ) $codes[ $c ]['devices'] = array(); }
	if ( $a === 'settings' ) { $s = epp_settings(); $s['whatsapp'] = preg_replace( '/\D/', '', $_POST['whatsapp'] ?? '' ); update_option( 'epp_settings', $s ); }
	update_option( 'epp_codes', $codes, false );
	wp_safe_redirect( admin_url( 'admin.php?page=epp&done=1' ) ); exit;
} );

function epp_admin_page() {
	$s = epp_settings(); $codes = epp_codes(); $nonce = wp_nonce_field( 'epp_admin', '_wpnonce', true, false );
	echo '<div class="wrap"><h1>Easy Peasy English Planner</h1>';
	foreach ( array( 'adults', 'kids' ) as $t ) { $p = (int) $s[ $t . '_page' ]; if ( $p && get_post( $p ) ) echo '<p>' . esc_html( ucfirst( $t ) ) . ' planner page: <a href="' . esc_url( get_edit_post_link( $p ) ) . '">edit</a> &middot; status <strong>' . esc_html( get_post_status( $p ) ) . '</strong> &middot; <a target="_blank" href="' . esc_url( get_permalink( $p ) ) . '">open</a> (shortcode <code>[easy_peasy_planner type="' . $t . '"]</code>)</p>'; }
	echo '<h2>Make Access Codes</h2><p>After a student has paid you (WhatsApp), make a code here and send it to the student. The code opens every month of the planner. Codes can be switched off at any time.</p>';
	echo '<form method="post">' . $nonce . '<input type="hidden" name="epp_action" value="make"><table class="form-table"><tr><th>Planner</th><td><select name="type"><option value="adults">Adults</option><option value="kids">Kids</option><option value="both">Both</option></select></td></tr><tr><th>How Many Codes</th><td><input type="number" name="count" value="1" min="1" max="50"></td></tr><tr><th>Student Name Or Note</th><td><input class="regular-text" name="note"></td></tr><tr><th>Devices Allowed Per Code</th><td><input type="number" name="max" value="2" min="1" max="10"> <span class="description">Phone plus laptop is 2. A code on more devices than this stops working there, so sharing a code does not help.</span></td></tr><tr><th>Valid Until (Optional)</th><td><input type="date" name="expires"></td></tr></table>';
	submit_button( 'Make Codes' ); echo '</form>';
	echo '<h2>Codes (' . count( $codes ) . ')</h2><table class="widefat striped"><thead><tr><th>Code</th><th>Planner</th><th>Note</th><th>Made</th><th>Until</th><th>Devices</th><th>Status</th><th></th></tr></thead><tbody>';
	foreach ( array_reverse( $codes, true ) as $c => $r ) {
		echo '<tr><td><code>' . esc_html( $c ) . '</code></td><td>' . esc_html( $r['type'] ) . '</td><td>' . esc_html( $r['note'] ) . '</td><td>' . esc_html( $r['created'] ) . '</td><td>' . esc_html( $r['expires'] ?: 'No limit' ) . '</td><td>' . count( (array) ( $r['devices'] ?? array() ) ) . ' / ' . (int) ( $r['max'] ?? 2 ) . '</td><td>' . ( ! empty( $r['revoked'] ) ? 'Switched off' : 'Active' ) . '</td><td><form method="post">' . $nonce . '<input type="hidden" name="code" value="' . esc_attr( $c ) . '"><input type="hidden" name="epp_action" value="' . ( ! empty( $r['revoked'] ) ? 'restore' : 'revoke' ) . '"><button class="button">' . ( ! empty( $r['revoked'] ) ? 'Switch On' : 'Switch Off' ) . '</button></form> <form method="post" style="display:inline">' . $nonce . '<input type="hidden" name="code" value="' . esc_attr( $c ) . '"><input type="hidden" name="epp_action" value="reset"><button class="button">Reset Devices</button></form></td></tr>';
	}
	echo '</tbody></table><h2>Settings</h2><form method="post">' . $nonce . '<input type="hidden" name="epp_action" value="settings"><table class="form-table"><tr><th>WhatsApp Number (For Get Access Button)</th><td><input class="regular-text" name="whatsapp" value="' . esc_attr( $s['whatsapp'] ) . '"></td></tr></table>';
	submit_button(); echo '</form></div>';
}
