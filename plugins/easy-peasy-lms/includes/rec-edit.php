<?php
/**
 * 1.17.0: edit a class recording. The original file always stays; the parts that are cut are left out of a second file,
 * and that second file is what students and parents watch. Works without any program on the server: the WebM file is
 * written again piece by piece (no new encoding, so the picture stays the same).
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** Reads the pieces (blocks) of a WebM video from the browser's recorder. */
class EPE_Webm {
	private $f; private $size; public $tracks = ''; public $video = 0; public $scale = 1000000;
	function __construct( $path ) { $this->f = fopen( $path, 'rb' ); $this->size = $this->f ? filesize( $path ) : 0; }
	function close() { if ( $this->f ) fclose( $this->f ); $this->f = null; }
	private function id() { $c = fread( $this->f, 1 ); if ( false === $c || '' === $c ) return ''; $b = ord( $c ); $n = $b >= 0x80 ? 0 : ( $b >= 0x40 ? 1 : ( $b >= 0x20 ? 2 : ( $b >= 0x10 ? 3 : -1 ) ) ); if ( $n < 0 ) return ''; return bin2hex( $n ? $c . fread( $this->f, $n ) : $c ); }
	/** size of an element, -1 = open end */
	private function len() {
		$c = fread( $this->f, 1 ); if ( false === $c || '' === $c ) return false; $b = ord( $c ); $n = 0; $m = 0x80;
		while ( $n < 8 && ! ( $b & $m ) ) { $n++; $m >>= 1; }
		if ( $n > 7 ) return false;
		$v = $b & ( $m - 1 ); $all = $v === $m - 1; if ( ! $n ) return $all ? -1 : $v;
		$r = fread( $this->f, $n ); if ( strlen( $r ) < $n ) return false;
		for ( $i = 0; $i < $n; $i++ ) { $o = ord( $r[ $i ] ); if ( 255 !== $o ) $all = false; $v = $v * 256 + $o; }
		return $all ? -1 : $v;
	}
	static function num( $s ) { $v = 0; for ( $i = 0, $n = strlen( $s ); $i < $n; $i++ ) $v = $v * 256 + ord( $s[ $i ] ); return $v; }
	/** small elements inside a string: list of array( id, data ) */
	static function kids( $s ) {
		$o = array(); $p = 0; $n = strlen( $s );
		while ( $p < $n ) {
			$b = ord( $s[ $p ] ); $l = $b >= 0x80 ? 1 : ( $b >= 0x40 ? 2 : ( $b >= 0x20 ? 3 : 4 ) ); $id = bin2hex( substr( $s, $p, $l ) ); $p += $l; if ( $p >= $n ) break;
			$b = ord( $s[ $p ] ); $k = 1; $m = 0x80; while ( $k < 8 && ! ( $b & $m ) ) { $k++; $m >>= 1; }
			$v = $b & ( $m - 1 ); for ( $i = 1; $i < $k && $p + $i < $n; $i++ ) $v = $v * 256 + ord( $s[ $p + $i ] ); $p += $k;
			$o[] = array( $id, substr( $s, $p, $v ), $p ); $p += $v;
		}
		return $o;
	}
	/** calls $fn( time ms, track, is key picture, raw data, 'a3' or 'a0', offset of the time inside the data ) for every block; $data = false: times only */
	function each( $fn, $data = true ) {
		rewind( $this->f ); $ct = 0; $base = 0; $max = 0; // Record was stopped and started again: the next video follows the one before
		$cb = $fn; $fn = function ( $t, $tr, $k, $d, $id, $off ) use ( $cb, &$base, &$max ) { $max = max( $max, $base + $t ); $cb( $base + $t, $tr, $k, $d, $id, $off ); };
		while ( ! feof( $this->f ) ) {
			$id = $this->id(); if ( '' === $id ) break; $len = $this->len(); if ( false === $len ) break;
			if ( '1a45dfa3' === $id && $max ) $base = $max + 60;
			if ( '18538067' === $id || '1f43b675' === $id ) continue; // segment, cluster: go inside
			if ( $len < 0 || ftell( $this->f ) + $len > $this->size ) break; // the last piece is not complete
			if ( 0 === (int) $len ) continue; // an empty piece of a damaged recording
			if ( 'e7' === $id ) { $ct = self::num( fread( $this->f, $len ) ); continue; }
			if ( 'a3' === $id ) {
				$h = $len ? fread( $this->f, $data ? $len : min( 8, $len ) ) : ''; if ( ! $data && $len > 8 ) fseek( $this->f, $len - 8, SEEK_CUR );
				if ( strlen( $h ) < 4 || ord( $h[0] ) < 0x80 ) return false;
				$t = ord( $h[1] ) * 256 + ord( $h[2] ); if ( $t > 32767 ) $t -= 65536; $tr = ord( $h[0] ) & 0x7f;
				$fn( $ct + $t, $tr, (bool) ( ord( $h[3] ) & 0x80 ), $h, 'a3', 1 ); continue;
			}
			if ( 'a0' === $id ) {
				$h = fread( $this->f, $len ); $key = true; $b = null;
				foreach ( self::kids( $h ) as $k ) { if ( 'fb' === $k[0] ) $key = false; if ( 'a1' === $k[0] ) $b = $k; }
				if ( ! $b || strlen( $b[1] ) < 4 ) continue;
				$t = ord( $b[1][1] ) * 256 + ord( $b[1][2] ); if ( $t > 32767 ) $t -= 65536;
				$fn( $ct + $t, ord( $b[1][0] ) & 0x7f, $key, $h, 'a0', $b[2] + 1 ); continue;
			}
			if ( '1654ae6b' === $id ) {
				$this->tracks = fread( $this->f, $len );
				foreach ( self::kids( $this->tracks ) as $t ) { if ( 'ae' !== $t[0] ) continue; $no = 0; $ty = 0; foreach ( self::kids( $t[1] ) as $k ) { if ( 'd7' === $k[0] ) $no = self::num( $k[1] ); if ( '83' === $k[0] ) $ty = self::num( $k[1] ); } if ( 1 === $ty ) $this->video = $no; }
				continue;
			}
			if ( '1549a966' === $id ) { foreach ( self::kids( fread( $this->f, $len ) ) as $k ) if ( '2ad7b1' === $k[0] ) $this->scale = self::num( $k[1] ); continue; }
			fseek( $this->f, $len, SEEK_CUR );
		}
		return true;
	}
}
function epe_ebml( $id, $data ) { return hex2bin( $id ) . epe_ebml_len( strlen( $data ) ) . $data; }
function epe_ebml_len( $n ) { return "\x01" . substr( pack( 'J', $n ), 1 ); } // always 8 bytes, so it can be filled in later
function epe_ebml_uint( $id, $n ) { return hex2bin( $id ) . "\x88" . pack( 'J', $n ); }

/**
 * Write $src again to $dst without the parts in $cuts (seconds: array( array( from, to ), ... )), with length and jump marks,
 * so the video can be moved forward and back. Returns array( length in seconds, parts really cut ) or WP_Error.
 */
function epe_webm_write( $src, $dst, $cuts = array() ) {
	if ( function_exists( 'set_time_limit' ) ) @set_time_limit( 300 );
	$bad = new WP_Error( 'epe_rec', 'This recording could not be edited. The original is safe.' );
	$w = new EPE_Webm( $src ); $keys = array(); $end = 0; $first = null;
	$ok = $w->each( function ( $t, $tr, $k ) use ( &$keys, &$end, &$first, $w ) { if ( null === $first ) $first = $t; if ( $k && $tr === $w->video ) $keys[] = $t; $end = max( $end, $t ); }, false );
	if ( ! $ok || ! $w->video || ! $keys || ! $end || 1000000 !== (int) $w->scale ) { $w->close(); return $bad; }
	// a part can only end where a full picture starts: take the last one inside the part, so nothing that was not marked is lost
	$real = array();
	foreach ( $cuts as $c ) {
		$a = (int) round( $c[0] * 1000 ); $b = (int) round( $c[1] * 1000 );
		if ( $b >= $end - 300 ) { $real[] = array( $a, PHP_INT_MAX ); continue; }
		$to = 0; foreach ( $keys as $k ) { if ( $k > $b ) break; if ( $k > $a ) $to = $k; }
		if ( $to - $a >= 500 ) $real[] = array( $a, $to );
	}
	$out = fopen( $dst, 'wb' ); if ( ! $out ) { $w->close(); return $bad; }
	$head = epe_ebml( '1a45dfa3', epe_ebml_uint( '4286', 1 ) . epe_ebml_uint( '42f7', 1 ) . epe_ebml_uint( '42f2', 4 ) . epe_ebml_uint( '42f3', 8 ) . epe_ebml( '4282', 'webm' ) . epe_ebml_uint( '4287', 4 ) . epe_ebml_uint( '4285', 2 ) );
	fwrite( $out, $head . hex2bin( '18538067' ) ); $segl = ftell( $out ); fwrite( $out, epe_ebml_len( 0 ) ); $seg = ftell( $out );
	$info = function ( $ms ) { return epe_ebml( '1549a966', epe_ebml_uint( '2ad7b1', 1000000 ) . hex2bin( '4489' ) . "\x88" . pack( 'E', (float) $ms ) . epe_ebml( '4d80', 'Easy Peasy English' ) . epe_ebml( '5741', 'Easy Peasy English' ) ); };
	$seek = function ( $i, $t, $c ) { $o = ''; foreach ( array( '1549a966' => $i, '1654ae6b' => $t, '1c53bb6b' => $c ) as $id => $pos ) $o .= epe_ebml( '4dbb', epe_ebml( '53ab', hex2bin( $id ) ) . epe_ebml_uint( '53ac', $pos ) ); return epe_ebml( '114d9b74', $o ); };
	$sl = strlen( $seek( 0, 0, 0 ) ); $il = strlen( $info( 0 ) );
	fwrite( $out, $seek( 0, 0, 0 ) . $info( 0 ) . epe_ebml( '1654ae6b', $w->tracks ) );
	$cl = ''; $ct = null; $cues = ''; $last = 0; $seen = false; $okw = true;
	$flush = function () use ( &$cl, &$ct, $out, &$okw ) { if ( null === $ct || '' === $cl ) return; $d = epe_ebml( '1f43b675', epe_ebml_uint( 'e7', $ct ) . $cl ); if ( strlen( $d ) !== fwrite( $out, $d ) ) $okw = false; $cl = ''; };
	$ncut = count( $real );
	$w->each( function ( $t, $tr, $k, $d, $id, $off ) use ( &$cl, &$ct, &$cues, &$last, &$seen, $flush, $real, $ncut, $w, $out, $seg, $first ) {
		$gone = 0;
		for ( $i = 0; $i < $ncut; $i++ ) { if ( $t < $real[ $i ][0] ) break; if ( $t < $real[ $i ][1] ) return; $gone += $real[ $i ][1] - $real[ $i ][0]; }
		$key = $k && $tr === $w->video; if ( ! $seen && ! $key ) { if ( $tr === $w->video ) return; } if ( $key ) $seen = true;
		$n = max( 0, $t - $gone - $first );
		if ( null === $ct || $key || $n - $ct > 30000 || $n < $ct - 30000 || strlen( $cl ) > 4000000 ) { $flush(); $ct = $n; if ( $key ) $cues .= epe_ebml( 'bb', epe_ebml_uint( 'b3', $n ) . epe_ebml( 'b7', epe_ebml_uint( 'f7', $tr ) . epe_ebml_uint( 'f1', ftell( $out ) - $seg ) ) ); }
		$r = ( $n - $ct ) & 0xffff; $d[ $off ] = chr( $r >> 8 ); $d[ $off + 1 ] = chr( $r & 255 );
		$cl .= epe_ebml( $id, $d ); $last = max( $last, $n );
	} );
	$flush(); $w->close(); $cpos = ftell( $out ) - $seg;
	$c = epe_ebml( '1c53bb6b', $cues ); if ( strlen( $c ) !== fwrite( $out, $c ) ) $okw = false;
	$all = ftell( $out ); $len = $last + 60;
	fseek( $out, $segl ); fwrite( $out, epe_ebml_len( $all - $seg ) ); fwrite( $out, $seek( $sl, $sl + $il, $cpos ) . $info( $len ) ); $okc = fclose( $out );
	if ( ! $okw || ! $okc || ! $last ) { @unlink( $dst ); return $last ? new WP_Error( 'epe_rec', 'Could not save. The website may be out of space.' ) : new WP_Error( 'epe_rec', 'Nothing would be left of the recording. Please cut less.' ); }
	return array( $len / 1000, $real );
}

/* ---------- the class recording ---------- */

function epe_rec_path( $rel ) { return epe_private_dir() . '/' . $rel; }
/** Clean list of parts: seconds, in order, joined where they touch. $list = array( array( from, to, kind ), ... ) */
function epe_rec_clean( $list, $join = true ) {
	$o = array();
	foreach ( array_slice( (array) $list, 0, 1500 ) as $c ) {
		if ( ! is_array( $c ) || ! isset( $c[0], $c[1] ) || ! is_numeric( $c[0] ) || ! is_numeric( $c[1] ) ) continue;
		$a = max( 0, round( (float) $c[0], 2 ) ); $b = min( 86400, round( (float) $c[1], 2 ) ); if ( $b - $a < 0.5 ) continue;
		$o[] = array( $a, $b, isset( $c[2] ) && in_array( $c[2], array( 's', 'n' ), true ) ? $c[2] : 'm' );
	}
	usort( $o, function ( $x, $y ) { return $x[0] <=> $y[0]; } );
	if ( ! $join ) return $o;
	$r = array();
	foreach ( $o as $c ) { $n = count( $r ); if ( $n && $c[0] <= $r[ $n - 1 ][1] ) $r[ $n - 1 ][1] = max( $r[ $n - 1 ][1], $c[1] ); else $r[] = $c; }
	return $r;
}
/** First time only: write the recording once with its length and jump marks, so it can be moved forward and back. */
function epe_rec_prepare( $r ) {
	global $wpdb;
	if ( ! $r || ! $r->rec_path || 'live' === $r->status || (int) $r->rec_fix ) return $r;
	$p = epe_rec_path( $r->rec_path ); if ( ! is_file( $p ) ) return $r;
	$tmp = $p . '.part'; $x = epe_webm_write( $p, $tmp );
	$good = ! is_wp_error( $x ) && filesize( $tmp ) > filesize( $p ) * 0.9; // the same pictures and sound must be inside
	if ( $good && rename( $tmp, $p ) ) { clearstatcache(); $wpdb->update( epe_table( 'rooms' ), array( 'rec_fix' => 1, 'rec_secs' => (int) round( $x[0] ), 'rec_bytes' => filesize( $p ) ), array( 'id' => $r->id ) ); }
	else { if ( is_file( $tmp ) ) unlink( $tmp ); $wpdb->update( epe_table( 'rooms' ), array( 'rec_fix' => 2 ), array( 'id' => $r->id ) ); }
	return epe_room_get( $r->id );
}
/** Make the version for the students. No parts = back to the original. */
function epe_rec_apply( $r, $cuts ) {
	global $wpdb;
	$keep = epe_rec_clean( $cuts, false ); $cuts = epe_rec_clean( $keep ); $new = ''; $len = 0;
	if ( $cuts ) {
		$new = preg_replace( '#[^/]+$#', wp_generate_password( 20, false ) . '.webm', $r->rec_path );
		$x = epe_webm_write( epe_rec_path( $r->rec_path ), epe_rec_path( $new ), $cuts );
		if ( is_wp_error( $x ) ) { epe_delete_private_file( $new ); return $x; }
		$len = (int) round( $x[0] );
	}
	if ( $r->rec_edit ) epe_delete_private_file( $r->rec_edit );
	$wpdb->update( epe_table( 'rooms' ), array( 'rec_edit' => $new, 'rec_cuts' => wp_json_encode( $keep ), 'rec_len' => $len ), array( 'id' => $r->id ) );
	return array( 'ok' => true, 'secs' => $len ? $len : (int) $r->rec_secs, 'cuts' => count( $cuts ) );
}
function epe_rec_mine( $id ) { $r = epe_room_get( (int) $id ); return $r && $r->rec_path && epe_teacher_owns_group( $r->group_id ) ? $r : null; }

add_action( 'rest_api_init', function () {
	$staff = function () { return epe_is_staff(); };
	foreach ( array( 'rec-marks', 'rec-auto', 'rec-save' ) as $k ) register_rest_route( 'epe/v1', '/room/' . $k, array( 'methods' => 'POST', 'callback' => 'epe_rest_' . str_replace( '-', '_', $k ), 'permission_callback' => $staff ) );
} );
/** during the class: silent parts and internet breaks found by the teacher's browser */
function epe_rest_rec_marks( WP_REST_Request $q ) {
	global $wpdb;
	$r = epe_room_get( (int) $q['room'] ); if ( ! $r || (int) $r->teacher_id !== get_current_user_id() ) return epe_room_err( 'This is not your class.' );
	$wpdb->update( epe_table( 'rooms' ), array( 'rec_marks' => wp_json_encode( epe_rec_clean( $q['marks'], false ) ) ), array( 'id' => $r->id ) );
	return array( 'ok' => true );
}
/** after the class: cut the marked parts */
function epe_rest_rec_auto( WP_REST_Request $q ) {
	$r = epe_rec_mine( $q['room'] ); if ( ! $r || 'live' === $r->status ) return epe_room_err( 'Recording not found.', 404 );
	$r = epe_rec_prepare( $r ); $m = epe_rec_clean( json_decode( (string) $r->rec_marks, true ) );
	if ( ! $q['cut'] || ! $m || null !== $r->rec_cuts ) return array( 'ok' => true, 'secs' => (int) $r->rec_secs, 'cuts' => 0 );
	$x = epe_rec_apply( $r, $m ); return is_wp_error( $x ) ? epe_room_err( $x->get_error_message(), 500 ) : $x;
}
function epe_rest_rec_save( WP_REST_Request $q ) {
	global $wpdb;
	$r = epe_rec_mine( $q['room'] ); if ( ! $r || 'live' === $r->status ) return epe_room_err( 'Recording not found.', 404 );
	$x = epe_rec_apply( $r, $q['cuts'] ); if ( is_wp_error( $x ) ) return epe_room_err( $x->get_error_message(), 500 );
	$wpdb->update( epe_table( 'rooms' ), array( 'rec_title' => mb_substr( sanitize_text_field( (string) $q['title'] ), 0, 80 ), 'rec_hide' => $q['hide'] ? 1 : 0 ), array( 'id' => $r->id ) );
	return $x;
}

function epe_rec_edit_url( $id ) { return add_query_arg( 'epe_rec', (int) $id, epe_portal_url() ); }
function epe_rec_edit_page( $id ) {
	$back = '<p><a href="' . esc_url( epe_portal_url() ) . '">&larr; Back to my portal</a></p>'; $r = epe_rec_mine( $id );
	if ( ! $r || 'live' === $r->status ) return $back . '<div class="epe-notice epe-notice-error">This recording was not found, or it is not from your class.</div>';
	$r = epe_rec_prepare( $r ); $g = epe_get_group( $r->group_id );
	if ( 1 !== (int) $r->rec_fix ) return $back . '<div class="epe-notice epe-notice-error">This recording cannot be edited, but it can still be watched.</div>';
	wp_enqueue_script( 'epe-rec-edit', EPE_URL . 'assets/rec-edit.js', array(), EPE_VERSION, true );
	wp_localize_script( 'epe-rec-edit', 'EPE_REC', array( 'rest' => esc_url_raw( rest_url( 'epe/v1/room/rec-save' ) ), 'nonce' => wp_create_nonce( 'wp_rest' ), 'room' => (string) $r->id, 'src' => esc_url_raw( add_query_arg( 'orig', 1, epe_file_url( 'classrec', $r->id ) ) ), 'secs' => (string) $r->rec_secs, 'bytes' => (string) $r->rec_bytes, 'marks' => epe_rec_clean( json_decode( (string) $r->rec_marks, true ), false ), 'cuts' => epe_rec_clean( json_decode( (string) $r->rec_cuts, true ), false ), 'title' => (string) $r->rec_title, 'hide' => (string) (int) $r->rec_hide, 'saved' => null === $r->rec_cuts ? '' : '1' ) );
	return $back . '<h2 class="epe-re-title">Edit Recording</h2><p>' . esc_html( epe_group_label( $g ) . ' - ' . epe_fmt_date( $r->started_at ) ) . '</p><div id="epe-re" class="epe-card"><p>Loading the recording...</p></div>';
}
