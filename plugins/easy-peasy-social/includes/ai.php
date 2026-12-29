<?php
/** Writing posts with Claude. Optional: works only when the owner has added her own API key. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epso_ai_rules() {
	return <<<'T'
You write social media posts for Easy Peasy English, an online English school in Pakistan. Tagline: "Learn & Have Fun". Founded in 2020 by Noor e Haya (TESOL, TEFL). Website: easypeasyeng.net. WhatsApp: +92 316 2138218.

FACTS. Use only these. Never add a fact about the school that is not here.
- All classes are live online with a teacher. Group classes have up to 10 students. Learners join from across Pakistan and abroad.
- Kids: Pre A1 (3 to 5 years, 3 months: alphabets, phonics, colours, shapes, animals, vocabulary games). A1 (6 to 9 years, 2 months: grammar, vocabulary, reading, writing, listening, speaking). A2 (10 to 13 years, 2 months: grammar, reading comprehension, creative writing, listening, speaking). Phonics is taught inside Pre A1; it is not a separate course.
- Teens and adults: Basic English (3 months). Spoken English (2 months). Business English (professionals, one-on-one only). IELTS Preparation (6 weeks, one-on-one only). One-on-One classes for every age group, with a plan made for each student.
- Practice tools on the website, which are not classes: WordPower (easypeasyeng.net/wordpower/) and English Games (easypeasyeng.net/games/).

RULES
- A trial class can be booked on WhatsApp. Call it only "trial class": never say or suggest it is free or paid. Never offer a free demo, free trial or free class.
- Never write prices, discounts, guarantees, results, student numbers, reviews or testimonials.
- No emojis. No dashes used as punctuation.
- Headline, tag, sub line and points in English use Title Case: Every Word Starts With A Capital Letter. Example sentences inside points stay in normal sentence case.
- English teaching must be correct. Check every example, meaning and correction before you give it.
- Most posts should teach or help first. Mention a course only when it fits, in one short closing line.
- Warm, simple and lively. No fear or shame about weak English.

EACH POST
- title: a short name for the calendar.
- style: "bold" (one strong message), "list" (3 to 5 short points), "compare" (points[0] is the wrong sentence, points[1] is the right one), "quote" (one thought) or "word" (headline is the word, sub is its meaning, points[0] is an example sentence).
- tag: 1 to 3 words, such as "Common Mistake". headline: at most 9 words. sub: at most 14 words, or empty. points: at most 9 words each, or an empty list when the style does not need them. The text on the picture must be in Latin letters.
- caption: a strong first line, then short lines with blank lines between them, 40 to 120 words, ending with a question or a clear next step.
- hashtags: 5 to 8, each starting with #.
Make the posts in one batch clearly different from each other.
T;
}

function epso_ai_write( $topic, $language, $count, $audience ) {
	$key = epso_secret( 'ai_key' );
	if ( ! $key ) return new WP_Error( 'epso_nokey', 'Add your Claude API key in Settings first, or use Ready Ideas.', array( 'status' => 400 ) );
	$languages = array(
		'mix'   => 'Captions in friendly Roman Urdu, with the English that is being taught kept in English.',
		'roman' => 'Captions fully in Roman Urdu.',
		'urdu'  => 'Captions in Urdu script, with the English that is being taught kept in English.',
		'en'    => 'Captions in simple English.',
	);
	$audiences = array( 'all' => 'everyone', 'parents' => 'parents of children aged 3 to 13', 'adults' => 'teens and adults who want to speak English', 'pros' => 'professionals', 'ielts' => 'IELTS candidates' );
	$str  = array( 'type' => 'string' );
	$item = array(
		'title' => $str, 'style' => array( 'type' => 'string', 'enum' => array( 'bold', 'list', 'compare', 'quote', 'word' ) ), 'tag' => $str, 'headline' => $str, 'sub' => $str,
		'points' => array( 'type' => 'array', 'items' => $str ), 'caption' => $str, 'hashtags' => array( 'type' => 'array', 'items' => $str ),
	);
	$recent = get_posts( array( 'post_type' => 'epso_post', 'post_status' => 'publish', 'posts_per_page' => 25 ) );
	$ask = 'Write ' . $count . " posts.\nAudience: " . ( $audiences[ $audience ] ?? 'everyone' ) . "\nLanguage: " . ( $languages[ $language ] ?? $languages['mix'] )
		. "\nTopic from the owner: " . ( $topic ?: 'your choice, a useful mix' )
		. ( $recent ? "\nAlready used, do not repeat: " . implode( '; ', wp_list_pluck( $recent, 'post_title' ) ) : '' );

	if ( function_exists( 'set_time_limit' ) ) @set_time_limit( 200 );
	$res = wp_remote_post( 'https://api.anthropic.com/v1/messages', array(
		'timeout' => 170,
		'headers' => array( 'content-type' => 'application/json', 'x-api-key' => $key, 'anthropic-version' => '2026-10-21', 'anthropic-beta' => 'server-side-fallback-2026-07-01' ),
		'body'    => wp_json_encode( array(
			'model' => EPSO_MODEL, 'max_tokens' => 16000, 'fallbacks' => 'default', 'system' => epso_ai_rules(),
			'messages' => array( array( 'role' => 'user', 'content' => $ask ) ),
			'output_config' => array( 'effort' => 'medium', 'format' => array( 'type' => 'json_schema', 'schema' => array(
				'type' => 'object', 'additionalProperties' => false, 'required' => array( 'posts' ),
				'properties' => array( 'posts' => array( 'type' => 'array', 'items' => array( 'type' => 'object', 'additionalProperties' => false, 'required' => array_keys( $item ), 'properties' => $item ) ) ),
			) ) ),
		) ),
	) );
	if ( is_wp_error( $res ) ) return new WP_Error( 'epso_ai', 'Claude did not answer: ' . $res->get_error_message(), array( 'status' => 502 ) );
	$b    = json_decode( wp_remote_retrieve_body( $res ), true );
	$code = (int) wp_remote_retrieve_response_code( $res );
	if ( 200 !== $code ) {
		$say = array( 401 => 'The Claude API key is not correct. Check it in Settings.', 429 => 'Too many requests, or the monthly limit is reached. Try again later.', 529 => 'Claude is busy. Try again in a minute.' );
		return new WP_Error( 'epso_ai', $say[ $code ] ?? 'Claude: ' . ( $b['error']['message'] ?? 'error ' . $code ), array( 'status' => 502 ) );
	}
	if ( 'end_turn' !== ( $b['stop_reason'] ?? '' ) ) return new WP_Error( 'epso_ai', 'Claude could not finish these posts. Change the topic a little and try again.', array( 'status' => 502 ) );
	$text = '';
	foreach ( (array) $b['content'] as $c ) if ( 'text' === ( $c['type'] ?? '' ) ) $text = $c['text'];
	$out = json_decode( $text, true );
	if ( empty( $out['posts'] ) ) return new WP_Error( 'epso_ai', 'The answer could not be read. Please try again.', array( 'status' => 502 ) );
	return array_slice( $out['posts'], 0, $count );
}

/** Words that must never go out (FACTS.md). Used as a warning on every post, whoever wrote it. */
function epso_warnings( $p ) {
	$text = $p['caption'] . ' ' . wp_json_encode( $p['card'], JSON_UNESCAPED_UNICODE );
	$out  = array();
	if ( preg_match( '/\b(free|muft)\b[^.\n]{0,25}\b(trial|demo|class|classes|course|courses|lesson|lessons)\b|\b(trial|demo)\b[^.\n]{0,25}\b(free|muft|paid)\b|مفت/iu', $text ) ) $out[] = 'This says a class or trial is free or paid. Call it only "Trial Class".';
	if ( preg_match( '/guarantee|100\s?%|\bdiscount\b|\boff\b\s?!|\d+\s?%\s?off/i', $text ) ) $out[] = 'This has a guarantee or a discount. Please check it.';
	if ( preg_match( '/[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]/u', $text ) ) $out[] = 'This has an emoji.';
	return $out;
}
