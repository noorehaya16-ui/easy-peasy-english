<?php
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_allowed_mimes( $kind ) {
	$docs  = array( 'pdf' => 'application/pdf', 'jpg|jpeg' => 'image/jpeg', 'png' => 'image/png', 'gif' => 'image/gif', 'webp' => 'image/webp', 'doc' => 'application/msword', 'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' );
	$media = array( 'mp4' => 'video/mp4', 'mov' => 'video/quicktime', 'webm' => 'video/webm', '3gp' => 'video/3gpp', 'mp3' => 'audio/mpeg', 'm4a' => 'audio/mp4', 'wav' => 'audio/wav', 'ogg' => 'audio/ogg' );
	if ( 'lesson' === $kind ) {
		return $docs + $media + array( 'html|htm' => 'text/html', 'ppt' => 'application/vnd.ms-powerpoint', 'pptx' => 'application/vnd.openxmlformats-officedocument.presentationml.presentation' );
	}
	if ( 'recording' === $kind ) return $media;
	if ( 'fee' === $kind ) return array( 'jpg|jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp', 'gif' => 'image/gif', 'heic' => 'image/heic', 'pdf' => 'application/pdf' );
	return $docs + $media;
}

/**
 * Save an uploaded file into the private folder.
 * Returns array( path relative to private dir, original name ) or WP_Error. Returns null when no file was sent.
 */
function epe_save_upload( $field, $kind ) {
	if ( empty( $_FILES[ $field ] ) || empty( $_FILES[ $field ]['name'] ) ) return null;
	$f = $_FILES[ $field ];
	if ( UPLOAD_ERR_OK !== $f['error'] ) {
		return new WP_Error( 'upload', 'The file could not be uploaded (it may be larger than the server allows: ' . size_format( wp_max_upload_size() ) . ').' );
	}
	$name  = sanitize_file_name( wp_unslash( $f['name'] ) );
	$check = wp_check_filetype_and_ext( $f['tmp_name'], $name, epe_allowed_mimes( $kind ) );
	if ( ! $check['ext'] ) {
		return new WP_Error( 'upload', 'This file type is not allowed.' );
	}
	epe_protect_upload_dir();
	$sub = gmdate( 'Y/m' );
	$dir = epe_private_dir() . '/' . $sub;
	wp_mkdir_p( $dir );
	foreach ( array( $dir, dirname( $dir ) ) as $d ) {
		if ( ! file_exists( $d . '/index.php' ) ) file_put_contents( $d . '/index.php', "<?php // Silence.\n" );
	}
	$stored = wp_generate_password( 20, false ) . '.' . $check['ext'];
	if ( ! move_uploaded_file( $f['tmp_name'], $dir . '/' . $stored ) ) {
		return new WP_Error( 'upload', 'The file could not be saved on the server.' );
	}
	return array( $sub . '/' . $stored, $name );
}

function epe_delete_private_file( $rel ) {
	if ( ! $rel ) return;
	$path = realpath( epe_private_dir() . '/' . $rel );
	$base = realpath( epe_private_dir() );
	if ( $path && $base && 0 === strpos( $path, $base ) && is_file( $path ) ) unlink( $path );
}

function epe_file_url( $type, $id ) {
	return add_query_arg( array( 'epe_file' => $type, 'id' => (int) $id ), home_url( '/' ) );
}

/** Serve private files after a permission check. */
add_action( 'template_redirect', function () {
	if ( empty( $_GET['epe_file'] ) ) return;
	$type = sanitize_key( $_GET['epe_file'] );
	$id   = isset( $_GET['id'] ) ? (int) $_GET['id'] : 0;
	$uid  = get_current_user_id();
	if ( ! $uid ) auth_redirect();

	$rel = ''; $name = '';
	if ( 'lesson' === $type ) {
		$l = epe_get_lesson( $id );
		$ok = $l && ( epe_is_staff() || ( epe_is_student() && 'active' === epe_student_state( $uid ) && epe_lesson_released_to( $id, $uid ) ) );
		if ( $ok ) { $rel = $l->file_path; $name = $l->file_name; }
	} elseif ( 'recording' === $type ) {
		global $wpdb;
		$a = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'attempts' ) . " WHERE id = %d AND answers LIKE 'rec:%%'", $id ) );
		if ( $a && epe_can_view_student( $a->student_id ) ) { $rel = substr( $a->answers, 4 ); $name = 'recording.' . pathinfo( $rel, PATHINFO_EXTENSION ); }
	} elseif ( 'classrec' === $type ) { // live class recording
		list( $rel, $name ) = epe_room_rec_file( $id );
	} elseif ( 'fee' === $type ) { // fee screenshot: the school's admin only
		$sg = epe_is_admin() ? get_user_meta( $id, 'epe_signup', true ) : null;
		if ( is_array( $sg ) && ! empty( $sg['file'] ) ) { $rel = $sg['file']; $name = $sg['file_name']; }
	} elseif ( 'trash' === $type ) { // admin only
		list( $rel, $name ) = epe_trash_file_for( $id, isset( $_GET['n'] ) ? (int) $_GET['n'] : 0 );
	} elseif ( 'phon' === $type ) {
		$rel = epe_phonics_file_for( $id ); $name = 'sound.' . pathinfo( $rel, PATHINFO_EXTENSION );
	} elseif ( 'submission' === $type || 'feedback' === $type ) {
		$s  = epe_get_submission( $id );
		$hw = $s ? epe_get_homework( $s->homework_id ) : null;
		$ok = $s && ( epe_can_view_student( $s->student_id ) || epe_can_manage_homework( $hw ) );
		if ( $ok ) {
			$rel  = 'submission' === $type ? $s->file_path : $s->feedback_file_path;
			$name = 'submission' === $type ? $s->file_name : $s->feedback_file_name;
		}
	}
	if ( ! $rel ) wp_die( 'You do not have access to this file.', 'No access', array( 'response' => 403 ) );

	$path = realpath( epe_private_dir() . '/' . $rel );
	$base = realpath( epe_private_dir() );
	if ( ! $path || ! $base || 0 !== strpos( $path, $base ) || ! is_file( $path ) ) wp_die( 'File not found.', 'Not found', array( 'response' => 404 ) );

	$ft   = wp_check_filetype( $path, epe_allowed_mimes( 'lesson' ) + epe_allowed_mimes( 'fee' ) );
	$mime = $ft['type'] ? $ft['type'] : 'application/octet-stream';
	nocache_headers();
	header( 'Content-Type: ' . $mime );
	header( 'X-Content-Type-Options: nosniff' );
	if ( 'text/html' === $mime ) {
		// Interactive HTML lessons run in a sandbox with no access to the site's cookies or pages.
		header( 'Content-Security-Policy: sandbox allow-scripts allow-forms allow-popups' );
	}
	$inline = preg_match( '#^(image|video|audio)/|application/pdf|text/html#', $mime );
	header( 'Content-Disposition: ' . ( $inline ? 'inline' : 'attachment' ) . '; filename="' . str_replace( '"', '', $name ) . '"' );
	$size  = filesize( $path );
	$start = 0; $end = $size - 1;
	header( 'Accept-Ranges: bytes' );
	// Range support so videos play (and seek) on iPhone/Safari.
	if ( isset( $_SERVER['HTTP_RANGE'] ) && preg_match( '/bytes=(\d*)-(\d*)/', $_SERVER['HTTP_RANGE'], $m ) ) {
		if ( '' === $m[1] ) {
			$start = max( 0, $size - (int) $m[2] );
		} else {
			$start = (int) $m[1];
			if ( '' !== $m[2] ) $end = min( (int) $m[2], $size - 1 );
		}
		if ( $start > $end || $start >= $size ) {
			status_header( 416 );
			header( "Content-Range: bytes */$size" );
			exit;
		}
		status_header( 206 );
		header( "Content-Range: bytes $start-$end/$size" );
	}
	header( 'Content-Length: ' . ( $end - $start + 1 ) );
	while ( ob_get_level() ) ob_end_clean();
	$fh = fopen( $path, 'rb' );
	fseek( $fh, $start );
	$left = $end - $start + 1;
	while ( $left > 0 && ! feof( $fh ) ) {
		$chunk = fread( $fh, min( 8192, $left ) );
		echo $chunk; // phpcs:ignore
		$left -= strlen( $chunk );
		flush();
	}
	fclose( $fh );
	exit;
} );
