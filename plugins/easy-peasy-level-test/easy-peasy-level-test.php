<?php
/**
 * Plugin Name: Easy Peasy Level Test
 * Description: English level test for children, teenagers and adults (page /level-test/). The questions get easier or harder with the answers, and the result shows the level and the right course.
 * Version:     0.1.1
 * Author:      Easy Peasy English
 * Text Domain: easy-peasy-level-test
 * Requires PHP: 7.4
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPLT_VERSION', '0.1.1' );
define( 'EPLT_DIR', plugin_dir_path( __FILE__ ) );
define( 'EPLT_URL', plugin_dir_url( __FILE__ ) );

require_once EPLT_DIR . 'includes/page.php';
require_once EPLT_DIR . 'includes/updater.php';

register_activation_hook( __FILE__, 'eplt_create_page' );

new EPE_Media_Updater( __FILE__, 'easy-peasy-level-test', EPLT_VERSION );
