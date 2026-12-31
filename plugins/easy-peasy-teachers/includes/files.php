<?php
/** Private files: only an administrator can open them. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epta_private_dir( $make = false ) {
	$u = wp_upload_dir( null, false );
	$d = trailingslashit( $u['basedir'] ) . 'epta-private';
	if ( $make || ! is_dir( $d . '/parts' ) ) {
		wp_mkdir_p( $d . '/parts' );
		$ht = "<IfModule mod_rewrite.c>\nRewriteEngine On\nRewriteRule .* - [F,L]\n</IfModule>\n<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n";
		if ( ! file_exists( $d . '/.htaccess' ) || file_get_contents( $d . '/.htaccess' ) !== $ht ) @file_put_contents( $d . '/.htaccess', $ht );
		foreach ( array( $d, $d . '/parts' ) as $x ) if ( ! file_exists( $x . '/index.php' ) ) @file_put_contents( $x . '/index.php', "<?php // Silence.\n" );
	}
	return $d;
}
function epta_real( $rel ) {
	$b = realpath( epta_private_dir() );
	$p = $rel ? realpath( $b . '/' . $rel ) : false;
	return $b && $p && 0 === strpos( $p, $b . DIRECTORY_SEPARATOR ) && is_file( $p ) ? $p : '';
}
function epta_delete_file( $f ) {
	global $wpdb;
	$p = epta_real( $f->path );
	if ( $p ) @unlink( $p );
	$wpdb->delete( epta_table( 'files' ), array( 'id' => (int) $f->id ) );
}
function epta_files_of( $app_id ) {
	global $wpdb;
	return $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . epta_table( 'files' ) . ' WHERE app_id = %d ORDER BY id', $app_id ) );
}
function epta_files_of_draft( $draft ) {
	global $wpdb;
	return $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . epta_table( 'files' ) . ' WHERE draft = %s AND app_id = 0 ORDER BY id', $draft ) );
}
function epta_file_public( $f ) { return array( 'id' => (int) $f->id, 'kind' => $f->kind, 'name' => $f->name, 'size' => (int) $f->size ); }

function epta_chunk_size() { return (int) max( 262144, min( 1572864, wp_max_upload_size() * 0.8 ) ); }

/**
 * One piece of a file. The page sends pieces in order; after a broken connection it asks where to go on.
 * $owner: array( 'draft' => hash ) or array( 'app' => row )
 * Returns array( 'at' => bytes received ) or array( 'file' => ... ) or WP_Error.
 */
function epta_take_chunk( $owner, $req ) {
	global $wpdb;
	$kinds = epta_file_kinds();
	$kind  = (string) $req['kind'];
	$total = (int) $req['total'];
	$at    = (int) $req['at'];
	$name  = sanitize_file_name( (string) $req['name'] );
	$uid   = (string) $req['uid'];
	$own   = isset( $owner['app'] ) ? 'app' . $owner['app']->id : $owner['draft'];
	if ( ! isset( $kinds[ $kind ] ) || ( isset( $owner['app'] ) !== in_array( $kind, array( 'extra', 'speak' ), true ) ) ) return epta_err( 'This file cannot be added here.' );
	if ( ! preg_match( '/^[A-Za-z0-9]{12,40}$/', $uid ) || $total < 1 || $at < 0 ) return epta_err( 'The file could not be read. Please choose it again.' );
	$k = $kinds[ $kind ];
	if ( $total > $k['mb'] * MB_IN_BYTES ) return epta_err( 'This file is too big. The limit is ' . $k['mb'] . ' MB.' );
	$ext = wp_check_filetype( $name, $k['m'] );
	if ( ! $ext['ext'] ) return epta_err( 'This type of file is not allowed here. Allowed: ' . strtoupper( str_replace( '|', ', ', implode( ', ', array_keys( $k['m'] ) ) ) ) . '.' );
	$key  = hash( 'sha256', $own . '|' . $uid );
	$done = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epta_table( 'files' ) . ' WHERE uid = %s', $key ) );
	if ( $done ) return array( 'file' => epta_file_public( $done ) ); // the last answer got lost on the way
	$part = epta_private_dir() . '/parts/' . $key . '.part';
	$sent = $req->get_file_params();
	$c    = isset( $sent['chunk'] ) ? $sent['chunk'] : null;
	if ( ! $c || UPLOAD_ERR_OK !== (int) $c['error'] || ! is_uploaded_file( $c['tmp_name'] ) ) return epta_err( 'A part of the file did not arrive. Please try again.', 400, 'again' );
	if ( 0 === $at && ! file_exists( $part ) ) {
		if ( ! epta_allow( 'files', 150 ) || ! epta_allow( 'mb', 2500, (int) ceil( $total / MB_IN_BYTES ) ) ) return epta_err( 'Too many files were sent from this connection today. Please try again tomorrow, or message us on WhatsApp.', 429 );
		$waiting = (int) $wpdb->get_var( 'SELECT SUM(size) FROM ' . epta_table( 'files' ) . ' WHERE app_id = 0' );
		if ( $waiting + $total > 6 * GB_IN_BYTES ) return epta_err( 'We cannot take files right now. Please message us on WhatsApp.', 503 );
	}
	$fh = @fopen( $part, 'c+b' );
	if ( ! $fh || ! flock( $fh, LOCK_EX ) ) { if ( $fh ) fclose( $fh ); return epta_err( 'The file could not be saved. Please try again.', 500, 'again' ); }
	fseek( $fh, 0, SEEK_END );
	$have = ftell( $fh );
	if ( $at !== $have ) { flock( $fh, LOCK_UN ); fclose( $fh ); return array( 'at' => $have ); } // go on from here
	$bytes = (string) file_get_contents( $c['tmp_name'] );
	$len   = strlen( $bytes );
	if ( ! $len || $have + $len > $total ) { flock( $fh, LOCK_UN ); fclose( $fh ); return epta_err( 'The file could not be read. Please choose it again.' ); }
	$w = fwrite( $fh, $bytes ); fflush( $fh );
	if ( $w !== $len ) { ftruncate( $fh, $have ); flock( $fh, LOCK_UN ); fclose( $fh ); return epta_err( 'The file could not be saved. Please try again.', 500, 'again' ); }
	flock( $fh, LOCK_UN ); fclose( $fh );
	if ( $have + $len < $total ) return array( 'at' => $have + $len );

	// Everything is here: look inside the file, then keep it.
	if ( ! epta_lock( 'fin' . $key ) ) return epta_err( 'Please try again.', 409, 'again' );
	$res = epta_finish_file( $owner, $own, $kind, $k, $key, $part, $name, $total );
	epta_unlock( 'fin' . $key );
	return $res;
}

function epta_finish_file( $owner, $own, $kind, $k, $key, $part, $name, $total ) {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/file.php';
	$chk = wp_check_filetype_and_ext( $part, $name, $k['m'] );
	// Old Word files: servers often name their type differently, so look at the first bytes instead.
	if ( ! $chk['ext'] && isset( $k['m']['doc'] ) && preg_match( '/\.doc$/i', $name ) && "\xD0\xCF\x11\xE0\xA1\xB1\x1A\xE1" === (string) file_get_contents( $part, false, null, 0, 8 ) ) $chk = array( 'ext' => 'doc', 'type' => 'application/msword' );
	$bad = ! $chk['ext'] || ! $chk['type'];
	if ( ! $bad && 'pdf' === $chk['ext'] ) $bad = false === strpos( (string) file_get_contents( $part, false, null, 0, 1024 ), '%PDF' );
	if ( ! $bad && 0 === strpos( $chk['type'], 'image/' ) ) $bad = ! @getimagesize( $part );
	if ( ! $bad && 'video' === $kind && function_exists( 'finfo_open' ) ) {
		$real = (string) ( new finfo( FILEINFO_MIME_TYPE ) )->file( $part );
		$bad  = 0 !== strpos( $real, 'video/' ) && 0 !== strpos( $real, 'audio/' ) && 'application/octet-stream' !== $real;
	}
	if ( $bad ) { @unlink( $part ); return epta_err( 'We could not open this file. It may be broken, or its type is different from its name. Please choose another file.' ); }
	$sub = gmdate( 'Y-m' );
	$dir = epta_private_dir() . '/' . $sub;
	wp_mkdir_p( $dir );
	if ( ! file_exists( $dir . '/index.php' ) ) @file_put_contents( $dir . '/index.php', "<?php // Silence.\n" );
	$rel = $sub . '/' . wp_generate_password( 24, false ) . '.' . strtolower( $chk['ext'] );
	if ( ! @rename( $part, epta_private_dir() . '/' . $rel ) ) return epta_err( 'The file could not be saved. Please try again.', 500 );
	$app  = isset( $owner['app'] ) ? (int) $owner['app']->id : 0;
	$row  = array( 'app_id' => $app, 'draft' => $app ? '' : $owner['draft'], 'uid' => $key, 'kind' => $kind, 'path' => $rel, 'name' => function_exists( 'mb_substr' ) ? mb_substr( $name, -120 ) : 'file.' . strtolower( $chk['ext'] ), 'mime' => $chk['type'], 'size' => $total, 'created' => time() );
	// Too many of this kind? One-file kinds replace the old file; the others say so.
	epta_lock( 'own' . $own );
	$cond = $app ? $wpdb->prepare( 'app_id = %d', $app ) : $wpdb->prepare( 'app_id = 0 AND draft = %s', $owner['draft'] );
	$have = $wpdb->get_results( 'SELECT id, path FROM ' . epta_table( 'files' ) . " WHERE $cond AND " . $wpdb->prepare( 'kind = %s', $kind ) );
	if ( $k['n'] > 1 && count( $have ) >= $k['n'] ) { @unlink( epta_private_dir() . '/' . $rel ); epta_unlock( 'own' . $own ); return epta_err( 'You can add up to ' . $k['n'] . ' files here. Please remove one first.' ); }
	$ok = $wpdb->insert( epta_table( 'files' ), $row );
	$id = (int) $wpdb->insert_id;
	if ( $ok && 1 === $k['n'] ) foreach ( $have as $f ) epta_delete_file( $f );
	epta_unlock( 'own' . $own );
	if ( ! $ok ) { @unlink( epta_private_dir() . '/' . $rel ); return epta_err( 'The file could not be saved. Please try again.', 500 ); }
	return array( 'file' => array( 'id' => $id, 'kind' => $kind, 'name' => $row['name'], 'size' => $total ) );
}
function epta_err( $msg, $code = 400, $slug = 'epta' ) { return new WP_Error( $slug, $msg, array( 'status' => $code ) ); }

function epta_file_url( $id, $dl = false ) {
	return wp_nonce_url( add_query_arg( array( 'action' => 'epta_file', 'id' => (int) $id, 'dl' => $dl ? 1 : 0 ), admin_url( 'admin-post.php' ) ), 'epta_file_' . (int) $id );
}
add_action( 'admin_post_epta_file', function () {
	$id = isset( $_GET['id'] ) ? (int) $_GET['id'] : 0;
	if ( ! current_user_can( 'manage_options' ) ) wp_die( 'You do not have access to this file.', '', array( 'response' => 403 ) );
	check_admin_referer( 'epta_file_' . $id );
	global $wpdb;
	$f = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epta_table( 'files' ) . ' WHERE id = %d', $id ) );
	$p = $f ? epta_real( $f->path ) : '';
	if ( ! $p ) wp_die( 'File not found.', '', array( 'response' => 404 ) );
	$inline = empty( $_GET['dl'] ) && preg_match( '#^(image/(jpeg|png|webp)|video/|application/pdf)#', $f->mime );
	$size = filesize( $p ); $from = 0; $to = $size - 1;
	while ( ob_get_level() ) ob_end_clean();
	nocache_headers();
	header( 'Content-Type: ' . ( 'video/quicktime' === $f->mime && $inline ? 'video/mp4' : $f->mime ) ); // iPhone .mov files play in more browsers this way
	header( 'X-Content-Type-Options: nosniff' );
	header( 'X-Robots-Tag: noindex' );
	header( 'Content-Disposition: ' . ( $inline ? 'inline' : 'attachment' ) . '; filename="' . preg_replace( '/[^A-Za-z0-9._ -]/', '_', $f->name ) . '"' );
	header( 'Accept-Ranges: bytes' );
	if ( isset( $_SERVER['HTTP_RANGE'] ) && preg_match( '/^bytes=(\d*)-(\d*)$/', trim( $_SERVER['HTTP_RANGE'] ), $m ) && ( '' !== $m[1] || '' !== $m[2] ) ) {
		if ( '' === $m[1] ) $from = max( 0, $size - (int) $m[2] );
		else { $from = (int) $m[1]; if ( '' !== $m[2] ) $to = min( (int) $m[2], $size - 1 ); }
		if ( $from > $to || $from >= $size ) { status_header( 416 ); header( "Content-Range: bytes */$size" ); exit; }
		status_header( 206 );
		header( "Content-Range: bytes $from-$to/$size" );
	}
	header( 'Content-Length: ' . ( $to - $from + 1 ) );
	if ( session_id() ) session_write_close();
	@set_time_limit( 0 );
	$h = fopen( $p, 'rb' ); fseek( $h, $from ); $left = $to - $from + 1;
	while ( $left > 0 && ! feof( $h ) && ! connection_aborted() ) { $b = fread( $h, min( 65536, $left ) ); echo $b; $left -= strlen( $b ); flush(); } // phpcs:ignore
	fclose( $h );
	exit;
} );
