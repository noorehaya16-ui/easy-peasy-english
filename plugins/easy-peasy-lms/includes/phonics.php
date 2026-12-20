<?php
/**
 * Phonics course: the 42 letter sounds in 7 groups, taught with synthetic phonics.
 * Builds a ready-made lesson pack (one lesson per sound + a review lesson per group) with
 * animated "sound show" videos, tracing, sound and blending games. Teachers record the
 * real sounds once (🎙️ Phonics sounds) and every game plays their voice.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** key => [ group, letters shown, letters to highlight in words, words: word => emoji ] */
function epe_phonics_sounds() {
	static $s = null;
	if ( null !== $s ) return $s;
	$s = array(
		's'  => array( 1, 's',  's',     array( 'sun' => '☀️', 'sock' => '🧦', 'six' => '6️⃣', 'seal' => '🦭' ) ),
		'a'  => array( 1, 'a',  'a',     array( 'ant' => '🐜', 'apple' => '🍎', 'alligator' => '🐊', 'axe' => '🪓' ) ),
		't'  => array( 1, 't',  't',     array( 'tiger' => '🐯', 'tent' => '⛺', 'ten' => '🔟', 'tomato' => '🍅' ) ),
		'i'  => array( 1, 'i',  'i',     array( 'insect' => '🪲', 'igloo' => '🧊', 'ink' => '🖋️' ) ),
		'p'  => array( 1, 'p',  'p',     array( 'parrot' => '🦜', 'pen' => '🖊️', 'pan' => '🍳', 'pizza' => '🍕' ) ),
		'n'  => array( 1, 'n',  'n',     array( 'nest' => '🪺', 'net' => '🥅', 'nose' => '👃', 'nine' => '9️⃣' ) ),
		'ck' => array( 2, 'c k', 'ck|c|k', array( 'cat' => '🐱', 'kite' => '🪁', 'duck' => '🦆', 'clock' => '🕰️' ) ),
		'e'  => array( 2, 'e',  'e',     array( 'egg' => '🥚', 'elephant' => '🐘', 'envelope' => '✉️', 'bed' => '🛏️' ) ),
		'h'  => array( 2, 'h',  'h',     array( 'hat' => '🎩', 'hen' => '🐔', 'horse' => '🐴', 'house' => '🏠' ) ),
		'r'  => array( 2, 'r',  'r',     array( 'rabbit' => '🐰', 'robot' => '🤖', 'rain' => '🌧️', 'ring' => '💍' ) ),
		'm'  => array( 2, 'm',  'm',     array( 'moon' => '🌙', 'mouse' => '🐭', 'milk' => '🥛', 'map' => '🗺️' ) ),
		'd'  => array( 2, 'd',  'd',     array( 'dog' => '🐶', 'drum' => '🥁', 'door' => '🚪', 'duck' => '🦆' ) ),
		'g'  => array( 3, 'g',  'g',     array( 'goat' => '🐐', 'gift' => '🎁', 'grapes' => '🍇', 'girl' => '👧' ) ),
		'o'  => array( 3, 'o',  'o',     array( 'octopus' => '🐙', 'orange' => '🍊', 'ox' => '🐂', 'dog' => '🐶' ) ),
		'u'  => array( 3, 'u',  'u',     array( 'umbrella' => '☂️', 'up' => '⬆️', 'bus' => '🚌', 'sun' => '☀️' ) ),
		'l'  => array( 3, 'l',  'l',     array( 'lion' => '🦁', 'leaf' => '🍃', 'lemon' => '🍋', 'lamp' => '🪔' ) ),
		'f'  => array( 3, 'f',  'f',     array( 'fish' => '🐟', 'fox' => '🦊', 'frog' => '🐸', 'fan' => '🪭' ) ),
		'b'  => array( 3, 'b',  'b',     array( 'ball' => '⚽', 'bee' => '🐝', 'bus' => '🚌', 'banana' => '🍌' ) ),
		'ai' => array( 4, 'ai', 'ai',    array( 'rain' => '🌧️', 'train' => '🚆', 'sail' => '⛵', 'paint' => '🎨' ) ),
		'j'  => array( 4, 'j',  'j',     array( 'juice' => '🧃', 'jacket' => '🧥', 'jump' => '🤸', 'jet' => '✈️' ) ),
		'oa' => array( 4, 'oa', 'oa',    array( 'boat' => '⛵', 'goat' => '🐐', 'coat' => '🧥', 'soap' => '🧼' ) ),
		'ie' => array( 4, 'ie', 'ie',    array( 'tie' => '👔', 'pie' => '🥧', 'fries' => '🍟' ) ),
		'ee' => array( 4, 'ee', 'ee',    array( 'bee' => '🐝', 'tree' => '🌳', 'sheep' => '🐑', 'feet' => '🦶' ) ),
		'or' => array( 4, 'or', 'or',    array( 'fork' => '🍴', 'horse' => '🐴', 'corn' => '🌽', 'storm' => '⛈️' ) ),
		'z'  => array( 5, 'z',  'z',     array( 'zebra' => '🦓', 'zero' => '0️⃣' ) ),
		'w'  => array( 5, 'w',  'w',     array( 'web' => '🕸️', 'window' => '🪟', 'watch' => '⌚', 'worm' => '🪱' ) ),
		'ng' => array( 5, 'ng', 'ng',    array( 'ring' => '💍', 'king' => '🤴', 'sing' => '🎤', 'wing' => '🪽' ) ),
		'v'  => array( 5, 'v',  'v',     array( 'van' => '🚐', 'vase' => '🏺', 'violin' => '🎻', 'volcano' => '🌋' ) ),
		'oo' => array( 5, 'oo', 'oo',    array( 'book' => '📖', 'cook' => '🧑‍🍳', 'foot' => '🦶', 'wood' => '🪵' ) ),
		'oo2' => array( 5, 'oo', 'oo',   array( 'moon' => '🌙', 'spoon' => '🥄', 'food' => '🍲', 'boot' => '👢' ) ),
		'y'  => array( 6, 'y',  'y',     array( 'yo-yo' => '🪀', 'yarn' => '🧶', 'yellow' => '🟡', 'yawn' => '🥱' ) ),
		'x'  => array( 6, 'x',  'x',     array( 'box' => '📦', 'fox' => '🦊', 'six' => '6️⃣', 'taxi' => '🚕' ) ),
		'ch' => array( 6, 'ch', 'ch',    array( 'chair' => '🪑', 'cheese' => '🧀', 'chick' => '🐤', 'chocolate' => '🍫' ) ),
		'sh' => array( 6, 'sh', 'sh',    array( 'ship' => '🚢', 'shell' => '🐚', 'sheep' => '🐑', 'fish' => '🐟' ) ),
		'th' => array( 6, 'th', 'th',    array( 'mother' => '👩', 'father' => '👨', 'feather' => '🪶' ) ),
		'th2' => array( 6, 'th', 'th',   array( 'three' => '3️⃣', 'thumb' => '👍', 'tooth' => '🦷', 'bath' => '🛁' ) ),
		'qu' => array( 7, 'qu', 'qu',    array( 'queen' => '👸' ) ),
		'ou' => array( 7, 'ou', 'ou',    array( 'house' => '🏠', 'mouse' => '🐭', 'cloud' => '☁️', 'mouth' => '👄' ) ),
		'oi' => array( 7, 'oi', 'oi',    array( 'coin' => '🪙', 'oil' => '🛢️', 'toilet' => '🚽' ) ),
		'ue' => array( 7, 'ue', 'ue',    array( 'statue' => '🗽', 'blue' => '🔵' ) ),
		'er' => array( 7, 'er', 'er',    array( 'tiger' => '🐯', 'ladder' => '🪜', 'sister' => '👧', 'letter' => '✉️' ) ),
		'ar' => array( 7, 'ar', 'ar',    array( 'car' => '🚗', 'star' => '⭐', 'jar' => '🫙', 'farm' => '🚜' ) ),
	);
	return $s;
}

/** Words to blend in each group's review: word => [ emoji, sound keys ]. */
function epe_phonics_blends() {
	return array(
		1 => array( 'pan' => array( '🍳', 'p a n' ), 'pin' => array( '📌', 'p i n' ), 'tap' => array( '🚰', 't a p' ), 'nap' => array( '😴', 'n a p' ), 'ant' => array( '🐜', 'a n t' ), 'tin' => array( '🥫', 't i n' ) ),
		2 => array( 'cat' => array( '🐱', 'ck a t' ), 'hen' => array( '🐔', 'h e n' ), 'red' => array( '🔴', 'r e d' ), 'map' => array( '🗺️', 'm a p' ), 'ten' => array( '🔟', 't e n' ), 'net' => array( '🥅', 'n e t' ) ),
		3 => array( 'dog' => array( '🐶', 'd o g' ), 'bug' => array( '🐛', 'b u g' ), 'sun' => array( '☀️', 's u n' ), 'log' => array( '🪵', 'l o g' ), 'fan' => array( '🪭', 'f a n' ), 'bed' => array( '🛏️', 'b e d' ) ),
		4 => array( 'rain' => array( '🌧️', 'r ai n' ), 'goat' => array( '🐐', 'g oa t' ), 'tie' => array( '👔', 't ie' ), 'bee' => array( '🐝', 'b ee' ), 'fork' => array( '🍴', 'f or ck' ), 'jet' => array( '✈️', 'j e t' ) ),
		5 => array( 'wing' => array( '🪽', 'w i ng' ), 'web' => array( '🕸️', 'w e b' ), 'ring' => array( '💍', 'r i ng' ), 'van' => array( '🚐', 'v a n' ), 'book' => array( '📖', 'b oo ck' ), 'moon' => array( '🌙', 'm oo2 n' ) ),
		6 => array( 'box' => array( '📦', 'b o x' ), 'chip' => array( '🍟', 'ch i p' ), 'ship' => array( '🚢', 'sh i p' ), 'chick' => array( '🐤', 'ch i ck' ), 'fish' => array( '🐟', 'f i sh' ), 'bath' => array( '🛁', 'b a th2' ) ),
		7 => array( 'queen' => array( '👸', 'qu ee n' ), 'cloud' => array( '☁️', 'ck l ou d' ), 'coin' => array( '🪙', 'ck oi n' ), 'car' => array( '🚗', 'ck ar' ), 'star' => array( '⭐', 's t ar' ), 'farm' => array( '🚜', 'f ar m' ) ),
	);
}

/** The letters a sound key is written with inside a blend word (c or k for "ck"). */
function epe_phonics_part_letters( $key, $word, $pos ) {
	if ( 'ck' === $key ) return substr( $word, $pos, 2 ) === 'ck' ? 'ck' : substr( $word, $pos, 1 );
	if ( 'oo2' === $key ) return 'oo';
	if ( 'th2' === $key ) return 'th';
	return $key;
}

/** Data the player needs about every sound (letters, highlight rule, a fallback word). */
function epe_phonics_sound_info() {
	$out = array();
	foreach ( epe_phonics_sounds() as $k => $s ) {
		$words     = array_keys( $s[3] );
		$out[ $k ] = array( 'g' => $s[1], 'm' => $s[2], 'w' => $words[0] );
	}
	return $out;
}

/** Build the lesson pack (same format as the Kids course JSON). */
function epe_phonics_pack() {
	$sounds  = epe_phonics_sounds();
	$keys    = array_keys( $sounds );
	$lessons = array();
	$order   = 0;
	$groups  = array();
	foreach ( $sounds as $k => $s ) $groups[ $s[0] ][] = $k;
	foreach ( $groups as $gnum => $gkeys ) {
		$unit = implode( ' ', array_map( function ( $k ) use ( $sounds ) { return $sounds[ $k ][1]; }, $gkeys ) );
		foreach ( $gkeys as $k ) {
			$s     = $sounds[ $k ];
			$idx   = array_search( $k, $keys, true );
			$known = array_slice( $keys, 0, max( 6, $idx + 1 ) ); // sounds met so far (at least the first group)
			$other = array_values( array_filter( $known, function ( $o ) use ( $k, $sounds ) { return $o !== $k && $sounds[ $o ][1] !== $sounds[ $k ][1]; } ) );
			$recent = array_slice( array_reverse( $other ), 0, 6 );
			// Hear the sound -> tap its letters
			$pick = array();
			for ( $q = 0; $q < 4; $q++ ) {
				$opts   = array( $k, $recent[ $q % count( $recent ) ], $recent[ ( $q + 2 ) % count( $recent ) ] );
				$pick[] = array( 'answer' => $k, 'options' => array_values( array_unique( $opts ) ) );
			}
			// Hear the sound -> tap the picture that has it
			$pics = array();
			$pats = explode( '|', $s[2] );
			$pool = array();
			foreach ( $recent as $o ) foreach ( $sounds[ $o ][3] as $ow => $oe ) {
				$clash = false;
				foreach ( $pats as $pt ) if ( false !== strpos( $ow, $pt ) ) $clash = true;
				if ( ! $clash && ! isset( $s[3][ $ow ] ) ) $pool[ $ow ] = $oe;
			}
			$pw = array_keys( $pool );
			$wi = 0;
			foreach ( $s[3] as $w => $e ) {
				$a1     = $pw[ ( $wi * 2 ) % count( $pw ) ];
				$a2     = $pw[ ( $wi * 2 + 1 ) % count( $pw ) ];
				$pics[] = array( 'sound' => $k, 'answer' => $w, 'options' => array( array( 'w' => $w, 'e' => $e ), array( 'w' => $a1, 'e' => $pool[ $a1 ] ), array( 'w' => $a2, 'e' => $pool[ $a2 ] ) ) );
				$wi++;
			}
			$wlist = implode( ', ', array_keys( $s[3] ) );
			$lessons[] = array(
				'lesson_id' => 'PH-' . sprintf( '%02d', ++$order ) . '-' . $k, 'course' => 'Phonics', 'level' => 'phonics', 'unit_label' => 'Group',
				'unit_number' => $gnum, 'unit_title' => $unit, 'unlock_order' => $order,
				'lesson_title' => 'Sound “' . $s[1] . '”' . ( 'oo2' === $k ? ' (long, as in moon)' : ( 'oo' === $k ? ' (short, as in book)' : ( 'th2' === $k ? ' (as in three)' : ( 'th' === $k ? ' (as in this)' : '' ) ) ) ),
				'goal' => 'hear, say and write the sound “' . $s[1] . '” and find it in words: ' . $wlist . '.',
				'lesson_type' => 'Phonics', 'unit_goal' => 'Group ' . $gnum . ' sounds: ' . $unit,
				'materials' => 'Letter card “' . $s[1] . '”, pictures or real objects (' . $wlist . '), whiteboard.',
				'homework' => 'Find 3 things at home that have the sound “' . $s[1] . '”. Draw them and write the letters “' . $s[1] . '” 5 times.',
				'unit_words' => array_map( function ( $w ) { return array( 'word' => $w ); }, array_keys( $s[3] ) ),
				'lesson_content_markdown' => "1. **Warm-up (3 min):** sing or say the sounds you know. Children say each sound when you show its card.\n"
					. "2. **New sound (5 min):** play the Sound show. Say “" . $s[1] . "” together. Show the mouth shape slowly. Children copy the sound three times.\n"
					. "3. **Words (5 min):** show the pictures ($wlist). Children say the word and listen for “" . $s[1] . "”.\n"
					. "4. **Write it (5 min):** write “" . $s[1] . "” in the air, on the table, then trace it in the game.\n"
					. "5. **Games (7 min):** Which letters? and Which picture?\n"
					. '6. **Goodbye:** each child says one word with the sound “' . $s[1] . '”.',
				'games' => array(
					array( 'game_type' => 'sound_show', 'title' => 'Sound show: “' . $s[1] . '”', 'instructions' => 'Watch, listen and say the sound with Mr. Lemon.', 'sound' => $k, 'words' => array_map( function ( $w, $e ) { return array( 'w' => $w, 'e' => $e ); }, array_keys( $s[3] ), $s[3] ) ),
					array( 'game_type' => 'trace', 'title' => 'Write it', 'instructions' => 'Trace the letters with your finger.', 'letters' => array( str_replace( ' ', '', $s[1] ) ) ),
					array( 'game_type' => 'sound_pick', 'title' => 'Which letters?', 'instructions' => 'Listen to the sound. Tap the letters that make it.', 'questions' => $pick ),
					array( 'game_type' => 'picture_sound', 'title' => 'Which picture?', 'instructions' => 'Listen to the sound. Tap the picture that has this sound.', 'questions' => $pics ),
				),
			);
		}
		// Group review: all sounds of the group, blending, memory, tracing
		$pick = array();
		foreach ( $gkeys as $i => $k ) {
			$alts   = array_values( array_filter( $gkeys, function ( $o ) use ( $k, $sounds ) { return $o !== $k && $sounds[ $o ][1] !== $sounds[ $k ][1]; } ) );
			$pick[] = array( 'answer' => $k, 'options' => array( $k, $alts[ $i % count( $alts ) ], $alts[ ( $i + 1 ) % count( $alts ) ] ) );
		}
		$blend = array();
		$bl    = epe_phonics_blends();
		$bw    = array_keys( $bl[ $gnum ] );
		foreach ( $bl[ $gnum ] as $w => $b ) {
			$parts = array();
			$pos   = 0;
			foreach ( explode( ' ', $b[1] ) as $pk ) { $l = epe_phonics_part_letters( $pk, $w, $pos ); $parts[] = array( 'k' => $pk, 'g' => $l ); $pos += strlen( $l ); }
			$i       = array_search( $w, $bw, true );
			$o1      = $bw[ ( $i + 1 ) % count( $bw ) ];
			$o2      = $bw[ ( $i + 3 ) % count( $bw ) ];
			$blend[] = array( 'word' => $w, 'parts' => $parts, 'answer' => $w, 'options' => array( array( 'w' => $w, 'e' => $b[0] ), array( 'w' => $o1, 'e' => $bl[ $gnum ][ $o1 ][0] ), array( 'w' => $o2, 'e' => $bl[ $gnum ][ $o2 ][0] ) ) );
		}
		$pairs = array();
		$seen = array();
		foreach ( $gkeys as $k ) { if ( isset( $seen[ $sounds[ $k ][1] ] ) ) continue; $seen[ $sounds[ $k ][1] ] = 1; $w = array_keys( $sounds[ $k ][3] ); $pairs[] = array( 'word' => $sounds[ $k ][1], 'emoji' => $sounds[ $k ][3][ $w[0] ], 'say' => $w[0] ); }
		$lessons[] = array(
			'lesson_id' => 'PH-' . sprintf( '%02d', ++$order ) . '-review' . $gnum, 'course' => 'Phonics', 'level' => 'phonics', 'unit_label' => 'Group',
			'unit_number' => $gnum, 'unit_title' => $unit, 'unlock_order' => $order,
			'lesson_title' => 'Group ' . $gnum . ' review: ' . $unit . ' + blending',
			'goal' => 'remember the group ' . $gnum . ' sounds (' . $unit . ') and blend them into words: ' . implode( ', ', $bw ) . '.',
			'lesson_type' => 'Phonics review', 'unit_goal' => 'Group ' . $gnum . ' sounds: ' . $unit,
			'materials' => 'Sound cards for ' . $unit . ', word cards (' . implode( ', ', $bw ) . ').',
			'homework' => 'Read these words to a grown-up: ' . implode( ', ', $bw ) . '. Say each sound, then the whole word.',
			'unit_words' => array_map( function ( $w ) { return array( 'word' => $w ); }, $bw ),
			'lesson_content_markdown' => "1. **Sound race (5 min):** show the cards " . $unit . " fast. Children say the sounds.\n"
				. "2. **Blending (10 min):** point to each letter of a word, say the sounds, then run them together: c-a-t → cat. Children copy.\n"
				. "3. **Games (10 min):** Which letters?, Blend it! and Memory match.\n"
				. "4. **Write (5 min):** children write the group's letters from memory.",
			'games' => array(
				array( 'game_type' => 'sound_pick', 'title' => 'Which letters?', 'instructions' => 'Listen to the sound. Tap the letters that make it.', 'questions' => $pick ),
				array( 'game_type' => 'blend_it', 'title' => 'Blend it!', 'instructions' => 'Tap each letter to hear its sound. Then tap Blend and choose the picture.', 'questions' => $blend ),
				array( 'game_type' => 'memory_match', 'title' => 'Memory match', 'instructions' => 'Find the letters and the picture that starts with that sound.', 'pairs' => $pairs ),
				array( 'game_type' => 'trace', 'title' => 'Write the group', 'instructions' => 'Trace each one with your finger.', 'letters' => array_values( array_unique( array_map( function ( $k ) use ( $sounds ) { return str_replace( ' ', '', $sounds[ $k ][1] ); }, $gkeys ) ) ) ),
			),
		);
	}
	return array( 'course' => 'Phonics', 'lessons' => $lessons );
}

/* ---------- Teacher-recorded sounds ---------- */

function epe_phonics_audio() {
	$a = get_option( 'epe_phonics_audio', array() );
	return is_array( $a ) ? $a : array();
}

/** key => URL of the teacher's recording (only sounds that have one). */
function epe_phonics_recorded_urls() {
	$keys = array_keys( epe_phonics_sounds() );
	$out  = array();
	foreach ( epe_phonics_audio() as $k => $rel ) {
		$i = array_search( $k, $keys, true );
		if ( false !== $i && $rel ) $out[ $k ] = add_query_arg( 'v', substr( md5( $rel ), 0, 6 ), epe_file_url( 'phon', $i ) );
	}
	return $out;
}

/** key => URL to play: the teacher's recording, otherwise the built-in computer voice. */
function epe_phonics_sound_urls() {
	$out = epe_phonics_recorded_urls();
	foreach ( array_keys( epe_phonics_sounds() ) as $k ) {
		if ( ! isset( $out[ $k ] ) && is_readable( EPE_DIR . 'assets/phonics/' . $k . '.mp3' ) ) $out[ $k ] = EPE_URL . 'assets/phonics/' . $k . '.mp3?ver=' . EPE_VERSION;
	}
	return $out;
}

/** Path of a recorded sound for the file server (any logged-in portal user may play it). */
function epe_phonics_file_for( $index ) {
	$keys = array_keys( epe_phonics_sounds() );
	if ( ! isset( $keys[ $index ] ) ) return '';
	if ( ! ( epe_is_staff() || epe_is_student() || epe_is_parent() ) ) return '';
	$a = epe_phonics_audio();
	return isset( $a[ $keys[ $index ] ] ) ? $a[ $keys[ $index ] ] : '';
}

add_action( 'wp_ajax_epe_phonics_sound', function () {
	if ( ! epe_is_staff() || ! check_ajax_referer( 'epe_phonics_sound', 'nonce', false ) ) wp_send_json_error( 'Please log in again.', 403 );
	$key = isset( $_POST['key'] ) ? sanitize_key( wp_unslash( $_POST['key'] ) ) : '';
	if ( ! isset( epe_phonics_sounds()[ $key ] ) ) wp_send_json_error( 'Unknown sound.', 400 );
	$a = epe_phonics_audio();
	if ( ! empty( $_POST['remove'] ) ) {
		if ( ! empty( $a[ $key ] ) ) epe_trash_add( 'phonics', 'Phonics sound: ' . $key, array(), array( $a[ $key ] ), array( 'key' => $key, 'name' => $key . '.' . pathinfo( $a[ $key ], PATHINFO_EXTENSION ) ) );
		unset( $a[ $key ] );
		update_option( 'epe_phonics_audio', $a, false );
		wp_send_json_success( array( 'url' => '' ) );
	}
	if ( ! empty( $_FILES['audio']['size'] ) && $_FILES['audio']['size'] > 5 * MB_IN_BYTES ) wp_send_json_error( 'Please keep the sound short (under 5 MB).', 400 );
	$file = epe_save_upload( 'audio', 'recording' );
	if ( ! $file || is_wp_error( $file ) ) wp_send_json_error( $file ? $file->get_error_message() : 'No sound received.', 400 );
	if ( ! empty( $a[ $key ] ) ) epe_trash_add( 'phonics', 'Phonics sound: ' . $key . ' (old recording)', array(), array( $a[ $key ] ), array( 'key' => $key, 'name' => $key . '.' . pathinfo( $a[ $key ], PATHINFO_EXTENSION ) ) );
	$a[ $key ] = $file[0];
	update_option( 'epe_phonics_audio', $a, false );
	$urls = epe_phonics_recorded_urls();
	wp_send_json_success( array( 'url' => $urls[ $key ] ) );
} );

/** Staff panel: record or upload the 42 sounds. */
function epe_phonics_recorder() {
	epe_enqueue_games();
	$urls = epe_phonics_sound_urls();
	$mine = epe_phonics_recorded_urls();
	$n    = count( $mine );
	$cfg  = array( 'ajax' => admin_url( 'admin-ajax.php' ), 'nonce' => wp_create_nonce( 'epe_phonics_sound' ) );
	$h    = '<p>Record each sound once, in your own voice: say only the <strong>sound</strong> (for “s” say <em>sss</em>, not “ess”). All phonics games and Sound shows will play your recording. Until you record a sound, the games use a built-in computer voice (✓ green = your voice; ▶ plays what students hear now).</p>';
	$h   .= '<div class="epe-phon-rec" data-cfg="' . esc_attr( wp_json_encode( $cfg ) ) . '">';
	$grp  = 0;
	foreach ( epe_phonics_sounds() as $k => $s ) {
		if ( $s[0] !== $grp ) { $grp = $s[0]; $h .= '<h4>Group ' . $grp . '</h4>'; }
		$w   = array_keys( $s[3] );
		$h  .= '<div class="epe-phon-item' . ( isset( $mine[ $k ] ) ? ' has-rec' : '' ) . '" data-key="' . esc_attr( $k ) . '" data-url="' . esc_attr( isset( $urls[ $k ] ) ? $urls[ $k ] : '' ) . '" data-builtin="' . esc_attr( is_readable( EPE_DIR . 'assets/phonics/' . $k . '.mp3' ) ? EPE_URL . 'assets/phonics/' . $k . '.mp3?ver=' . EPE_VERSION : '' ) . '">'
			. '<strong>' . esc_html( $s[1] ) . '</strong><small>' . esc_html( $w[0] ) . '</small>'
			. '<span class="epe-phon-btns"><button type="button" class="epe-btn epe-btn-small epe-btn-light" data-do="play" title="Play">▶</button>'
			. '<button type="button" class="epe-btn epe-btn-small" data-do="rec" title="Record">🎤</button>' . '<button type="button" class="epe-btn epe-btn-small epe-btn-light epe-phon-reset" data-do="reset" title="Remove my recording (use the built-in voice)">↩</button>'
			. '<label class="epe-btn epe-btn-small epe-btn-light" title="Upload a sound file">📁<input type="file" accept="audio/*" hidden></label></span></div>';
	}
	$h .= '</div>';
	return epe_details( '🎙️ Phonics sounds — ' . $n . ' of ' . count( epe_phonics_sounds() ) . ' in your voice (the rest use the built-in voice)', $h, isset( $_GET['level'] ) && 'phonics' === $_GET['level'] && $n < 42 );
}
