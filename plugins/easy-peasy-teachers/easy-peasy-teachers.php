<?php
/**
 * Plugin Name: Easy Peasy Teachers (Apply As A Teacher)
 * Description: A "Become A Teacher" page where people apply to teach: step by step form, documents, English check, intro video, interview booking and a private status page. Applications are read under "Teacher Applications" in the WordPress admin.
 * Version:     1.2.0
 * Author:      Easy Peasy English
 * Text Domain: easy-peasy-teachers
 * Requires at least: 6.0
 * Requires PHP: 7.4
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPTA_VERSION', '1.2.0' );
define( 'EPTA_FILE', __FILE__ );
define( 'EPTA_DIR', plugin_dir_path( __FILE__ ) );
define( 'EPTA_URL', plugin_dir_url( __FILE__ ) );

require_once EPTA_DIR . 'includes/core.php';
require_once EPTA_DIR . 'includes/fields.php';
require_once EPTA_DIR . 'includes/install.php';
require_once EPTA_DIR . 'includes/files.php';
require_once EPTA_DIR . 'includes/mail.php';
require_once EPTA_DIR . 'includes/speaking.php';
require_once EPTA_DIR . 'includes/rest.php';
require_once EPTA_DIR . 'includes/front.php';
require_once EPTA_DIR . 'includes/admin.php';

register_activation_hook( __FILE__, 'epta_activate' );
register_deactivation_hook( __FILE__, 'epta_deactivate' );
add_action( 'init', 'epta_maybe_upgrade', 6 );

// New versions: a zip an administrator adds to the Media Library is installed by WordPress itself.
require_once EPTA_DIR . 'includes/updater.php';
new EPE_Media_Updater( __FILE__, 'easy-peasy-teachers', EPTA_VERSION );
add_filter( 'auto_update_plugin', function ( $on, $item ) {
	return ( isset( $item->plugin ) && plugin_basename( EPTA_FILE ) === $item->plugin && epta_opt( 'auto_update' ) ) ? true : $on;
}, 20, 2 );
