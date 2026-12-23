<?php
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_table( $name ) {
	global $wpdb;
	return $wpdb->prefix . 'epe_' . $name;
}

function epe_activate() {
	epe_create_tables();
	epe_create_roles();
	epe_create_pages();
	epe_create_course_pages();
	epe_protect_upload_dir();
	update_option( 'epe_db_version', EPE_VERSION );
}

function epe_maybe_upgrade() {
	if ( get_option( 'epe_db_version' ) !== EPE_VERSION ) {
		epe_create_tables();
		epe_create_roles();
		epe_create_pages(); // replacing the plugin by upload does not re-run activation
		epe_create_course_pages();
		epe_rename_b1_unit();
		update_option( 'epe_db_version', EPE_VERSION );
	}
}

/** 1.8.1: B1's first unit was called "Spoken English", which looked like the separate Spoken English Course. */
function epe_rename_b1_unit() {
	global $wpdb;
	$t = epe_table( 'lessons' );
	$wpdb->query( "UPDATE $t SET topic = 'Everyday English' WHERE level = 'b1' AND topic = 'Spoken English'" );
	$wpdb->query( "UPDATE $t SET title = CONCAT( 'Everyday English: ', SUBSTRING( title, 17 ) ) WHERE level = 'b1' AND title LIKE 'Spoken English: %'" );
}

function epe_create_tables() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$c = $wpdb->get_charset_collate();

	$sql = array();
	$sql[] = 'CREATE TABLE ' . epe_table( 'groups' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		name varchar(190) NOT NULL,
		level varchar(20) NOT NULL,
		teacher_id bigint(20) unsigned NOT NULL DEFAULT 0,
		class_time varchar(20) NOT NULL DEFAULT '',
		days varchar(100) NOT NULL DEFAULT '',
		meet_link varchar(255) NOT NULL DEFAULT '',
		status varchar(20) NOT NULL DEFAULT 'active',
		created_at datetime NOT NULL,
		PRIMARY KEY  (id),
		KEY teacher_id (teacher_id)
	) $c;";
	$sql[] = 'CREATE TABLE ' . epe_table( 'group_students' ) . " (
		group_id bigint(20) unsigned NOT NULL,
		student_id bigint(20) unsigned NOT NULL,
		joined_at datetime NOT NULL DEFAULT '2000-01-01 00:00:00',
		PRIMARY KEY  (group_id,student_id),
		KEY student_id (student_id)
	) $c;";
	$sql[] = 'CREATE TABLE ' . epe_table( 'parent_child' ) . " (
		parent_id bigint(20) unsigned NOT NULL,
		student_id bigint(20) unsigned NOT NULL,
		PRIMARY KEY  (parent_id,student_id),
		KEY student_id (student_id)
	) $c;";
	$sql[] = 'CREATE TABLE ' . epe_table( 'lessons' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		level varchar(20) NOT NULL,
		topic varchar(100) NOT NULL DEFAULT '',
		title varchar(190) NOT NULL,
		description text NULL,
		content longtext NULL,
		video_url varchar(255) NOT NULL DEFAULT '',
		file_path varchar(255) NOT NULL DEFAULT '',
		file_name varchar(190) NOT NULL DEFAULT '',
		sort_order int(11) NOT NULL DEFAULT 0,
		kind varchar(12) NOT NULL DEFAULT 'lesson',
		activity longtext NULL,
		ext_id varchar(40) NOT NULL DEFAULT '',
		pattern varchar(255) NOT NULL DEFAULT '',
		words longtext NULL,
		games longtext NULL,
		plan longtext NULL,
		image varchar(255) NOT NULL DEFAULT '',
		image_credit varchar(255) NOT NULL DEFAULT '',
		created_by bigint(20) unsigned NOT NULL DEFAULT 0,
		created_at datetime NOT NULL,
		PRIMARY KEY  (id),
		KEY level (level),
		KEY ext_id (ext_id)
	) $c;";
	$sql[] = 'CREATE TABLE ' . epe_table( 'releases' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		lesson_id bigint(20) unsigned NOT NULL,
		target_type varchar(10) NOT NULL,
		target_id bigint(20) unsigned NOT NULL,
		available_from date NULL,
		released_by bigint(20) unsigned NOT NULL DEFAULT 0,
		released_at datetime NOT NULL,
		PRIMARY KEY  (id),
		KEY lesson_id (lesson_id),
		KEY target (target_type,target_id)
	) $c;";
	$sql[] = 'CREATE TABLE ' . epe_table( 'taught' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		lesson_id bigint(20) unsigned NOT NULL,
		target_type varchar(10) NOT NULL,
		target_id bigint(20) unsigned NOT NULL,
		taught_on date NOT NULL,
		taught_by bigint(20) unsigned NOT NULL DEFAULT 0,
		PRIMARY KEY  (id),
		KEY target (target_type,target_id)
	) $c;";
	$sql[] = 'CREATE TABLE ' . epe_table( 'progress' ) . " (
		student_id bigint(20) unsigned NOT NULL,
		lesson_id bigint(20) unsigned NOT NULL,
		completed_at datetime NOT NULL,
		PRIMARY KEY  (student_id,lesson_id)
	) $c;";
	$sql[] = 'CREATE TABLE ' . epe_table( 'homework' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		title varchar(190) NOT NULL,
		instructions text NULL,
		hw_type varchar(10) NOT NULL DEFAULT 'written',
		lesson_id bigint(20) unsigned NOT NULL DEFAULT 0,
		target_type varchar(10) NOT NULL,
		target_id bigint(20) unsigned NOT NULL,
		due_date date NULL,
		created_by bigint(20) unsigned NOT NULL DEFAULT 0,
		created_at datetime NOT NULL,
		PRIMARY KEY  (id),
		KEY target (target_type,target_id)
	) $c;";
	$sql[] = 'CREATE TABLE ' . epe_table( 'submissions' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		homework_id bigint(20) unsigned NOT NULL,
		student_id bigint(20) unsigned NOT NULL,
		answer_text longtext NULL,
		file_path varchar(255) NOT NULL DEFAULT '',
		file_name varchar(190) NOT NULL DEFAULT '',
		submitted_at datetime NOT NULL,
		status varchar(20) NOT NULL DEFAULT 'submitted',
		feedback text NULL,
		feedback_file_path varchar(255) NOT NULL DEFAULT '',
		feedback_file_name varchar(190) NOT NULL DEFAULT '',
		grade varchar(20) NOT NULL DEFAULT '',
		reviewed_by bigint(20) unsigned NOT NULL DEFAULT 0,
		reviewed_at datetime NULL,
		PRIMARY KEY  (id),
		UNIQUE KEY hw_student (homework_id,student_id),
		KEY student_id (student_id)
	) $c;";

	$sql[] = 'CREATE TABLE ' . epe_table( 'attempts' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		lesson_id bigint(20) unsigned NOT NULL,
		student_id bigint(20) unsigned NOT NULL,
		score int(11) NOT NULL DEFAULT 0,
		total int(11) NOT NULL DEFAULT 0,
		answers longtext NULL,
		created_at datetime NOT NULL,
		PRIMARY KEY  (id),
		KEY lesson_student (lesson_id,student_id),
		KEY student_id (student_id)
	) $c;";
	$sql[] = 'CREATE TABLE ' . epe_table( 'attendance' ) . " (
		group_id bigint(20) unsigned NOT NULL,
		student_id bigint(20) unsigned NOT NULL,
		class_date date NOT NULL,
		status varchar(10) NOT NULL DEFAULT 'present',
		classwork tinyint(1) unsigned NOT NULL DEFAULT 0,
		remark varchar(255) NOT NULL DEFAULT '',
		marked_by bigint(20) unsigned NOT NULL DEFAULT 0,
		marked_at datetime NOT NULL,
		PRIMARY KEY  (group_id,student_id,class_date),
		KEY student_id (student_id)
	) $c;";
	$sql[] = 'CREATE TABLE ' . epe_table( 'classlog' ) . " (
		group_id bigint(20) unsigned NOT NULL,
		class_date date NOT NULL,
		learned text NULL,
		words text NULL,
		created_by bigint(20) unsigned NOT NULL DEFAULT 0,
		updated_at datetime NOT NULL,
		PRIMARY KEY  (group_id,class_date)
	) $c;";
	$sql[] = 'CREATE TABLE ' . epe_table( 'marks' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		student_id bigint(20) unsigned NOT NULL,
		skill varchar(20) NOT NULL,
		score tinyint(3) unsigned NOT NULL DEFAULT 0,
		group_id bigint(20) unsigned NOT NULL DEFAULT 0,
		class_date date NULL,
		created_by bigint(20) unsigned NOT NULL DEFAULT 0,
		created_at datetime NOT NULL,
		PRIMARY KEY  (id),
		UNIQUE KEY one_mark (student_id,skill,group_id,class_date),
		KEY student_id (student_id)
	) $c;";
	$sql[] = 'CREATE TABLE ' . epe_table( 'invites' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		code varchar(40) NOT NULL,
		label varchar(190) NOT NULL DEFAULT '',
		phone varchar(40) NOT NULL DEFAULT '',
		kind varchar(10) NOT NULL DEFAULT 'family',
		children tinyint(3) unsigned NOT NULL DEFAULT 1,
		level varchar(20) NOT NULL DEFAULT '',
		group_id bigint(20) unsigned NOT NULL DEFAULT 0,
		start_date date NULL,
		expiry date NULL,
		link_expires date NULL,
		status varchar(12) NOT NULL DEFAULT 'active',
		created_by bigint(20) unsigned NOT NULL DEFAULT 0,
		created_at datetime NOT NULL,
		used_at datetime NULL,
		used_by bigint(20) unsigned NOT NULL DEFAULT 0,
		accounts text NULL,
		email_status varchar(10) NOT NULL DEFAULT '',
		PRIMARY KEY  (id),
		UNIQUE KEY code (code)
	) $c;";

	$sql[] = 'CREATE TABLE ' . epe_table( 'trash' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		item_type varchar(20) NOT NULL DEFAULT '',
		title varchar(255) NOT NULL DEFAULT '',
		rows_json longtext NULL,
		files_json longtext NULL,
		extra_json longtext NULL,
		deleted_by bigint(20) unsigned NOT NULL DEFAULT 0,
		deleted_at datetime NOT NULL,
		PRIMARY KEY  (id),
		KEY deleted_at (deleted_at)
	) $c;";

	foreach ( $sql as $q ) {
		dbDelta( $q );
	}
}

function epe_create_roles() {
	add_role( 'epe_teacher', 'EPE Teacher', array( 'read' => true, 'epe_teach' => true, 'upload_files' => false ) );
	add_role( 'epe_student', 'EPE Student', array( 'read' => true, 'epe_learn' => true ) );
	add_role( 'epe_parent', 'EPE Parent', array( 'read' => true, 'epe_parent' => true ) );
	$admin = get_role( 'administrator' );
	if ( $admin ) {
		$admin->add_cap( 'epe_manage' );
	}
}

function epe_create_pages() {
	$pages = array(
		'epe_page_portal' => array( 'My Learning Portal', 'learning-portal', '[epe_portal]' ),
		'epe_page_login'  => array( 'LMS Login', 'lms-login', '[epe_login]' ),
		'epe_page_register' => array( 'Portal Registration', 'portal-registration', '[epe_register]' ),
	);
	foreach ( $pages as $opt => $p ) {
		$id = (int) get_option( $opt );
		if ( $id && get_post( $id ) ) continue;
		$existing = get_page_by_path( $p[1] );
		if ( $existing ) {
			update_option( $opt, $existing->ID );
			continue;
		}
		$id = wp_insert_post( array(
			'post_title'   => $p[0],
			'post_name'    => $p[1],
			'post_content' => $p[2],
			'post_status'  => 'publish',
			'post_type'    => 'page',
		) );
		if ( $id && ! is_wp_error( $id ) ) update_option( $opt, $id );
	}
}

/** Private storage for homework and lesson files: never served directly. */
function epe_private_dir() {
	$u = wp_upload_dir( null, false );
	return trailingslashit( $u['basedir'] ) . 'epe-private';
}

function epe_protect_upload_dir() {
	$dir = epe_private_dir();
	wp_mkdir_p( $dir );
	if ( ! file_exists( $dir . '/.htaccess' ) ) {
		file_put_contents( $dir . '/.htaccess', "Require all denied\nDeny from all\n" );
	}
	if ( ! file_exists( $dir . '/index.php' ) ) {
		file_put_contents( $dir . '/index.php', "<?php // Silence.\n" );
	}
}
