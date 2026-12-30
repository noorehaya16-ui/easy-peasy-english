<?php
/**
 * REST: /wp-json/epw/v1/...
 *   GET  state            tier, map of batches / packs / stations with progress, stats
 *   GET  set?key=batch-1  the words of one open set with the player's progress
 *   GET  review           words due for review today
 *   POST mark             one answer on one word
 *   POST test             test marks
 *   POST play             a finished arcade game (or 5 right in a row): daily missions, best scores, a little XP
 *   GET  report           totals and test history
 *   POST signup, login    free account (public)
 *   POST import           add words (admins only) - new batches arrive without a plugin update
 */
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'rest_api_init', function () {
	$ns = 'epw/v1';
	$user  = function () { return is_user_logged_in(); };
	$admin = function () { return current_user_can( 'manage_options' ); };
	register_rest_route( $ns, '/state', array( 'methods' => 'GET', 'callback' => 'epw_rest_state', 'permission_callback' => '__return_true' ) );
	register_rest_route( $ns, '/set', array( 'methods' => 'GET', 'callback' => 'epw_rest_set', 'permission_callback' => $user ) );
	register_rest_route( $ns, '/review', array( 'methods' => 'GET', 'callback' => 'epw_rest_review', 'permission_callback' => $user ) );
	register_rest_route( $ns, '/mark', array( 'methods' => 'POST', 'callback' => 'epw_rest_mark', 'permission_callback' => $user ) );
	register_rest_route( $ns, '/test', array( 'methods' => 'POST', 'callback' => 'epw_rest_test', 'permission_callback' => $user ) );
	register_rest_route( $ns, '/play', array( 'methods' => 'POST', 'callback' => 'epw_rest_play', 'permission_callback' => $user ) );
	register_rest_route( $ns, '/report', array( 'methods' => 'GET', 'callback' => 'epw_rest_report', 'permission_callback' => $user ) );
	register_rest_route( $ns, '/signup', array( 'methods' => 'POST', 'callback' => 'epw_rest_signup', 'permission_callback' => '__return_true' ) );
	register_rest_route( $ns, '/login', array( 'methods' => 'POST', 'callback' => 'epw_rest_login', 'permission_callback' => '__return_true' ) );
	register_rest_route( $ns, '/import', array( 'methods' => 'POST', 'callback' => 'epw_rest_import', 'permission_callback' => $admin ) );
	register_rest_route( $ns, '/words', array( 'methods' => 'GET', 'callback' => 'epw_rest_words_admin', 'permission_callback' => $admin ) );
} );

function epw_today() { return current_time( 'Y-m-d' ); }
function epw_day_plus( $n ) { return gmdate( 'Y-m-d', strtotime( epw_today() . ' +' . (int) $n . ' day' ) ); }

/** Status counts per batch / station / pack for one player. */
function epw_user_counts( $uid ) {
	global $wpdb;
	$w = epw_t( 'words' ); $p = epw_t( 'progress' );
	$rows = $wpdb->get_results( $wpdb->prepare(
		"SELECT w.track, w.batch, w.packs, w.station, p.status FROM $p p JOIN $w w ON w.id=p.word_id WHERE p.user_id=%d", $uid ) );
	$out = array( 'batch' => array(), 'pack' => array(), 'station' => array(), 'all' => array( 1 => 0, 2 => 0, 3 => 0 ) );
	foreach ( (array) $rows as $r ) {
		$s = (int) $r->status;
		$out['all'][ $s ] = ( $out['all'][ $s ] ?? 0 ) + 1;
		$keys = array();
		if ( $r->batch ) $keys[] = array( 'batch', (int) $r->batch );
		if ( $r->station ) $keys[] = array( 'station', $r->station );
		foreach ( array_filter( explode( ',', $r->packs ) ) as $pk ) $keys[] = array( 'pack', $pk );
		foreach ( $keys as $k ) {
			if ( ! isset( $out[ $k[0] ][ $k[1] ] ) ) $out[ $k[0] ][ $k[1] ] = array( 1 => 0, 2 => 0, 3 => 0 );
			$out[ $k[0] ][ $k[1] ][ $s ]++;
		}
	}
	return $out;
}

/** Best test percent per set. */
function epw_best_tests( $uid ) {
	global $wpdb; $t = epw_t( 'tests' );
	$best = array();
	foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT set_key, MAX(ROUND(score*100/total)) pc FROM $t WHERE user_id=%d AND total>0 GROUP BY set_key", $uid ) ) as $r ) {
		$best[ $r->set_key ] = (int) $r->pc;
	}
	return $best;
}

function epw_stats( $uid ) {
	global $wpdb;
	$today  = epw_today();
	$streak = (int) get_user_meta( $uid, 'epw_streak', true );
	$last   = (string) get_user_meta( $uid, 'epw_last_day', true );
	if ( $last && $last !== $today && $last !== epw_day_plus( -1 ) ) $streak = 0;
	$day = (array) get_user_meta( $uid, 'epw_day', true );
	$due = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM " . epw_t( 'progress' ) . " WHERE user_id=%d AND due<=%s", $uid, $today ) );
	$all = array( 1 => 0, 2 => 0, 3 => 0 );
	foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT status, COUNT(*) n FROM " . epw_t( 'progress' ) . " WHERE user_id=%d GROUP BY status", $uid ) ) as $r ) $all[ (int) $r->status ] = (int) $r->n;
	return array(
		'learning' => $all[1],
		'known'    => $all[2] + $all[3],
		'mastered' => $all[3],
		'xp'     => (int) get_user_meta( $uid, 'epw_xp', true ),
		'streak' => $streak,
		'today'  => ( ( $day['d'] ?? '' ) === $today ) ? (int) $day['n'] : 0,
		'goal'   => (int) epw_settings()['daily_goal'],
		'due'    => $due,
	) + epw_play_stats( $uid );
}

/** Today's games and best "in a row" (for the daily missions), and the best score of each game. */
function epw_play_stats( $uid ) {
	$p = get_user_meta( $uid, 'epw_plays', true );
	$p = is_array( $p ) && ( $p['d'] ?? '' ) === epw_today() ? $p : array();
	$b = get_user_meta( $uid, 'epw_best', true );
	return array( 'plays' => (int) ( $p['n'] ?? 0 ), 'combo' => (int) ( $p['c'] ?? 0 ), 'bests' => (object) ( is_array( $b ) ? $b : array() ) );
}

/** A finished arcade game. XP is small and only for the first 10 games of a day. */
function epw_rest_play( WP_REST_Request $req ) {
	$uid   = get_current_user_id();
	$game  = sanitize_key( (string) $req['game'] );
	$score = min( 300, absint( $req['score'] ) );
	$combo = min( 200, absint( $req['combo'] ) );
	if ( ! in_array( $game, array( 'match', 'fire', 'build', 'picture', 'kids', 'combo' ), true ) ) return new WP_Error( 'epw_game', 'Unknown game.', array( 'status' => 400 ) );
	$p = get_user_meta( $uid, 'epw_plays', true );
	if ( ! is_array( $p ) || ( $p['d'] ?? '' ) !== epw_today() ) $p = array( 'd' => epw_today(), 'n' => 0, 'c' => 0 );
	$p['c'] = max( (int) $p['c'], $combo );
	$new = false;
	if ( 'combo' !== $game ) {
		$p['n'] = (int) $p['n'] + 1;
		if ( 'kids' !== $game ) {
			$b = get_user_meta( $uid, 'epw_best', true );
			if ( ! is_array( $b ) ) $b = array();
			if ( $score > (int) ( $b[ $game ] ?? 0 ) ) { $new = true; $b[ $game ] = $score; update_user_meta( $uid, 'epw_best', $b ); }
			epw_add_activity( $uid, $p['n'] <= 10 ? min( 20, $score ) : 0, 0 );
		}
	}
	update_user_meta( $uid, 'epw_plays', $p );
	return rest_ensure_response( array( 'new_best' => $new, 'stats' => epw_stats( $uid ) ) );
}

function epw_stars( $pc ) { return $pc >= 90 ? 3 : ( $pc >= 70 ? 2 : ( $pc >= 50 ? 1 : 0 ) ); }

function epw_rest_state() {
	$uid  = get_current_user_id();
	$tier = epw_tier( $uid );
	$c    = epw_counts();
	$mine = $uid ? epw_user_counts( $uid ) : array( 'batch' => array(), 'pack' => array(), 'station' => array(), 'all' => array( 1 => 0, 2 => 0, 3 => 0 ) );
	$best = $uid ? epw_best_tests( $uid ) : array();
	$prog = function ( $kind, $id ) use ( $mine ) {
		$m = $mine[ $kind ][ $id ] ?? array( 1 => 0, 2 => 0, 3 => 0 );
		return array( 'learning' => $m[1], 'known' => $m[2] + $m[3], 'mastered' => $m[3] );
	};
	$batches = array();
	for ( $b = 1; $b <= epw_batch_count(); $b++ ) {
		$batches[] = array( 'key' => 'batch-' . $b, 'n' => $b, 'level' => epw_batch_level( $b ), 'count' => $c['batch'][ $b ] ?? 0,
			'open' => epw_set_open( 'batch-' . $b, $tier ), 'best' => $best[ 'batch-' . $b ] ?? null ) + $prog( 'batch', $b );
	}
	$packs = array(); $say = array(); $groups = array();
	foreach ( epw_pack_groups() as $g ) { $groups[] = array( 'name' => $g[0], 'ur' => $g[1], 'packs' => array_keys( $g[2] ) ); $say += $g[2]; }
	foreach ( epw_packs() as $slug => $p ) {
		$pic = 'assets/pics/pack-' . $slug . '.webp';
		$packs[] = array( 'say' => $say[ $slug ][0] ?? '', 'say_ur' => $say[ $slug ][1] ?? '', 'img' => file_exists( EPW_DIR . $pic ) ? EPW_URL . $pic . '?v=' . EPW_VERSION : '',
			 'key' => 'pack-' . $slug, 'slug' => $slug, 'name' => $p[0], 'ur' => $p[1], 'free' => (bool) $p[2], 'count' => $c['pack'][ $slug ] ?? 0,
			'open' => epw_set_open( 'pack-' . $slug, $tier ), 'best' => $best[ 'pack-' . $slug ] ?? null ) + $prog( 'pack', $slug );
	}
	$worlds = array();
	foreach ( epw_worlds() as $w ) {
		$st = array();
		foreach ( $w[3] as $slug => $name ) {
			$k = 'station-' . $slug;
			$st[] = array( 'key' => $k, 'slug' => $slug, 'name' => $name, 'count' => $c['station'][ $slug ] ?? 0, 'open' => epw_set_open( $k, $tier ),
				'best' => $best[ $k ] ?? null, 'stars' => isset( $best[ $k ] ) ? epw_stars( $best[ $k ] ) : 0 ) + $prog( 'station', $slug );
		}
		$worlds[] = array( 'slug' => $w[0], 'name' => $w[1], 'level' => $w[2], 'stations' => $st );
	}
	$u = $uid ? wp_get_current_user() : null;
	return rest_ensure_response( array(
		'tier'    => $tier,
		'name'    => $u ? $u->display_name : '',
		'stats'   => $uid ? epw_stats( $uid ) : null,
		'total'   => array( 'adult' => $c['adult'], 'kids' => $c['kids'] ),
		'batches' => $batches,
		'packs'   => $packs,
		'groups'  => $groups,
		'worlds'  => $worlds,
		'free'    => array( 'batches' => epw_free_batches(), 'stations' => epw_free_stations() ),
	) );
}

function epw_word_out( $r ) {
	return array(
		'id' => (int) $r->id, 'word' => $r->word, 'pos' => $r->pos, 'meaning' => $r->meaning, 'urdu' => $r->urdu, 'example' => $r->example,
		'img' => epw_img_url( $r ),
		'status' => isset( $r->status ) ? (int) $r->status : 0, 'box' => isset( $r->box ) ? (int) $r->box : 0, 'due' => $r->due ?? null,
	);
}

function epw_rest_set( WP_REST_Request $req ) {
	global $wpdb;
	$uid = get_current_user_id();
	$key = sanitize_text_field( (string) $req['key'] );
	if ( ! preg_match( '/^(batch|pack|station)-([a-z0-9_]+)$/', $key, $m ) ) return new WP_Error( 'epw_key', 'Unknown set.', array( 'status' => 400 ) );
	if ( ! epw_set_open( $key, epw_tier( $uid ) ) ) return new WP_Error( 'epw_locked', 'This set is for course students.', array( 'status' => 403 ) );
	$w = epw_t( 'words' ); $p = epw_t( 'progress' );
	$sel = "SELECT w.*, p.status, p.box, p.due FROM $w w LEFT JOIN $p p ON p.word_id=w.id AND p.user_id=%d WHERE ";
	if ( 'batch' === $m[1] )       $rows = $wpdb->get_results( $wpdb->prepare( $sel . "w.track='adult' AND w.batch=%d ORDER BY w.wrank=0, w.wrank, w.id", $uid, (int) $m[2] ) );
	elseif ( 'pack' === $m[1] )    $rows = $wpdb->get_results( $wpdb->prepare( $sel . "w.track='adult' AND w.packs LIKE %s ORDER BY w.id", $uid, '%,' . $wpdb->esc_like( $m[2] ) . ',%' ) );
	else                           $rows = $wpdb->get_results( $wpdb->prepare( $sel . "w.track='kids' AND w.station=%s ORDER BY w.id", $uid, $m[2] ) );
	return rest_ensure_response( array( 'key' => $key, 'words' => array_map( 'epw_word_out', (array) $rows ) ) );
}

/** Words due today, only from sets the player can still open. */
function epw_rest_review() {
	global $wpdb;
	$uid = get_current_user_id(); $tier = epw_tier( $uid );
	$w = epw_t( 'words' ); $p = epw_t( 'progress' );
	$rows = $wpdb->get_results( $wpdb->prepare(
		"SELECT w.*, p.status, p.box, p.due FROM $p p JOIN $w w ON w.id=p.word_id WHERE p.user_id=%d AND p.due<=%s ORDER BY p.due, p.box LIMIT 60",
		$uid, epw_today() ) );
	$out = array();
	foreach ( (array) $rows as $r ) {
		$keys = array();
		if ( $r->batch ) $keys[] = 'batch-' . $r->batch;
		if ( $r->station ) $keys[] = 'station-' . $r->station;
		foreach ( array_filter( explode( ',', $r->packs ) ) as $pk ) $keys[] = 'pack-' . $pk;
		foreach ( $keys as $k ) { if ( epw_set_open( $k, $tier ) ) { $out[] = epw_word_out( $r ); break; } }
		if ( count( $out ) >= 20 ) break;
	}
	return rest_ensure_response( array( 'key' => 'review', 'words' => $out, 'pool' => epw_pool( $tier ) ) );
}

/** Extra words for wrong choices in review (open words only). */
function epw_pool( $tier ) {
	global $wpdb; $t = epw_t( 'words' );
	$where = 'paid' === $tier ? "track='adult'" : $wpdb->prepare( "track='adult' AND batch BETWEEN 1 AND %d", epw_free_batches() );
	$a = $wpdb->get_results( "SELECT id, word, meaning, urdu FROM $t WHERE $where ORDER BY RAND() LIMIT 24" );
	$k = $wpdb->get_results( $wpdb->prepare( "SELECT id, word, meaning, urdu FROM $t WHERE track='kids' ORDER BY RAND() LIMIT %d", 12 ) );
	return array_map( function ( $r ) { return array( 'id' => (int) $r->id, 'word' => $r->word, 'meaning' => $r->meaning, 'urdu' => $r->urdu ); }, array_merge( (array) $a, (array) $k ) );
}

/**
 * One answer. Status: 1 learning, 2 known, 3 mastered. Box = review step.
 *   teach      "Teach Me": learning, back tomorrow
 *   know_ok    "I Know It" and the check was right: known, next check in 7 days (box 3)
 *   know_wrong "I Know It" but the check was wrong: learning, back tomorrow
 *   right      first right answer: known (box 1, back in 1 day).
 *              After that a right answer only moves the word up when its review day has come:
 *              box 2 (3 days), box 3 (7 days), box 4 = mastered (check again in 30 days).
 *              So mastered = right on 3 review days (after 1, 3 and 7 days). Playing many times
 *              on one day does not make a word mastered.
 *   wrong      wrong answer: back to learning, back tomorrow
 */
function epw_rest_mark( WP_REST_Request $req ) {
	global $wpdb;
	$uid = get_current_user_id();
	$id  = absint( $req['id'] );
	$act = sanitize_key( (string) $req['act'] );
	if ( ! in_array( $act, array( 'teach', 'know_ok', 'know_wrong', 'right', 'wrong' ), true ) ) return new WP_Error( 'epw_act', 'Unknown answer.', array( 'status' => 400 ) );
	$word = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM " . epw_t( 'words' ) . " WHERE id=%d", $id ) );
	if ( ! $word ) return new WP_Error( 'epw_word', 'Unknown word.', array( 'status' => 404 ) );
	$tier = epw_tier( $uid ); $ok = false;
	$keys = array_merge( $word->batch ? array( 'batch-' . $word->batch ) : array(), $word->station ? array( 'station-' . $word->station ) : array(),
		array_map( function ( $p ) { return 'pack-' . $p; }, array_filter( explode( ',', $word->packs ) ) ) );
	foreach ( $keys as $k ) if ( epw_set_open( $k, $tier ) ) { $ok = true; break; }
	if ( ! $ok ) return new WP_Error( 'epw_locked', 'This word is for course students.', array( 'status' => 403 ) );

	$t   = epw_t( 'progress' );
	$old = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t WHERE user_id=%d AND word_id=%d", $uid, $id ) );
	$box = $old ? (int) $old->box : 0; $status = $old ? (int) $old->status : 1;
	$rights = $old ? (int) $old->rights : 0; $wrongs = $old ? (int) $old->wrongs : 0;
	$gap = array( 0 => 1, 1 => 1, 2 => 3, 3 => 7, 4 => 30 );
	$xp = 0; $row_keep_due = null;
	switch ( $act ) {
		case 'teach':      $status = 1; $box = 0; $xp = 1; break;
		case 'know_ok':    $status = max( 2, $status ); $box = max( 3, $box ); $rights++; $xp = 3; break;
		case 'know_wrong': $status = 1; $box = 0; $wrongs++; $xp = 0; break;
		case 'right':
			$rights++; $xp = 2;
			if ( $box < 1 ) { $box = 1; $status = max( 2, $status ); }
			elseif ( ! $old || ! $old->due || $old->due <= epw_today() ) { $box = min( 4, $box + 1 ); $status = $box >= 4 ? 3 : max( 2, $status ); }
			else { $row_keep_due = $old->due; }
			break;
		case 'wrong':      $status = 1; $box = 0; $wrongs++; break;
	}
	$row = array( 'status' => $status, 'box' => $box, 'due' => $row_keep_due ? $row_keep_due : epw_day_plus( $gap[ $box ] ), 'rights' => $rights, 'wrongs' => $wrongs, 'updated' => current_time( 'mysql' ) );
	if ( $old ) $wpdb->update( $t, $row, array( 'user_id' => $uid, 'word_id' => $id ) );
	else        $wpdb->insert( $t, $row + array( 'user_id' => $uid, 'word_id' => $id ) );

	epw_add_activity( $uid, $xp, $old ? 0 : 1 );
	return rest_ensure_response( array( 'status' => $status, 'box' => $box, 'due' => $row['due'], 'stats' => epw_stats( $uid ) ) );
}

/** XP, today's new words and the streak. */
function epw_add_activity( $uid, $xp, $new_words ) {
	$today = epw_today();
	if ( $xp ) update_user_meta( $uid, 'epw_xp', (int) get_user_meta( $uid, 'epw_xp', true ) + $xp );
	$day = (array) get_user_meta( $uid, 'epw_day', true );
	$n   = ( ( $day['d'] ?? '' ) === $today ) ? (int) $day['n'] : 0;
	update_user_meta( $uid, 'epw_day', array( 'd' => $today, 'n' => $n + $new_words ) );
	$last = (string) get_user_meta( $uid, 'epw_last_day', true );
	if ( $last !== $today ) {
		$streak = ( $last === epw_day_plus( -1 ) ) ? (int) get_user_meta( $uid, 'epw_streak', true ) + 1 : 1;
		update_user_meta( $uid, 'epw_streak', $streak );
		update_user_meta( $uid, 'epw_last_day', $today );
	}
}

function epw_rest_test( WP_REST_Request $req ) {
	global $wpdb;
	$uid = get_current_user_id();
	$key = sanitize_text_field( (string) $req['key'] );
	$score = absint( $req['score'] ); $total = absint( $req['total'] );
	if ( ! preg_match( '/^(batch|pack|station)-[a-z0-9_]+$/', $key ) || ! $total || $score > $total || $total > 100 ) return new WP_Error( 'epw_test', 'Bad test result.', array( 'status' => 400 ) );
	if ( ! epw_set_open( $key, epw_tier( $uid ) ) ) return new WP_Error( 'epw_locked', 'Locked.', array( 'status' => 403 ) );
	$wpdb->insert( epw_t( 'tests' ), array( 'user_id' => $uid, 'set_key' => $key, 'score' => $score, 'total' => $total, 'created' => current_time( 'mysql' ) ) );
	epw_add_activity( $uid, $score * 2, 0 );
	$best = epw_best_tests( $uid );
	return rest_ensure_response( array( 'best' => $best[ $key ] ?? 0, 'stars' => epw_stars( round( $score * 100 / $total ) ), 'stats' => epw_stats( $uid ) ) );
}

function epw_rest_report() {
	global $wpdb;
	$uid = get_current_user_id();
	$tests = $wpdb->get_results( $wpdb->prepare( "SELECT set_key, score, total, created FROM " . epw_t( 'tests' ) . " WHERE user_id=%d ORDER BY id DESC LIMIT 30", $uid ) );
	$w = epw_t( 'words' ); $p = epw_t( 'progress' );
	$hard = $wpdb->get_results( $wpdb->prepare( "SELECT w.word, w.urdu, p.wrongs FROM $p p JOIN $w w ON w.id=p.word_id WHERE p.user_id=%d AND p.wrongs>0 AND p.status<3 ORDER BY p.wrongs DESC LIMIT 10", $uid ) );
	$week = $wpdb->get_results( $wpdb->prepare( "SELECT DATE(updated) d, COUNT(*) n FROM $p WHERE user_id=%d AND updated>=%s GROUP BY DATE(updated) ORDER BY d", $uid, epw_day_plus( -6 ) . ' 00:00:00' ) );
	return rest_ensure_response( array( 'tests' => $tests, 'hard' => $hard, 'week' => $week ) );
}

/* ---------- free sign-up and log-in ---------- */

function epw_too_many( $what, $max ) {
	$ip  = preg_replace( '/[^0-9a-f:.]/i', '', (string) ( $_SERVER['REMOTE_ADDR'] ?? '' ) );
	$key = 'epw_' . $what . '_' . md5( $ip );
	$n   = (int) get_transient( $key );
	if ( $n >= $max ) return true;
	set_transient( $key, $n + 1, HOUR_IN_SECONDS );
	return false;
}

function epw_rest_signup( WP_REST_Request $req ) {
	if ( '' !== (string) $req['website'] ) return new WP_Error( 'epw_bot', 'Please try again.', array( 'status' => 400 ) );
	if ( epw_too_many( 'signup', 8 ) ) return new WP_Error( 'epw_slow', 'Too many tries. Please wait an hour.', array( 'status' => 429 ) );
	$name  = sanitize_text_field( (string) $req['name'] );
	$email = sanitize_email( (string) $req['email'] );
	$pass  = (string) $req['password'];
	if ( mb_strlen( $name ) < 2 ) return new WP_Error( 'epw_name', 'Please write your name.', array( 'status' => 400 ) );
	if ( ! is_email( $email ) ) return new WP_Error( 'epw_email', 'Please write a correct email.', array( 'status' => 400 ) );
	if ( strlen( $pass ) < 6 ) return new WP_Error( 'epw_pass', 'Password must be at least 6 characters.', array( 'status' => 400 ) );
	$old = email_exists( $email );
	if ( $old && epw_unconfirmed( $old ) ) { // signed up before but never confirmed: take the new details and send a new link
		$c = get_user_meta( $old, 'epw_confirm', true );
		if ( is_array( $c ) && $c['sent'] > time() - MINUTE_IN_SECONDS ) return new WP_Error( 'epw_wait', 'We just sent a link to this email. Please look in your Inbox and in Spam, or try again after one minute.', array( 'status' => 429 ) );
		wp_update_user( array( 'ID' => $old, 'user_pass' => $pass, 'display_name' => $name, 'first_name' => $name ) );
		if ( ! epw_send_confirm( $old ) ) return new WP_Error( 'epw_mail', 'The email could not be sent. Please try again later or message us on WhatsApp.', array( 'status' => 500 ) );
		return rest_ensure_response( array( 'ok' => true, 'confirm' => true ) );
	}
	if ( $old ) return new WP_Error( 'epw_exists', 'This email already has an account. Please log in.', array( 'status' => 409 ) );
	$base = sanitize_user( strtolower( strtok( $email, '@' ) ), true ); $login = $base ? $base : 'player'; $i = 1;
	while ( username_exists( $login ) ) $login = $base . ( ++$i );
	$uid = wp_insert_user( array( 'user_login' => $login, 'user_email' => $email, 'user_pass' => $pass, 'display_name' => $name, 'first_name' => $name, 'role' => 'subscriber' ) );
	if ( is_wp_error( $uid ) ) return new WP_Error( 'epw_fail', 'Could not make the account. Please try again.', array( 'status' => 500 ) );
	update_user_meta( $uid, 'epg_player', time() ); // same list as the games players
	update_user_meta( $uid, 'epw_player', current_time( 'mysql' ) );
	if ( epw_send_confirm( $uid ) ) return rest_ensure_response( array( 'ok' => true, 'confirm' => true ) );
	// The website could not send email at all: do not lock the person out, open the account.
	delete_user_meta( $uid, 'epw_confirm' );
	wp_set_current_user( $uid );
	wp_set_auth_cookie( $uid, true );
	return rest_ensure_response( array( 'ok' => true ) );
}

function epw_rest_login( WP_REST_Request $req ) {
	if ( epw_too_many( 'login', 20 ) ) return new WP_Error( 'epw_slow', 'Too many tries. Please wait an hour.', array( 'status' => 429 ) );
	unset( $_SERVER['HTTP_REFERER'] ); // the portal sends failed log-ins back to the page they came from; this form needs an answer instead
	$u = wp_signon( array( 'user_login' => sanitize_text_field( (string) $req['email'] ), 'user_password' => (string) $req['password'], 'remember' => true ), is_ssl() );
	if ( is_wp_error( $u ) && 'epw_unconfirmed' === $u->get_error_code() ) return new WP_Error( 'epw_unconfirmed', $u->get_error_message(), array( 'status' => 403 ) );
	if ( is_wp_error( $u ) ) return new WP_Error( 'epw_login', 'Email or password is not correct.', array( 'status' => 401 ) );
	return rest_ensure_response( array( 'ok' => true ) );
}

/* ---------- admin ---------- */

function epw_rest_import( WP_REST_Request $req ) {
	$words = $req['words'];
	if ( ! is_array( $words ) || ! $words || count( $words ) > 1000 ) return new WP_Error( 'epw_import', 'Send words: a list of 1 to 1000 words.', array( 'status' => 400 ) );
	list( $a, $u, $s ) = epw_import( $words );
	return rest_ensure_response( array( 'added' => $a, 'updated' => $u, 'skipped' => $s, 'counts' => epw_counts() ) );
}

/** For checks: which words a batch / pack / station has (admins). */
function epw_rest_words_admin( WP_REST_Request $req ) {
	global $wpdb; $t = epw_t( 'words' );
	if ( $req['batch'] ) $rows = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM $t WHERE track='adult' AND batch=%d", absint( $req['batch'] ) ) );
	elseif ( $req['station'] ) $rows = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM $t WHERE track='kids' AND station=%s", sanitize_key( $req['station'] ) ) );
	elseif ( $req['pack'] ) $rows = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM $t WHERE packs LIKE %s", '%,' . $wpdb->esc_like( sanitize_key( $req['pack'] ) ) . ',%' ) );
	else return rest_ensure_response( array( 'counts' => epw_counts(), 'max_batch' => epw_max_batch() ) );
	return rest_ensure_response( $rows );
}
