<?php
/**
 * Plugin Name: Easy Peasy English LMS
 * Description: Custom learning management system for Easy Peasy English: Admin, Teacher, Student and Parent portals, groups, gradual lesson release, homework, feedback, progress and access expiry.
 * Version:     1.30.0
 * Author:      Easy Peasy English
 * Text Domain: epe-lms
 * Requires PHP: 7.4
 */

if ( ! defined( 'ABSPATH' ) ) exit;

define( 'EPE_VERSION', '1.30.0' );
define( 'EPE_DIR', plugin_dir_path( __FILE__ ) );
define( 'EPE_URL', plugin_dir_url( __FILE__ ) );

require_once EPE_DIR . 'includes/install.php';
require_once EPE_DIR . 'includes/helpers.php';
require_once EPE_DIR . 'includes/access.php';
require_once EPE_DIR . 'includes/files.php';
require_once EPE_DIR . 'includes/handlers.php';
require_once EPE_DIR . 'includes/views-common.php';
require_once EPE_DIR . 'includes/views-admin.php';
require_once EPE_DIR . 'includes/views-teacher.php';
require_once EPE_DIR . 'includes/views-student.php';
require_once EPE_DIR . 'includes/views-parent.php';
require_once EPE_DIR . 'includes/portal.php';
require_once EPE_DIR . 'includes/registration.php';
require_once EPE_DIR . 'includes/live-class.php';
require_once EPE_DIR . 'includes/activities.php';
require_once EPE_DIR . 'includes/practice-games.php';
require_once EPE_DIR . 'includes/attendance.php';
require_once EPE_DIR . 'includes/login-guard.php';
require_once EPE_DIR . 'includes/password-help.php';
require_once EPE_DIR . 'includes/lesson-pack.php';
require_once EPE_DIR . 'includes/phonics.php';
require_once EPE_DIR . 'includes/app.php';
require_once EPE_DIR . 'includes/footer-year.php';
require_once EPE_DIR . 'includes/site-font.php';
require_once EPE_DIR . 'includes/blogs.php';
require_once EPE_DIR . 'includes/rest-lessons.php';
require_once EPE_DIR . 'includes/blog-drafts.php';
require_once EPE_DIR . 'includes/lesson-design.php';
require_once EPE_DIR . 'includes/listen.php';
require_once EPE_DIR . 'includes/accent.php';
require_once EPE_DIR . 'includes/homework-kit.php';
require_once EPE_DIR . 'includes/deemoji.php';
require_once EPE_DIR . 'includes/scorecard.php';
require_once EPE_DIR . 'includes/skills.php';
require_once EPE_DIR . 'includes/monthly-report.php';
require_once EPE_DIR . 'includes/student-path.php';
require_once EPE_DIR . 'includes/live-room.php';
require_once EPE_DIR . 'includes/rec-edit.php';
require_once EPE_DIR . 'includes/assigned.php';
require_once EPE_DIR . 'includes/guide.php';
require_once EPE_DIR . 'includes/trash.php';
require_once EPE_DIR . 'includes/course-seo.php';
require_once EPE_DIR . 'includes/site-seo.php';
require_once EPE_DIR . 'includes/course-pages.php';
require_once EPE_DIR . 'includes/new-students.php';
require_once EPE_DIR . 'includes/site-header.php';

register_activation_hook( __FILE__, 'epe_activate' );
register_deactivation_hook( __FILE__, function () { wp_clear_scheduled_hook( 'epe_class_reminders' ); } );
// 'init' (not 'plugins_loaded'): creating pages needs WordPress's permalink system to be ready.
add_action( 'init', 'epe_maybe_upgrade', 5 );

// Updates from zips uploaded to the Media Library (see includes/updater.php).
require_once EPE_DIR . 'includes/updater.php';
new EPE_Media_Updater( __FILE__, 'easy-peasy-lms', EPE_VERSION );
