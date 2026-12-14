<?php
/** Admin: WordPower page with word counts, players and two settings. */
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'admin_menu', function () {
	add_menu_page( 'WordPower', 'WordPower', 'manage_options', 'epw', 'epw_admin_page', 'dashicons-book-alt', 59 );
} );

add_action( 'admin_init', function () {
	register_setting( 'epw', 'epw_settings', array( 'sanitize_callback' => function ( $v ) {
		return array(
			'premium_url' => esc_url_raw( $v['premium_url'] ?? '' ),
			'daily_goal'  => max( 5, min( 200, absint( $v['daily_goal'] ?? 20 ) ) ),
		);
	} ) );
} );

function epw_admin_page() {
	global $wpdb;
	$c = epw_counts(); $s = epw_settings();
	$players = (int) $wpdb->get_var( "SELECT COUNT(DISTINCT user_id) FROM " . epw_t( 'progress' ) );
	$tests   = (int) $wpdb->get_var( "SELECT COUNT(*) FROM " . epw_t( 'tests' ) );
	$page    = get_page_by_path( 'wordpower' );
	echo '<div class="wrap"><h1>Easy Peasy WordPower</h1>';
	echo '<p>Adults words: <strong>' . (int) $c['adult'] . '</strong> in <strong>' . count( $c['batch'] ) . '</strong> batches &middot; Kids words: <strong>' . (int) $c['kids'] . '</strong> &middot; Learners: <strong>' . $players . '</strong> &middot; Tests taken: <strong>' . $tests . '</strong></p>';
	if ( $page ) echo '<p>App page: <a href="' . esc_url( get_permalink( $page ) ) . '" target="_blank">' . esc_html( get_permalink( $page ) ) . '</a> (shortcode <code>[easy_peasy_wordpower]</code>). Add it to your menu from Appearance &gt; Menus or Elementor.</p>';
	echo '<h2>Words In Each Batch</h2><p>';
	foreach ( $c['batch'] as $b => $n ) echo 'Batch ' . (int) $b . ' (' . esc_html( epw_batch_level( $b ) ) . '): ' . (int) $n . ' &nbsp; ';
	echo '</p><h2>Topic Packs</h2><p>';
	foreach ( epw_packs() as $slug => $p ) echo esc_html( $p[0] ) . ': ' . (int) ( $c['pack'][ $slug ] ?? 0 ) . ( $p[2] ? ' (free)' : '' ) . ' &nbsp; ';
	echo '</p><h2>Settings</h2><form method="post" action="options.php">';
	settings_fields( 'epw' );
	echo '<table class="form-table"><tr><th>"Join A Course" Link</th><td><input class="regular-text" name="epw_settings[premium_url]" value="' . esc_attr( $s['premium_url'] ) . '"></td></tr>';
	echo '<tr><th>Daily Goal (New Words)</th><td><input type="number" min="5" max="200" name="epw_settings[daily_goal]" value="' . (int) $s['daily_goal'] . '"></td></tr></table>';
	submit_button();
	echo '</form><p style="color:#666">Free players (free sign-up) get batches 1 to ' . epw_free_batches() . ', the free topic packs and the first ' . epw_free_stations() . ' kids stations. Course students, teachers and admins get everything. New words are added with the REST route epw/v1/import, so new batches need no plugin update.</p></div>';
}
