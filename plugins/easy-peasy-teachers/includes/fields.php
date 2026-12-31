<?php
/** Every question of the form, in one place: the page draws it, the server checks it and the admin shows it. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epta_courses() {
	return array(
		'pre-a1'   => 'Kids Pre A1 And Phonics (3 To 5 Years)',
		'a1'       => 'Kids A1 (6 To 9 Years)',
		'a2'       => 'Kids A2 (10 To 13 Years)',
		'basic'    => 'Basic English (Teens And Adults)',
		'spoken'   => 'Spoken English (Teens And Adults)',
		'business' => 'Business English (One-On-One)',
		'ielts'    => 'IELTS Preparation (One-On-One)',
	);
}
function epta_open_courses() {
	$c = array_intersect_key( epta_courses(), array_flip( (array) epta_opt( 'courses' ) ) );
	return $c ? $c : epta_courses();
}
function epta_days()  { return array( 'mon' => 'Mon', 'tue' => 'Tue', 'wed' => 'Wed', 'thu' => 'Thu', 'fri' => 'Fri', 'sat' => 'Sat', 'sun' => 'Sun' ); }
function epta_parts() { return array( 'm' => array( 'Morning', '8 AM To 12 PM' ), 'a' => array( 'Afternoon', '12 PM To 4 PM' ), 'e' => array( 'Evening', '4 PM To 8 PM' ), 'n' => array( 'Night', '8 PM To 12 AM' ) ); }

function epta_cities() {
	return array( 'Abbottabad', 'Bahawalpur', 'Burewala', 'Chiniot', 'Dera Ghazi Khan', 'Dera Ismail Khan', 'Faisalabad', 'Gilgit', 'Gojra', 'Gujranwala', 'Gujrat', 'Hafizabad', 'Hyderabad', 'Islamabad', 'Jhang', 'Jhelum', 'Kamoke', 'Karachi', 'Kasur', 'Khanewal', 'Kohat', 'Lahore', 'Larkana', 'Mandi Bahauddin', 'Mansehra', 'Mardan', 'Mirpur', 'Mirpur Khas', 'Multan', 'Muridke', 'Muzaffarabad', 'Muzaffargarh', 'Nawabshah', 'Nowshera', 'Okara', 'Pakpattan', 'Peshawar', 'Quetta', 'Rahim Yar Khan', 'Rawalpindi', 'Sadiqabad', 'Sahiwal', 'Sargodha', 'Sheikhupura', 'Sialkot', 'Sukkur', 'Swabi', 'Swat', 'Taxila', 'Vehari', 'Wah Cantt' );
}

/**
 * type: text, email, phone, select, radio, checks, area, check, grid
 * Keys: l = label, h = help, o = options, r = required, max, min
 */
function epta_fields() {
	$yn = array( 'yes' => 'Yes', 'no' => 'No' );
	return array(
		'about' => array(
			'name'     => array( 'type' => 'text', 'l' => 'Full Name', 'r' => 1, 'min' => 3, 'max' => 80, 'ac' => 'name', 'h' => 'As it is written on your documents.' ),
			'email'    => array( 'type' => 'email', 'l' => 'Email Address', 'r' => 1, 'max' => 120, 'ac' => 'email', 'h' => 'Your private link comes here.' ),
			'phone'    => array( 'type' => 'phone', 'l' => 'WhatsApp Number', 'r' => 1, 'max' => 20, 'ac' => 'tel', 'ph' => '03xx xxxxxxx' ),
			'city'     => array( 'type' => 'text', 'l' => 'City', 'r' => 1, 'min' => 2, 'max' => 60, 'list' => 1 ),
			'province' => array( 'type' => 'select', 'l' => 'Province Or Region', 'r' => 1, 'o' => array( 'punjab' => 'Punjab', 'sindh' => 'Sindh', 'kpk' => 'Khyber Pakhtunkhwa', 'balochistan' => 'Balochistan', 'islamabad' => 'Islamabad', 'ajk' => 'Azad Jammu And Kashmir', 'gb' => 'Gilgit-Baltistan' ) ),
			'heard'    => array( 'type' => 'select', 'l' => 'How Did You Find Us?', 'o' => array( 'google' => 'Google', 'facebook' => 'Facebook', 'instagram' => 'Instagram', 'whatsapp' => 'WhatsApp', 'youtube' => 'YouTube', 'tiktok' => 'TikTok', 'friend' => 'A Friend Or Family', 'student' => 'I Was A Student Here', 'other' => 'Other' ) ),
			'adult'    => array( 'type' => 'check', 'l' => 'I am 18 or older and I live in Pakistan.', 'r' => 1 ),
		),
		'teaching' => array(
			'courses'    => array( 'type' => 'checks', 'l' => 'Who Would You Like To Teach?', 'h' => 'Choose all that suit you.', 'o' => epta_open_courses(), 'all' => epta_courses(), 'r' => 1 ),
			'experience' => array( 'type' => 'select', 'l' => 'Teaching Experience', 'r' => 1, 'o' => array( 'none' => 'No Experience Yet', 'lt1' => 'Less Than 1 Year', '1to3' => '1 To 3 Years', '3to5' => '3 To 5 Years', '5plus' => 'More Than 5 Years' ) ),
			'online'     => array( 'type' => 'radio', 'l' => 'Have You Taught Online Before?', 'r' => 1, 'o' => $yn ),
			'exp_text'   => array( 'type' => 'area', 'l' => 'Tell Us About Your Experience', 'max' => 1200, 'h' => 'Where you taught, which ages, which subjects. Leave it empty if you are new.' ),
			'education'  => array( 'type' => 'select', 'l' => 'Highest Education', 'r' => 1, 'o' => array( 'matric' => 'Matric Or O Level', 'inter' => 'Intermediate Or A Level', 'diploma' => 'Diploma', 'bachelor' => 'Bachelor', 'master' => 'Master', 'mphil' => 'MPhil Or PhD', 'studying' => 'Still Studying', 'other' => 'Other' ), 'h' => 'A relevant degree, such as English, Linguistics or Education, is a plus.' ),
			'edu_text'   => array( 'type' => 'text', 'l' => 'Subject And Institute', 'max' => 160, 'ph' => 'For example: BS English, Punjab University' ),
			'tefl'       => array( 'type' => 'radio', 'l' => 'TEFL Or TESOL Certificate', 'r' => 1, 'o' => array( 'yes' => 'I Have One', 'doing' => 'I Am Doing It Now', 'will' => 'No, But I Can Do It While Teaching', 'no' => 'No' ), 'h' => 'It is good to have, but not compulsory. You can also do it during your teaching.' ),
			'languages'  => array( 'type' => 'text', 'l' => 'Languages You Speak', 'r' => 1, 'min' => 2, 'max' => 120, 'ph' => 'For example: Urdu, English, Punjabi' ),
		),
		'schedule' => array(
			'grid'     => array( 'type' => 'grid', 'l' => 'When Can You Teach?', 'r' => 1, 'h' => 'Pakistan time. Tap every time that is usually free for you.' ),
			'hours'    => array( 'type' => 'select', 'l' => 'Hours Per Week', 'r' => 1, 'o' => array( '5' => 'Up To 5 Hours', '10' => '5 To 10 Hours', '20' => '10 To 20 Hours', '30' => '20 To 30 Hours', '40' => 'More Than 30 Hours' ) ),
			'start'    => array( 'type' => 'select', 'l' => 'When Can You Start?', 'r' => 1, 'o' => array( 'now' => 'Right Away', 'week2' => 'In 2 Weeks', 'month' => 'In 1 Month', 'later' => 'Later' ) ),
			'device'   => array( 'type' => 'radio', 'l' => 'What Will You Teach On?', 'r' => 1, 'h' => 'A laptop or computer is needed. Classes cannot be taught on a phone or tablet.', 'o' => array( 'laptop' => 'Laptop', 'desktop' => 'Computer With Camera' ) ),
			'internet' => array( 'type' => 'radio', 'l' => 'Your Internet', 'r' => 1, 'o' => array( 'fiber' => 'Fiber Or Cable', 'dsl' => 'DSL', 'mobile' => 'Mobile Data' ) ),
			'headset'  => array( 'type' => 'radio', 'l' => 'Do You Have Headphones With A Mic?', 'r' => 1, 'h' => 'Headphones are needed for every class.', 'o' => array( 'yes' => 'Yes', 'no' => 'No, I Will Get Them Before I Start' ) ),
			'quiet'    => array( 'type' => 'radio', 'l' => 'Do You Have A Quiet Place To Teach?', 'r' => 1, 'o' => $yn ),
			'backup'   => array( 'type' => 'radio', 'l' => 'Do You Have Power Backup For Load Shedding?', 'r' => 1, 'o' => $yn ),
			'pay'      => array( 'type' => 'text', 'l' => 'Expected Pay (In Rupees)', 'max' => 100, 'h' => 'You can leave it empty. We talk about pay in the interview.' ),
		),
		'words' => array(
			'why'  => array( 'type' => 'area', 'l' => 'Why Do You Want To Teach With Us?', 'r' => 1, 'min' => 60, 'max' => 1200 ),
			'shy'  => array( 'type' => 'area', 'l' => 'A Student Is Shy And Does Not Want To Speak. What Do You Do?', 'r' => 1, 'min' => 60, 'max' => 1200 ),
		),
		'consent' => array(
			'true_info' => array( 'type' => 'check', 'l' => 'Everything I wrote is true and the documents are mine.', 'r' => 1 ),
			'privacy'   => array( 'type' => 'check', 'l' => 'Easy Peasy English may keep my details, documents and video to decide on my application, and may contact me by email, phone or WhatsApp. I can ask to have them deleted at any time.', 'r' => 1 ),
		),
	);
}
function epta_all_fields() {
	$out = array();
	foreach ( epta_fields() as $g ) $out += $g;
	return $out;
}

/** The English check. The last number is the right answer; it never goes to the page. */
function epta_quiz() {
	return array(
		'q1'  => array( 'Choose the correct sentence.', array( 'She don\'t like tea.', 'She doesn\'t likes tea.', 'She doesn\'t like tea.', 'She not like tea.' ), 2 ),
		'q2'  => array( 'I have lived in Lahore ____ 2015.', array( 'since', 'for', 'from', 'in' ), 0 ),
		'q3'  => array( 'If I ____ more time, I would read more books.', array( 'have', 'had', 'will have', 'would have' ), 1 ),
		'q4'  => array( 'A student says, "I am agree with you." What is correct?', array( 'I am agreed you.', 'I am agreeing to you.', 'I agree you.', 'I agree with you.' ), 3 ),
		'q5'  => array( 'Which word has a different vowel sound?', array( 'ship', 'sheep', 'lip', 'bit' ), 1 ),
		'q6'  => array( 'Which word has the stress on the first part?', array( 'begin', 'hotel', 'table', 'return' ), 2 ),
		'q7'  => array( 'The teacher gave me some useful ____.', array( 'advice', 'advices', 'advise', 'an advice' ), 0 ),
		'q8'  => array( 'By the time we arrived, the class ____.', array( 'has started', 'starts', 'was start', 'had started' ), 3 ),
		'q9'  => array( 'The news ____ surprising.', array( 'were', 'was', 'are', 'have been' ), 1 ),
		'q10' => array( 'A student says, "He go to school yesterday." What do you explain?', array( 'The verb needs an "s": goes.', 'The word order is wrong.', 'The verb needs the past form: went.', 'Nothing. It is correct.' ), 2 ),
	);
}

/** Documents: label, help, types, biggest size in MB, how many, required. */
function epta_file_kinds() {
	$doc = array( 'pdf' => 'application/pdf', 'jpg|jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp' );
	$cv  = $doc + array( 'doc' => 'application/msword', 'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' );
	return array(
		'cv'     => array( 'l' => 'Your CV', 'h' => 'PDF, Word or a clear photo.', 'm' => $cv, 'mb' => 15, 'n' => 1, 'r' => 1 ),
		'degree' => array( 'l' => 'Education Documents', 'h' => 'Your last degree, certificate or marksheet. Up to 5 files.', 'm' => $doc, 'mb' => 15, 'n' => 5, 'r' => 1 ),
		'tefl'   => array( 'l' => 'TEFL Or TESOL Certificate', 'h' => 'Add it if you have one.', 'm' => $doc, 'mb' => 15, 'n' => 3, 'r' => 0 ),
		'exp'    => array( 'l' => 'Experience Letters Or Other Certificates', 'h' => 'Only if you have them. Up to 5 files.', 'm' => $doc, 'mb' => 15, 'n' => 5, 'r' => 0 ),
		'photo'  => array( 'l' => 'Your Photo', 'h' => 'Not compulsory. Only our team sees it.', 'm' => array( 'jpg|jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp' ), 'mb' => 10, 'n' => 1, 'r' => 0 ),
		'video'  => array( 'l' => 'Intro Video', 'h' => '', 'm' => array( 'mp4|m4v' => 'video/mp4', 'mov' => 'video/quicktime', 'webm' => 'video/webm', '3gp' => 'video/3gpp' ), 'mb' => 300, 'n' => 1, 'r' => 0 ),
		'speak'  => array( 'l' => 'Speaking Test', 'h' => '', 'm' => array( 'mp4|m4v' => 'video/mp4', 'webm' => 'video/webm' ), 'mb' => 80, 'n' => 3, 'r' => 0 ),
		'extra'  => array( 'l' => 'Extra Documents', 'h' => '', 'm' => $cv, 'mb' => 15, 'n' => 8, 'r' => 0 ),
	);
}

function epta_len( $s ) { return function_exists( 'mb_strlen' ) ? mb_strlen( $s ) : strlen( $s ); }

/** Check the answers. Returns array( clean data, errors by field ). */
function epta_check_data( $in ) {
	$out = array(); $err = array();
	$in  = is_array( $in ) ? $in : array();
	foreach ( epta_all_fields() as $k => $f ) {
		$v   = isset( $in[ $k ] ) ? $in[ $k ] : '';
		$req = ! empty( $f['r'] );
		switch ( $f['type'] ) {
			case 'checks':
				$v = array_values( array_intersect( array_keys( $f['o'] ), array_filter( (array) $v, 'is_string' ) ) );
				if ( $req && ! $v ) $err[ $k ] = 'Please choose at least one.';
				break;
			case 'grid':
				$ok = array();
				foreach ( epta_days() as $d => $x ) foreach ( epta_parts() as $p => $y ) $ok[] = $d . '-' . $p;
				$v = array_values( array_intersect( $ok, array_filter( (array) $v, 'is_string' ) ) );
				if ( $req && ! $v ) $err[ $k ] = 'Please tap at least one time.';
				break;
			case 'select': case 'radio':
				$v = is_scalar( $v ) ? (string) $v : '';
				if ( '' !== $v && ! isset( $f['o'][ $v ] ) ) $v = '';
				if ( $req && '' === $v ) $err[ $k ] = 'Please choose one.';
				break;
			case 'check':
				$v = ! empty( $v ) && 'false' !== $v ? 1 : 0;
				if ( $req && ! $v ) $err[ $k ] = 'Please tick this box.';
				break;
			default:
				$v = is_scalar( $v ) ? (string) $v : '';
				$v = 'area' === $f['type'] ? sanitize_textarea_field( $v ) : sanitize_text_field( $v );
				if ( $req && '' === $v ) { $err[ $k ] = 'Please fill this in.'; break; }
				if ( 'email' === $f['type'] && ! is_email( $v ) ) $err[ $k ] = 'This email address does not look right.';
				if ( 'phone' === $f['type'] ) {
					$c = epta_clean_mobile( $v );
					if ( ! $c ) $err[ $k ] = 'Please write a Pakistani mobile number, for example 0300 1234567.';
					$v = $c;
				}
				if ( isset( $f['max'] ) && epta_len( $v ) > $f['max'] ) $err[ $k ] = 'Please make this shorter (up to ' . $f['max'] . ' letters).';
				if ( '' !== $v && isset( $f['min'] ) && epta_len( $v ) < $f['min'] ) $err[ $k ] = $f['min'] > 10 ? 'Please write a little more (at least ' . $f['min'] . ' letters).' : 'Please write the full answer.';
		}
		$out[ $k ] = $v;
	}
	return array( $out, $err );
}

/** A saved answer as readable text. */
function epta_answer_text( $k, $v ) {
	$all = epta_all_fields();
	$f   = isset( $all[ $k ] ) ? $all[ $k ] : array( 'type' => 'text' );
	if ( 'checks' === $f['type'] ) { $o = isset( $f['all'] ) ? $f['all'] : $f['o']; return implode( ', ', array_intersect_key( $o, array_flip( (array) $v ) ) ); }
	if ( isset( $f['o'] ) ) return isset( $f['o'][ $v ] ) ? $f['o'][ $v ] : '';
	if ( 'grid' === $f['type'] ) {
		$h = array();
		foreach ( epta_days() as $d => $dn ) {
			$p = array();
			foreach ( epta_parts() as $pk => $pn ) if ( in_array( $d . '-' . $pk, (array) $v, true ) ) $p[] = $pn[0];
			if ( $p ) $h[] = $dn . ': ' . implode( ', ', $p );
		}
		return implode( "\n", $h );
	}
	if ( 'check' === $f['type'] ) return $v ? 'Yes' : 'No';
	if ( 'phone' === $f['type'] ) return $v ? '+' . $v : '';
	return is_scalar( $v ) ? (string) $v : '';
}
