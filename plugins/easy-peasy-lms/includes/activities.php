<?php
/**
 * Quizzes, listening activities and learning games.
 * They are library items (lessons with kind = quiz | listening | game), so they are
 * released, dated and "day 1"-filtered exactly like lessons.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_lesson_kinds() {
	return array(
		'lesson'    => '📖 Lesson',
		'quiz'      => '📝 Quiz',
		'listening' => '🎧 Listening',
		'game'      => '🎮 Game',
	);
}

function epe_kind_icon( $kind ) {
	$k = epe_lesson_kinds();
	return isset( $k[ $kind ] ) ? strtok( $k[ $kind ], ' ' ) : '📖';
}

function epe_is_activity( $l ) {
	return $l && in_array( isset( $l->kind ) ? $l->kind : 'lesson', array( 'quiz', 'listening', 'game' ), true );
}

/* ---------- Parsing ---------- */

/**
 * Quiz text format (one blank line between questions):
 *   What colour is the sky?
 *   * blue          ← correct choice
 *   - red           ← wrong choice
 *
 *   I ___ a student. = am           ← fill in the blank (several answers: am / 'm)
 */
function epe_parse_quiz( $text ) {
	$out    = array();
	$blocks = preg_split( "/\n\s*\n/", str_replace( "\r", '', trim( (string) $text ) ) );
	foreach ( $blocks as $b ) {
		$lines = array_values( array_filter( array_map( 'trim', explode( "\n", $b ) ), 'strlen' ) );
		if ( ! $lines ) continue;
		$q    = array_shift( $lines );
		$opts = array();
		$ok   = array();
		foreach ( $lines as $ln ) {
			if ( preg_match( '/^([*\-+])\s*(.+)$/u', $ln, $m ) ) {
				$opts[] = $m[2];
				if ( '-' !== $m[1] ) $ok[] = count( $opts ) - 1;
			} else {
				$q .= ' ' . $ln;
			}
		}
		if ( $opts ) {
			if ( ! $ok ) continue; // no correct answer marked
			$out[] = array( 'type' => 'mcq', 'q' => $q, 'options' => $opts, 'answer' => $ok );
		} elseif ( false !== strpos( $q, '=' ) ) {
			$pos  = strrpos( $q, '=' );
			$ans  = array_values( array_filter( array_map( 'trim', explode( '/', substr( $q, $pos + 1 ) ) ), 'strlen' ) );
			$q    = trim( substr( $q, 0, $pos ) );
			if ( $ans && $q ) $out[] = array( 'type' => 'fill', 'q' => $q, 'answer' => $ans );
		}
	}
	return $out;
}

/** Game word list: one "word = meaning" per line (meaning can be an emoji, Urdu or a short clue). */
function epe_parse_words( $text ) {
	$out = array();
	foreach ( explode( "\n", str_replace( "\r", '', (string) $text ) ) as $ln ) {
		if ( false === strpos( $ln, '=' ) ) continue;
		list( $w, $m ) = array_map( 'trim', explode( '=', $ln, 2 ) );
		if ( '' !== $w && '' !== $m ) $out[] = array( 'w' => $w, 'm' => $m );
	}
	return array_slice( $out, 0, 30 );
}

function epe_norm_answer( $s ) {
	$s = mb_strtolower( trim( preg_replace( '/\s+/u', ' ', (string) $s ) ) );
	$s = str_replace( array( '’', '‘' ), "'", $s );
	return rtrim( $s, " .!?," );
}

/** Stable shuffle of choice indexes so a student always sees the same order for one quiz. */
function epe_choice_order( $lesson_id, $qi, $n ) {
	$idx = range( 0, $n - 1 );
	usort( $idx, function ( $a, $b ) use ( $lesson_id, $qi ) {
		return strcmp( md5( $lesson_id . '-' . $qi . '-' . $a ), md5( $lesson_id . '-' . $qi . '-' . $b ) );
	} );
	return $idx;
}

/* ---------- Attempts ---------- */

function epe_attempts( $lesson_id, $sid ) {
	global $wpdb;
	return $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'attempts' ) . ' WHERE lesson_id = %d AND student_id = %d ORDER BY id DESC', $lesson_id, $sid ) );
}

function epe_score_text( $a ) {
	return $a->total ? (int) $a->score . '/' . (int) $a->total . ' (' . round( 100 * $a->score / $a->total ) . '%)' : '—';
}

function epe_score_stars( $score, $total ) {
	if ( ! $total ) return '';
	$p = $score / $total;
	return $p >= 0.9 ? '⭐⭐⭐' : ( $p >= 0.6 ? '⭐⭐' : '⭐' );
}

/* ---------- Student: take an activity ---------- */

function epe_activity_student( $l, $sid ) {
	if ( ! epe_is_activity( $l ) ) return '';
	if ( 'game' === $l->kind ) return '' !== epe_game_type( $l->activity ) ? epe_typed_game_student( $l, $sid ) : epe_game_student( $l, $sid );
	return epe_quiz_student( $l, $sid );
}

function epe_quiz_student( $l, $sid ) {
	$qs = epe_parse_quiz( $l->activity );
	if ( ! $qs ) return epe_card( '', '<p class="epe-muted">This activity has no questions yet.</p>' );
	$attempts = epe_attempts( $l->id, $sid );
	$h        = '';

	// Result of a finished attempt.
	$show = isset( $_GET['attempt'] ) ? (int) $_GET['attempt'] : 0;
	foreach ( $attempts as $a ) {
		if ( (int) $a->id !== $show ) continue;
		$ans  = json_decode( (string) $a->answers, true );
		$body = '<div class="epe-score-big">' . epe_score_stars( $a->score, $a->total ) . '<strong>' . esc_html( (int) $a->score . ' / ' . (int) $a->total ) . '</strong><span>' . ( $a->score == $a->total ? 'Perfect! 🎉' : 'Well done! Check the answers below.' ) . '</span></div><ol class="epe-review-list">';
		foreach ( $qs as $i => $q ) {
			$given = isset( $ans[ $i ] ) ? $ans[ $i ] : null;
			if ( 'mcq' === $q['type'] ) {
				$right = in_array( (int) $given, $q['answer'], true ) && null !== $given && '' !== $given;
				$mine  = ( null !== $given && '' !== $given && isset( $q['options'][ (int) $given ] ) ) ? $q['options'][ (int) $given ] : '—';
				$corr  = implode( ' / ', array_map( function ( $x ) use ( $q ) { return $q['options'][ $x ]; }, $q['answer'] ) );
			} else {
				$right = null !== $given && in_array( epe_norm_answer( $given ), array_map( 'epe_norm_answer', $q['answer'] ), true );
				$mine  = null !== $given && '' !== $given ? $given : '—';
				$corr  = implode( ' / ', $q['answer'] );
			}
			$body .= '<li class="' . ( $right ? 'is-right' : 'is-wrong' ) . '"><strong>' . esc_html( $q['q'] ) . '</strong><br>' . ( $right ? '✅ ' . esc_html( $mine ) : '❌ ' . esc_html( $mine ) . ' <span class="epe-muted">→ correct: <strong>' . esc_html( $corr ) . '</strong></span>' ) . '</li>';
		}
		$body .= '</ol><p><a class="epe-btn" href="' . esc_url( epe_tab_url( 'lessons', array( 'lesson' => $l->id ) ) ) . '">🔁 Try again</a></p>';
		return epe_card( 'Your result', $body );
	}

	if ( $attempts ) {
		$best = 0;
		foreach ( $attempts as $a ) $best = max( $best, $a->total ? $a->score / $a->total : 0 );
		$h .= '<p class="epe-notice epe-notice-success">You tried this ' . count( $attempts ) . ' time' . ( count( $attempts ) > 1 ? 's' : '' ) . '. Best score: <strong>' . round( 100 * $best ) . '%</strong>. You can try again!</p>';
	}
	$f = epe_form( 'epe_submit_quiz', false, 'epe-form epe-quiz' ) . '<input type="hidden" name="lesson_id" value="' . (int) $l->id . '">';
	foreach ( $qs as $i => $q ) {
		$f .= '<fieldset class="epe-q"><legend><span class="epe-qn">' . ( $i + 1 ) . '</span> ' . esc_html( $q['q'] ) . '</legend>';
		if ( 'mcq' === $q['type'] ) {
			foreach ( epe_choice_order( $l->id, $i, count( $q['options'] ) ) as $oi ) {
				$f .= '<label class="epe-choice"><input type="radio" name="a[' . $i . ']" value="' . (int) $oi . '"> <span>' . esc_html( $q['options'][ $oi ] ) . '</span></label>';
			}
		} else {
			$f .= '<input type="text" name="a[' . $i . ']" autocomplete="off" autocapitalize="off" placeholder="Type your answer">';
		}
		$f .= '</fieldset>';
	}
	$f .= '<button class="epe-btn epe-btn-big">✅ Check my answers</button></form>';
	return $h . epe_card( ( 'listening' === $l->kind ? '🎧 Listen and answer' : '📝 Quiz' ) . ' — ' . count( $qs ) . ' questions', $f );
}

function epe_game_student( $l, $sid ) {
	$words = epe_parse_words( $l->activity );
	if ( count( $words ) < 2 ) return epe_card( '', '<p class="epe-muted">This game has no words yet.</p>' );
	$attempts = epe_attempts( $l->id, $sid );
	$best     = array();
	foreach ( $attempts as $a ) {
		$g = $a->answers;
		if ( ! isset( $best[ $g ] ) || ( $a->total && $a->score / $a->total > $best[ $g ] ) ) $best[ $g ] = $a->total ? $a->score / $a->total : 0;
	}
	$bt = function ( $g ) use ( $best ) { return isset( $best[ $g ] ) ? ' <small>best ' . round( 100 * $best[ $g ] ) . '%</small>' : ''; };

	$h  = '<div class="epe-game" data-words="' . esc_attr( wp_json_encode( $words ) ) . '">';
	$h .= '<div class="epe-game-pick"><button type="button" class="epe-btn" data-game="match">🧩 Match the pairs' . $bt( 'match' ) . '</button> <button type="button" class="epe-btn" data-game="spell">🔤 Spell it' . $bt( 'spell' ) . '</button></div>';
	$h .= '<div class="epe-game-stage"></div>';
	$h .= epe_form( 'epe_save_game', false, 'epe-game-save' ) . '<input type="hidden" name="lesson_id" value="' . (int) $l->id . '"><input type="hidden" name="game"><input type="hidden" name="score"><input type="hidden" name="total"></form>';
	$h .= '</div>';
	return epe_card( '🎮 Play', $h ) . epe_game_script();
}

function epe_game_script() {
	static $done = false;
	if ( $done ) return '';
	$done = true;
	return <<<'JS'
<script>
(function(){
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function say(t){try{var u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=0.85;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function finish(root,game,score,total){
  var st=root.querySelector('.epe-game-stage');st.innerHTML='';
  var p=score/total,stars=p>=0.9?'⭐⭐⭐':(p>=0.6?'⭐⭐':'⭐');
  var box=el('div','epe-score-big');box.appendChild(document.createTextNode(stars));box.appendChild(el('strong','',score+' / '+total));box.appendChild(el('span','','Saving your score…'));st.appendChild(box);
  var f=root.querySelector('.epe-game-save');f.game.value=game;f.score.value=score;f.total.value=total;setTimeout(function(){f.submit();},900);
}
function match(root,words){
  var list=shuffle(words).slice(0,8),st=root.querySelector('.epe-game-stage');st.innerHTML='';
  var info=el('p','epe-muted','Tap a word, then tap its meaning. 🔊 Tap a word to hear it.');st.appendChild(info);
  var grid=el('div','epe-match'),L=el('div','epe-match-col'),R=el('div','epe-match-col');grid.appendChild(L);grid.appendChild(R);st.appendChild(grid);
  var sel=null,left=list.length,miss=0;
  shuffle(list).forEach(function(x){var b=el('button','epe-tile',x.w);b.type='button';b.dataset.k=x.w;b.onclick=function(){say(x.w);if(sel)sel.classList.remove('is-sel');sel=b;b.classList.add('is-sel');};L.appendChild(b);});
  shuffle(list).forEach(function(x){var b=el('button','epe-tile epe-tile-m',x.m);b.type='button';b.dataset.k=x.w;b.onclick=function(){
    if(!sel)return;
    if(sel.dataset.k===b.dataset.k){sel.classList.add('is-ok');b.classList.add('is-ok');sel.disabled=b.disabled=true;sel=null;left--;if(!left)finish(root,'match',Math.max(0,list.length-miss),list.length);}
    else{miss++;b.classList.add('is-bad');setTimeout(function(){b.classList.remove('is-bad');},500);}
  };R.appendChild(b);});
}
function spell(root,words){
  var list=shuffle(words).slice(0,8),i=0,score=0,tries=0,st=root.querySelector('.epe-game-stage');
  function next(){
    if(i>=list.length){finish(root,'spell',score,list.length);return;}
    var x=list[i],word=x.w,built='';tries=0;st.innerHTML='';
    st.appendChild(el('p','epe-muted','Word '+(i+1)+' of '+list.length+' — spell the word for:'));
    var clue=el('div','epe-clue',x.m);st.appendChild(clue);
    var hear=el('button','epe-btn epe-btn-small epe-btn-light','🔊 Hear the word');hear.type='button';hear.onclick=function(){say(word);};st.appendChild(hear);
    var out=el('div','epe-spell-out','');st.appendChild(out);
    var tiles=el('div','epe-spell-tiles');st.appendChild(tiles);
    var row=el('div','epe-spell-row');st.appendChild(row);
    var undo=el('button','epe-btn epe-btn-small epe-btn-light','⌫ Undo'),chk=el('button','epe-btn epe-btn-small','Check');undo.type=chk.type='button';row.appendChild(undo);row.appendChild(chk);
    var used=[];
    shuffle(word.split('')).forEach(function(c){var b=el('button','epe-tile',c===' '?'␣':c);b.type='button';b.onclick=function(){built+=c;used.push(b);b.disabled=true;out.textContent=built;};tiles.appendChild(b);});
    undo.onclick=function(){if(!used.length)return;used.pop().disabled=false;built=built.slice(0,-1);out.textContent=built;};
    chk.onclick=function(){
      if(built.toLowerCase()===word.toLowerCase()){if(tries===0)score++;out.className='epe-spell-out is-ok';say(word);i++;setTimeout(next,900);}
      else{tries++;out.className='epe-spell-out is-bad';setTimeout(function(){out.className='epe-spell-out';},600);if(tries>=2){out.textContent=word;out.className='epe-spell-out is-show';i++;setTimeout(next,1600);}}
    };
  }
  next();
}
document.querySelectorAll('.epe-game').forEach(function(root){
  var words=JSON.parse(root.getAttribute('data-words'));
  root.querySelectorAll('[data-game]').forEach(function(b){b.onclick=function(){(b.dataset.game==='match'?match:spell)(root,words);};});
});
})();
</script>
JS;
}

/* ---------- Handlers ---------- */

epe_handler( 'epe_submit_quiz', 'student', function () {
	global $wpdb;
	$sid = get_current_user_id();
	$l   = epe_get_lesson( (int) epe_post( 'lesson_id' ) );
	if ( ! $l || ! in_array( $l->kind, array( 'quiz', 'listening' ), true ) || 'active' !== epe_student_state( $sid ) || ! epe_lesson_released_to( $l->id, $sid ) ) epe_fail( 'This activity is not available.' );
	$qs    = epe_parse_quiz( $l->activity );
	$given = (array) epe_post( 'a', array() );
	$score = 0;
	$ans   = array();
	foreach ( $qs as $i => $q ) {
		$g = isset( $given[ $i ] ) ? sanitize_text_field( $given[ $i ] ) : '';
		$ans[ $i ] = $g;
		if ( '' === $g ) continue;
		if ( 'mcq' === $q['type'] ? in_array( (int) $g, $q['answer'], true ) : in_array( epe_norm_answer( $g ), array_map( 'epe_norm_answer', $q['answer'] ), true ) ) $score++;
	}
	$wpdb->insert( epe_table( 'attempts' ), array( 'lesson_id' => $l->id, 'student_id' => $sid, 'score' => $score, 'total' => count( $qs ), 'answers' => wp_json_encode( $ans ), 'created_at' => epe_now() ) );
	do_action( 'epe_attempt_saved', $sid );
	$aid = (int) $wpdb->insert_id;
	$wpdb->replace( epe_table( 'progress' ), array( 'student_id' => $sid, 'lesson_id' => $l->id, 'completed_at' => epe_now() ) );
	wp_safe_redirect( epe_tab_url( 'lessons', array( 'lesson' => $l->id, 'attempt' => $aid ) ) );
	exit;
} );

epe_handler( 'epe_save_game', 'student', function () {
	global $wpdb;
	$sid = get_current_user_id();
	$l   = epe_get_lesson( (int) epe_post( 'lesson_id' ) );
	if ( ! $l || 'game' !== $l->kind || 'active' !== epe_student_state( $sid ) || ! epe_lesson_released_to( $l->id, $sid ) ) epe_fail( 'This game is not available.' );
	$typed = epe_game_type( $l->activity );
	if ( '' !== $typed ) {
		$g = epe_parse_typed_game( $l->activity );
		if ( ! $g['items'] ) epe_fail( 'This game is not available.' );
		$game  = $g['type'];
		$total = max( 1, epe_typed_game_total( $g ) );
	} else {
		$game  = 'spell' === epe_post( 'game' ) ? 'spell' : 'match';
		$total = max( 1, min( 8, (int) epe_post( 'total' ), count( epe_parse_words( $l->activity ) ) ) );
	}
	$score = max( 0, min( $total, (int) epe_post( 'score' ) ) );
	$wpdb->insert( epe_table( 'attempts' ), array( 'lesson_id' => $l->id, 'student_id' => $sid, 'score' => $score, 'total' => $total, 'answers' => $game, 'created_at' => epe_now() ) );
	do_action( 'epe_attempt_saved', $sid );
	$wpdb->replace( epe_table( 'progress' ), array( 'student_id' => $sid, 'lesson_id' => $l->id, 'completed_at' => epe_now() ) );
	if ( '' !== $typed ) {
		if ( ! empty( $_POST['quiet'] ) ) { wp_send_json_success( array( 'score' => $score, 'total' => $total ) ); }
		epe_done( 'You scored ' . round( 100 * $score / $total ) . '% in ' . epe_game_types()[ $game ] . '. Play again to beat your score.' );
	}
	epe_done( epe_score_stars( $score, $total ) . ' You scored ' . $score . ' / ' . $total . ' in ' . ( 'spell' === $game ? 'Spell it' : 'Match the pairs' ) . '! Play again to beat your score.' );
} );

/* ---------- Staff: preview + results ---------- */

function epe_activity_preview( $l ) {
	if ( ! epe_is_activity( $l ) ) return '';
	if ( 'game' === $l->kind && '' !== epe_game_type( $l->activity ) ) {
		$h = epe_typed_game_preview( $l );
	} elseif ( 'game' === $l->kind ) {
		$w = epe_parse_words( $l->activity );
		$rows = array_map( function ( $x ) { return array( esc_html( $x['w'] ), esc_html( $x['m'] ) ); }, $w );
		$h = epe_card( '🎮 Game words (' . count( $w ) . ')', '<p class="epe-muted">Students play “Match the pairs” and “Spell it” with up to 8 random words each time.</p>' . epe_table_html( array( 'Word', 'Meaning / clue' ), $rows, 'No words yet — add lines like “cat = 🐱”.' ) );
	} else {
		$qs = epe_parse_quiz( $l->activity );
		$b  = '<ol class="epe-review-list">';
		foreach ( $qs as $q ) {
			$b .= '<li><strong>' . esc_html( $q['q'] ) . '</strong><br>';
			if ( 'mcq' === $q['type'] ) {
				foreach ( $q['options'] as $i => $o ) $b .= ( in_array( $i, $q['answer'], true ) ? '✅ <strong>' . esc_html( $o ) . '</strong>' : '▫️ ' . esc_html( $o ) ) . '<br>';
			} else {
				$b .= '✍️ Answer: <strong>' . esc_html( implode( ' / ', $q['answer'] ) ) . '</strong>';
			}
			$b .= '</li>';
		}
		$b .= '</ol>';
		$h = epe_card( '📝 Questions (' . count( $qs ) . ') — answer key', $qs ? $b : '<p class="epe-muted">No questions could be read. Check the format in “Edit”.</p>' );
	}
	return $h . epe_activity_results( $l );
}

function epe_activity_results( $l ) {
	global $wpdb;
	$rows = array();
	$list = $wpdb->get_results( $wpdb->prepare( 'SELECT student_id, COUNT(*) n, MAX(score/total) best, MAX(created_at) last FROM ' . epe_table( 'attempts' ) . ' WHERE lesson_id = %d AND total > 0 GROUP BY student_id ORDER BY best DESC', $l->id ) );
	foreach ( $list as $r ) {
		if ( ! epe_can_view_student( $r->student_id ) ) continue;
		$rows[] = array( '<a href="' . esc_url( epe_tab_url( 'students', array( 'id' => $r->student_id ) ) ) . '">' . esc_html( epe_name( $r->student_id ) ) . '</a>', esc_html( round( 100 * $r->best ) . '%' ), (int) $r->n, esc_html( epe_fmt_date( $r->last ) ) );
	}
	return epe_card( '📊 Student results', epe_table_html( array( 'Student', 'Best score', 'Tries', 'Last played' ), $rows, 'No student has tried this yet.' ) );
}

/** Card for the student detail page (staff, parent, student). */
function epe_student_scores_card( $sid ) {
	global $wpdb;
	$rows = array();
	$list = $wpdb->get_results( $wpdb->prepare(
		'SELECT a.lesson_id, COUNT(*) n, MAX(a.score/a.total) best, MAX(a.created_at) last, l.title, l.kind FROM ' . epe_table( 'attempts' ) . ' a JOIN ' . epe_table( 'lessons' ) . ' l ON l.id = a.lesson_id WHERE a.student_id = %d AND a.total > 0 GROUP BY a.lesson_id ORDER BY last DESC',
		$sid
	) );
	foreach ( $list as $r ) {
		$rows[] = array( epe_kind_icon( $r->kind ) . ' ' . esc_html( $r->title ), esc_html( round( 100 * $r->best ) . '% ' . epe_score_stars( $r->best, 1 ) ), (int) $r->n, esc_html( epe_fmt_date( $r->last ) ) );
	}
	return epe_card( 'Quizzes, listening & games', epe_table_html( array( 'Activity', 'Best score', 'Tries', 'Last' ), $rows, 'No quizzes or games played yet.' ) );
}

/** Student tab: only the activities. */
function epe_view_student_practice() {
	$sid   = get_current_user_id();
	$state = epe_student_state( $sid );
	if ( 'active' !== $state ) return epe_student_access_notice( $state );
	$games = epe_student_games( $sid );
	$ser   = epe_student_serials( $sid );
	$names = array();
	foreach ( $ser as $x ) $names[ $x['unit'] ] = array( $x['unit_name'], $x['level'] );
	$flat = array(); $out = ''; $next = null; $nd = 0; $stars = 0;
	foreach ( $games as $u => $list ) {
		$flat = array_merge( $flat, $list );
		$done = count( array_filter( $list, function ( $g ) { return null !== $g['best']; } ) );
		$nd  += $done;
		$by   = array(); // the games of one lesson stay together
		foreach ( $list as $g ) {
			if ( null !== $g['best'] ) $stars += epe_stars_n( $g['best'] );
			elseif ( ! $next && ! $g['locked'] ) $next = $g;
			$by[ (int) $g['par'] ][] = $g;
		}
		$out .= '<div class="epe-unit epe-unit-games"><div class="epe-unit-head"><span class="epe-unit-no">Unit ' . (int) $u . '</span><h4>' . esc_html( epe_strip_emoji( preg_replace( '/^Unit\s*\d+\s*·\s*/u', '', $names[ $u ][0] ) ) ) . '</h4><small>' . (int) $done . ' of ' . count( $list ) . ' played</small></div>';
		foreach ( $by as $p => $gs ) {
			$pl   = $p && isset( $ser[ $p ] ) ? $ser[ $p ]['lesson'] : null;
			$out .= '<div class="epe-game-set">' . ( $pl ? '<p class="epe-part-title">Lesson ' . (int) $ser[ $p ]['n'] . ': ' . esc_html( epe_lesson_short_title( $pl ) ) . '</p>' : '' ) . '<div class="epe-gcards">' . implode( '', array_map( 'epe_game_card_html', $gs ) ) . '</div></div>';
		}
		$out .= '</div>';
	}
	if ( ! $out ) return epe_card( 'Games and quizzes', '<p class="epe-muted">Your teacher has not opened any quizzes or games yet.</p>' );
	$hero = '<div class="epe-ghero"><img src="' . esc_url( epe_game_pic( $next ? $next['type'] : 'quiz' ) ) . '" alt="" width="120" height="120"><div class="epe-ghero-main"><p class="epe-kicker">' . ( $next ? 'Your Next Game' : 'All Games Played' ) . '</p><h2>' . esc_html( $next ? epe_strip_emoji( $next['title'] ) : 'Well Done!' ) . '</h2>'
		. '<p>' . (int) $nd . ' of ' . count( $flat ) . ' games played · ' . (int) $stars . ' stars</p><div class="epe-bar"><span style="width:' . (int) round( 100 * $nd / count( $flat ) ) . '%"></span></div></div>'
		. ( $next ? '<a class="epe-btn epe-btn-big" href="' . esc_url( epe_game_url( $next ) ) . '">' . epe_icon( 'play', 18 ) . ' Play Now</a>' : '' ) . '</div>';
	return $hero . '<div class="epe-path epe-games-room">' . epe_skill_filter_html( $flat ) . $out . '</div>';
}

/** Help text under the activity box in the lesson form. */
function epe_activity_help() {
	return '<div class="epe-help"><strong>Quiz / Listening</strong> — leave one empty line between questions:<pre>What colour is the sky?
* blue
- red
- green

I ___ a student. = am</pre><small>“*” = correct choice, “-” = wrong choice. For a fill-in question write the answer after “=” (more answers: <code>= am / \'m</code>). For listening, attach the audio file above.</small>'
		. '<br><strong>Game</strong> — one word per line:<pre>cat = a small pet animal
apple = a red or green fruit
red = the colour of a tomato</pre></div>';
}
