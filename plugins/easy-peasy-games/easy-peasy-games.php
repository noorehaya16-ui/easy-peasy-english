<?php
/**
 * Plugin Name: Easy Peasy Games
 * Description: Public English learning games (quiz, match up, word search, crossword, spin the wheel and more). Add new games from the admin or through the REST API without updating the plugin. Use [epg_game id="123"] or [epg_games].
 * Version:     1.7.0
 * Author:      Easy Peasy English
 * Text Domain: easy-peasy-games
 * License:     GPLv2 or later
 * Requires PHP: 7.4
 */

if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPG_VERSION', '1.7.0' );
define( 'EPG_DIR', plugin_dir_path( __FILE__ ) );
define( 'EPG_URL', plugin_dir_url( __FILE__ ) );

require_once EPG_DIR . 'includes/icons.php';
require_once EPG_DIR . 'includes/types.php';
require_once EPG_DIR . 'includes/core.php';
require_once EPG_DIR . 'includes/access.php';
require_once EPG_DIR . 'includes/confirm.php';
require_once EPG_DIR . 'includes/front.php';
require_once EPG_DIR . 'includes/seo.php';
require_once EPG_DIR . 'includes/app.php';
require_once EPG_DIR . 'includes/app-button.php';
require_once EPG_DIR . 'includes/admin.php';
require_once EPG_DIR . 'includes/rest.php';

register_activation_hook( __FILE__, function () {
	epg_register_content();
	flush_rewrite_rules();
} );
register_deactivation_hook( __FILE__, 'flush_rewrite_rules' );

require_once EPG_DIR . 'includes/updater.php';
new EPE_Media_Updater( __FILE__, 'easy-peasy-games', EPG_VERSION );
