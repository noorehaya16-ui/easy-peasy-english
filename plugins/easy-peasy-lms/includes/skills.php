<?php
/**
 * Skills report: Vocabulary, Grammar, Speaking, Listening, Reading, Writing (+ Phonics for little ones).
 * Marks come from three places and update by themselves:
 *  1. Games and quizzes the student finishes (best score of each, mapped to a skill),
 *  2. Teacher marks given in the class report (each class, per skill, out of 10),
 *  3. Homework grades (written homework = Writing, video homework = Speaking).
 * Every level (age) has its own skills, weights and grade names.
 */
defined( 'ABSPATH' ) || exit;

function epe_skill_names() {
	return array(
		'vocabulary' => array( 'Vocabulary', 'words' ),
		'grammar'    => array( 'Grammar', 'learn' ),
		'speaking'   => array( 'Speaking', 'speak' ),
		'listening'  => array( 'Listening', 'listen' ),
		'reading'    => array( 'Reading', 'story' ),
		'writing'    => array( 'Writing', 'edit' ),
		'phonics'    => array( 'Phonics', 'sound' ),
	);
}

/** Which skills each level is marked on, what they mean at that age, and the grade names. */
function epe_level_skills( $level ) {
	$kids_small = array( 'Super Star', 'Great', 'Good', 'Growing' );
	$kids       = array( 'Excellent', 'Very good', 'Good', 'Keep practising' );
	$adults     = array( 'Excellent', 'Good', 'Satisfactory', 'Needs work' );
	$map = array(
		'pre-a1'   => array( 'grades' => $kids_small, 'skills' => array(
			'vocabulary' => 'Knows and says the words of each unit',
			'listening'  => 'Understands simple words and instructions',
			'speaking'   => 'Says words and short sentences clearly',
			'phonics'    => 'Knows letter sounds and first sounds',
		) ),
		'phonics'  => array( 'grades' => $kids_small, 'skills' => array(
			'phonics'    => 'Knows the 42 sounds',
			'reading'    => 'Blends sounds to read words',
			'listening'  => 'Hears the sound in a word',
			'writing'    => 'Forms and writes the letters',
		) ),
		'a1'       => array( 'grades' => $kids, 'skills' => array(
			'vocabulary' => 'Everyday words and topics',
			'grammar'    => 'Simple sentences, is / are, can, have got',
			'reading'    => 'Reads short texts and stories',
			'writing'    => 'Writes words and simple sentences',
			'listening'  => 'Understands short talks and stories',
			'speaking'   => 'Answers questions, talks about self',
		) ),
		'a2'       => array( 'grades' => $kids, 'skills' => array(
			'vocabulary' => 'Wider topic vocabulary',
			'grammar'    => 'Past, future, comparatives, questions',
			'reading'    => 'Understands longer stories and texts',
			'writing'    => 'Writes short paragraphs and messages',
			'listening'  => 'Follows conversations and instructions',
			'speaking'   => 'Talks, describes and gives opinions',
		) ),
	);
	$adult = array( 'grades' => $adults, 'skills' => array(
		'speaking'   => 'Fluency, pronunciation and confidence',
		'listening'  => 'Understands real conversations',
		'vocabulary' => 'Useful words and phrases',
		'grammar'    => 'Accurate sentences',
		'reading'    => 'Understands texts, emails and articles',
		'writing'    => 'Messages, emails and paragraphs',
	) );
	return isset( $map[ $level ] ) ? $map[ $level ] : $adult;
}

/** Grade name for a score. */
function epe_skill_grade( $pct, $grades ) {
	return $pct >= 85 ? $grades[0] : ( $pct >= 70 ? $grades[1] : ( $pct >= 50 ? $grades[2] : $grades[3] ) );
}

/** Skill of a lesson game / activity. */
function epe_game_skill( $game_type, $lesson ) {
	$t = strtolower( $lesson->topic . ' ' . $lesson->title );
	$by_topic = array( 'grammar' => 'grammar', 'reading' => 'reading', 'writing' => 'writing', 'listening' => 'listening', 'speaking' => 'speaking', 'pronunciation' => 'speaking', 'conversation' => 'speaking', 'vocabulary' => 'vocabulary', 'phonics' => 'phonics' );
	switch ( $game_type ) {
		case 'flashcards':
		case 'memory_match':
		case 'listen_and_tap':
		case 'match':            return 'vocabulary';
		case 'first_sound_match':
		case 'sound_pick':
		case 'picture_sound':
		case 'sound_show':       return 'phonics';
		case 'blend_it':         return 'phonics' === $lesson->level ? 'reading' : 'phonics';
		case 'trace':
		case 'spell':            return 'writing';
		case 'sentence_builder': return 'grammar';
		case 'reading_quiz':     return 'reading';
		case 'story_order':      return 'listening';
		case 'speak_and_record': return 'speaking';
		case 'listening':        return 'listening';
	}
	foreach ( $by_topic as $k => $s ) if ( false !== strpos( $t, $k ) ) return $s; // quizzes: by the lesson's unit
	return 'quiz' === $game_type ? 'grammar' : 'vocabulary';
}

/** A homework grade like "9/10", "85%", "A", "3 stars" → 0–100 (or null). */
function epe_grade_to_pct( $g ) {
	$g = trim( wp_strip_all_tags( (string) $g ) );
	if ( '' === $g ) return null;
	if ( preg_match( '/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/', $g, $m ) && $m[2] > 0 ) return (int) round( min( 100, 100 * $m[1] / $m[2] ) );
	if ( preg_match( '/(\d+(?:\.\d+)?)\s*%/', $g, $m ) ) return (int) min( 100, round( $m[1] ) );
	if ( preg_match( '/(\d)\s*stars?/i', $g, $m ) ) return (int) round( 100 * min( 3, $m[1] ) / 3 );
	$stars = preg_match_all( '/\x{2B50}|\x{2605}/u', $g );
	if ( $stars ) return (int) round( 100 * min( 3, $stars ) / 3 );
	$letters = array( 'A+' => 98, 'A' => 90, 'A-' => 85, 'B+' => 80, 'B' => 75, 'B-' => 70, 'C+' => 65, 'C' => 60, 'D' => 50, 'E' => 40, 'F' => 30 );
	$u = strtoupper( $g );
	return isset( $letters[ $u ] ) ? $letters[ $u ] : null;
}

/** All evidence for a student: [skill => list of [pct, source, label, date]]. */
function epe_skill_evidence( $sid, $from = '', $to = '' ) {
	global $wpdb;
	$in = function ( $d ) use ( $from, $to ) { if ( ! $from ) return true; $d = substr( (string) $d, 0, 10 ); return $d >= $from && $d <= $to; };
	$ev = array();
	$add = function ( $skill, $pct, $src, $label, $date ) use ( &$ev ) { $ev[ $skill ][] = array( 'pct' => (int) $pct, 'src' => $src, 'label' => $label, 'date' => $date ); };

	// 1. Games and quizzes — best try of each.
	$best = array();
	$rows = $wpdb->get_results( $wpdb->prepare(
		'SELECT a.lesson_id, a.score, a.total, a.answers, a.created_at, l.title, l.kind, l.level, l.topic, l.games FROM ' . epe_table( 'attempts' ) . ' a JOIN ' . epe_table( 'lessons' ) . ' l ON l.id = a.lesson_id WHERE a.student_id = %d AND a.total > 0', $sid ) );
	foreach ( $rows as $r ) {
		if ( ! $in( $r->created_at ) ) continue;
		if ( preg_match( '/^game:(\d+):?(\w*)/', (string) $r->answers, $m ) ) { $type = $m[2]; $key = $r->lesson_id . ':' . $m[1]; }
		elseif ( 'game' === $r->kind ) { $type = 'spell' === $r->answers ? 'spell' : 'match'; $key = $r->lesson_id . ':' . $type; }
		else { $type = 'listening' === $r->kind ? 'listening' : 'quiz'; $key = $r->lesson_id . ':q'; }
		$p = 100 * $r->score / $r->total;
		if ( ! isset( $best[ $key ] ) || $p > $best[ $key ]['pct'] ) $best[ $key ] = array( 'pct' => $p, 'skill' => epe_game_skill( $type, $r ), 'label' => $r->title, 'date' => $r->created_at );
	}
	foreach ( $best as $b ) $add( $b['skill'], round( $b['pct'] ), 'game', $b['label'], $b['date'] );

	// 2. Teacher marks from the class report (out of 10, stored as %).
	foreach ( $wpdb->get_results( $wpdb->prepare( 'SELECT skill, score, class_date FROM ' . epe_table( 'marks' ) . ' WHERE student_id = %d', $sid ) ) as $r ) {
		if ( ! $in( $r->class_date ) ) continue;
		$add( $r->skill, $r->score, 'teacher', 'Class ' . epe_fmt_date( $r->class_date ), $r->class_date );
	}

	// 3. Homework grades.
	foreach ( epe_student_homework( $sid ) as $hw ) {
		if ( ! $hw->sub_id || 'reviewed' !== $hw->sub_status || ! $in( $hw->reviewed_at ) ) continue;
		if ( 'games' === $hw->hw_type ) continue; // the games themselves are counted already
		$p = epe_grade_to_pct( $hw->grade );
		if ( null === $p ) continue;
		$add( in_array( $hw->hw_type, array( 'video', 'audio' ), true ) ? 'speaking' : 'writing', $p, 'homework', $hw->title, $hw->reviewed_at );
	}
	return $ev;
}

/** Skill scores: [skill => [pct|null, count, games, teacher, homework]]. Teacher and homework marks count double. */
function epe_skill_scores( $sid, $level ) {
	$ev  = epe_skill_evidence( $sid );
	$out = array();
	foreach ( epe_level_skills( $level )['skills'] as $k => $desc ) {
		$sum = 0; $w = 0; $c = array( 'game' => 0, 'teacher' => 0, 'homework' => 0 );
		foreach ( isset( $ev[ $k ] ) ? $ev[ $k ] : array() as $e ) {
			$wt = 'game' === $e['src'] ? 1 : 2;
			$sum += $wt * $e['pct']; $w += $wt; $c[ $e['src'] ]++;
		}
		$out[ $k ] = array( 'pct' => $w ? (int) round( $sum / $w ) : null, 'n' => array_sum( $c ), 'c' => $c, 'desc' => $desc );
	}
	return $out;
}

/** The skills report card (student, parent, staff). */
function epe_skills_report_html( $sid ) {
	$level  = (string) get_user_meta( $sid, 'epe_level', true );
	$cfg    = epe_level_skills( $level );
	$scores = epe_skill_scores( $sid, $level );
	$names  = epe_skill_names();
	$have   = array_filter( $scores, function ( $s ) { return null !== $s['pct']; } );
	$overall = $have ? (int) round( array_sum( wp_list_pluck( $have, 'pct' ) ) / count( $have ) ) : null;

	$h  = '<section class="epe-skills">';
	$h .= '<div class="epe-skills-head"><div><p class="epe-kicker">Skills report · ' . esc_html( epe_level_label( $level ) ) . '</p><h3>How ' . esc_html( epe_name( $sid ) ) . ' is doing in each skill</h3>'
		. '<p class="epe-muted">Marks update by themselves after every game and quiz, every class report and every checked homework.</p></div>'
		. ( null !== $overall ? '<div class="epe-skills-overall" style="--p:' . $overall . '"><strong>' . $overall . '%</strong><span>' . esc_html( epe_skill_grade( $overall, $cfg['grades'] ) ) . '</span></div>' : '' ) . '</div>';
	$h .= '<div class="epe-skill-grid">';
	foreach ( $scores as $k => $s ) {
		$p   = $s['pct'];
		$cls = null === $p ? 'is-none' : ( $p >= 85 ? 'is-a' : ( $p >= 70 ? 'is-b' : ( $p >= 50 ? 'is-c' : 'is-d' ) ) );
		$src = array();
		if ( $s['c']['game'] ) $src[] = $s['c']['game'] . ' game' . ( 1 === $s['c']['game'] ? '' : 's' ) . '/quiz' . ( 1 === $s['c']['game'] ? '' : 'zes' );
		if ( $s['c']['teacher'] ) $src[] = $s['c']['teacher'] . ' teacher mark' . ( 1 === $s['c']['teacher'] ? '' : 's' );
		if ( $s['c']['homework'] ) $src[] = $s['c']['homework'] . ' homework';
		$h .= '<div class="epe-skill ' . $cls . '"><div class="epe-skill-top"><span class="epe-skill-ico">' . epe_icon( $names[ $k ][1], 20 ) . '</span><strong>' . esc_html( $names[ $k ][0] ) . '</strong>'
			. '<b>' . ( null === $p ? '—' : $p . '%' ) . '</b></div>'
			. '<span class="epe-skill-bar"><span style="width:' . (int) $p . '%"></span></span>'
			. '<p class="epe-skill-grade">' . ( null === $p ? 'Not marked yet' : esc_html( epe_skill_grade( $p, $cfg['grades'] ) ) ) . '</p>'
			. '<small class="epe-muted">' . esc_html( $s['desc'] ) . ( $src ? ' · from ' . implode( ', ', $src ) : '' ) . '</small></div>';
	}
	$h .= '</div><p class="epe-muted epe-skills-note">Grades: ' . esc_html( $cfg['grades'][0] ) . ' 85%+ · ' . esc_html( $cfg['grades'][1] ) . ' 70%+ · ' . esc_html( $cfg['grades'][2] ) . ' 50%+ · ' . esc_html( $cfg['grades'][3] ) . ' below 50%. Teacher and homework marks count double.</p>';
	return $h . '</section>';
}

/**
 * Learning report: reads the games a student played and pulls out WHAT they learned —
 * the words, sounds and sentences inside those games — with "learned" (60%+) or "still practising".
 */
function epe_learning_extract( $sid, $from = '', $to = '' ) {
	global $wpdb;
	$range = '';
	if ( $from && $to ) $range = $wpdb->prepare( ' AND a.created_at >= %s AND a.created_at <= %s', $from . ' 00:00:00', $to . ' 23:59:59' );
	$rows = $wpdb->get_results( $wpdb->prepare(
		'SELECT a.lesson_id, MAX(a.score/a.total) best, MAX(a.created_at) last, COUNT(*) tries FROM ' . epe_table( 'attempts' ) . ' a WHERE a.student_id = %d AND a.total > 0' . $range . ' GROUP BY a.lesson_id', $sid ) );
	$out = array( 'words' => array(), 'practise_words' => array(), 'sounds' => array(), 'sentences' => array(), 'lessons' => array(), 'practise' => array(), 'week_games' => 0, 'week_words' => 0, 'units' => array() );
	$week = gmdate( 'Y-m-d H:i:s', strtotime( epe_now() . ' -7 days' ) );
	$out['week_games'] = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . epe_table( 'attempts' ) . ' WHERE student_id = %d AND total > 0 AND created_at >= %s', $sid, $week ) );
	foreach ( $rows as $r ) {
		$l = epe_get_lesson( $r->lesson_id );
		if ( ! $l ) continue;
		$ok    = $r->best >= EPE_PASS;
		$words = array(); $sounds = array(); $sents = array();
		foreach ( (array) json_decode( (string) $l->words, true ) as $w ) if ( ! empty( $w['word'] ) ) $words[] = $w['word'];
		foreach ( (array) json_decode( (string) $l->games, true ) as $g ) {
			foreach ( array( 'cards', 'pairs' ) as $f ) foreach ( isset( $g[ $f ] ) ? (array) $g[ $f ] : array() as $c ) if ( ! empty( $c['word'] ) && ! empty( $c['say'] ) ) $words[] = $c['say']; elseif ( ! empty( $c['word'] ) && 'pairs' !== $f ) $words[] = $c['word'];
			if ( ! empty( $g['sound'] ) ) $sounds[] = $g['sound'];
			if ( 'sentence_builder' === ( isset( $g['game_type'] ) ? $g['game_type'] : '' ) ) foreach ( (array) $g['sentences'] as $s ) if ( ! empty( $s['audio_text'] ) ) $sents[] = $s['audio_text'];
		}
		if ( 'game' === $l->kind ) {
			$gt = epe_game_type( $l->activity );
			if ( '' === $gt ) foreach ( epe_parse_words( $l->activity ) as $w ) $words[] = $w['w'];
			elseif ( 'race' === $gt ) foreach ( epe_parse_typed_game( $l->activity )['items'] as $w ) $words[] = $w['w'];
		}
		$words = array_unique( array_map( 'strtolower', array_filter( array_map( 'trim', $words ) ) ) );
		if ( $ok ) {
			foreach ( $words as $w ) $out['words'][ $w ] = 1;
			foreach ( $sounds as $s ) $out['sounds'][ preg_replace( '/\d+$/', '', $s ) ] = 1;
			foreach ( array_slice( $sents, 0, 3 ) as $s ) $out['sentences'][ $s ] = 1;
			$out['lessons'][] = $l->title;
			if ( $l->topic ) $out['units'][ $l->topic ] = 1;
			if ( $r->last >= $week ) $out['week_words'] += count( $words );
		} else {
			foreach ( $words as $w ) $out['practise_words'][ $w ] = 1;
			$out['practise'][] = array( 'id' => (int) $l->id, 'title' => $l->title, 'pct' => (int) round( 100 * $r->best ) );
		}
	}
	foreach ( array_keys( $out['words'] ) as $w ) unset( $out['practise_words'][ $w ] );
	return $out;
}

function epe_learning_report_html( $sid ) {
	$x      = epe_learning_extract( $sid );
	$level  = (string) get_user_meta( $sid, 'epe_level', true );
	$scores = array_filter( epe_skill_scores( $sid, $level ), function ( $s ) { return null !== $s['pct']; } );
	$names  = epe_skill_names();
	$name   = epe_name( $sid );
	$first  = strtok( $name, ' ' );

	// Short summary written from the data.
	$bits = array();
	if ( $x['words'] ) $bits[] = 'has learned <strong>' . count( $x['words'] ) . ' words</strong>' . ( $x['sounds'] ? ' and <strong>' . count( $x['sounds'] ) . ' sound' . ( 1 === count( $x['sounds'] ) ? '' : 's' ) . '</strong>' : '' ) . ' through games';
	if ( $x['week_games'] ) $bits[] = 'played <strong>' . (int) $x['week_games'] . ' games</strong> in the last 7 days';
	if ( $scores ) {
		uasort( $scores, function ( $a, $b ) { return $b['pct'] - $a['pct']; } );
		$top = key( $scores ); $low = array_key_last( $scores );
		$bits[] = 'is strongest in <strong>' . esc_html( $names[ $top ][0] ) . '</strong> (' . (int) $scores[ $top ]['pct'] . '%)';
		if ( $low !== $top && $scores[ $low ]['pct'] < 70 ) $bits[] = 'should practise <strong>' . esc_html( $names[ $low ][0] ) . '</strong> more (' . (int) $scores[ $low ]['pct'] . '%)';
	}
	$h  = '<section class="epe-learn"><p class="epe-kicker">Learning report · made from the games</p><h3>What ' . esc_html( $first ) . ' has learned</h3>';
	$h .= $bits ? '<p class="epe-learn-sum">' . esc_html( $first ) . ' ' . implode( ', ', $bits ) . '.</p>'
		: '<p class="epe-muted">No games played yet. As soon as ' . esc_html( $first ) . ' plays the lesson games, this report fills itself.</p>';

	$chips = function ( $list, $cls, $max = 60 ) {
		$list = array_keys( $list );
		$more = count( $list ) - $max;
		$h = '<div class="epe-chips-list">';
		foreach ( array_slice( $list, 0, $max ) as $w ) $h .= '<span class="epe-wchip ' . $cls . '">' . esc_html( $w ) . '</span>';
		return $h . ( $more > 0 ? '<span class="epe-wchip is-more">+' . $more . ' more</span>' : '' ) . '</div>';
	};
	if ( $x['words'] ) $h .= '<h4>' . epe_icon( 'words', 18 ) . ' Words learned <small>(' . count( $x['words'] ) . ')</small></h4>' . $chips( $x['words'], 'is-ok' );
	if ( $x['sounds'] ) $h .= '<h4>' . epe_icon( 'sound', 18 ) . ' Sounds learned <small>(' . count( $x['sounds'] ) . ')</small></h4>' . $chips( $x['sounds'], 'is-sound' );
	if ( $x['sentences'] ) $h .= '<h4>' . epe_icon( 'dialogue', 18 ) . ' Sentences built</h4>' . $chips( $x['sentences'], 'is-sent', 12 );
	if ( $x['units'] ) $h .= '<h4>' . epe_icon( 'lesson', 18 ) . ' Units practised</h4>' . $chips( $x['units'], 'is-unit', 30 );
	if ( $x['practise'] ) {
		$h .= '<h4>' . epe_icon( 'refresh', 18 ) . ' Still practising</h4><ul class="epe-learn-todo">';
		foreach ( array_slice( $x['practise'], 0, 8 ) as $p ) $h .= '<li><a href="' . esc_url( epe_tab_url( 'lessons', array( 'lesson' => $p['id'] ) ) ) . '">' . esc_html( $p['title'] ) . '</a> <span class="epe-sc-tag is-retry">' . (int) $p['pct'] . '%</span></li>';
		$h .= '</ul>';
		if ( $x['practise_words'] ) $h .= '<p class="epe-muted">Words to practise at home:</p>' . $chips( $x['practise_words'], 'is-todo', 24 );
	}
	return $h . '</section>';
}
