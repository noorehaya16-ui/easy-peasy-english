<?php
/**
 * Game types and the plain-text formats their content is written in.
 * New games are only data (a type + text), so they never need a plugin update.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epg_formats() {
	return array(
		'pairs'     => array(
			'label'   => 'Pairs: one per line, "word = meaning"',
			'help'    => 'One pair per line: left side = right side. Use img:https://… or pic:ship on either side for a picture, and snd:sh for a phonics sound.',
			'example' => "cat = a small pet that says meow\ndog = a pet that barks\ncow = a farm animal that gives milk\nhen = a farm bird that lays eggs\nfish = it swims in water\nbird = it can fly",
		),
		'words'     => array(
			'label'   => 'Words with a clue: "WORD = clue"',
			'help'    => 'One word per line, then = and a clue (the clue is optional for Word Search). Letters only in the word.',
			'example' => "apple = a red or green fruit\nbanana = a long yellow fruit\norange = a round fruit and a colour\ngrape = small fruit that grows in bunches\nmango = the king of fruits in Pakistan\nlemon = a sour yellow fruit",
		),
		'quiz'      => array(
			'label'   => 'Questions with options',
			'help'    => 'Question on one line, then options: "* " for a correct one and "- " for a wrong one. Leave an empty line between questions. Optional picture line: img:https://… or pic:ship. Optional sound line: snd:sh (a real phonics sound). Options can be pic:ship too.',
			'example' => "What is the past of \"go\"?\n* went\n- goed\n- gone\n\nShe ___ a teacher.\n- are\n* is\n- am\n\nWhich word is a colour?\n- table\n* green\n- run",
		),
		'truefalse' => array(
			'label'   => 'Statements: "sentence = true/false | reason | Urdu reason"',
			'help'    => 'One statement per line, then = true or = false. You can add the reason after a | in English, then another | and the reason in Urdu. The reason is shown after the player answers.',
			'example' => "The sun rises in the east. = true | Every morning the sun comes up in the east. | سورج ہر صبح مشرق سے نکلتا ہے۔\nA week has eight days. = false | A week has seven days. | ایک ہفتے میں سات دن ہوتے ہیں۔\n\"Children\" is the plural of \"child\". = true\nThe past of \"eat\" is \"eated\". = false | \"Eat\" is irregular: the past is \"ate\". | \"Eat\" بے قاعدہ فعل ہے، اس کا ماضی \"ate\" ہے۔",
		),
		'sentences' => array(
			'label'   => 'Sentences, one per line',
			'help'    => 'One full sentence per line. The game mixes up the words.',
			'example' => "I go to school every day.\nShe is reading a book.\nWe played cricket yesterday.\nMy brother likes ice cream.",
		),
		'gaps'      => array(
			'label'   => 'Sentences with [missing] words',
			'help'    => 'One sentence per line. Put the missing word in square brackets, like: I [am] happy.',
			'example' => "I [am] a student.\nThey [are] my friends.\nHe [has] two sisters.\nWe [were] at home yesterday.\nShe [doesn't] like tea.",
		),
		'groups'    => array(
			'label'   => 'Groups: "Group: item, item, item"',
			'help'    => 'One group per line: the group name, a colon, then the items with commas. 2 to 5 groups. Items can be pic:ship (a picture). A group name can be snd:sh (a phonics sound), like "snd:sh: pic:ship, pic:fish".',
			'example' => "Nouns: teacher, book, city, apple, dog\nVerbs: run, eat, write, sleep, jump\nAdjectives: happy, tall, blue, cold, beautiful",
		),
		'list'      => array(
			'label'   => 'A list, one item per line (speaking help: "question | starter / starter | word, word | Urdu meaning")',
			'help'    => 'One item per line (a word, a question or a speaking prompt). For speaking games add help after |: sentence starters separated by /, then useful words separated by commas, then the question in Urdu. The player sees them under Help Me Start, Useful Words and Urdu Meaning.',
			'example' => "Tell me about your best friend. | My best friend is ... / We met at ... | kind, funny, helpful, school, together | اپنے سب سے اچھے دوست کے بارے میں بتائیں۔\nWhat did you do last weekend?\nDescribe your favourite food.\nWhat do you want to be in the future?\nTalk about your city.\nWhat makes you happy?",
		),
		'order'     => array(
			'label'   => 'Items in the correct order',
			'help'    => 'Write the items in the CORRECT order, one per line. The game mixes them up.',
			'example' => "Wake up\nBrush your teeth\nHave breakfast\nGo to school\nCome home\nDo homework",
		),
	);
}

function epg_types() {
	return array(
		'quiz'        => array( 'label' => 'Quiz', 'icon' => '', 'format' => 'quiz', 'scored' => true, 'how' => 'Choose the right answer.', 'how_ur' => 'صحیح جواب چنیں۔' ),
		'gameshow'    => array( 'label' => 'Quiz Show', 'icon' => '', 'format' => 'quiz', 'scored' => true, 'how' => 'Answer fast for more points. You have 3 lives and one 50:50 help.', 'how_ur' => 'جلدی جواب دیں تو زیادہ پوائنٹس ملیں گے۔ آپ کے پاس 3 زندگیاں ہیں اور ایک بار 50:50 کی مدد۔' ),
		'truefalse'   => array( 'label' => 'True or False', 'icon' => '', 'format' => 'truefalse', 'scored' => true, 'how' => 'Is it true or false? Be quick!', 'how_ur' => 'یہ جملہ صحیح ہے یا غلط؟ True یا False دبائیں۔ جواب کے بعد وجہ بھی دیکھیں۔' ),
		'match'       => array( 'label' => 'Match Up', 'icon' => '', 'format' => 'pairs', 'scored' => true, 'how' => 'Tap an answer, then tap the word it goes with. Press Check.', 'how_ur' => 'پہلے جواب پر ٹیپ کریں، پھر اس لفظ پر ٹیپ کریں جس کے ساتھ وہ جاتا ہے۔ آخر میں Check دبائیں۔' ),
		'memory'      => array( 'label' => 'Memory Cards', 'icon' => '', 'format' => 'pairs', 'scored' => true, 'how' => 'Turn over two cards. Find the cards that go together.', 'how_ur' => 'دو کارڈ پلٹیں اور وہ کارڈ ڈھونڈیں جو آپس میں ملتے ہیں۔' ),
		'findmatch'   => array( 'label' => 'Find the Match', 'icon' => '', 'format' => 'pairs', 'scored' => true, 'how' => 'Read the clue and tap the word that matches it.', 'how_ur' => 'اشارہ پڑھیں اور وہ لفظ ٹیپ کریں جو اس سے ملتا ہے۔' ),
		'flashcards'  => array( 'label' => 'Flash Cards', 'icon' => '', 'format' => 'pairs', 'scored' => true, 'how' => 'Look at the card, say the answer, then flip it to check.', 'how_ur' => 'کارڈ دیکھیں، جواب بولیں، پھر کارڈ پلٹ کر چیک کریں۔' ),
		'balloon'     => array( 'label' => 'Balloon Pop', 'icon' => '', 'format' => 'pairs', 'scored' => true, 'how' => 'Read the clue and pop the balloon with the right word before it flies away.', 'how_ur' => 'اشارہ پڑھیں اور صحیح لفظ والا غبارہ اڑنے سے پہلے پھوڑ دیں۔' ),
		'whack'       => array( 'label' => 'Pop-Up Moles', 'icon' => '', 'format' => 'pairs', 'scored' => true, 'how' => 'Tap the mole holding the right word. Leave the others!', 'how_ur' => 'اسی چھچھوندر پر ٹیپ کریں جس کے پاس صحیح لفظ ہے، باقی کو چھوڑ دیں۔' ),
		'anagram'     => array( 'label' => 'Anagram', 'icon' => '', 'format' => 'words', 'scored' => true, 'how' => 'Put the letters in the right order to make the word.', 'how_ur' => 'حروف کو صحیح ترتیب میں لگا کر لفظ بنائیں۔' ),
		'hangman'     => array( 'label' => 'Save the Balloons', 'icon' => '', 'format' => 'words', 'scored' => true, 'how' => 'Guess the word one letter at a time. Every wrong letter pops a balloon.', 'how_ur' => 'ایک ایک حرف کر کے لفظ بوجھیں۔ ہر غلط حرف پر ایک غبارہ پھٹ جاتا ہے۔' ),
		'typeanswer'  => array( 'label' => 'Type the Answer', 'icon' => '', 'format' => 'words', 'scored' => true, 'how' => 'Read the clue and type the word.', 'how_ur' => 'اشارہ پڑھیں اور لفظ ٹائپ کریں۔' ),
		'wordsearch'  => array( 'label' => 'Word Search', 'icon' => '', 'format' => 'words', 'scored' => true, 'how' => 'Find the hidden words. Tap the first letter, then the last letter (or drag).', 'how_ur' => 'چھپے ہوئے الفاظ ڈھونڈیں۔ پہلے حرف پر ٹیپ کریں پھر آخری حرف پر (یا انگلی سے کھینچیں)۔' ),
		'crossword'   => array( 'label' => 'Crossword', 'icon' => '', 'format' => 'words', 'scored' => true, 'how' => 'Read the clues and fill in the crossword.', 'how_ur' => 'اشارے پڑھیں اور خانوں میں الفاظ لکھ کر کراس ورڈ مکمل کریں۔' ),
		'unjumble'    => array( 'label' => 'Make the Sentence', 'icon' => '', 'format' => 'sentences', 'scored' => true, 'how' => 'Tap the words in the right order to make the sentence.', 'how_ur' => 'الفاظ کو صحیح ترتیب میں ٹیپ کر کے جملہ بنائیں۔' ),
		'missingword' => array( 'label' => 'Missing Word', 'icon' => '', 'format' => 'gaps', 'scored' => true, 'how' => 'Tap a word, then tap the gap where it goes. Press Check.', 'how_ur' => 'ایک لفظ پر ٹیپ کریں، پھر اس خالی جگہ پر ٹیپ کریں جہاں وہ آتا ہے۔ آخر میں Check دبائیں۔' ),
		'groupsort'   => array( 'label' => 'Group Sort', 'icon' => '', 'format' => 'groups', 'scored' => true, 'how' => 'Put each word in the right group.', 'how_ur' => 'ہر لفظ کو اس کے صحیح گروپ میں ڈالیں۔' ),
		'speedsort'   => array( 'label' => 'Speed Sort', 'icon' => '', 'format' => 'groups', 'scored' => true, 'how' => 'Sort as many words as you can before the time ends!', 'how_ur' => 'وقت ختم ہونے سے پہلے زیادہ سے زیادہ الفاظ ان کے گروپ میں ڈالیں۔' ),
		'rankorder'   => array( 'label' => 'Put in Order', 'icon' => '', 'format' => 'order', 'scored' => true, 'how' => 'Move the items up and down to put them in the right order.', 'how_ur' => 'چیزوں کو اوپر نیچے کر کے صحیح ترتیب میں لگائیں۔' ),
		'wheel'       => array( 'label' => 'Spin the Wheel', 'icon' => '', 'format' => 'list', 'scored' => false, 'how' => 'Spin the wheel and answer or talk about what it lands on.', 'how_ur' => 'پہیہ گھمائیں اور جس پر رکے اس کا جواب دیں یا اس کے بارے میں بولیں۔' ),
		'openbox'     => array( 'label' => 'Open the Box', 'icon' => '', 'format' => 'list', 'scored' => false, 'how' => 'Pick a box, open it and answer what is inside.', 'how_ur' => 'کوئی ڈبہ چنیں، اسے کھولیں اور اندر والے سوال کا جواب دیں۔' ),
		'randomcards' => array( 'label' => 'Speaking Cards', 'icon' => '', 'format' => 'list', 'scored' => false, 'how' => 'Take a card and speak about it.', 'how_ur' => 'ایک کارڈ لیں اور اس کے بارے میں انگریزی میں بولیں۔' ),
	);
}

/**
 * One side of an item:
 * "img:https://…" → a picture from a link.
 * "pic:ship"      → a built-in 3D picture with the word under it (assets/pics).
 * "pico:ship"     → the same picture without the word (for spelling and listening games).
 * "snd:sh"        → a phonics sound button that plays a real recording (assets/phonics).
 * "sndo:sh"       → the same sound button without the letters (so the player must listen).
 * Anything else   → plain text.
 */
function epg_side( $s ) {
	$s = trim( $s );
	if ( preg_match( '#^img:\s*(https?://\S+)$#i', $s, $m ) ) {
		$u = esc_url_raw( $m[1], array( 'http', 'https' ) );
		return $u ? array( 'img' => $u ) : '';
	}
	if ( preg_match( '#^pic(o?):\s*([a-z][a-z \-]*)$#i', $s, $m ) ) {
		$w = strtolower( trim( $m[2] ) );
		$f = str_replace( ' ', '-', $w );
		if ( file_exists( EPG_DIR . 'assets/pics/' . $f . '.webp' ) ) {
			$o = array( 'img' => EPG_URL . 'assets/pics/' . $f . '.webp', 't' => $w );
			if ( 'o' === strtolower( $m[1] ) ) $o['nw'] = 1; // "pico:" = picture only, no word under it
			return $o;
		}
		return sanitize_text_field( $w );
	}
	if ( preg_match( '#^snd(o?):\s*([a-z]{1,3}2?)$#i', $s, $m ) ) {
		$k = strtolower( $m[2] );
		if ( file_exists( EPG_DIR . 'assets/phonics/' . $k . '.mp3' ) ) {
			$o = array( 'snd' => EPG_URL . 'assets/phonics/' . $k . '.mp3', 't' => rtrim( $k, '2' ) );
			if ( 'o' === strtolower( $m[1] ) ) $o['nw'] = 1; // "sndo:" = the sound button only, no letters shown
			return $o;
		}
		return sanitize_text_field( rtrim( $k, '2' ) );
	}
	return sanitize_text_field( $s );
}

/** The words that have a built-in picture (for the editor help). */
function epg_pic_words() {
	$out = array();
	foreach ( (array) glob( EPG_DIR . 'assets/pics/*.webp' ) as $f ) $out[] = str_replace( '-', ' ', basename( $f, '.webp' ) );
	return $out;
}

function epg_lines( $text ) {
	$text = str_replace( array( "\r\n", "\r" ), "\n", (string) $text );
	return array_values( array_filter( array_map( 'trim', explode( "\n", $text ) ), 'strlen' ) );
}

function epg_split_eq( $line ) {
	$p = strpos( $line, '=' );
	if ( false === $p ) return null;
	return array( trim( substr( $line, 0, $p ) ), trim( substr( $line, $p + 1 ) ) );
}

function epg_letters_only( $w ) {
	return strtoupper( preg_replace( '/[^A-Za-z]/', '', $w ) );
}

/**
 * Parse a game's text for a type. Returns array( 'items' => array, 'errors' => array of strings ).
 */
function epg_parse( $type, $text ) {
	$types = epg_types();
	if ( ! isset( $types[ $type ] ) ) return array( 'items' => array(), 'errors' => array( 'Unknown game type.' ) );
	$format = $types[ $type ]['format'];
	$items  = array();
	$errors = array();
	$lines  = epg_lines( $text );

	switch ( $format ) {
		case 'pairs':
			foreach ( $lines as $i => $l ) {
				$p = epg_split_eq( $l );
				if ( ! $p || '' === $p[0] || '' === $p[1] ) { $errors[] = 'Line ' . ( $i + 1 ) . ' needs "left = right".'; continue; }
				$a = epg_side( $p[0] ); $b = epg_side( $p[1] );
				if ( '' === $a || '' === $b ) { $errors[] = 'Line ' . ( $i + 1 ) . ' is empty on one side.'; continue; }
				$items[] = array( 'a' => $a, 'b' => $b );
			}
			$min = 2;
			break;

		case 'words':
			foreach ( $lines as $i => $l ) {
				$p    = epg_split_eq( $l );
				$word = trim( $p ? $p[0] : $l );
				$clue = $p ? epg_side( $p[1] ) : '';
				$word = sanitize_text_field( $word );
				$len  = strlen( epg_letters_only( $word ) );
				if ( $len < 2 || $len > 14 ) { $errors[] = 'Line ' . ( $i + 1 ) . ': the word must have 2 to 14 letters.'; continue; }
				if ( in_array( $type, array( 'crossword', 'typeanswer' ), true ) && '' === $clue ) {
					$errors[] = 'Line ' . ( $i + 1 ) . ': add a clue after =.'; continue;
				}
				$items[] = array( 'w' => $word, 'clue' => $clue );
			}
			$min = 'crossword' === $type ? 3 : 2;
			break;

		case 'quiz':
			$text   = str_replace( array( "\r\n", "\r" ), "\n", (string) $text );
			$blocks = preg_split( "/\n\s*\n/", trim( $text ) );
			foreach ( $blocks as $bi => $b ) {
				$q = ''; $img = ''; $snd = ''; $opts = array();
				foreach ( epg_lines( $b ) as $l ) {
					if ( preg_match( '/^([*\-])\s*(.+)$/u', $l, $m ) ) {
						$opts[] = array( 't' => epg_side( $m[2] ), 'ok' => '*' === $m[1] );
					} elseif ( preg_match( '#^(img:\s*https?://|pico?:)#i', $l ) ) {
						$s = epg_side( $l ); if ( is_array( $s ) && ! empty( $s['img'] ) ) $img = $s['img'];
					} elseif ( preg_match( '#^sndo?:#i', $l ) ) {
						$s = epg_side( $l ); if ( is_array( $s ) && ! empty( $s['snd'] ) ) $snd = $s['snd'];
					} else {
						$q = trim( $q . ' ' . sanitize_text_field( $l ) );
					}
				}
				$okc = count( array_filter( $opts, function ( $o ) { return $o['ok']; } ) );
				if ( ( '' === $q && '' === $img && '' === $snd ) || count( $opts ) < 2 || $okc < 1 ) { $errors[] = 'Question ' . ( $bi + 1 ) . ' needs a question, 2+ options and one "* " correct option.'; continue; }
				$items[] = array( 'q' => $q, 'img' => $img, 'snd' => $snd, 'opts' => array_slice( $opts, 0, 6 ) );
			}
			$min = 1;
			break;

		case 'truefalse':
			foreach ( $lines as $i => $l ) {
				/* Optional reasons: "statement = false | reason in English | reason in Urdu" */
				$parts = array_map( 'trim', explode( '|', $l ) );
				$main  = array_shift( $parts );
				$p = strrpos( $main, '=' );
				$v = false === $p ? '' : strtolower( trim( substr( $main, $p + 1 ) ) );
				$s = false === $p ? '' : sanitize_text_field( trim( substr( $main, 0, $p ) ) );
				if ( '' === $s || ! in_array( $v, array( 'true', 'false', 't', 'f', 'yes', 'no' ), true ) ) { $errors[] = 'Line ' . ( $i + 1 ) . ' needs "statement = true" or "= false".'; continue; }
				$it = array( 's' => $s, 'v' => in_array( $v, array( 'true', 't', 'yes' ), true ) );
				if ( isset( $parts[0] ) && '' !== $parts[0] ) $it['why'] = sanitize_text_field( $parts[0] );
				if ( isset( $parts[1] ) && '' !== $parts[1] ) $it['why_ur'] = sanitize_text_field( $parts[1] );
				$items[] = $it;
			}
			$min = 2;
			break;

		case 'sentences':
			foreach ( $lines as $i => $l ) {
				$l = sanitize_text_field( $l );
				$n = count( preg_split( '/\s+/', $l ) );
				if ( $n < 2 || $n > 16 ) { $errors[] = 'Line ' . ( $i + 1 ) . ': use 2 to 16 words.'; continue; }
				$items[] = array( 's' => $l );
			}
			$min = 1;
			break;

		case 'gaps':
			foreach ( $lines as $i => $l ) {
				$l = sanitize_text_field( $l );
				if ( ! preg_match( '/\[[^\[\]]+\]/', $l ) ) { $errors[] = 'Line ' . ( $i + 1 ) . ': put the missing word in [brackets].'; continue; }
				$items[] = array( 's' => $l );
			}
			$min = 1;
			break;

		case 'groups':
			foreach ( $lines as $i => $l ) {
				$p = strpos( $l, ':' );
				if ( false !== $p && preg_match( '#^\s*(sndo?|pico?):#i', $l ) ) $p = strpos( $l, ':', $p + 1 ); // "snd:sh: ship, shoe"
				if ( false === $p ) { $errors[] = 'Line ' . ( $i + 1 ) . ' needs "Group: item, item".'; continue; }
				$name = epg_side( substr( $l, 0, $p ) );
				$its  = array_values( array_filter( array_map( 'epg_side', explode( ',', substr( $l, $p + 1 ) ) ), function ( $x ) { return is_array( $x ) || '' !== $x; } ) );
				if ( '' === $name || ! $its ) { $errors[] = 'Line ' . ( $i + 1 ) . ' needs a group name and items.'; continue; }
				$items[] = array( 'g' => $name, 'items' => array_slice( $its, 0, 20 ) );
			}
			if ( count( $items ) > 5 ) { $errors[] = 'Only the first 5 groups are used.'; $items = array_slice( $items, 0, 5 ); }
			$min = 2;
			break;

		case 'list':
		case 'order':
			foreach ( $lines as $l ) {
				/* Speaking cards (1.6.3): "question | starter / starter | word, word | Urdu meaning" */
				if ( 'list' === $format && false !== strpos( $l, '|' ) ) {
					$parts = array_map( 'trim', explode( '|', $l ) );
					$s = epg_side( array_shift( $parts ) );
					if ( '' === $s ) continue;
					$st = isset( $parts[0] ) && '' !== $parts[0] ? array_values( array_filter( array_map( 'sanitize_text_field', array_map( 'trim', explode( '/', $parts[0] ) ) ) ) ) : array();
					$w  = isset( $parts[1] ) && '' !== $parts[1] ? array_values( array_filter( array_map( 'sanitize_text_field', array_map( 'trim', explode( ',', $parts[1] ) ) ) ) ) : array();
					$ur = isset( $parts[2] ) ? sanitize_text_field( $parts[2] ) : '';
					$items[] = array( 'q' => $s, 'st' => array_slice( $st, 0, 4 ), 'w' => array_slice( $w, 0, 12 ), 'ur' => $ur );
					continue;
				}
				$s = epg_side( $l );
				if ( '' !== $s ) $items[] = $s;
			}
			$min = 'order' === $format ? 3 : 2;
			break;
	}

	$max = 'list' === $format ? 40 : 60;
	if ( count( $items ) > $max ) { $items = array_slice( $items, 0, $max ); $errors[] = 'Only the first ' . $max . ' items are used.'; }
	if ( count( $items ) < $min ) $errors[] = 'This game needs at least ' . $min . ' good items (found ' . count( $items ) . ').';
	return array( 'items' => $items, 'errors' => $errors, 'ok' => count( $items ) >= $min );
}
