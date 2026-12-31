<?php
/**
 * What WordPower has: levels, batches, topic packs and the kids' word map.
 * Words live in their own table (see install.php). Nothing here is shown to guests.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** CEFR level of an adults' batch (100 words each, most common words first). */
function epw_batch_level( $b ) {
	$b = (int) $b;
	if ( $b <= 10 ) return 'A1';
	if ( $b <= 20 ) return 'A2';
	if ( $b <= 40 ) return 'B1';
	if ( $b <= 80 ) return 'B2';
	return 'C1';
}

/** How many batches the map shows now. Grows with the words. */
function epw_batch_count() {
	return max( 20, (int) ceil( epw_max_batch() / 10 ) * 10 );
}

/** Topic packs for adults. Free ones open after free sign-up. */
function epw_packs() {
	return apply_filters( 'epw_packs', array(
		'greetings' => array( 'Greetings and Polite Words', 'سلام اور شائستہ الفاظ', true ),
		'daily'     => array( 'Daily Life', 'روزمرہ زندگی', true ),
		'home'      => array( 'Home and Family', 'گھر اور خاندان', false ),
		'food'      => array( 'Food and Cooking', 'کھانا اور پکانا', false ),
		'shopping'  => array( 'Shopping and Money', 'خریداری اور پیسہ', false ),
		'office'    => array( 'Office and Work', 'دفتر اور کام', false ),
		'interview' => array( 'Job Interview', 'نوکری کا انٹرویو', false ),
		'business'  => array( 'Business and Meetings', 'کاروبار اور میٹنگز', false ),
		'phone'     => array( 'Emails and Phone Calls', 'ای میل اور فون', false ),
		'travel'    => array( 'Travel and Airport', 'سفر اور ایئرپورٹ', false ),
		'health'    => array( 'Doctor and Health', 'ڈاکٹر اور صحت', false ),
		'bank'      => array( 'Bank', 'بینک', false ),
		'weather'   => array( 'Weather', 'موسم', false ),
		'feelings'  => array( 'Feelings', 'جذبات', false ),
		'opinions'  => array( 'Opinions', 'رائے', false ),
		'phrasal'   => array( 'Phrasal Verbs', 'فریزل وربز', false ),
		'mistakes'  => array( 'Common Mistakes', 'عام غلطیاں', false ),
		'ielts'     => array( 'IELTS Words', 'آئلٹس کے الفاظ', false ),
	) );
}

/** Topic packs grouped by when they are needed, and the situation each pack gets the learner ready for. */
function epw_pack_groups() {
	return apply_filters( 'epw_pack_groups', array(
		array( 'At Home and with People', 'گھر اور لوگوں کے ساتھ', array(
			'greetings' => array( 'You meet someone and want to be polite.', 'آپ کسی سے ملتے ہیں اور اچھے انداز میں بات کرنا چاہتے ہیں۔' ),
			'daily'     => array( 'You talk about your day, from morning to night.', 'آپ صبح سے رات تک کے کاموں کی بات کرتے ہیں۔' ),
			'home'      => array( 'You talk about your house and your family.', 'آپ اپنے گھر اور خاندان کے بارے میں بتاتے ہیں۔' ),
			'food'      => array( 'You cook, eat or share a recipe.', 'آپ کھانا پکاتے، کھاتے یا ترکیب بتاتے ہیں۔' ),
			'weather'   => array( 'You talk about the weather today.', 'آپ آج کے موسم کی بات کرتے ہیں۔' ),
			'feelings'  => array( 'You tell someone how you feel.', 'آپ کسی کو بتاتے ہیں کہ آپ کیسا محسوس کر رہے ہیں۔' ) ) ),
		array( 'When You Go Out', 'جب آپ باہر جائیں', array(
			'shopping'  => array( 'You are in a shop and ask about prices.', 'آپ دکان میں ہیں اور قیمت پوچھتے ہیں۔' ),
			'bank'      => array( 'You are at the bank counter.', 'آپ بینک کے کاؤنٹر پر ہیں۔' ),
			'health'    => array( 'You are ill and visit a doctor.', 'آپ بیمار ہیں اور ڈاکٹر کے پاس جاتے ہیں۔' ),
			'travel'    => array( 'You are at the airport with your bags.', 'آپ اپنے سامان کے ساتھ ایئرپورٹ پر ہیں۔' ) ) ),
		array( 'At Work', 'کام پر', array(
			'interview' => array( 'You sit in a job interview.', 'آپ نوکری کے انٹرویو میں بیٹھے ہیں۔' ),
			'office'    => array( 'You talk to your manager and your team.', 'آپ اپنے مینیجر اور ٹیم سے بات کرتے ہیں۔' ),
			'business'  => array( 'You plan a deal in a meeting.', 'آپ میٹنگ میں کاروباری بات کرتے ہیں۔' ),
			'phone'     => array( 'You answer a call or write an email.', 'آپ فون پر بات کرتے یا ای میل لکھتے ہیں۔' ) ) ),
		array( 'For Better English', 'بہتر انگلش کے لیے', array(
			'opinions'  => array( 'You say what you think and why.', 'آپ اپنی رائے اور اس کی وجہ بتاتے ہیں۔' ),
			'phrasal'   => array( 'You want to sound natural when you speak.', 'آپ قدرتی انداز میں انگلش بولنا چاہتے ہیں۔' ),
			'mistakes'  => array( 'You want to stop making common mistakes.', 'آپ عام غلطیوں سے بچنا چاہتے ہیں۔' ),
			'ielts'     => array( 'You are getting ready for the IELTS test.', 'آپ آئلٹس کے ٹیسٹ کی تیاری کر رہے ہیں۔' ) ) ),
	) );
}

/** The kids' word map: worlds, and stations inside them. The first 5 stations are free. */
function epw_worlds() {
	return apply_filters( 'epw_worlds', array(
		array( 'garden', 'Starter Garden', 'Pre A1', array(
			'animals' => 'Animals', 'colours' => 'Colours', 'numbers' => 'Numbers', 'fruits' => 'Fruits', 'body' => 'My Body',
			'family' => 'My Family', 'school' => 'School Things', 'clothes' => 'Clothes', 'toys' => 'Toys', 'house' => 'My House',
		) ),
		array( 'town', 'Word Town', 'A1', array(
			'food' => 'Food', 'drinks' => 'Drinks', 'vegetables' => 'Vegetables', 'shapes' => 'Shapes', 'actions' => 'Action Words',
			'weather' => 'Weather', 'transport' => 'Transport', 'jobs' => 'Jobs', 'places' => 'Places in Town', 'feelings' => 'Feelings',
		) ),
		array( 'city', 'Story City', 'A2', array() ),
		array( 'hills', 'Explorer Hills', 'B1', array() ),
		array( 'island', 'Thinker Island', 'B2', array() ),
		array( 'mountain', 'Master Mountain', 'C1', array() ),
	) );
}

function epw_free_batches() { return (int) apply_filters( 'epw_free_batches', 5 ); }
function epw_free_stations() { return (int) apply_filters( 'epw_free_stations', 5 ); }

/** guest, free or paid. Course students, teachers and admins are paid. */
function epw_tier( $uid = 0 ) {
	$uid = $uid ? (int) $uid : get_current_user_id();
	if ( ! $uid ) return 'guest';
	$paid = user_can( $uid, 'edit_posts' )
		|| ( function_exists( 'epe_is_student' ) && epe_is_student( $uid ) )
		|| ( function_exists( 'epe_is_staff' ) && epe_is_staff( $uid ) );
	return apply_filters( 'epw_is_paid', $paid, $uid ) ? 'paid' : 'free';
}

/** Is a set (batch-3, pack-daily, station-animals) open for this tier? */
function epw_set_open( $key, $tier ) {
	if ( 'guest' === $tier ) return false;
	if ( 'paid' === $tier ) return true;
	list( $kind, $id ) = array_pad( explode( '-', $key, 2 ), 2, '' );
	if ( 'batch' === $kind ) return (int) $id >= 1 && (int) $id <= epw_free_batches();
	if ( 'pack' === $kind ) { $p = epw_packs(); return ! empty( $p[ $id ][2] ); }
	if ( 'station' === $kind ) return epw_station_index( $id ) < epw_free_stations();
	if ( 'review' === $kind ) return true;
	return false;
}

/** Position of a station on the whole map, from 0. */
function epw_station_index( $slug ) {
	$i = 0;
	foreach ( epw_worlds() as $w ) {
		foreach ( $w[3] as $s => $name ) { if ( $s === $slug ) return $i; $i++; }
	}
	return PHP_INT_MAX;
}

function epw_settings() {
	return wp_parse_args( get_option( 'epw_settings', array() ), array(
		'premium_url' => home_url( '/enroll/' ),
		'daily_goal'  => 20,
	) );
}
