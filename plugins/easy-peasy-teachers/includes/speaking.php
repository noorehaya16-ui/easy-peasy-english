<?php
/** The speaking test: three random questions, one at a time, answered on camera. No one from the team is needed. */
if ( ! defined( 'ABSPATH' ) ) exit;

/** One question comes from each group, so every test has a warm-up, a word and a classroom problem. */
function epta_speaking_questions() {
	return array(
		array(
			'a1' => 'Tell us about a teacher you still remember. What made that teacher special?',
			'a2' => 'Describe your city to someone who has never visited Pakistan.',
			'a3' => 'What do you enjoy most about teaching, or what do you think you will enjoy?',
			'a4' => 'Tell us about something new you learned this year. How did you learn it?',
			'a5' => 'How do children learn a new language best? Give us your opinion and one example.',
			'a6' => 'Is it better to learn English online or in a classroom? Tell us why.',
			'a7' => 'Describe a normal day in your life, from morning to night.',
			'a8' => 'Tell us about a time when you helped someone. What happened?',
			'a9' => 'Which book, story or film do you like, and what is it about?',
			'a10' => 'What should a student do every day to speak better English?',
		),
		array(
			'b1' => 'Explain the word "borrow" to a seven-year-old child. Give two examples.',
			'b2' => 'Explain the word "careful" to a seven-year-old child. Give two examples.',
			'b3' => 'Explain the word "neighbour" to a seven-year-old child. Give two examples.',
			'b4' => 'Explain the word "promise" to a seven-year-old child. Give two examples.',
			'b5' => 'Explain the difference between "big" and "tall" to a beginner.',
			'b6' => 'Explain the difference between "listen" and "hear" to a beginner.',
			'b7' => 'Explain the difference between "since" and "for" to a teenager. Give examples.',
			'b8' => 'Explain when we use "a" and when we use "an". Give examples.',
			'b9' => 'Teach the sounds in "ship" and "sheep". How would you help a student hear the difference?',
			'b10' => 'Teach the word "because" to a beginner. Use it in two sentences.',
		),
		array(
			'c1' => 'A student says, "Yesterday I go to market." How do you help the student kindly? Speak as if the student is in front of you.',
			'c2' => 'A child does not want to turn on the camera or speak. What do you say to the child?',
			'c3' => 'Two students in your group talk all the time, and the others are quiet. What do you do?',
			'c4' => 'A parent says, "My child is not learning anything." What do you answer?',
			'c5' => 'A student gives a wrong answer and feels sad. What do you say to the student?',
			'c6' => 'Your internet stops in the middle of a class and comes back after five minutes. What do you say and do?',
			'c7' => 'A student answers every question in Urdu. How do you help the student speak English?',
			'c8' => 'Greet a new group of children and start your first class. Speak as if they are in front of you.',
			'c9' => 'A student has not done the homework for two weeks. What do you say to the student?',
			'c10' => 'A student says, "She don\'t like apples." Correct the student kindly and give one more example.',
		),
	);
}
function epta_speaking_text( $q ) {
	foreach ( epta_speaking_questions() as $g ) if ( isset( $g[ $q ] ) ) return $g[ $q ];
	return '';
}
function epta_speaking_secs() { return 90; }
function epta_speaking_done( $a ) { return ! empty( $a->test['done'] ); }
/** Can this person take the test now? */
function epta_speaking_open( $a ) {
	if ( epta_speaking_done( $a ) ) return false;
	return 'speaking' === $a->status || ( epta_opt( 'speaking' ) && in_array( $a->status, array( 'new', 'review', 'info', 'waiting' ), true ) );
}
/** Number of the question that comes next: 0, 1, 2, or 3 when all are answered. */
function epta_speaking_at( $a ) {
	for ( $i = 0; $i < 3; $i++ ) if ( empty( $a->test['s'][ $i ]['f'] ) ) return $i;
	return 3;
}

/** Shows the next question. Opening it again gives another question, so nobody can prepare the answer. */
function epta_rest_test_next( $req ) {
	$a = epta_rest_app( $req );
	if ( is_wp_error( $a ) ) return $a;
	if ( ! epta_lock( 'test' . $a->id ) ) return epta_err( 'Please try again.', 409 );
	$r = epta_test_next_locked( epta_get( $a->id ) );
	epta_unlock( 'test' . $a->id );
	return $r;
}
function epta_test_next_locked( $a ) {
	if ( ! epta_speaking_open( $a ) ) return epta_err( 'This step has changed. Please refresh the page.', 409 );
	$t = $a->test; $i = epta_speaking_at( $a );
	$n = (int) ( $t['s'][ $i ]['n'] ?? 0 );
	if ( $n >= 4 ) return epta_err( 'This question was opened too many times. Please message us on WhatsApp, and we will open the test for you again.', 429 );
	$used = isset( $t['s'][ $i ]['q'] ) ? array( $t['s'][ $i ]['q'] ) : array();
	$left = array_values( array_diff( array_keys( epta_speaking_questions()[ $i ] ), $used ) );
	$q    = $left[ random_int( 0, count( $left ) - 1 ) ];
	$t['s'][ $i ] = array( 'q' => $q, 'n' => $n + 1, 'at' => time() );
	if ( ! epta_update( $a->id, array( 'test' => $t ) ) ) return epta_err( 'We could not save this. Please try again.', 500 );
	return array( 'i' => $i + 1, 'q' => $q, 'text' => epta_speaking_text( $q ), 'secs' => epta_speaking_secs() );
}

/** A piece of one recorded answer. */
function epta_rest_test_file( $req ) {
	global $wpdb;
	$a = epta_rest_app( $req );
	if ( is_wp_error( $a ) ) return $a;
	if ( 'speak' !== (string) $req['kind'] ) return epta_err( 'This file cannot be added here.' );
	$key = hash( 'sha256', 'app' . $a->id . '|' . (string) $req['uid'] );
	$old = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epta_table( 'files' ) . ' WHERE uid = %s', $key ) );
	$i   = epta_speaking_at( $a );
	if ( $old ) foreach ( (array) ( $a->test['s'] ?? array() ) as $s ) if ( (int) ( $s['f'] ?? 0 ) === (int) $old->id ) return array( 'file' => epta_file_public( $old ), 'left' => 3 - $i ); // the last answer got lost on the way
	if ( ! epta_speaking_open( $a ) || $i > 2 || (string) $req['q'] !== (string) ( $a->test['s'][ $i ]['q'] ?? '' ) ) return epta_err( 'This question was opened in another window. Please refresh the page.', 409 );
	$r = epta_take_chunk( array( 'app' => $a ), $req );
	if ( is_wp_error( $r ) || empty( $r['file'] ) ) return $r;

	if ( ! epta_lock( 'test' . $a->id ) ) return epta_err( 'Please try again.', 409, 'again' );
	$a = epta_get( $a->id ); $t = $a->test; $ok = false;
	if ( (string) $req['q'] === (string) ( $t['s'][ $i ]['q'] ?? '' ) && ( empty( $t['s'][ $i ]['f'] ) || (int) $t['s'][ $i ]['f'] === $r['file']['id'] ) ) {
		$first = empty( $t['s'][ $i ]['f'] );
		$t['s'][ $i ]['f'] = $r['file']['id'];
		$set = array();
		if ( 2 === $i ) {
			$t['done'] = time(); $set['seen'] = 0;
			if ( 'speaking' === $a->status ) { $set['status'] = 'review'; $set['msg'] = ''; }
		}
		$set['test'] = $t;
		$ok = epta_update( $a->id, $set );
	}
	epta_unlock( 'test' . $a->id );
	if ( ! $ok ) return epta_err( 'We could not save this answer. Please refresh the page.', 409 );
	if ( 2 === $i && $first ) {
		epta_log( $a->id, 'applicant', 'Finished the speaking test.' );
		epta_team_mail( $a, 'Speaking Test Finished: ' . $a->name, 'Speaking Test Finished', $a->name . ' has answered the three questions of the speaking test. You can watch the videos in the application.' );
	}
	$r['left'] = 2 - $i;
	return $r;
}

/** Starts the test from zero (the team asked for it). */
function epta_speaking_reset( $a ) {
	foreach ( epta_files_of( $a->id ) as $f ) if ( 'speak' === $f->kind ) epta_delete_file( $f );
}

/** One reminder, a day after the application, for people who have not taken the test. */
add_action( 'epta_hourly', function () {
	global $wpdb;
	if ( ! epta_opt( 'speaking' ) ) return;
	$now = time();
	foreach ( $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . epta_table( 'apps' ) . " WHERE status = 'new' AND created BETWEEN %d AND %d LIMIT 200", $now - 3 * DAY_IN_SECONDS, $now - DAY_IN_SECONDS ) ) as $id ) {
		$a = epta_get( $id );
		if ( ! $a || ! epta_speaking_open( $a ) || ! empty( $a->test['rem'] ) ) continue;
		$t = $a->test; $t['rem'] = $now;
		epta_update( $id, array( 'test' => $t ) );
		epta_mail( $a->email, 'Please Take Your Speaking Test', 'Your Speaking Test Is Waiting', 'Assalam o Alaikum ' . epta_first( $a ) . ",\n\nWe have your application, but you have not finished the speaking test yet. It takes about 5 minutes. You will get three questions and answer them on camera.", 'Take My Speaking Test', epta_status_url( $a ), epta_opt( 'email' ), $a->id );
	}
}, 20 );

/** The test on the applicant's private page. */
function epta_speaking_html( $a ) {
	if ( epta_speaking_done( $a ) && in_array( $a->status, array( 'new', 'review', 'info', 'waiting' ), true ) ) return '<section class="card"><h2>Speaking Test</h2><p>You have finished your speaking test. Our team will watch your answers.</p></section>';
	if ( ! epta_speaking_open( $a ) ) return '';
	$i = epta_speaking_at( $a );
	return '<section class="card" id="test" data-at="' . $i . '"><h2>' . ( $i ? 'Continue Your Speaking Test' : 'Take Your Speaking Test' ) . '</h2><div id="tintro"><p>' . ( $i ? esc_html( $i . ' of 3 answers are saved. You can go on from question ' . ( $i + 1 ) . '.' ) : 'You will get three questions, one at a time. You answer each one on camera. It takes about 5 minutes.' ) . '</p>'
		. '<ul class="need tl"><li>' . epta_icon( 'check' ) . 'Sit in a quiet, bright place and use your headphones.</li><li>' . epta_icon( 'check' ) . 'The recording starts as soon as you see the question. Take a few seconds to think, and then speak.</li><li>' . epta_icon( 'check' ) . 'You have up to 90 seconds for each answer, and you can record it only once.</li><li>' . epta_icon( 'check' ) . 'Please do not read from a paper or a screen.</li></ul><p>If your internet or electricity stops, open this page again. Your saved answers stay, and you get a new question.</p></div>'
		. '<p class="tq" id="tnum" role="status" hidden></p><p class="tq big" id="tq" tabindex="-1" hidden></p><div class="cam" id="tcam" hidden><video id="cam" playsinline muted></video><span id="clock" hidden>1:30</span></div><progress id="tp" max="1" value="0" aria-label="Sending Your Answer" hidden></progress><p class="err" id="terr" role="alert" hidden></p>'
		. '<div class="camb left"><button type="button" class="btn" id="topen">Check My Camera</button><button type="button" class="btn rec" id="tgo" hidden>Show Question ' . ( $i + 1 ) . '</button><button type="button" class="btn rec" id="tend" hidden>Finish My Answer</button><button type="button" class="btn" id="tagain" hidden>Send Again</button></div></section>';
}
