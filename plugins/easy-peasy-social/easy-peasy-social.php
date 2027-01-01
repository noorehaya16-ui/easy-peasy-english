<?php
/**
 * Plugin Name: Easy Peasy Social
 * Description: Social media studio at /social-studio/ (admins only): Auto Pilot posts approved with one button, pictures, carousels, reels and long videos made in the browser, a calendar, publishing to Facebook, Instagram and YouTube, daily research of competitors, answers to comments and messages, results, and a public links page at /links/.
 * Version:     0.8.0
 * Author:      Easy Peasy English
 * Text Domain: easy-peasy-social
 * Requires PHP: 7.4
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPSO_VERSION', '0.8.0' );
define( 'EPSO_FILE', __FILE__ );
define( 'EPSO_DIR', plugin_dir_path( __FILE__ ) );
define( 'EPSO_URL', plugin_dir_url( __FILE__ ) );
define( 'EPSO_GRAPH', 'v26.0' ); // Meta Graph API version
define( 'EPSO_MODEL', 'claude-opus-5-6' );

require_once EPSO_DIR . 'includes/team.php';
require_once EPSO_DIR . 'includes/store.php';
require_once EPSO_DIR . 'includes/meta.php';
require_once EPSO_DIR . 'includes/youtube.php';
require_once EPSO_DIR . 'includes/publish.php';
require_once EPSO_DIR . 'includes/links.php';
require_once EPSO_DIR . 'includes/talk.php';
require_once EPSO_DIR . 'includes/results.php';
require_once EPSO_DIR . 'includes/ai.php';
require_once EPSO_DIR . 'includes/autopilot.php';
require_once EPSO_DIR . 'includes/plan.php';
require_once EPSO_DIR . 'includes/research.php';
require_once EPSO_DIR . 'includes/grow.php';
require_once EPSO_DIR . 'includes/rivals.php';
require_once EPSO_DIR . 'includes/rest.php';
require_once EPSO_DIR . 'includes/door.php';
require_once EPSO_DIR . 'includes/studio.php';
require_once EPSO_DIR . 'includes/updater.php';

register_deactivation_hook( __FILE__, 'epso_deactivate' );

new EPE_Media_Updater( __FILE__, 'easy-peasy-social', EPSO_VERSION );
