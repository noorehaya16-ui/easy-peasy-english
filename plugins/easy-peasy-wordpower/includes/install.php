<?php
/**
 * Tables, the first words, and the /wordpower page.
 *   epw_words     every word once per track (adult, kids)
 *   epw_progress  each player's state for each word (learning, known, mastered) and its next review day
 *   epw_tests     test marks
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epw_t( $name ) { global $wpdb; return $wpdb->prefix . 'epw_' . $name; }

function epw_activate() {
	epw_install();
	if ( ! get_page_by_path( 'wordpower' ) ) {
		wp_insert_post( array(
			'post_type' => 'page', 'post_status' => 'publish', 'post_name' => 'wordpower',
			'post_title' => 'WordPower', 'post_content' => '[easy_peasy_wordpower]',
		) );
	}
}

function epw_maybe_upgrade() {
	if ( get_option( 'epw_db' ) !== EPW_VERSION ) epw_install();
}

function epw_install() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$c = $wpdb->get_charset_collate();
	dbDelta( "CREATE TABLE " . epw_t( 'words' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		track varchar(8) NOT NULL DEFAULT 'adult',
		word varchar(64) NOT NULL,
		pos varchar(24) NOT NULL DEFAULT '',
		meaning varchar(255) NOT NULL DEFAULT '',
		urdu varchar(255) NOT NULL DEFAULT '',
		example varchar(255) NOT NULL DEFAULT '',
		batch smallint(5) unsigned NOT NULL DEFAULT 0,
		packs varchar(255) NOT NULL DEFAULT '',
		station varchar(32) NOT NULL DEFAULT '',
		wrank int(10) unsigned NOT NULL DEFAULT 0,
		img varchar(255) NOT NULL DEFAULT '',
		PRIMARY KEY  (id),
		UNIQUE KEY one_word (track,word,pos),
		KEY batch (batch),
		KEY station (station)
	) $c;" );
	dbDelta( "CREATE TABLE " . epw_t( 'progress' ) . " (
		user_id bigint(20) unsigned NOT NULL,
		word_id bigint(20) unsigned NOT NULL,
		status tinyint(3) unsigned NOT NULL DEFAULT 1,
		box tinyint(3) unsigned NOT NULL DEFAULT 0,
		due date DEFAULT NULL,
		rights smallint(5) unsigned NOT NULL DEFAULT 0,
		wrongs smallint(5) unsigned NOT NULL DEFAULT 0,
		updated datetime NOT NULL,
		PRIMARY KEY  (user_id,word_id),
		KEY due (user_id,due)
	) $c;" );
	dbDelta( "CREATE TABLE " . epw_t( 'tests' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		user_id bigint(20) unsigned NOT NULL,
		set_key varchar(40) NOT NULL,
		score smallint(5) unsigned NOT NULL,
		total smallint(5) unsigned NOT NULL,
		created datetime NOT NULL,
		PRIMARY KEY  (id),
		KEY user_set (user_id,set_key)
	) $c;" );
	$seed = EPW_DIR . 'data/seed.json';
	if ( file_exists( $seed ) ) {
		$rows = json_decode( file_get_contents( $seed ), true );
		if ( is_array( $rows ) ) epw_import( $rows );
	}
	update_option( 'epw_db', EPW_VERSION );
}

/**
 * Adds or updates words. One row per track + word + part of speech.
 * A word that comes again with a pack keeps its batch and gets the pack too.
 * Returns array( added, updated, skipped ).
 */
function epw_import( $rows ) {
	global $wpdb;
	$t = epw_t( 'words' ); $add = 0; $upd = 0; $skip = 0;
	foreach ( (array) $rows as $r ) {
		$word = strtolower( trim( sanitize_text_field( $r['word'] ?? '' ) ) );
		$track = ( $r['track'] ?? 'adult' ) === 'kids' ? 'kids' : 'adult';
		if ( '' === $word || strlen( $word ) > 64 ) { $skip++; continue; }
		$pos  = substr( sanitize_key( $r['pos'] ?? '' ), 0, 24 );
		$data = array(
			'meaning' => substr( sanitize_text_field( $r['meaning'] ?? '' ), 0, 255 ),
			'urdu'    => substr( sanitize_text_field( $r['urdu'] ?? '' ), 0, 255 ),
			'example' => substr( sanitize_text_field( $r['example'] ?? '' ), 0, 255 ),
			'station' => sanitize_key( $r['station'] ?? '' ),
			'wrank'   => absint( $r['rank'] ?? 0 ),
		);
		// Picture: a full https URL (Media Library) or a file name in assets/pics/. Left alone when not sent.
		if ( isset( $r['img'] ) ) $data['img'] = substr( epw_clean_img( (string) $r['img'] ), 0, 255 );
		$batch = absint( $r['batch'] ?? 0 );
		$packs = array_filter( array_map( 'sanitize_key', (array) ( $r['packs'] ?? array() ) ) );
		$old = $wpdb->get_row( $wpdb->prepare( "SELECT id, batch, packs FROM $t WHERE track=%s AND word=%s AND pos=%s", $track, $word, $pos ) );
		if ( $old ) {
			$have = array_filter( explode( ',', $old->packs ) );
			$data['packs'] = epw_pack_str( array_merge( $have, $packs ) );
			$data['batch'] = $batch ? $batch : (int) $old->batch;
			if ( '' === $data['station'] ) unset( $data['station'] );
			$wpdb->update( $t, $data, array( 'id' => $old->id ) );
			$upd++;
		} else {
			$data += array( 'track' => $track, 'word' => $word, 'pos' => $pos, 'batch' => $batch, 'packs' => epw_pack_str( $packs ) );
			$wpdb->insert( $t, $data ) ? $add++ : $skip++;
		}
	}
	delete_transient( 'epw_counts' );
	return array( $add, $upd, $skip );
}

/** A picture value: https URL, or a plain file name like adult-door.webp. */
function epw_clean_img( $v ) {
	$v = trim( $v );
	if ( preg_match( '#^https?://#i', $v ) ) return esc_url_raw( $v );
	return preg_match( '/^[a-z0-9][a-z0-9._-]*\.(webp|jpg|jpeg|png|svg)$/', $v ) ? $v : '';
}

/**
 * The picture URL of a word: its own picture if it has one, else a picture
 * that ships with the plugin (assets/pics/<track>-<station>-<word>.webp or <track>-<word>.webp), else ''.
 */
function epw_img_url( $r ) {
	$v = isset( $r->img ) ? (string) $r->img : '';
	if ( preg_match( '#^https?://#i', $v ) ) return $v;
	$slug = preg_replace( '/[^a-z0-9]+/', '-', strtolower( $r->word ) );
	/* A word with two meanings (change: verb and noun) can have a picture for one of them only: adult-change-noun.webp */
	$pos  = empty( $r->pos ) ? '' : $r->track . '-' . $slug . '-' . sanitize_key( $r->pos ) . '.webp';
	$try  = '' !== $v ? array( $v ) : array_filter( array( ! empty( $r->station ) ? $r->track . '-' . $r->station . '-' . $slug . '.webp' : '', $pos, $r->track . '-' . $slug . '.webp' ) );
	foreach ( $try as $f ) {
		if ( file_exists( EPW_DIR . 'assets/pics/' . $f ) ) return EPW_URL . 'assets/pics/' . rawurlencode( $f ) . '?v=' . EPW_VERSION;
	}
	return '';
}

/** Packs stored as ",daily,greetings," so one LIKE finds a pack. */
function epw_pack_str( $packs ) {
	$packs = array_values( array_unique( array_filter( $packs ) ) );
	return $packs ? ',' . implode( ',', $packs ) . ',' : '';
}

/** Word counts per batch, pack and station (cached until the next import). */
function epw_counts() {
	$c = get_transient( 'epw_counts' );
	if ( is_array( $c ) ) return $c;
	global $wpdb; $t = epw_t( 'words' );
	$c = array( 'batch' => array(), 'pack' => array(), 'station' => array(), 'adult' => 0, 'kids' => 0 );
	foreach ( (array) $wpdb->get_results( "SELECT batch, COUNT(*) n FROM $t WHERE track='adult' AND batch>0 GROUP BY batch" ) as $r ) $c['batch'][ (int) $r->batch ] = (int) $r->n;
	foreach ( (array) $wpdb->get_results( "SELECT station, COUNT(*) n FROM $t WHERE track='kids' AND station<>'' GROUP BY station" ) as $r ) $c['station'][ $r->station ] = (int) $r->n;
	foreach ( array_keys( epw_packs() ) as $p ) {
		$c['pack'][ $p ] = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM $t WHERE track='adult' AND packs LIKE %s", '%,' . $wpdb->esc_like( $p ) . ',%' ) );
	}
	$c['adult'] = (int) $wpdb->get_var( "SELECT COUNT(*) FROM $t WHERE track='adult'" );
	$c['kids']  = (int) $wpdb->get_var( "SELECT COUNT(*) FROM $t WHERE track='kids'" );
	set_transient( 'epw_counts', $c, DAY_IN_SECONDS );
	return $c;
}

function epw_max_batch() {
	$c = epw_counts();
	return $c['batch'] ? max( array_keys( $c['batch'] ) ) : 0;
}
