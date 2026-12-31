<?php
/** REST: /wp-json/epseo/v1/... Everything is only for the school admin. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epseo_owner() { return current_user_can( 'manage_options' ); }

add_action( 'rest_api_init', function () {
	$go = function ( $method, $path, $fn ) { register_rest_route( 'epseo/v1', $path, array( 'methods' => $method, 'callback' => $fn, 'permission_callback' => 'epseo_owner' ) ); };
	$go( 'GET', '/state', 'epseo_state' );
	$go( 'POST', '/check', function ( $q ) {
		$r = epseo_step( (bool) $q['start'] );
		return is_wp_error( $r ) ? $r : epseo_state();
	} );
	$go( 'GET', '/texts', function () { return array( 'rows' => epseo_texts(), 'log' => epseo_get( 'log' ) ); } );
	$go( 'POST', '/texts/(?P<id>\d+)', function ( $q ) {
		$one = function ( $v, $max ) { return null === $v ? null : mb_substr( sanitize_text_field( str_replace( '\\', '', (string) $v ) ), 0, $max ); };
		$r = epseo_save( (int) $q['id'], $one( $q['title'], 150 ), $one( $q['desc'], 320 ) );
		return is_wp_error( $r ) ? $r : array( 'id' => $r['id'] );
	} );
	$go( 'POST', '/texts/(?P<id>\d+)/look', function ( $q ) {
		if ( ! isset( epseo_types()[ get_post_type( (int) $q['id'] ) ] ) ) return new WP_Error( 'epseo_id', 'This page was not found.', array( 'status' => 404 ) );
		epseo_look( (int) $q['id'] );
		return array( 'row' => epseo_row( (int) $q['id'] ), 'log' => epseo_get( 'log' ), 'state' => epseo_state() );
	} );
	$go( 'POST', '/texts/(?P<id>\d+)/write', function ( $q ) { return epseo_write( (int) $q['id'], sanitize_text_field( (string) $q['word'] ) ); } );
	$go( 'POST', '/undo', function ( $q ) {
		$r = epseo_undo( (string) $q['key'] );
		return is_wp_error( $r ) ? $r : array( 'id' => $r['id'] );
	} );
	$go( 'POST', '/search/pull', function () { $r = epseo_pull(); return is_wp_error( $r ) ? $r : epseo_state(); } );
	$go( 'POST', '/search', function ( $q ) { $r = epseo_keep( (array) $q->get_json_params(), 'Claude' ); return is_wp_error( $r ) ? $r : array( 'ok' => true, 'words' => count( $r['words'] ), 'pages' => count( $r['pages'] ), 'months' => count( $r['months'] ) ); } );
	$go( 'POST', '/targets', function ( $q ) {
		$word = mb_strtolower( trim( mb_substr( sanitize_text_field( (string) $q['word'] ), 0, 120 ) ) );
		$c    = preg_match( '/^[a-z]{3}$/', (string) $q['country'] ) ? (string) $q['country'] : '';
		$list = epseo_targets();
		if ( '' === $word ) return new WP_Error( 'epseo_word', 'Write the search words first.', array( 'status' => 400 ) );
		$list = array_values( array_filter( $list, function ( $t ) use ( $word, $c ) { return $t['word'] !== $word || $t['country'] !== $c; } ) );
		if ( ! $q['remove'] ) {
			if ( count( $list ) >= 100 ) return new WP_Error( 'epseo_many', 'There are 100 target words already. Remove one first.', array( 'status' => 400 ) );
			$t = array( 'word' => $word, 'country' => $c, 'page' => epseo_path( home_url( '/' . ltrim( preg_replace( '#^https?://[^/]+#i', '', sanitize_text_field( (string) $q['page'] ) ), '/' ) ) ), 'was' => array() );
			$s = epseo_get( 'search' );
			if ( $s ) $t['was'][] = array( gmdate( 'Y-m-d', $s['at'] ), epseo_place( $t, $s['words'] ) );
			$list[] = $t;
		}
		epseo_set( 'targets', $list );
		return epseo_state();
	} );
	$go( 'POST', '/plan', function ( $q ) {
		$done = epseo_get( 'plan' );
		$key  = sanitize_key( (string) $q['key'] );
		if ( $q['on'] ) $done[ $key ] = time(); else unset( $done[ $key ] );
		epseo_set( 'plan', $done );
		return array( 'plan' => (object) $done );
	} );
	$go( 'POST', '/redirects', function ( $q ) {
		if ( $q['remove'] ) { $all = epseo_get( 'redirects' ); unset( $all[ (string) $q['from'] ] ); epseo_set( 'redirects', $all ); return epseo_state(); }
		$r = epseo_add_redirect( $q['from'], $q['to'] );
		return is_wp_error( $r ) ? $r : epseo_state();
	} );
	$go( 'POST', '/lost', function ( $q ) { $l = epseo_get( 'lost' ); unset( $l[ (string) $q['path'] ] ); epseo_set( 'lost', $l ); return epseo_state(); } );
} );

function epseo_state() {
	$run = epseo_get( 'run' );
	$c   = epseo_get( 'check' );
	unset( $c['pages'] );
	return array(
		'run' => $run ? array( 'all' => $run['all'], 'left' => count( $run['todo'] ), 'links' => null === $run['test'] ? null : count( $run['test'] ) ) : null,
		'check' => $c ?: null, 'search' => epseo_get( 'search' ) ?: null, 'targets' => epseo_targets(), 'plan' => (object) epseo_get( 'plan' ),
		'redirects' => (object) epseo_get( 'redirects' ), 'lost' => (object) epseo_get( 'lost' ), 'ai' => epseo_has_ai(),
	);
}
