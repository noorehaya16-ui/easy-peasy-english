<?php
/**
 * Plugin Name: Easy Peasy SEO
 * Description: The SEO page of the Social Studio at /social-studio/seo/ (admins only): checks the whole website, Google titles and descriptions with undo, what people search, target words, old addresses and a step by step plan. Works together with Yoast SEO and Site Kit.
 * Version:     0.1.0
 * Author:      Easy Peasy English
 * Text Domain: easy-peasy-seo
 * Requires PHP: 7.4
 */
if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPSEO_VERSION', '0.1.0' );
define( 'EPSEO_DIR', plugin_dir_path( __FILE__ ) );
define( 'EPSEO_URL', plugin_dir_url( __FILE__ ) );

require_once EPSEO_DIR . 'includes/check.php';
require_once EPSEO_DIR . 'includes/texts.php';
require_once EPSEO_DIR . 'includes/search.php';
require_once EPSEO_DIR . 'includes/old-links.php';
require_once EPSEO_DIR . 'includes/rest.php';
require_once EPSEO_DIR . 'includes/page.php';

/** Our options are only needed on the SEO page, so WordPress does not load them on every page. */
function epseo_get( $name, $default = array() ) { $v = get_option( 'epseo_' . $name, $default ); return is_array( $default ) && ! is_array( $v ) ? $default : $v; }
function epseo_set( $name, $value ) { update_option( 'epseo_' . $name, $value, false ); }

register_activation_hook( __FILE__, 'epseo_timer' );
add_action( 'init', 'epseo_timer' );
function epseo_timer() { if ( ! wp_next_scheduled( 'epseo_weekly' ) ) wp_schedule_event( time() + DAY_IN_SECONDS, 'weekly', 'epseo_weekly' ); }
register_deactivation_hook( __FILE__, function () { wp_clear_scheduled_hook( 'epseo_weekly' ); wp_clear_scheduled_hook( 'epseo_go_on' ); } );
