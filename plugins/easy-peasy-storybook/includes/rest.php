<?php
/**
 * REST: /wp-json/epsb/v1/...
 *   GET    books              my books (no page text)
 *   GET    book/{uid}         one book with its pages
 *   POST   book/{uid}         save: { meta, order[], pages[{id,rev,data}], deleted[] } - only changed pages are sent
 *   DELETE book/{uid}         to "Deleted Books" (kept 30 days)
 *   POST   book/{uid}/restore back on the shelf
 *   POST   book/{uid}/share   { on } makes or removes the reading link
 *   POST   image              one picture (multipart: id, book, file)
 *   GET    shared/{token}     a shared book, read only (public)
 *   POST   redeem             { code }
 *   POST   signup, login      free account (public)
 *   POST   logout
 * The page limit (free or full) is always checked here, not only in the app.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'rest_api_init', function () {
	$ns   = 'epsb/v1';
	$user = function () { return is_user_logged_in(); };
	$uid  = '(?P<uid>[a-z0-9-]{8,40})';
	$r    = function ( $path, $method, $cb, $perm ) use ( $ns ) {
		register_rest_route( $ns, $path, array( 'methods' => $method, 'callback' => $cb, 'permission_callback' => $perm ) );
	};
	$r( '/books', 'GET', 'epsb_rest_books', $user );
	$r( "/book/$uid", 'GET', 'epsb_rest_book', $user );
	$r( "/book/$uid", 'POST', 'epsb_rest_save', $user );
	$r( "/book/$uid", 'DELETE', 'epsb_rest_delete', $user );
	$r( "/book/$uid/restore", 'POST', 'epsb_rest_restore', $user );
	$r( "/book/$uid/share", 'POST', 'epsb_rest_share', $user );
	$r( '/image', 'POST', 'epsb_rest_image', $user );
	$r( '/redeem', 'POST', 'epsb_rest_redeem', $user );
	$r( '/logout', 'POST', function () { wp_logout(); return array( 'ok' => true ); }, $user );
	$r( '/shared/(?P<token>[A-Za-z0-9-]{8,40})', 'GET', 'epsb_rest_shared', '__return_true' );
	$r( '/signup', 'POST', 'epsb_rest_signup', '__return_true' );
	$r( '/login', 'POST', 'epsb_rest_login', '__return_true' );
} );

add_filter( 'rest_post_dispatch', function ( $res, $server, $req ) {
	if ( 0 === strpos( $req->get_route(), '/epsb/v1/' ) && $res instanceof WP_REST_Response ) {
		$res->header( 'Cache-Control', 'no-store, private' );
		$res->header( 'X-LiteSpeed-Cache-Control', 'no-cache' );
	}
	return $res;
}, 10, 3 );

function epsb_err( $code, $msg, $status ) { return new WP_Error( 'epsb_' . $code, $msg, array( 'status' => $status ) ); }

/** My book row, or a WP_Error. */
function epsb_my_book( $uid, $with_deleted = false ) {
	global $wpdb;
	$b = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM " . epsb_t( 'books' ) . " WHERE uid=%s", $uid ) );
	if ( ! $b || (int) $b->user_id !== get_current_user_id() || ( $b->deleted && ! $with_deleted ) ) return epsb_err( 'book', 'This book was not found.', 404 );
	return $b;
}

function epsb_book_out( $b, $full = false ) {
	global $wpdb;
	$o = array(
		'uid' => $b->uid, 'title' => $b->title, 'author' => $b->author, 'level' => $b->level, 'genre' => $b->genre,
		'pages' => (int) $b->pages, 'words' => (int) $b->words, 'updated' => $b->updated, 'deleted' => $b->deleted,
		'share' => $b->share, 'meta' => json_decode( $b->meta, true ),
	);
	if ( $full ) {
		$o['order'] = array_values( array_filter( explode( ',', $b->page_order ) ) );
		$o['list']  = array();
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT pid, data, rev FROM " . epsb_t( 'pages' ) . " WHERE book_id=%d", $b->id ) ) as $p ) {
			$o['list'][] = array( 'id' => $p->pid, 'rev' => (int) $p->rev, 'data' => json_decode( $p->data, true ) );
		}
	}
	return $o;
}

function epsb_rest_books() {
	global $wpdb;
	epsb_cleanup();
	$rows = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM " . epsb_t( 'books' ) . " WHERE user_id=%d ORDER BY updated DESC", get_current_user_id() ) );
	return array( 'books' => array_map( 'epsb_book_out', (array) $rows ) );
}

function epsb_rest_book( WP_REST_Request $req ) {
	$b = epsb_my_book( $req['uid'] );
	return is_wp_error( $b ) ? $b : epsb_book_out( $b, true );
}

/** Cuts text, keeps line breaks, removes control characters and HTML tags. */
function epsb_text( $v, $max ) {
	$v = is_scalar( $v ) ? wp_check_invalid_utf8( (string) $v ) : '';
	$v = preg_replace( '/[^\P{C}\n\x{200c}\x{200d}]/u', '', str_replace( array( "\r\n", "\r" ), "\n", $v ) );
	return mb_substr( (string) $v, 0, $max );
}

/** One page. Text is stored as plain text; the app escapes it when it draws the page. */
function epsb_clean_page( $d ) {
	$d   = (array) $d;
	$out = array(
		'lay'  => sanitize_key( $d['lay'] ?? 'text' ),
		'head' => epsb_text( $d['head'] ?? '', 120 ),
		'text' => epsb_text( $d['text'] ?? '', 6000 ),
		'cap'  => epsb_text( $d['cap'] ?? '', 200 ),
		'beat' => sanitize_text_field( (string) ( $d['beat'] ?? '' ) ),
		'pic'  => epsb_clean_pic( $d['pic'] ?? null ),
		'pic2' => epsb_clean_pic( $d['pic2'] ?? null ),
	);
	if ( in_array( $d['cont'] ?? '', array( 's', 'p', 'g' ), true ) ) $out['cont'] = $d['cont']; // goes on from the page before
	if ( ! empty( $d['other'] ) ) $out['other'] = epsb_text( $d['other'], 6000 );
	return $out;
}

/** A picture is a stored image { img } or a scene { bg, ar, items[] }. */
function epsb_clean_pic( $p ) {
	if ( ! is_array( $p ) ) return null;
	if ( ! empty( $p['img'] ) ) return array( 'img' => preg_replace( '/[^a-z0-9-]/', '', (string) $p['img'] ) );
	$items = array();
	foreach ( array_slice( (array) ( $p['items'] ?? array() ), 0, 60 ) as $it ) {
		if ( ! is_array( $it ) ) continue;
		$i = array();
		foreach ( $it as $k => $v ) {
			if ( ! preg_match( '/^[a-z0-9]{1,5}$/', (string) $k ) || ! is_scalar( $v ) ) continue;
			$i[ $k ] = is_int( $v ) || is_float( $v ) ? $v : epsb_text( $v, 'text' === $k ? 120 : 40 );
		}
		$items[] = $i;
	}
	return array( 'bg' => sanitize_key( $p['bg'] ?? 'plain' ), 'ar' => sanitize_key( $p['ar'] ?? 'wide' ), 'col' => preg_match( '/^#[0-9a-f]{6}$/i', (string) ( $p['col'] ?? '' ) ) ? $p['col'] : '', 'items' => $items );
}

/** Book details: only known keys, limited sizes. */
function epsb_clean_meta( $m ) {
	$m = (array) $m; $o = array();
	foreach ( array( 'title' => 160, 'subtitle' => 160, 'author' => 80, 'about' => 800, 'blurb' => 800, 'dedication' => 300, 'topic' => 120, 'level' => 8, 'genre' => 24, 'who' => 8, 'size' => 12, 'font' => 12, 'text' => 4, 'cover' => 12, 'tf' => 12, 'c1' => 7, 'c2' => 7, 'holder' => 80, 'isbn' => 24, 'edition' => 60, 'para' => 6, 'target' => 4, 'created' => 20 ) as $k => $max ) {
		if ( isset( $m[ $k ] ) ) $o[ $k ] = epsb_text( $m[ $k ], $max );
	}
	$o['pic'] = epsb_clean_pic( $m['pic'] ?? null );
	$o['toc'] = ! empty( $m['toc'] ); $o['nums'] = ! isset( $m['nums'] ) || ! empty( $m['nums'] ); $o['done'] = ! empty( $m['done'] ); $o['rights'] = ! isset( $m['rights'] ) || ! empty( $m['rights'] );
	$plan = array();
	foreach ( array_slice( (array) ( $m['plan'] ?? array() ), 0, 40 ) as $k => $v ) if ( is_scalar( $v ) ) $plan[ sanitize_key( $k ) ] = epsb_text( $v, 200 );
	$o['plan'] = (object) $plan;
	$o['cast'] = array();
	foreach ( array_slice( (array) ( $m['cast'] ?? array() ), 0, 30 ) as $c ) {
		if ( is_array( $c ) ) $o['cast'][] = array( 'name' => epsb_text( $c['name'] ?? '', 60 ), 'who' => epsb_text( $c['who'] ?? '', 200 ), 'look' => epsb_text( $c['look'] ?? '', 300 ), 'want' => epsb_text( $c['want'] ?? '', 300 ) );
	}
	$o['words'] = array();
	foreach ( array_slice( (array) ( $m['words'] ?? array() ), 0, 200 ) as $w ) if ( is_scalar( $w ) ) $o['words'][] = epsb_text( $w, 60 );
	$o['notes'] = epsb_text( $m['notes'] ?? '', 6000 );
	return $o;
}

function epsb_rest_save( WP_REST_Request $req ) {
	global $wpdb;
	$me = get_current_user_id(); $uid = $req['uid'];
	$tb = epsb_t( 'books' ); $tp = epsb_t( 'pages' ); $now = current_time( 'mysql' );
	$b  = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $tb WHERE uid=%s", $uid ) );
	if ( $b && (int) $b->user_id !== $me ) return epsb_err( 'book', 'This book was not found.', 404 );
	if ( $b && $b->deleted ) return epsb_err( 'deleted', 'This book is in Deleted Books.', 410 );
	$meta = epsb_clean_meta( $req['meta'] );
	$row  = array(
		'title' => mb_substr( $meta['title'] ?? '', 0, 160 ), 'author' => $meta['author'] ?? '', 'level' => sanitize_text_field( $meta['level'] ?? '' ),
		'genre' => sanitize_key( $meta['genre'] ?? '' ), 'meta' => wp_json_encode( $meta ), 'words' => min( 1000000, absint( $req['words'] ) ), 'updated' => $now,
	);
	if ( ! $b ) {
		if ( (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM $tb WHERE user_id=%d", $me ) ) >= EPSB_MAX_BOOKS * 2 ) return epsb_err( 'many', 'Your shelf is full. Please delete a book first.', 403 );
		if ( ! $wpdb->insert( $tb, $row + array( 'uid' => $uid, 'user_id' => $me, 'page_order' => '', 'created' => $now ) ) ) return epsb_err( 'save', 'Could not save. Please try again.', 500 );
		$b = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $tb WHERE uid=%s", $uid ) );
		// Counted after the insert, so two books sent in the same moment cannot both get in.
		if ( epsb_book_count( $me, $b->id ) >= epsb_book_limit( $me ) ) { $wpdb->delete( $tb, array( 'id' => $b->id ) ); return epsb_books_full(); }
	}

	$have = array();
	foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT pid, rev FROM $tp WHERE book_id=%d", $b->id ) ) as $p ) $have[ $p->pid ] = (int) $p->rev;
	$pid = function ( $v ) { return substr( preg_replace( '/[^a-z0-9]/', '', is_scalar( $v ) ? (string) $v : '' ), 0, 24 ); };

	$deleted = array_filter( array_map( $pid, array_slice( (array) $req['deleted'], 0, 400 ) ) );
	foreach ( $deleted as $d ) { if ( isset( $have[ $d ] ) ) { $wpdb->delete( $tp, array( 'book_id' => $b->id, 'pid' => $d ) ); unset( $have[ $d ] ); } }

	$limit = epsb_page_limit( $me ); $revs = array(); $conflicts = array(); $refused = array();
	foreach ( array_slice( (array) $req['pages'], 0, 60 ) as $p ) {
		$id = $pid( $p['id'] ?? '' );
		if ( '' === $id || in_array( $id, $deleted, true ) ) continue;
		$data = wp_json_encode( epsb_clean_page( $p['data'] ?? array() ) );
		if ( strlen( $data ) > 150000 ) { $refused[] = $id; continue; }
		if ( isset( $have[ $id ] ) ) {
			if ( (int) ( $p['rev'] ?? 0 ) !== $have[ $id ] ) { // changed on another device: send that version back, lose nothing
				$other = $wpdb->get_row( $wpdb->prepare( "SELECT data, rev FROM $tp WHERE book_id=%d AND pid=%s", $b->id, $id ) );
				if ( $other->data !== $data ) { $conflicts[] = array( 'id' => $id, 'rev' => (int) $other->rev, 'data' => json_decode( $other->data, true ) ); continue; }
				$revs[ $id ] = (int) $other->rev; continue;
			}
			$have[ $id ]++;
			$wpdb->update( $tp, array( 'data' => $data, 'rev' => $have[ $id ], 'updated' => $now ), array( 'book_id' => $b->id, 'pid' => $id ) );
		} else {
			if ( count( $have ) >= $limit ) { $refused[] = $id; continue; }
			$have[ $id ] = 1;
			$wpdb->insert( $tp, array( 'book_id' => $b->id, 'pid' => $id, 'data' => $data, 'rev' => 1, 'updated' => $now ) );
		}
		$revs[ $id ] = $have[ $id ];
	}

	// Page order: the writer's order, plus pages from another device next to the page they followed there.
	$order = array_values( array_unique( array_filter( array_map( $pid, array_slice( (array) $req['order'], 0, 400 ) ), function ( $i ) use ( $have ) { return isset( $have[ $i ] ); } ) ) );
	$prev  = '';
	foreach ( array_filter( explode( ',', $b->page_order ) ) as $i ) {
		if ( isset( $have[ $i ] ) && ! in_array( $i, $order, true ) ) {
			$at = '' === $prev ? 0 : (int) array_search( $prev, $order, true ) + 1;
			array_splice( $order, $at, 0, array( $i ) );
		}
		if ( isset( $have[ $i ] ) ) $prev = $i;
	}
	foreach ( array_keys( $have ) as $i ) if ( ! in_array( (string) $i, $order, true ) ) $order[] = (string) $i;
	$row['page_order'] = implode( ',', $order ); $row['pages'] = count( $order );
	$wpdb->update( $tb, $row, array( 'id' => $b->id ) );
	return array( 'ok' => true, 'revs' => (object) $revs, 'conflicts' => $conflicts, 'refused' => $refused, 'order' => $order, 'limit' => $limit );
}

function epsb_rest_delete( WP_REST_Request $req ) {
	global $wpdb;
	$b = epsb_my_book( $req['uid'] );
	if ( is_wp_error( $b ) ) return $b;
	$wpdb->update( epsb_t( 'books' ), array( 'deleted' => current_time( 'mysql' ), 'share' => '' ), array( 'id' => $b->id ) );
	return array( 'ok' => true );
}

function epsb_books_full() { return epsb_err( 'books', 'This book does not fit on your shelf. The Full Writer Pass opens more books.', 403 ); }

function epsb_rest_restore( WP_REST_Request $req ) {
	global $wpdb;
	$b = epsb_my_book( $req['uid'], true );
	if ( is_wp_error( $b ) ) return $b;
	if ( $b->deleted && epsb_book_count( get_current_user_id() ) >= epsb_book_limit( get_current_user_id() ) ) return epsb_books_full();
	$wpdb->query( $wpdb->prepare( "UPDATE " . epsb_t( 'books' ) . " SET deleted=NULL, updated=%s WHERE id=%d", current_time( 'mysql' ), $b->id ) );
	return array( 'ok' => true );
}

function epsb_rest_share( WP_REST_Request $req ) {
	global $wpdb;
	$b = epsb_my_book( $req['uid'] );
	if ( is_wp_error( $b ) ) return $b;
	$token = $req['on'] ? ( $b->share ? $b->share : wp_generate_password( 24, false ) ) : '';
	$wpdb->update( epsb_t( 'books' ), array( 'share' => $token ), array( 'id' => $b->id ) );
	return array( 'ok' => true, 'share' => $token );
}

/** A book by its reading link. Staff can also open a book by its id (from the admin list). */
function epsb_shared_book( $token ) {
	global $wpdb; $t = epsb_t( 'books' );
	if ( strlen( (string) $token ) < 8 ) return null;
	$b = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t WHERE share=%s AND share<>'' AND deleted IS NULL", $token ) );
	if ( $b && ! hash_equals( $b->share, (string) $token ) ) $b = null; // the database compares without upper and lower case
	if ( ! $b && epsb_is_staff( get_current_user_id() ) ) $b = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t WHERE uid=%s", $token ) );
	return $b;
}

function epsb_rest_shared( WP_REST_Request $req ) {
	$b = epsb_shared_book( $req['token'] );
	if ( ! $b ) return epsb_err( 'shared', 'This reading link does not work any more.', 404 );
	$o = epsb_book_out( $b, true );
	unset( $o['share'], $o['meta']['notes'], $o['meta']['plan'], $o['meta']['cast'], $o['meta']['words'] ); // private notes stay private
	foreach ( $o['list'] as &$p ) unset( $p['data']['other'] );
	return $o;
}

/* ---------- pictures ---------- */

function epsb_rest_image( WP_REST_Request $req ) {
	global $wpdb;
	$me = get_current_user_id(); $t = epsb_t( 'images' );
	$id = preg_replace( '/[^a-z0-9-]/', '', (string) $req['id'] ); $book = preg_replace( '/[^a-z0-9-]/', '', (string) $req['book'] );
	$f  = $req->get_file_params()['file'] ?? null;
	if ( strlen( $id ) < 8 || strlen( $id ) > 40 || strlen( $book ) < 8 || ! $f || ! empty( $f['error'] ) || ! is_uploaded_file( $f['tmp_name'] ) ) return epsb_err( 'image', 'The picture did not arrive. Please try again.', 400 );
	$old = $wpdb->get_row( $wpdb->prepare( "SELECT user_id FROM $t WHERE id=%s", $id ) );
	if ( $old ) return (int) $old->user_id === $me ? array( 'ok' => true ) : epsb_err( 'image', 'Please choose the picture again.', 409 );
	if ( is_wp_error( epsb_my_book( $book ) ) ) return epsb_err( 'image', 'Please save the book first.', 409 );
	if ( $f['size'] > 4 * MB_IN_BYTES ) return epsb_err( 'image', 'This picture is too big.', 413 );
	$info  = @getimagesize( $f['tmp_name'] );
	$types = array( 'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp' );
	if ( ! $info || ! isset( $types[ $info['mime'] ] ) || $info[0] > 4000 || $info[1] > 4000 ) return epsb_err( 'image', 'Please use a JPG, PNG or WebP picture.', 415 );
	$n   = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM $t WHERE user_id=%d", $me ) );
	$max = epsb_access( $me )['full'] ? 1500 : 60;
	if ( $n >= $max ) return epsb_err( 'image', 'You have reached the picture limit of your account.', 403 );
	$file = wp_generate_password( 32, false ) . '.' . $types[ $info['mime'] ];
	if ( ! move_uploaded_file( $f['tmp_name'], epsb_img_dir() . '/' . $file ) ) return epsb_err( 'image', 'Could not save the picture.', 500 );
	$wpdb->insert( $t, array( 'id' => $id, 'user_id' => $me, 'book' => $book, 'file' => $file, 'mime' => $info['mime'], 'bytes' => (int) $f['size'], 'created' => current_time( 'mysql' ) ) );
	return array( 'ok' => true );
}

/** Sends one picture to its owner, to staff, or to a reader with the reading link of that book. */
function epsb_send_image( $id, $token ) {
	global $wpdb;
	$i  = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM " . epsb_t( 'images' ) . " WHERE id=%s", $id ) );
	$me = get_current_user_id();
	$ok = $i && ( ( $me && (int) $i->user_id === $me ) || epsb_is_staff( $me ) );
	if ( $i && ! $ok && $token ) { $b = epsb_shared_book( $token ); $ok = $b && $b->uid === $i->book; }
	$path = $i ? epsb_img_dir() . '/' . basename( $i->file ) : '';
	if ( ! $ok || ! is_file( $path ) ) { status_header( 404 ); exit; }
	header( 'Content-Type: ' . $i->mime );
	header( 'Content-Length: ' . filesize( $path ) );
	header( 'Cache-Control: private, max-age=604800' );
	header( 'X-Content-Type-Options: nosniff' );
	readfile( $path );
	exit;
}

/* ---------- unlock ---------- */

function epsb_too_many( $what, $max ) {
	$ip  = preg_replace( '/[^0-9a-f:.]/i', '', (string) ( $_SERVER['REMOTE_ADDR'] ?? '' ) );
	$key = 'epsb_' . $what . '_' . md5( $ip . '|' . get_current_user_id() );
	$n   = (int) get_transient( $key );
	if ( $n >= $max ) return true;
	set_transient( $key, $n + 1, HOUR_IN_SECONDS );
	return false;
}

function epsb_rest_redeem( WP_REST_Request $req ) {
	global $wpdb; $t = epsb_t( 'codes' ); $me = get_current_user_id();
	if ( epsb_too_many( 'redeem', 10 ) ) return epsb_err( 'slow', 'Too many tries. Please wait an hour.', 429 );
	$code = strtoupper( preg_replace( '/[^A-Za-z0-9]/', '', (string) $req['code'] ) );
	$c    = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t WHERE code=%s", $code ) );
	if ( ! $c || $c->used_by ) return epsb_err( 'code', 'This code is not correct or it was used before.', 400 );
	// The update only counts if nobody used the code in the same moment.
	$won = $wpdb->query( $wpdb->prepare( "UPDATE $t SET used_by=%d, used_at=%s WHERE code=%s AND used_by=0", $me, current_time( 'mysql' ), $code ) );
	if ( ! $won ) return epsb_err( 'code', 'This code is not correct or it was used before.', 400 );
	epsb_grant( $me, (int) $c->days );
	return array( 'ok' => true, 'access' => epsb_access( $me ) );
}

/* ---------- free account ---------- */

function epsb_rest_signup( WP_REST_Request $req ) {
	if ( '' !== (string) $req['website'] ) return epsb_err( 'bot', 'Please try again.', 400 );
	if ( epsb_too_many( 'signup', 20 ) ) return epsb_err( 'slow', 'Too many tries. Please wait an hour.', 429 );
	$name  = sanitize_text_field( (string) $req['name'] );
	$email = sanitize_email( (string) $req['email'] );
	$pass  = (string) $req['password'];
	if ( mb_strlen( $name ) < 2 ) return epsb_err( 'name', 'Please write your name.', 400 );
	if ( ! is_email( $email ) ) return epsb_err( 'email', 'Please write a correct email.', 400 );
	if ( strlen( $pass ) < 8 ) return epsb_err( 'pass', 'The password must have 8 characters or more.', 400 );
	if ( email_exists( $email ) ) return epsb_err( 'exists', 'This email already has an account. Please log in.', 409 );
	$base = sanitize_user( strtolower( strtok( $email, '@' ) ), true ); $base = $base ? $base : 'writer'; $login = $base; $i = 1;
	while ( username_exists( $login ) ) $login = $base . ( ++$i );
	$uid = wp_insert_user( array( 'user_login' => $login, 'user_email' => $email, 'user_pass' => $pass, 'display_name' => $name, 'first_name' => $name, 'role' => 'subscriber' ) );
	if ( is_wp_error( $uid ) ) return epsb_err( 'fail', 'Could not make the account. Please try again.', 500 );
	update_user_meta( $uid, 'epg_player', 1 ); // same list as the games players
	update_user_meta( $uid, 'epsb_writer', current_time( 'mysql' ) );
	wp_set_current_user( $uid );
	wp_set_auth_cookie( $uid, true );
	return array( 'ok' => true );
}

function epsb_rest_login( WP_REST_Request $req ) {
	if ( epsb_too_many( 'login', 40 ) ) return epsb_err( 'slow', 'Too many tries. Please wait an hour.', 429 );
	$u = wp_signon( array( 'user_login' => sanitize_text_field( (string) $req['email'] ), 'user_password' => (string) $req['password'], 'remember' => true ), is_ssl() );
	if ( is_wp_error( $u ) ) return epsb_err( 'login', 'Email or password is not correct.', 401 );
	return array( 'ok' => true );
}
