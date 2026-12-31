<?php
/**
 * Plugin Name: Easy Peasy WordPower
 * Description: Learn English words in batches of 100 (adults) or play the word map (kids). "I Know It" or "Teach Me" on every word, practice, tests with marks, spaced review and a report. Free sign-up opens the first batches; course students open everything.
 * Version:     0.7.1
 * Author:      Easy Peasy English
 * Text Domain: easy-peasy-wordpower
 * Requires PHP: 7.4
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPW_VERSION', '0.7.1' );
define( 'EPW_FILE', __FILE__ );
define( 'EPW_DIR', plugin_dir_path( __FILE__ ) );
define( 'EPW_URL', plugin_dir_url( __FILE__ ) );

require_once EPW_DIR . 'includes/data.php';
require_once EPW_DIR . 'includes/install.php';
require_once EPW_DIR . 'includes/rest.php';
require_once EPW_DIR . 'includes/confirm.php';
require_once EPW_DIR . 'includes/front.php';
require_once EPW_DIR . 'includes/app.php';
require_once EPW_DIR . 'includes/admin.php';
require_once EPW_DIR . 'includes/updater.php';

register_activation_hook( __FILE__, 'epw_activate' );
add_action( 'plugins_loaded', 'epw_maybe_upgrade' );

new EPE_Media_Updater( __FILE__, 'easy-peasy-wordpower', EPW_VERSION );
