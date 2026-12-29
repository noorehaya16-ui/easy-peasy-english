<?php
/**
 * Plugin Name: Easy Peasy Social
 * Description: Social media studio at /social-studio/ (admins only): write posts by hand, from ready ideas or with Claude, approve a week of Auto Pilot posts with one button, make branded pictures, schedule them on a calendar and publish to the school's Facebook Page and Instagram.
 * Version:     0.2.0
 * Author:      Easy Peasy English
 * Text Domain: easy-peasy-social
 * Requires PHP: 7.4
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPSO_VERSION', '0.2.0' );
define( 'EPSO_FILE', __FILE__ );
define( 'EPSO_DIR', plugin_dir_path( __FILE__ ) );
define( 'EPSO_URL', plugin_dir_url( __FILE__ ) );
define( 'EPSO_GRAPH', 'v26.0' ); // Meta Graph API version
define( 'EPSO_MODEL', 'claude-opus-5-6' );

require_once EPSO_DIR . 'includes/store.php';
require_once EPSO_DIR . 'includes/meta.php';
require_once EPSO_DIR . 'includes/publish.php';
require_once EPSO_DIR . 'includes/ai.php';
require_once EPSO_DIR . 'includes/autopilot.php';
require_once EPSO_DIR . 'includes/rest.php';
require_once EPSO_DIR . 'includes/studio.php';
require_once EPSO_DIR . 'includes/updater.php';

register_deactivation_hook( __FILE__, 'epso_deactivate' );

new EPE_Media_Updater( __FILE__, 'easy-peasy-social', EPSO_VERSION );
