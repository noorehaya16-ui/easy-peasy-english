<?php
/**
 * Ready Homework (1.25.0): every lesson gives its own homework ideas, already written.
 * The teacher chooses the class, ticks one or more, and presses Give. Nothing has to be typed.
 * The student sends writing, a photo, a voice recording or a video. "Play The Games" is checked by the LMS itself.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** What the student sends: label, icon. */
function epe_hw_types() {
	return array(
		'written' => array( 'Writing Or Photo', 'edit' ),
		'audio'   => array( 'Voice Recording', 'speak' ),
		'video'   => array( 'Video', 'video' ),
		'games'   => array( 'Checked By The LMS', 'game' ),
	);
}
function epe_hw_type_html( $type ) {
	$t = epe_hw_types(); $t = isset( $t[ $type ] ) ? $t[ $type ] : $t['written'];
	return epe_icon( $t[1], 16 ) . ' ' . esc_html( $t[0] );
}

/** Instructions as HTML: a line in Urdu gets the Urdu font and direction. */
function epe_hw_text_html( $text ) {
	$h = '';
	foreach ( preg_split( '/\n+/', trim( str_replace( "\r", '', (string) $text ) ) ) as $ln ) {
		if ( '' === trim( $ln ) ) continue;
		$ur = preg_match_all( '/\p{Arabic}/u', $ln ) > mb_strlen( $ln ) / 3;
		if ( $ur ) wp_enqueue_style( 'epe-urdu-font', 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu&display=swap', array(), null );
		$h .= '<p' . ( $ur ? ' class="epe-urdu"' : '' ) . '>' . esc_html( $ln ) . '</p>';
	}
	return $h;
}

/** The sections of a lesson: kind => list of array( heading, html ). */
function epe_hw_sections( $html ) {
	$out = array();
	if ( preg_match_all( '#<h3[^>]*>(.*?)</h3>(.*?)(?=<h3|$)#is', (string) $html, $m, PREG_SET_ORDER ) )
		foreach ( $m as $x ) $out[] = array( trim( html_entity_decode( wp_strip_all_tags( $x[1] ), ENT_QUOTES, 'UTF-8' ) ), $x[2] );
	return $out;
}
function epe_hw_plain( $html ) {
	$html = preg_replace( '/\[\[.*?\]\]/su', '', $html );
	return trim( preg_replace( '/\s+/u', ' ', html_entity_decode( wp_strip_all_tags( preg_replace( '#</(p|li|h4|td)>#i', ' ', $html ) ), ENT_QUOTES, 'UTF-8' ) ) );
}

/** The words of a lesson (at most $max). */
function epe_hw_words( $l, $secs, $max = 8 ) {
	$out = array();
	foreach ( (array) json_decode( (string) $l->words, true ) as $w ) if ( ! empty( $w['word'] ) ) $out[] = $w['word'];
	if ( ! $out ) foreach ( $secs as $s ) {
		if ( ! preg_match( '/word|vocabular|collocation|phrasal|idiom/i', $s[0] ) || false === stripos( $s[1], '<table' ) ) continue;
		preg_match_all( '#<tr[^>]*>(.*?)</tr>#is', $s[1], $rows );
		$col = 0;
		foreach ( $rows[1] as $i => $r ) {
			preg_match_all( '#<t[hd][^>]*>(.*?)</t[hd]>#is', $r, $c );
			$c = array_map( 'epe_hw_plain', $c[1] );
			if ( 0 === $i ) { foreach ( $c as $k => $t ) if ( preg_match( '/^(new )?(word|phrase|idiom|expression|verb|phrasal)/i', $t ) ) { $col = $k; break; } continue; }
			if ( ! empty( $c[ $col ] ) && mb_strlen( $c[ $col ] ) <= 32 ) $out[] = $c[ $col ];
		}
		if ( $out ) break;
	}
	return array_slice( array_values( array_unique( $out ) ), 0, $max );
}

/** The scored games of a lesson that a student has to play: key => name. Its own games and the quizzes and games joined to it. */
function epe_hw_game_keys( $l ) {
	$out = array();
	foreach ( epe_lesson_games( $l ) as $i => $g ) if ( ! empty( $g['game_type'] ) && epe_game_total( $g ) ) $out[ $l->id . ':' . $i ] = ! empty( $g['title'] ) ? $g['title'] : $g['game_type'];
	foreach ( epe_lesson_numbers( $l->level ) as $id => $x ) if ( (int) $x['parent'] === (int) $l->id && ( $c = epe_get_lesson( $id ) ) && epe_is_activity( $c ) ) $out[ $id . ':q' ] = $c->title;
	return $out;
}

/** All ready homework of a lesson: key => array( label, picture, type, minutes, instructions ). */
function epe_homework_kit( $l ) {
	if ( ! $l || epe_is_activity( $l ) || '' === trim( wp_strip_all_tags( (string) $l->content ) ) ) return array();
	$kid   = in_array( $l->level, array( 'pre-a1', 'phonics', 'a1', 'a2' ), true );
	$small = in_array( $l->level, array( 'pre-a1', 'phonics' ), true );
	$secs  = epe_hw_sections( $l->content );
	$find  = function ( $re ) use ( $secs ) { foreach ( $secs as $s ) if ( preg_match( $re, $s[0] ) ) return $s; return null; };
	$words = epe_hw_words( $l, $secs, $kid ? 6 : 8 );
	$list  = implode( ', ', $words );
	$k     = array();

	// 1. The homework that is written in the lesson (without "play all the games", which is its own homework).
	$own = $find( '/^homework/i' );
	if ( $own ) {
		$en = array(); $ur = array();
		if ( preg_match_all( '#<(?:p|li)([^>]*)>(.*?)</(?:p|li)>#is', $own[1], $m, PREG_SET_ORDER ) ) foreach ( $m as $p ) {
			$t = epe_hw_plain( $p[2] );
			$t = trim( preg_replace( array( '/(?:Then |And then |Also )?play all the games[^.]*\.(\s*Your best marks go to your report\.)?/iu', '/(پھر )?اس سبق کی تمام گیمز کھیلیں۔?/u' ), '', $t ) );
			if ( '' === $t ) continue;
			if ( false !== strpos( $p[1], 'epe-urdu' ) ) $ur[] = $t; else $en[] = $t;
		}
		$t = implode( ' ', $en );
		if ( $t ) $k['task'] = array( 'Lesson Task', '1f4dd', preg_match( '/\brecord\b|voice (note|message)/i', $t ) ? 'audio' : 'written', 10, $t . ( $ur ? "\n" . implode( ' ', $ur ) : '' ) );
	} elseif ( ! empty( $l->plan ) && ( $p = json_decode( $l->plan, true ) ) && ! empty( $p['homework'] ) ) {
		$k['task'] = array( 'Lesson Task', '1f4dd', 'written', 10, ucfirst( $p['homework'] ) );
	}

	// 2. The games: nobody has to check them.
	$n = count( epe_hw_game_keys( $l ) );
	if ( $n ) $k['games'] = array( 'Play The Games', '1f3ae', 'games', max( 5, 2 * $n ), 'Play all the games of this lesson. Try to get 80% or more. You can play again.' . ( $kid ? "\n" . 'اس سبق کی تمام گیمز کھیلیں۔ 80 فیصد یا اس سے زیادہ نمبر لینے کی کوشش کریں۔' : '' ) );

	// 3. Words.
	if ( $words && $kid ) {
		$k['words'] = array( 'Write The Words', '270f', 'written', 10, ( $small ? 'Copy each word two times in your notebook: ' : 'Write each word three times in your notebook. Then cover it and write it again: ' ) . $list . '. Take a photo and send it.' . "\n" . ( $small ? 'ہر لفظ کاپی میں دو بار لکھیں، پھر تصویر بھیجیں۔' : 'ہر لفظ کاپی میں تین بار لکھیں۔ پھر چھپا کر دوبارہ لکھیں اور تصویر بھیجیں۔' ) );
		$k['saywords'] = array( 'Say The Words', '1f3a4', 'audio', 5, 'Say each word two times, loud and clear: ' . $list . '. Record your voice.' . "\n" . 'ہر لفظ دو بار اونچی اور صاف آواز میں بولیں اور ریکارڈ کریں۔' );
		$k['draw'] = array( 'Draw And Label', '1f58d', 'written', 15, 'Draw ' . min( 4, count( $words ) ) . ' of these words and write the English word under each picture: ' . $list . '. Take a photo and send it.' . "\n" . 'ان میں سے ' . min( 4, count( $words ) ) . ' لفظوں کی تصویر بنائیں، نیچے انگریزی لفظ لکھیں اور تصویر بھیجیں۔' );
		$k['cards'] = array( 'Make Word Cards', '1f9e9', 'written', 15, 'Make small paper cards. Write the word on one side and draw it on the other side: ' . $list . '. Play with someone at home. Send a photo of your cards.' . "\n" . 'کاغذ کے چھوٹے کارڈ بنائیں، ایک طرف لفظ اور دوسری طرف تصویر۔ گھر میں کسی کے ساتھ کھیلیں اور کارڈز کی تصویر بھیجیں۔' );
	} elseif ( $words ) {
		$k['words'] = array( 'Learn The Words', '1f4da', 'written', 15, 'Learn these words: ' . $list . '. Cover the meanings and test yourself. Then write one true sentence about your life with each word.' );
		$k['notebook'] = array( 'Word Notebook', '1f4d8', 'written', 15, 'Choose five words from this lesson: ' . $list . '. For each word write the meaning in simple English, the Urdu meaning and one example of your own.' );
	}
	// 4. Sentences and grammar.
	if ( $kid && ! empty( $l->pattern ) ) $k['sentences'] = array( 'Make Sentences', '1f9f1', 'written', 10, 'Write ' . ( $small ? '3' : '5' ) . ' sentences like this: ' . $l->pattern . ' Use words from the lesson.' . "\n" . 'اوپر والے جملے کی طرح ' . ( $small ? '3' : '5' ) . ' جملے لکھیں۔ سبق کے الفاظ استعمال کریں۔' );
	if ( ! $kid && $find( '/learn it|rule|grammar|common mistakes|language focus/i' ) ) $k['grammar'] = array( 'Grammar Sentences', '1f9f1', 'written', 15, 'Look at the rule in this lesson. Write eight sentences of your own with it: four true sentences about you, two negative sentences and two questions.' );

	// 5. Speaking, listening and reading.
	if ( $find( '/dialogue|conversation/i' ) ) $k['dialogue'] = array( 'Practise The Dialogue', '1f46b', 'audio', 10, $kid
		? 'Read the dialogue with someone at home. Change roles and read it again. Record it.' . "\n" . 'گھر میں کسی کے ساتھ بات چیت (Dialogue) پڑھیں۔ کردار بدل کر دوبارہ پڑھیں اور ریکارڈ کریں۔'
		: 'Practise the dialogue two times with a partner, or say both parts yourself. Then change three details so that it is about you, and record your new dialogue.' );
	if ( $find( '/listen(ing)?\b(?! and sing)/i' ) ) $k['listen'] = array( 'Listen And Repeat', '1f442', 'audio', 10, $kid
		? 'Open the lesson and tap Listen. Listen two times. Then say three sentences like the speaker and record them.' . "\n" . 'سبق کھول کر Listen دبائیں اور دو بار سنیں۔ پھر تین جملے ویسے ہی بول کر ریکارڈ کریں۔'
		: 'Open the lesson and play the Listening in the American accent, then in the British accent. Repeat it line by line. Choose one accent and record five lines.' );
	if ( $s = $find( '/listen and sing/i' ) ) $k['sing'] = array( 'Sing It', '1f389', 'video', 5, 'Sing the song or say the rhyme from this lesson with actions. Sing it for your family.' . "\n" . 'اس سبق کا گانا یا نظم اشاروں کے ساتھ گھر والوں کو سنائیں۔' );
	if ( $s = $find( '/^(reading(?! questions)|look and read|read the sentence)|picture story/i' ) ) {
		$name = preg_match( '/^[^:]+:\s*(.+)$/', $s[0], $m ) ? ' "' . $m[1] . '"' : '';
		$k['read'] = array( 'Read Aloud', '1f4d6', 'audio', 10, $kid
			? 'Read' . ( $name ? $name : ' the text from this lesson' ) . ' aloud two times. Record the second time.' . "\n" . 'اسے دو بار اونچی آواز میں پڑھیں اور دوسری بار ریکارڈ کریں۔'
			: 'Read the text' . $name . ' aloud slowly, then again at normal speed. Record the second time. At the end, say in two sentences what you think about it.' );
		if ( ! $small ) $k['retell'] = array( 'Tell It Again', '1f4ac', 'audio', 10, $kid
			? 'Close the lesson. Tell the story or text in your own words in 4 or 5 sentences and record it.' . "\n" . 'سبق بند کر کے کہانی یا مضمون اپنے الفاظ میں 4 یا 5 جملوں میں سنائیں اور ریکارڈ کریں۔'
			: 'Close the lesson. Tell the text' . $name . ' in your own words in about six sentences and record it.' );
	}
	if ( $kid ) {
		$k['show'] = array( 'Show And Say', '1f64b', 'video', 5, 'Find 3 things at home that belong to this lesson. Show each thing in a short video and say one English sentence about it.' . "\n" . 'گھر میں اس سبق سے ملتی جلتی 3 چیزیں ڈھونڈیں۔ ویڈیو میں دکھا کر ہر چیز پر ایک انگریزی جملہ بولیں۔' );
	} else {
		$k['talk'] = array( 'One Minute Talk', '1f3a4', 'video', 10, 'Topic: ' . epe_lesson_short_title( $l ) . '. Think for two minutes and write only five key words. Then speak for one minute without reading.' . ( $words ? ' Use at least four of these: ' . $list . '.' : '' ) );
		if ( $find( '/pronunciation|tongue twister|shadowing/i' ) ) $k['pron'] = array( 'Pronunciation Practice', '1f444', 'audio', 5, 'Go to the pronunciation part of this lesson. Say each example three times, slowly and then faster. Record the last time.' );
	}
	$acc = epe_accent_pick( $l->content, $l->level );
	if ( $acc && ! $small ) {
		$a = array(); foreach ( $acc as $e ) $a[] = $e[2] === $e[3] ? $e[3] : $e[2] . ' / ' . $e[3];
		$k['accent'] = array( 'American And British', '1f5fa', 'audio', 5, 'Open the card American And British English in the lesson and listen to both. Then say these words in both accents and record them: ' . implode( ', ', $a ) . '.' . ( $kid ? "\n" . 'سبق میں دونوں لہجے سنیں، پھر یہ الفاظ دونوں طرح بول کر ریکارڈ کریں۔' : '' ) );
	}
	// 6. Writing and real life.
	if ( ! $kid ) {
		if ( ( $s = $find( '/^writing/i' ) ) && preg_match( '#<p[^>]*>(.*?)</p>#is', $s[1], $m ) && ( $t = epe_hw_plain( $m[1] ) ) && mb_strlen( $t ) > 20 )
			$k['writing'] = array( 'Writing Task', '1f58a', 'written', 20, $t . ' Write your own answer. Do not copy the model. Check your verbs, spelling and full stops before you send it.' );
		if ( $find( '/discussion|debate|for and against|warm up questions|lead in/i' ) ) $k['interview'] = array( 'Ask Two People', '1f91d', 'written', 15, 'Choose one question from this lesson. Ask two people you know. Write what each person said in two sentences. Then write your own opinion in three sentences.' );
		$k['real'] = array( 'business' === $l->level ? 'Use It At Work' : 'Use It In Real Life', '1f4a1', 'written', 10, 'Use two phrases from this lesson in real life ' . ( 'business' === $l->level ? 'at work' : 'today or tomorrow' ) . ': in a conversation, a call or a message. Then write where you were, who you spoke to, what you said and what the other person said.' );
		$k['mistakes'] = array( 'My Mistakes', '1f914', 'written', 10, 'Look at the practice and the games of this lesson again. Write down three mistakes you made, the correct sentence for each one, and why it is correct. If you made no mistakes, write three difficult questions for a classmate, with answers.' );
	}
	return $k;
}

/** Keys that are ticked for the teacher at the start: the lesson's own task and the games. */
function epe_hw_suggested( $kit ) {
	$s = array_values( array_intersect( array( 'task', 'games' ), array_keys( $kit ) ) );
	return $s ? $s : array_slice( array_keys( $kit ), 0, 1 );
}
function epe_hw_title( $label, $l ) { return mb_substr( $label . ': ' . epe_lesson_short_title( $l ), 0, 180 ); }

/** When it is due: choice => date (or null). */
function epe_hw_due( $when, $date, $target ) {
	$day = function ( $n ) { return ( new DateTime( 'now', wp_timezone() ) )->modify( "+$n day" )->format( 'Y-m-d' ); };
	switch ( $when ) {
		case 'none':  return null;
		case '1': case '3': case '7': return $day( (int) $when );
		case 'date':  $d = epe_clean_date( $date ); return $d ? $d : null;
	}
	// The next class of the group, not counting today.
	$g = 'group' === $target[0] ? epe_get_group( $target[1] ) : null;
	if ( ! $g ) { $gs = epe_student_groups( $target[1] ); $g = $gs ? $gs[0] : null; }
	$days = $g ? epe_parse_class_days( isset( $g->days ) ? $g->days : '' ) : null;
	for ( $i = 1; $i <= 7; $i++ ) if ( ! $days || in_array( (int) gmdate( 'N', strtotime( $day( $i ) ) ), $days, true ) ) return $day( $i );
	return $day( 1 );
}

/** Is this lesson open for the class or student already? */
function epe_hw_lesson_open( $lid, $target ) {
	if ( 'student' === $target[0] ) return epe_lesson_released_to( $lid, $target[1] );
	$r = epe_target_releases( 'group', $target[1] );
	return isset( $r[ $lid ] ) && epe_release_day( $r[ $lid ] ) <= epe_today();
}

/** The Ready Homework form of one lesson. */
function epe_homework_kit_form( $l, $target = '' ) {
	$kit = epe_homework_kit( $l );
	if ( ! $kit ) return '';
	$t = preg_match( '/^(group|student):(\d+)$/', (string) $target, $m ) && epe_can_target( $m[1], (int) $m[2] ) ? array( $m[1], (int) $m[2] ) : null;
	$given = array();
	if ( $t ) foreach ( epe_target_homework( $t[0], $t[1] ) as $hw ) if ( (int) $hw->lesson_id === (int) $l->id ) $given[ strtolower( $hw->title ) ] = substr( $hw->created_at, 0, 10 );
	$on = epe_hw_suggested( $kit );
	$h  = epe_form( 'epe_give_homework', false, 'epe-hwk' ) . '<input type="hidden" name="lesson_id" value="' . (int) $l->id . '">';
	$h .= '<div class="epe-grid2">' . epe_field( 'Class Or Student', epe_select( 'target', epe_target_options(), $t ? $t[0] . ':' . $t[1] : '', 'Choose group or student', 'required' ) );
	$h .= epe_field( 'Due', epe_select( 'when', array( 'next' => 'Before The Next Class', '1' => 'Tomorrow', '3' => 'In 3 Days', '7' => 'In One Week', 'none' => 'No Date' ), 'next' ) ) . '</div>';
	$h .= '<p class="epe-hwk-note">Tick the homework you want. Everything is already written. You can change the words if you like.</p><div class="epe-hwk-list">';
	foreach ( $kit as $key => $x ) {
		$was  = isset( $given[ strtolower( epe_hw_title( $x[0], $l ) ) ] ) ? $given[ strtolower( epe_hw_title( $x[0], $l ) ) ] : '';
		$id   = 'hwk-' . (int) $l->id . '-' . $key;
		$h   .= '<div class="epe-hwk-item"><input type="checkbox" id="' . esc_attr( $id ) . '" name="pick[]" value="' . esc_attr( $key ) . '"' . checked( ! $was && in_array( $key, $on, true ), true, false ) . '>'
			. '<label for="' . esc_attr( $id ) . '"><img src="' . esc_url( EPE_URL . 'assets/pics/' . $x[1] . '.webp' ) . '" alt="" width="52" height="52" loading="lazy"><span class="epe-hwk-main"><strong>' . esc_html( $x[0] ) . '</strong><span class="epe-hwk-meta">' . epe_hw_type_html( $x[2] ) . '<span>about ' . (int) $x[3] . ' min</span>' . ( $was ? '<span class="epe-badge">Given ' . esc_html( epe_fmt_date( $was ) ) . '</span>' : '' ) . '</span></span></label>'
			. '<div class="epe-hwk-text">' . epe_hw_text_html( $x[4] ) . '</div>';
		$h   .= '<details><summary>Change</summary>' . ( 'games' === $x[2] ? '' : epe_field( 'Student Sends', epe_select( "type[$key]", array( 'written' => 'Writing Or Photo', 'audio' => 'Voice Recording', 'video' => 'Video' ), $x[2] ) ) )
			. epe_field( 'Instructions', '<textarea name="text[' . esc_attr( $key ) . ']" rows="4">' . esc_textarea( $x[4] ) . '</textarea>' ) . '</details></div>';
	}
	return $h . '</div><label class="epe-check-line"><input type="checkbox" name="open" value="1" checked> Open this lesson and its games for them too, if it is not open yet</label><div class="epe-hwk-go"><button class="epe-btn epe-btn-big">Give Homework</button></div></form>';
}

epe_handler( 'epe_give_homework', 'staff', function () {
	global $wpdb;
	$target = epe_post_target();
	if ( ! $target || ! epe_can_target( $target[0], $target[1] ) ) epe_fail( 'Choose one of your groups or students.' );
	$l   = epe_get_lesson( (int) epe_post( 'lesson_id' ) );
	$kit = epe_homework_kit( $l );
	if ( ! $kit ) epe_fail( 'This lesson has no ready homework.' );
	$pick = array_intersect( array_keys( $kit ), array_map( 'sanitize_key', (array) epe_post( 'pick', array() ) ) );
	if ( ! $pick ) epe_fail( 'Tick at least one homework.' );
	$due  = epe_hw_due( epe_post_text( 'when' ), '', $target );
	$text = (array) epe_post( 'text', array() ); $type = (array) epe_post( 'type', array() );
	$have = array();
	foreach ( epe_target_homework( $target[0], $target[1] ) as $hw ) if ( (int) $hw->lesson_id === (int) $l->id ) $have[ strtolower( $hw->title ) ] = 1;
	$n = 0; $skip = 0;
	foreach ( $pick as $key ) {
		$x = $kit[ $key ]; $title = epe_hw_title( $x[0], $l );
		if ( isset( $have[ strtolower( $title ) ] ) ) { $skip++; continue; }
		$tx = isset( $text[ $key ] ) && is_string( $text[ $key ] ) ? sanitize_textarea_field( $text[ $key ] ) : '';
		$ty = 'games' !== $x[2] && isset( $type[ $key ] ) && in_array( $type[ $key ], array( 'written', 'audio', 'video' ), true ) ? $type[ $key ] : $x[2];
		$wpdb->insert( epe_table( 'homework' ), array( 'title' => $title, 'instructions' => $tx ? $tx : $x[4], 'hw_type' => $ty, 'lesson_id' => (int) $l->id, 'target_type' => $target[0], 'target_id' => $target[1], 'due_date' => $due, 'created_by' => get_current_user_id(), 'created_at' => epe_now() ) );
		$n++;
	}
	if ( ! $n ) epe_fail( 'They already have this homework for this lesson. Tick another one.' );
	$opened = false;
	if ( '1' === epe_post( 'open' ) && ! epe_hw_lesson_open( (int) $l->id, $target ) ) {
		$row = array( 'available_from' => null, 'released_by' => get_current_user_id(), 'released_at' => epe_now() );
		$ex  = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . epe_table( 'releases' ) . ' WHERE lesson_id = %d AND target_type = %s AND target_id = %d', $l->id, $target[0], $target[1] ) );
		if ( $ex ) $wpdb->update( epe_table( 'releases' ), $row, array( 'id' => $ex ) );
		else $wpdb->insert( epe_table( 'releases' ), $row + array( 'lesson_id' => $l->id, 'target_type' => $target[0], 'target_id' => $target[1] ) );
		$opened = true;
	}
	epe_done( $n . ' homework given to ' . esc_html( epe_target_label( $target[0], $target[1] ) ) . ( $due ? ', due ' . esc_html( epe_fmt_date( $due ) ) : '' ) . '.' . ( $skip ? ' ' . $skip . ' was already given before.' : '' ) . ( $opened ? ' The lesson is open for them now.' : '' ) );
} );

/** On the Homework page: choose the class, then the lesson (the newest lessons of that class are first). */
function epe_homework_chooser() {
	$for = epe_chosen_target();
	$h   = epe_target_picker( '1. Choose the class or student', '', array( 'hw_lesson', 'target' ) );
	$one = array();
	if ( $for ) {
		$hist = epe_target_history( $for[0], $for[1] );
		$days = $hist['given'];
		foreach ( $hist['taught'] as $lid => $d ) $days[ $lid ] = isset( $days[ $lid ] ) ? max( $days[ $lid ], $d ) : $d;
		arsort( $days );
		foreach ( $days as $lid => $d ) {
			$l = epe_get_lesson( $lid );
			if ( ! $l || epe_is_activity( $l ) || ! $l->content ) continue;
			$one[] = '<a class="epe-hwk-pick" href="' . esc_url( epe_tab_url( 'homework', array( 'hw_lesson' => $lid, 'target' => $for[0] . ':' . $for[1] ) ) ) . '"><strong>' . esc_html( epe_lesson_short_title( $l ) ) . '</strong><small>' . ( isset( $hist['taught'][ $lid ] ) ? 'Taught ' . esc_html( epe_fmt_date( $hist['taught'][ $lid ] ) ) : ( $d > epe_today() ? 'Opens ' : 'Given ' ) . esc_html( epe_fmt_date( $d ) ) ) . ( isset( $hist['homework'][ $lid ] ) ? ' · Homework Given' : '' ) . '</small></a>';
			if ( count( $one ) >= 8 ) break;
		}
		$h .= $one ? '<p class="epe-field-title">2. Choose the lesson you taught</p><div class="epe-hwk-picks">' . implode( '', $one ) . '</div>' : '<p class="epe-muted">This class has no lessons yet. Choose any lesson below.</p>';
	}
	$opts = array();
	foreach ( epe_get_lessons() as $l ) if ( 'lesson' === ( $l->kind ? $l->kind : 'lesson' ) ) $opts[ $l->id ] = epe_level_label( $l->level ) . ' — ' . $l->title;
	$f = '<form method="get" class="epe-inline-form">';
	foreach ( $_GET as $k => $v ) if ( is_string( $v ) && ! in_array( $k, array( 'hw_lesson', 'target', 'for' ), true ) ) $f .= '<input type="hidden" name="' . esc_attr( $k ) . '" value="' . esc_attr( wp_unslash( $v ) ) . '">';
	if ( $for ) $f .= '<input type="hidden" name="target" value="' . esc_attr( $for[0] . ':' . $for[1] ) . '">';
	return $h . epe_details( 'Choose any lesson from the library', $f . '<label>Lesson ' . epe_select( 'hw_lesson', $opts, '', 'Choose a lesson', 'required' ) . '</label> <button class="epe-btn epe-btn-small">Show Homework</button></form>', $for && ! $one );
}

/* ---------- "Play The Games" checks itself ---------- */

/** How many of the games were played since the homework was given: array( played, all, average 0–1 ). */
function epe_hw_games_state( $hw, $sid ) {
	global $wpdb;
	$l    = $hw->lesson_id ? epe_get_lesson( $hw->lesson_id ) : null;
	$keys = $l ? epe_hw_game_keys( $l ) : array();
	if ( ! $keys ) return array( 0, 0, 0 );
	$ids  = array_unique( array_map( 'intval', array_keys( $keys ) ) );
	$got  = array();
	foreach ( $wpdb->get_results( $wpdb->prepare( 'SELECT lesson_id, answers, MAX(score/total) best FROM ' . epe_table( 'attempts' ) . ' WHERE student_id = %d AND total > 0 AND created_at >= %s AND lesson_id IN (' . implode( ',', $ids ) . ') GROUP BY lesson_id, answers', $sid, $hw->created_at ) ) as $r ) {
		$k = (int) $r->lesson_id . ( preg_match( '/^game:(\d+)/', (string) $r->answers, $m ) ? ':' . $m[1] : ':q' );
		if ( isset( $keys[ $k ] ) ) $got[ $k ] = max( isset( $got[ $k ] ) ? $got[ $k ] : 0, (float) $r->best );
	}
	return array( count( $got ), count( $keys ), $got ? array_sum( $got ) / count( $got ) : 0 );
}

/** After a game or quiz: hand in the finished games homework, with the marks. */
add_action( 'epe_attempt_saved', function ( $sid ) {
	global $wpdb;
	foreach ( epe_student_homework( $sid ) as $hw ) {
		if ( 'games' !== $hw->hw_type ) continue;
		if ( $hw->sub_id && ( ! preg_match( '/^\d+%$/', (string) $hw->grade ) ) ) continue; // the teacher wrote another grade
		list( $done, $all, $avg ) = epe_hw_games_state( $hw, $sid );
		if ( ! $all || $done < $all ) continue;
		$pct = round( 100 * $avg );
		if ( $hw->sub_id && $pct <= (int) $hw->grade ) continue;
		$row = array( 'answer_text' => 'Played all ' . $all . ' games. Average of the best marks: ' . $pct . '%.', 'grade' => $pct . '%', 'status' => 'reviewed', 'reviewed_at' => epe_now() );
		if ( $hw->sub_id ) $wpdb->update( epe_table( 'submissions' ), $row, array( 'id' => $hw->sub_id ) );
		else $wpdb->insert( epe_table( 'submissions' ), $row + array( 'homework_id' => $hw->id, 'student_id' => $sid, 'submitted_at' => epe_now(), 'feedback' => $pct >= 80 ? 'Well done! All the games are finished.' : 'All the games are finished. Play them again to get 80% or more.' ) );
	}
} );

/** Student: the box of a games homework. */
function epe_hw_games_box( $hw, $sid ) {
	list( $done, $all ) = epe_hw_games_state( $hw, $sid );
	if ( ! $all ) return '<p class="epe-muted">The games are not ready yet.</p>';
	$url = epe_tab_url( 'lessons', array( 'lesson' => $hw->lesson_id, 'view' => 'games' ) );
	return '<div class="epe-hwk-prog"><div class="epe-bar"><span style="width:' . (int) round( 100 * $done / $all ) . '%"></span></div><strong>' . (int) $done . ' of ' . (int) $all . ' games with marks played</strong></div>'
		. ( epe_lesson_released_to( $hw->lesson_id, $sid ) ? '<p><a class="epe-btn epe-btn-big" href="' . esc_url( $url ) . '">' . epe_icon( 'play', 18 ) . ( $done >= $all ? ' Play Again' : ' Play The Games' ) . '</a></p>' : '<p class="epe-muted">Your teacher will open this lesson soon.</p>' )
		. ( $done < $all ? '<p class="epe-muted">You do not need to send anything. It is finished when you have played every game.</p>' : '' );
}

/** Student: record the voice on the page, or choose a sound file. */
function epe_hw_voice_field() {
	wp_enqueue_script( 'epe-voice', EPE_URL . 'assets/epe-voice.js', array(), EPE_VERSION, true );
	return '<div class="epe-voice"><button type="button" class="epe-btn epe-voice-rec">Record My Voice</button> <span class="epe-voice-time" aria-live="polite"></span><audio controls hidden></audio></div>'
		. epe_field( 'Or choose a sound file', '<input type="file" name="answer_file" accept="audio/*">' );
}
