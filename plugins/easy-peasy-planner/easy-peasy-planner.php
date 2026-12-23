<?php
/**
 * Plugin Name: Easy Peasy English Planner
 * Description: A 6-month English planner as an installable app. Adults and Kids editions (Pre A1, A1, A2). Students fill it in on screen, see their progress, and install it on their phone. The first week is free to try; the rest opens with an access code.
 * Version:     1.7.0
 * Author:      Easy Peasy English
 * Text Domain: easy-peasy-planner
 * Requires PHP: 7.4
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPP_VERSION', '1.7.0' );
define( 'EPP_FILE', __FILE__ );
define( 'EPP_DIR', plugin_dir_path( __FILE__ ) );
define( 'EPP_URL', plugin_dir_url( __FILE__ ) );

require_once EPP_DIR . 'includes/core.php';
require_once EPP_DIR . 'includes/private.php';
require_once EPP_DIR . 'includes/rest.php';
require_once EPP_DIR . 'includes/front.php';
require_once EPP_DIR . 'includes/report.php';
require_once EPP_DIR . 'includes/admin.php';

register_activation_hook( __FILE__, 'epp_activate' );
