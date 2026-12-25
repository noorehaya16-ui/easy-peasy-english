<?php
/**
 * Plugin Name: Easy Peasy Story Book
 * Description: An installable app where students and adults write their own illustrated story books and e-books (3 to 200 pages), with CEFR level help from Pre A1 to C2. No AI: planners, words, sentence patterns and checks help the writer write. The first pages are free; full books open with a code or from the admin page.
 * Version:     0.2.0
 * Author:      Easy Peasy English
 * Text Domain: easy-peasy-storybook
 * Requires PHP: 7.4
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPSB_VERSION', '0.2.0' );
define( 'EPSB_FILE', __FILE__ );
define( 'EPSB_DIR', plugin_dir_path( __FILE__ ) );
define( 'EPSB_URL', plugin_dir_url( __FILE__ ) );

require_once EPSB_DIR . 'includes/data.php';
require_once EPSB_DIR . 'includes/install.php';
require_once EPSB_DIR . 'includes/rest.php';
require_once EPSB_DIR . 'includes/app.php';
require_once EPSB_DIR . 'includes/admin.php';
require_once EPSB_DIR . 'includes/updater.php';

register_activation_hook( __FILE__, 'epsb_activate' );
add_action( 'plugins_loaded', 'epsb_maybe_upgrade' );

new EPE_Media_Updater( __FILE__, 'easy-peasy-storybook', EPSB_VERSION );
