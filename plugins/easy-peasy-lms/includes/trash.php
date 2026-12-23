<?php
/**
 * Trash (1.9.2). Nothing a teacher deletes is lost: lessons, homework, class recordings, lesson files,
 * feedback files and phonics sounds go to the Trash. Only the admin sees the Trash and can restore
 * an item or delete it forever.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** Move a private file into the trash folder. Returns the new relative path, or '' when there was no file. */
function epe_trash_move_file( $rel, $tid ) {
	if ( ! $rel ) return '';
	$base = realpath( epe_private_dir() );
	$path = realpath( epe_private_dir() . '/' . $rel );
	if ( ! $base || ! $path || 0 !== strpos( $path, $base ) || ! is_file( $path ) ) return '';
	$dir = epe_private_dir() . '/trash/' . (int) $tid;
	wp_mkdir_p( $dir );
	$new = 'trash/' . (int) $tid . '/' . wp_unique_filename( $dir, basename( $path ) );
	return @rename( $path, epe_private_dir() . '/' . $new ) ? $new : '';
}

/**
 * Put something in the Trash.
 * $rows:  array( 'lessons' => array( row, row ), ... ) rows that were deleted (as arrays).
 * $files: list of relative file paths to keep.
 * $extra: what restore needs for this type.
 */
function epe_trash_add( $type, $title, $rows = array(), $files = array(), $extra = array() ) {
	global $wpdb;
	$wpdb->insert( epe_table( 'trash' ), array(
		'item_type'  => $type,
		'title'      => substr( (string) $title, 0, 250 ),
		'rows_json'  => wp_json_encode( $rows ),
		'files_json' => '[]',
		'extra_json' => wp_json_encode( $extra ),
		'deleted_by' => get_current_user_id(),
		'deleted_at' => epe_now(),
	) );
	$tid = (int) $wpdb->insert_id;
	if ( ! $tid ) return 0;
	$map = array();
	foreach ( array_unique( array_filter( (array) $files ) ) as $rel ) {
		$new = epe_trash_move_file( $rel, $tid );
		if ( $new ) $map[] = array( 'from' => $rel, 'to' => $new );
	}
	$wpdb->update( epe_table( 'trash' ), array( 'files_json' => wp_json_encode( $map ) ), array( 'id' => $tid ) );
	return $tid;
}

/** A file on a record (lesson file, feedback file) is being replaced or removed: keep the old one. */
function epe_trash_record_file( $table, $id, $path_col, $name_col, $rel, $name, $title ) {
	if ( ! $rel ) return 0;
	return epe_trash_add( 'file', $title, array(), array( $rel ), array( 'table' => $table, 'id' => (int) $id, 'path_col' => $path_col, 'name_col' => $name_col, 'name' => (string) $name ) );
}

function epe_trash_rows( $table, $where_col, $id ) {
	global $wpdb;
	return $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . epe_table( $table ) . " WHERE $where_col = %d", $id ), ARRAY_A );
}

function epe_trash_moved_note() {
	return epe_is_admin() ? 'It is in the Trash, where you can restore it.' : 'It is in the Trash. Only the admin can delete it forever.';
}

function epe_trash_type_label( $t ) {
	$l = array( 'lesson' => 'Lesson', 'homework' => 'Homework', 'recording' => 'Class recording', 'file' => 'File', 'phonics' => 'Phonics sound' );
	return isset( $l[ $t ] ) ? $l[ $t ] : ucfirst( $t );
}

/** Put the files of a trash item back where they were. Returns false if a file cannot go back. */
function epe_trash_put_files_back( $item ) {
	$ok = true;
	foreach ( (array) json_decode( $item->files_json, true ) as $f ) {
		$to = epe_private_dir() . '/' . $f['from'];
		if ( file_exists( $to ) ) { $ok = false; continue; }
		wp_mkdir_p( dirname( $to ) );
		if ( ! @rename( epe_private_dir() . '/' . $f['to'], $to ) ) $ok = false;
	}
	@rmdir( epe_private_dir() . '/trash/' . (int) $item->id );
	return $ok;
}

function epe_trash_restore( $item ) {
	global $wpdb;
	$extra = (array) json_decode( $item->extra_json, true );
	$files = (array) json_decode( $item->files_json, true );
	if ( 'file' === $item->item_type ) {
		$t   = epe_table( sanitize_key( $extra['table'] ) );
		$row = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t WHERE id = %d", $extra['id'] ), ARRAY_A );
		if ( ! $row ) return 'The lesson or homework this file belonged to no longer exists. Download the file instead.';
		$pc = sanitize_key( $extra['path_col'] ); $nc = sanitize_key( $extra['name_col'] );
		if ( ! empty( $row[ $pc ] ) ) { // the newer file goes to the Trash, the old one comes back
			epe_trash_record_file( $extra['table'], $extra['id'], $pc, $nc, $row[ $pc ], $row[ $nc ], 'Replaced by a restored file: ' . $item->title );
		}
		if ( ! epe_trash_put_files_back( $item ) ) return 'The file could not be put back.';
		$wpdb->update( $t, array( $pc => $files ? $files[0]['from'] : '', $nc => $extra['name'] ), array( 'id' => (int) $extra['id'] ) );
	} elseif ( 'recording' === $item->item_type ) {
		$r = epe_room_get( (int) $extra['room'] );
		if ( ! $r ) return 'That class no longer exists. Download the recording instead.';
		if ( $r->rec_path ) return 'That class already has a recording.';
		if ( ! epe_trash_put_files_back( $item ) ) return 'The recording could not be put back.';
		$wpdb->update( epe_table( 'rooms' ), array( 'rec_path' => $files ? $files[0]['from'] : '', 'rec_bytes' => (int) $extra['bytes'] ), array( 'id' => $r->id ) );
	} elseif ( 'phonics' === $item->item_type ) {
		$a = epe_phonics_audio();
		$key = sanitize_key( $extra['key'] );
		if ( ! empty( $a[ $key ] ) ) return 'This sound already has a newer recording. Delete that one first if you want the old one back.';
		if ( ! epe_trash_put_files_back( $item ) ) return 'The sound could not be put back.';
		$a[ $key ] = $files ? $files[0]['from'] : '';
		update_option( 'epe_phonics_audio', $a, false );
	} else {
		$rows = (array) json_decode( $item->rows_json, true );
		foreach ( $rows as $table => $list ) {
			foreach ( (array) $list as $row ) {
				if ( isset( $row['id'] ) && $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . epe_table( sanitize_key( $table ) ) . ' WHERE id = %d', $row['id'] ) ) ) continue;
				$wpdb->insert( epe_table( sanitize_key( $table ) ), $row );
			}
		}
		epe_trash_put_files_back( $item );
	}
	$wpdb->delete( epe_table( 'trash' ), array( 'id' => (int) $item->id ) );
	return '';
}

function epe_trash_delete_forever( $item ) {
	global $wpdb;
	foreach ( (array) json_decode( $item->files_json, true ) as $f ) epe_delete_private_file( $f['to'] );
	@rmdir( epe_private_dir() . '/trash/' . (int) $item->id );
	$wpdb->delete( epe_table( 'trash' ), array( 'id' => (int) $item->id ) );
}

function epe_get_trash( $id ) {
	global $wpdb;
	return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'trash' ) . ' WHERE id = %d', $id ) );
}

epe_handler( 'epe_trash_restore', 'admin', function () {
	$item = epe_get_trash( (int) epe_post( 'trash_id' ) );
	if ( ! $item ) epe_fail( 'Not found in the Trash.' );
	$err = epe_trash_restore( $item );
	if ( $err ) epe_fail( $err );
	epe_done( 'Restored: ' . $item->title );
} );

epe_handler( 'epe_trash_delete', 'admin', function () {
	$item = epe_get_trash( (int) epe_post( 'trash_id' ) );
	if ( ! $item ) epe_fail( 'Not found in the Trash.' );
	epe_trash_delete_forever( $item );
	epe_done( 'Deleted forever: ' . $item->title );
} );

epe_handler( 'epe_trash_empty', 'admin', function () {
	global $wpdb;
	$items = $wpdb->get_results( 'SELECT * FROM ' . epe_table( 'trash' ) );
	foreach ( $items as $item ) epe_trash_delete_forever( $item );
	epe_done( count( $items ) . ' items deleted forever.' );
} );

/** Admin only: the Trash tab. */
function epe_view_trash() {
	global $wpdb;
	if ( ! epe_is_admin() ) return '';
	$items = $wpdb->get_results( 'SELECT * FROM ' . epe_table( 'trash' ) . ' ORDER BY deleted_at DESC, id DESC' );
	$h = '<p class="epe-muted">Everything a teacher (or you) deletes comes here first. Teachers cannot see this page. Restore puts it back exactly where it was. Delete Forever cannot be undone.</p>';
	if ( ! $items ) return $h . epe_card( 'Trash', '<p class="epe-muted">The Trash is empty.</p>' );
	$rows = array();
	foreach ( $items as $it ) {
		$files = (array) json_decode( $it->files_json, true );
		$dl = '';
		foreach ( $files as $i => $f ) $dl .= ' <a href="' . esc_url( add_query_arg( array( 'epe_file' => 'trash', 'id' => (int) $it->id, 'n' => $i ), home_url( '/' ) ) ) . '">Download' . ( count( $files ) > 1 ? ' ' . ( $i + 1 ) : '' ) . '</a>';
		$restore = epe_form( 'epe_trash_restore', false, 'epe-inline' ) . '<input type="hidden" name="trash_id" value="' . (int) $it->id . '"><button class="epe-btn epe-btn-small">Restore</button></form>';
		$forever = epe_form( 'epe_trash_delete', false, 'epe-inline' ) . '<input type="hidden" name="trash_id" value="' . (int) $it->id . '"><button class="epe-btn epe-btn-small epe-btn-danger" onclick="return confirm(\'Delete forever? This cannot be undone.\')">Delete Forever</button></form>';
		$rows[] = array(
			esc_html( epe_trash_type_label( $it->item_type ) ),
			esc_html( $it->title ) . ( $dl ? '<br><small>' . $dl . '</small>' : '' ),
			esc_html( epe_name( (int) $it->deleted_by ) ),
			esc_html( mysql2date( 'j M Y, g:i a', $it->deleted_at ) ),
			$restore . ' ' . $forever,
		);
	}
	$empty = epe_form( 'epe_trash_empty', false, 'epe-inline' ) . '<button class="epe-btn epe-btn-light" onclick="return confirm(\'Delete everything in the Trash forever? This cannot be undone.\')">Empty Trash</button></form>';
	return $h . epe_card( 'Trash (' . count( $items ) . ')', epe_table_html( array( 'Type', 'What', 'Deleted By', 'When', '' ), $rows ) . '<p>' . $empty . '</p>' );
}

/** Admin can download a file that is in the Trash. */
function epe_trash_file_for( $id, $n ) {
	if ( ! epe_is_admin() ) return array( '', '' );
	$it = epe_get_trash( $id );
	if ( ! $it ) return array( '', '' );
	$files = (array) json_decode( $it->files_json, true );
	if ( ! isset( $files[ $n ] ) ) return array( '', '' );
	$extra = (array) json_decode( $it->extra_json, true );
	$name  = ! empty( $extra['name'] ) ? $extra['name'] : basename( $files[ $n ]['from'] );
	return array( $files[ $n ]['to'], $name );
}
