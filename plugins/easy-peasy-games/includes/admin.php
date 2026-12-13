<?php
/**
 * Admin: the game editor box, list columns, settings and a help page.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'add_meta_boxes_epg_game', function () {
	add_meta_box( 'epg_box', 'Game', 'epg_metabox', 'epg_game', 'normal', 'high' );
} );

function epg_metabox( $post ) {
	$m       = epg_meta( $post->ID );
	$types   = epg_types();
	$formats = epg_formats();
	wp_nonce_field( 'epg_save', 'epg_nonce' );
	echo '<p><label><strong>Game type</strong><br><select name="epg_type" id="epg_type">';
	foreach ( $types as $k => $t ) {
		echo '<option value="' . esc_attr( $k ) . '" data-format="' . esc_attr( $t['format'] ) . '"' . selected( $m['type'], $k, false ) . '>' . esc_html( $t['icon'] . ' ' . $t['label'] ) . '</option>';
	}
	echo '</select></label></p>';
	foreach ( $formats as $k => $f ) {
		echo '<div class="epg-fhelp" data-format="' . esc_attr( $k ) . '" style="display:none;background:#f6f0ff;border-left:4px solid #6c2bd9;padding:8px 12px;margin:8px 0">'
			. '<strong>' . esc_html( $f['label'] ) . '</strong><br>' . esc_html( $f['help'] )
			. ' <button type="button" class="button button-small epg-example" data-example="' . esc_attr( $f['example'] ) . '">Put an example</button></div>';
	}
	echo '<p><label><strong>Game content</strong><br><textarea name="epg_content" id="epg_content" rows="14" style="width:100%;font-family:monospace">' . esc_textarea( $m['content'] ) . '</textarea></label></p>';
	echo '<p><label>Who can play: <select name="epg_access"><option value="public"' . selected( $m['access'], 'public', false ) . '>Everyone (public)</option>'
		. '<option value="members"' . selected( $m['access'], 'members', false ) . '>Logged-in members only</option></select></label> &nbsp; ';
	echo '<label>Time limit (seconds, 0 = none): <input type="number" min="0" max="600" name="epg_timer" value="' . (int) $m['timer'] . '" style="width:80px"></label></p>';
	if ( 'publish' === $post->post_status || $post->ID ) {
		echo '<p>Shortcode: <code>[epg_game id="' . (int) $post->ID . '"]</code></p>';
	}
	$parsed = $m['content'] ? epg_parse( $m['type'], $m['content'] ) : null;
	if ( $parsed ) {
		echo '<p>' . ( $parsed['ok'] ? count( $parsed['items'] ) . ' items ready.' : 'Not playable yet.' ) . '</p>';
		if ( $parsed['errors'] ) echo '<ul style="color:#b91c1c">' . implode( '', array_map( function ( $e ) { return '<li>' . esc_html( $e ) . '</li>'; }, array_slice( $parsed['errors'], 0, 8 ) ) ) . '</ul>';
	}
	?>
	<script>
	(function(){var s=document.getElementById('epg_type'),c=document.getElementById('epg_content');
	function show(){var f=s.options[s.selectedIndex].getAttribute('data-format');document.querySelectorAll('.epg-fhelp').forEach(function(d){d.style.display=d.getAttribute('data-format')===f?'block':'none';});}
	s.addEventListener('change',show);show();
	document.querySelectorAll('.epg-example').forEach(function(b){b.addEventListener('click',function(){if(c.value.trim()&&!confirm('Replace the content with the example?'))return;c.value=b.getAttribute('data-example');});});})();
	</script>
	<?php
}

add_action( 'save_post_epg_game', function ( $id, $post ) {
	if ( ! isset( $_POST['epg_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['epg_nonce'] ) ), 'epg_save' ) ) return;
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) return;
	if ( ! current_user_can( 'edit_post', $id ) ) return;
	$type    = isset( $_POST['epg_type'] ) ? sanitize_key( wp_unslash( $_POST['epg_type'] ) ) : 'quiz';
	$content = isset( $_POST['epg_content'] ) ? str_replace( array( "\r\n", "\r" ), "\n", wp_unslash( $_POST['epg_content'] ) ) : '';
	if ( ! isset( epg_types()[ $type ] ) ) $type = 'quiz';
	update_post_meta( $id, '_epg_type', $type );
	update_post_meta( $id, '_epg_content', wp_slash( wp_check_invalid_utf8( $content ) ) );
	update_post_meta( $id, '_epg_access', isset( $_POST['epg_access'] ) && 'members' === $_POST['epg_access'] ? 'members' : 'public' );
	update_post_meta( $id, '_epg_timer', isset( $_POST['epg_timer'] ) ? max( 0, min( 600, (int) $_POST['epg_timer'] ) ) : 0 );
	$parsed = epg_parse( $type, $content );
	update_post_meta( $id, '_epg_count', count( $parsed['items'] ) );
}, 10, 2 );

/* List columns */
add_filter( 'manage_epg_game_posts_columns', function ( $c ) {
	$new = array();
	foreach ( $c as $k => $v ) {
		$new[ $k ] = $v;
		if ( 'title' === $k ) { $new['epg_type'] = 'Type'; $new['epg_items'] = 'Items'; $new['epg_sc'] = 'Shortcode'; }
	}
	return $new;
} );
add_action( 'manage_epg_game_posts_custom_column', function ( $col, $id ) {
	$m = epg_meta( $id ); $t = epg_types();
	if ( 'epg_type' === $col ) echo esc_html( ( isset( $t[ $m['type'] ] ) ? $t[ $m['type'] ]['label'] : $m['type'] ) . ( 'members' === $m['access'] ? ' (members)' : '' ) );
	if ( 'epg_items' === $col ) echo (int) get_post_meta( $id, '_epg_count', true );
	if ( 'epg_sc' === $col ) echo '<code>[epg_game id="' . (int) $id . '"]</code>';
}, 10, 2 );

/* Settings + help */
add_action( 'admin_menu', function () {
	add_submenu_page( 'edit.php?post_type=epg_game', 'Games Settings', 'Settings', 'manage_options', 'epg-settings', 'epg_settings_page' );
	add_submenu_page( 'edit.php?post_type=epg_game', 'How to use', 'How to use', 'edit_posts', 'epg-help', 'epg_help_page' );
} );

add_action( 'admin_init', function () {
	register_setting( 'epg_settings', 'epg_settings', array(
		'type'              => 'array',
		'sanitize_callback' => function ( $v ) {
			$v = (array) $v;
			return array(
				'color'       => sanitize_hex_color( isset( $v['color'] ) ? $v['color'] : '' ) ?: '#6c2bd9',
				'color2'      => sanitize_hex_color( isset( $v['color2'] ) ? $v['color2'] : '' ) ?: '#ec4899',
				'login_url'   => esc_url_raw( isset( $v['login_url'] ) ? $v['login_url'] : '' ),
				'members_msg' => sanitize_text_field( isset( $v['members_msg'] ) ? $v['members_msg'] : '' ),
				'credit'      => sanitize_text_field( isset( $v['credit'] ) ? $v['credit'] : '' ),
				'signup'      => isset( $v['signup'] ) && 'yes' === $v['signup'] ? 'yes' : 'no',
				'premium_url' => esc_url_raw( isset( $v['premium_url'] ) ? $v['premium_url'] : '' ) ?: home_url( '/enroll/' ),
				'premium_msg' => sanitize_text_field( isset( $v['premium_msg'] ) ? $v['premium_msg'] : '' ),
			);
		},
	) );
} );

function epg_settings_page() {
	$s = epg_settings();
	echo '<div class="wrap"><h1>Games Settings</h1><form method="post" action="options.php">';
	settings_fields( 'epg_settings' );
	echo '<table class="form-table">'
		. '<tr><th>Main colour</th><td><input type="color" name="epg_settings[color]" value="' . esc_attr( $s['color'] ) . '"></td></tr>'
		. '<tr><th>Second colour</th><td><input type="color" name="epg_settings[color2]" value="' . esc_attr( $s['color2'] ) . '"></td></tr>'
		. '<tr><th>Login page for members-only games</th><td><input type="url" class="regular-text" name="epg_settings[login_url]" value="' . esc_attr( $s['login_url'] ) . '" placeholder="Empty = WordPress login"></td></tr>'
		. '<tr><th>Members-only message</th><td><input type="text" class="regular-text" name="epg_settings[members_msg]" value="' . esc_attr( $s['members_msg'] ) . '"></td></tr>'
		. '<tr><th>Small text under every game</th><td><input type="text" class="regular-text" name="epg_settings[credit]" value="' . esc_attr( $s['credit'] ) . '" placeholder="e.g. Made by Easy Peasy English"></td></tr>'
		. '<tr><th>Free sign-up to play</th><td><label><input type="checkbox" name="epg_settings[signup]" value="yes"' . checked( $s['signup'], 'yes', false ) . '> Visitors sign up free (name and email) before they can play. You see them under Games → Players.</label></td></tr>'
		. '<tr><th>Course page for locked levels</th><td><input type="url" class="regular-text" name="epg_settings[premium_url]" value="' . esc_attr( $s['premium_url'] ) . '"></td></tr>'
		. '<tr><th>Locked levels message</th><td><input type="text" class="large-text" name="epg_settings[premium_msg]" value="' . esc_attr( $s['premium_msg'] ) . '"><p class="description">Level 1 of every game is free. The other levels open for course students, teachers and admins.</p></td></tr>'
		. '</table>';
	submit_button();
	echo '</form></div>';
}

function epg_help_page() {
	echo '<div class="wrap"><h1>How to use Easy Peasy Games</h1>'
		. '<ol><li>Games → Add Game. Choose a type, write the content (press "Put an example" to see the format) and Publish.</li>'
		. '<li>Every game has its own page, and a shortcode to put it on any page: <code>[epg_game id="123"]</code>.</li>'
		. '<li>A page with all games and filters: <code>[epg_games]</code>. Options: <code>[epg_games category="kids" type="quiz" per_page="12" filters="no"]</code>.</li>'
		. '<li>Set "Who can play" to "Logged-in members only" for paid games.</li></ol>'
		. '<h2>Game types</h2><table class="widefat striped"><thead><tr><th>Type</th><th>Content format</th><th>How to play</th></tr></thead><tbody>';
	$f = epg_formats();
	foreach ( epg_types() as $k => $t ) {
		echo '<tr><td>' . esc_html( $t['icon'] . ' ' . $t['label'] ) . ' <code>' . esc_html( $k ) . '</code></td><td>' . esc_html( $f[ $t['format'] ]['label'] ) . '</td><td>' . esc_html( $t['how'] ) . '</td></tr>';
	}
	echo '</tbody></table></div>';
}
