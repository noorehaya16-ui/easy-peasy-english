<?php
/** The public page: "Become A Teacher", the form, and the private status page. Shown full screen, without the theme. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epta_no_optimise() {
	foreach ( array( 'LITESPEED_NO_OPTM', 'LITESPEED_NO_LAZY', 'LITESPEED_NO_PAGEOPTM', 'DONOTCACHEPAGE', 'DONOTMINIFY', 'DONOTCDN', 'DONOTROCKETOPTIMIZE' ) as $c ) if ( ! defined( $c ) ) define( $c, true );
	do_action( 'litespeed_control_set_nocache', 'teacher application page' );
	do_action( 'litespeed_disable_all', 'teacher application page' );
}
add_action( 'template_redirect', function () {
	$id = epta_page_id();
	if ( ! $id || ! is_page( $id ) || is_feed() || post_password_required() || isset( $_GET['elementor-preview'] ) ) return;
	epta_no_optimise();
	nocache_headers();
	header( 'Content-Type: text/html; charset=utf-8' );
	if ( isset( $_GET['application'] ) ) {
		header( 'X-Robots-Tag: noindex, nofollow' );
		header( 'Referrer-Policy: no-referrer' ); // the address is private
		$t = is_string( $_GET['application'] ) ? wp_unslash( $_GET['application'] ) : '';
		echo epta_status_page( epta_get_by_token( $t ) ); // phpcs:ignore -- escaped inside
	} else {
		echo epta_apply_page(); // phpcs:ignore -- escaped inside
	}
	exit;
}, 4 );
/** The shortcode on any other page is a button. */
add_shortcode( 'easy_peasy_teacher_apply', function () {
	return '<p><a href="' . esc_url( epta_page_url() ) . '" style="display:inline-block;background:#682872;color:#fff;font-weight:700;text-decoration:none;padding:14px 28px;border-radius:14px">Become A Teacher</a></p>';
} );

function epta_icon( $n ) {
	$p = array(
		'live'   => '<rect x="3" y="5" width="13" height="14" rx="3"/><path d="m16 10 5-3v10l-5-3z"/>',
		'group'  => '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.500-6s6.500 2.400 6.500 6M16 5a3.200 3.200 0 0 1 0 6.200M18 14.500c2.200.8 3.500 2.700 3.500 5.500"/>',
		'book'   => '<path d="M4 5c3-1.300 5.500-1 8 1 2.500-2 5-2.300 8-1v13c-3-1.300-5.500-1-8 1-2.500-2-5-2.300-8-1zM12 6v13"/>',
		'portal' => '<rect x="3" y="4" width="18" height="13" rx="2.500"/><path d="M8 21h8M12 17v4M7 9h4M7 12h7"/>',
		'check'  => '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
		'cam'    => '<rect x="3" y="6" width="18" height="13" rx="3"/><circle cx="12" cy="12.500" r="3.500"/><path d="M8 6l1.500-2.500h5L16 6"/>',
		'file'   => '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
		'link'   => '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300L11.500 6.800M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1.500-1.500"/>',
		'lock'   => '<rect x="5" y="10" width="14" height="10" rx="2.500"/><path d="M8 10V7.500a4 4 0 0 1 8 0V10"/>',
		'chat'   => '<path d="M4 5h16v11H11l-5 4v-4H4z"/>',
	);
	return '<svg class="i" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $p[ $n ] . '</svg>';
}

function epta_head( $title, $desc, $index, $extra = '' ) {
	$v = EPTA_VERSION;
	return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' . esc_html( $title ) . '</title>'
		. '<meta name="description" content="' . esc_attr( $desc ) . '"><meta name="theme-color" content="#682872">'
		. ( $index ? '<link rel="canonical" href="' . esc_url( epta_page_url() ) . '"><meta property="og:title" content="' . esc_attr( $title ) . '"><meta property="og:description" content="' . esc_attr( $desc ) . '"><meta property="og:type" content="website"><meta property="og:url" content="' . esc_url( epta_page_url() ) . '">' : '<meta name="robots" content="noindex,nofollow">' )
		. ( get_site_icon_url( 192 ) ? '<link rel="icon" href="' . esc_url( get_site_icon_url( 192 ) ) . '">' : '' )
		. '<link rel="preload" href="' . esc_url( EPTA_URL . 'assets/fonts/lexend.woff2' ) . '" as="font" type="font/woff2" crossorigin>'
		. '<link rel="stylesheet" href="' . esc_url( EPTA_URL . 'assets/apply.css?v=' . $v ) . '">' . $extra . '</head>';
}
function epta_top( $form = false ) {
	return '<header class="top"><div class="in"><a class="logo" href="' . esc_url( home_url( '/' ) ) . '"><img src="' . esc_url( EPTA_URL . 'assets/logo.webp' ) . '" alt="Easy Peasy English Home"></a>'
		. '<nav>' . ( $form ? '<a class="lnk land-only" href="#how">How It Works</a><a class="lnk land-only" href="#questions">Questions</a>' : '' ) . '<a class="lnk" href="' . esc_url( home_url( '/' ) ) . '">Website</a></nav></div></header>';
}
function epta_foot() {
	return '<footer class="foot"><div class="in"><p><strong>Easy Peasy English</strong> &middot; Learn &amp; Have Fun</p><p><a href="mailto:' . esc_attr( epta_opt( 'email' ) ) . '">' . esc_html( epta_opt( 'email' ) ) . '</a> <a href="' . esc_url( epta_wa_url( epta_opt( 'whatsapp' ) ) ) . '" target="_blank" rel="noopener">WhatsApp +' . esc_html( epta_opt( 'whatsapp' ) ) . '</a></p></div></footer>';
}
function epta_script( $cfg ) {
	return '<script>window.EPTA=' . wp_json_encode( $cfg, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) . '</script><script src="' . esc_url( EPTA_URL . 'assets/apply.js?v=' . EPTA_VERSION ) . '"></script></body></html>';
}

/* ---------- One question ---------- */
function epta_draw( $k, $f ) {
	$id  = 'f-' . $k;
	$req = ! empty( $f['r'] );
	$opt = $req ? '' : ' <span class="opt">Optional</span>';
	$h   = ! empty( $f['h'] ) ? '<p class="help" id="' . $id . '-h">' . esc_html( $f['h'] ) . '</p>' : '';
	$e   = '<p class="err" id="' . $id . '-e" role="alert" hidden></p>';
	$d   = ' aria-describedby="' . ( $h ? $id . '-h ' : '' ) . $id . '-e"' . ( $req ? ' aria-required="true"' : '' );
	$at  = ' data-k="' . $k . '" data-t="' . $f['type'] . '"' . ( $req ? ' data-r' : '' ) . ( isset( $f['min'] ) ? ' data-min="' . (int) $f['min'] . '"' : '' );
	if ( in_array( $f['type'], array( 'radio', 'checks', 'grid' ), true ) ) $d = str_replace( ' aria-required="true"', '', $d ); // not allowed on a group of choices
	if ( in_array( $f['type'], array( 'radio', 'checks' ), true ) ) {
		$t = 'radio' === $f['type'] ? 'radio' : 'checkbox'; $o = '';
		foreach ( $f['o'] as $v => $l ) $o .= '<label class="chip"><input type="' . $t . '" name="' . $k . '" value="' . esc_attr( $v ) . '"><span>' . esc_html( $l ) . '</span></label>';
		return '<fieldset class="f wide"' . $at . $d . '><legend>' . esc_html( $f['l'] ) . $opt . '</legend>' . $h . '<div class="chips">' . $o . '</div>' . $e . '</fieldset>';
	}
	if ( 'check' === $f['type'] ) return '<div class="f wide"' . $at . '><label class="tick"><input type="checkbox" id="' . $id . '" name="' . $k . '"' . $d . '><span>' . esc_html( $f['l'] ) . '</span></label>' . $e . '</div>';
	if ( 'grid' === $f['type'] ) {
		$o = '<div class="grid" role="group"><span class="gh"></span>';
		foreach ( epta_parts() as $p ) $o .= '<span class="gh"><b>' . $p[0] . '</b><small>' . $p[1] . '</small></span>';
		foreach ( epta_days() as $dk => $dn ) {
			$o .= '<span class="gd">' . $dn . '</span>';
			foreach ( epta_parts() as $pk => $p ) $o .= '<label class="cell"><input type="checkbox" name="grid" value="' . $dk . '-' . $pk . '" aria-label="' . $dn . ' ' . $p[0] . '"><span>' . epta_icon( 'check' ) . '</span></label>';
		}
		return '<fieldset class="f wide"' . $at . $d . '><legend>' . esc_html( $f['l'] ) . '</legend>' . $h . $o . '</div>' . $e . '</fieldset>';
	}
	$lab = '<label for="' . $id . '">' . esc_html( $f['l'] ) . $opt . '</label>' . $h;
	$x   = ' id="' . $id . '" name="' . $k . '"' . $d . ( isset( $f['max'] ) ? ' maxlength="' . (int) $f['max'] . '"' : '' ) . ( isset( $f['ph'] ) ? ' placeholder="' . esc_attr( $f['ph'] ) . '"' : '' ) . ( isset( $f['ac'] ) ? ' autocomplete="' . $f['ac'] . '"' : '' );
	if ( 'area' === $f['type'] ) return '<div class="f wide"' . $at . '>' . $lab . '<textarea rows="5"' . $x . '></textarea>' . ( isset( $f['min'] ) ? '<p class="count" data-count></p>' : '' ) . $e . '</div>';
	if ( 'select' === $f['type'] ) {
		$o = '<option value="">Please Choose</option>';
		foreach ( $f['o'] as $v => $l ) $o .= '<option value="' . esc_attr( $v ) . '">' . esc_html( $l ) . '</option>';
		return '<div class="f"' . $at . '>' . $lab . '<select' . $x . '>' . $o . '</select>' . $e . '</div>';
	}
	$list = '';
	if ( ! empty( $f['list'] ) ) {
		$x .= ' list="cities"'; $list = '<datalist id="cities">';
		foreach ( epta_cities() as $c ) $list .= '<option value="' . esc_attr( $c ) . '">';
		$list .= '</datalist>';
	}
	$type = array( 'email' => 'email', 'phone' => 'tel' );
	return '<div class="f"' . $at . '>' . $lab . '<input type="' . ( $type[ $f['type'] ] ?? 'text' ) . '"' . $x . '>' . $list . $e . '</div>';
}
function epta_accept( $m ) {
	$o = array();
	foreach ( $m as $e => $x ) foreach ( explode( '|', $e ) as $y ) $o[] = '.' . $y;
	return implode( ',', array_merge( $o, array_values( $m ) ) );
}
function epta_draw_file( $k, $x ) {
	return '<div class="f wide file" data-file="' . $k . '" data-mb="' . $x['mb'] . '" data-n="' . $x['n'] . '"' . ( $x['r'] ? ' data-r' : '' ) . '><div class="file-t">' . epta_icon( 'photo' === $k ? 'cam' : 'file' ) . '<div><b id="l-' . $k . '">' . esc_html( $x['l'] ) . ( $x['r'] ? '' : ' <span class="opt">Optional</span>' ) . '</b><p class="help">' . esc_html( $x['h'] ) . '</p></div>'
		. '<label class="btn sm line"><input class="hid" type="file" accept="' . esc_attr( epta_accept( $x['m'] ) ) . '"' . ( $x['n'] > 1 ? ' multiple' : '' ) . ' aria-labelledby="l-' . $k . '">' . ( $x['n'] > 1 ? 'Add Files' : 'Choose File' ) . '</label></div><ul class="list"></ul><p class="err" role="alert" hidden></p></div>';
}

function epta_faq() {
	return array(
		array( 'Do I need a degree?', 'We look for teachers with a relevant degree, such as English, Linguistics or Education. Please add your degree or your latest marksheet, and your CV.' ),
		array( 'Do I need a TEFL or TESOL certificate?', 'It is good if you have one. If you do not, you can also do it during your teaching.' ),
		array( 'I have never taught before. Can I apply?', 'You can apply. Every applicant goes through the same steps: we check the documents, watch the speaking test, hold an interview and watch a sample lesson before we decide.' ),
		array( 'What is the speaking test?', 'After you send the form, you get three questions, one at a time, and answer them on camera. It takes about 5 minutes. The questions are different for each person.' ),
		array( 'Can I teach on my phone?', 'No. You need a laptop or computer with a camera, and headphones with a mic. You can still fill in this form on your phone.' ),
		array( 'How much is the pay?', 'We talk about pay in the interview. You can write the pay you expect in the form.' ),
		array( 'Can I apply from outside Pakistan?', 'Right now we only take teachers who live in Pakistan.' ),
		array( 'Who can see my video and documents?', 'Only our own team. They are never shown on the website.' ),
		array( 'Can I finish the form later?', 'Yes. Your answers are saved on your own phone or computer, and you can come back within a week. Please use the same phone or computer and the same browser.' ),
	);
}

function epta_apply_page() {
	$open  = (bool) epta_opt( 'open' );
	$title = 'Become An Online English Teacher In Pakistan | Easy Peasy English';
	$desc  = 'Teach English online from home in Pakistan with Easy Peasy English. Live classes, ready lessons and one teaching portal. Apply online with your CV and a short video.';
	$ld    = '';
	if ( $open && epta_opt( 'open_since' ) ) {
		$job = array( '@context' => 'https://schema.org', '@type' => 'JobPosting', 'title' => 'Online English Teacher', 'datePosted' => epta_opt( 'open_since' ), 'directApply' => true, 'jobLocationType' => 'TELECOMMUTE',
			'description' => '<p>Teach live online English classes from home in Pakistan with Easy Peasy English. Classes are one-on-one or in small groups of up to 10 students, for kids, teens and adults.</p><p>We look for teachers with a relevant degree, such as English, Linguistics or Education. You need a laptop or computer with a camera, headphones with a mic and steady internet. A TEFL or TESOL certificate is good to have and can also be done while teaching. Please share your CV, your education documents and an intro video of 1 to 2 minutes. Pay is discussed in the interview.</p>',
			'applicantLocationRequirements' => array( '@type' => 'Country', 'name' => 'Pakistan' ),
			'hiringOrganization' => array( '@type' => 'Organization', 'name' => 'Easy Peasy English', 'sameAs' => home_url( '/' ), 'logo' => EPTA_URL . 'assets/logo.webp' ) );
		$ld = '<script type="application/ld+json">' . wp_json_encode( $job, JSON_HEX_TAG | JSON_HEX_AMP ) . '</script>';
	}
	$apply = $open ? '<a class="btn gold" href="#apply" data-apply>Apply Now</a>' : '<span class="btn off">Applications Are Closed</span>';
	$h  = epta_head( $title, $desc, true, $ld ) . '<body class="land">' . epta_top( true ) . '<main>';
	$h .= '<div id="landing"><section class="hero"><div class="in"><div class="say"><h1>Teach English <br>From Your Own Home</h1><p class="lead">Join Easy Peasy English and teach live online classes to kids, teens and adults. Apply from anywhere in Pakistan.</p>'
		. ( $open ? '' : '<p class="closed">' . esc_html( epta_opt( 'closed_msg' ) ) . '</p>' )
		. '<div class="acts">' . $apply . '<a class="btn ghost" href="#how">How It Works</a></div><p class="mine"><a href="#find">Already Applied? Get Your Link</a></p></div>'
		. '<div class="room" aria-hidden="true"><div class="bar"><i></i><i></i><i></i><b>Live Class</b><em>12:45</em></div><div class="board"><p>Say It With Me</p><div class="cards"><span>sh<u>i</u>p</span><span>sh<u>ee</u>p</span></div><svg viewBox="0 0 300 60"><path d="M12 42 C60 8 96 58 140 30 S230 12 286 36" fill="none" stroke="#ffb52e" stroke-width="7" stroke-linecap="round"/></svg></div><div class="tiles"><span class="t1">You<small>Teacher</small></span><span class="t2">Ali</span><span class="t3">Sara<b>Hand Up</b></span><span class="t4">Omar</span></div></div></div></section>';
	$why = array( array( 'live', 'Live Online Classes', 'All classes are live and online, so you teach from home on your laptop or computer, with headphones.' ), array( 'group', 'Small Groups Or One-On-One', 'Groups have up to 10 students. IELTS and Business English are taught one-on-one.' ), array( 'book', 'Lessons Are Ready', 'Our lesson library gives you lessons with practice, quizzes and games.' ), array( 'portal', 'One Portal For Everything', 'Your live class room, lessons, homework and attendance are together in one place.' ) );
	$h .= '<section class="sec"><div class="in"><h2>What Teaching Here Is Like</h2><div class="why">';
	foreach ( $why as $w ) $h .= '<div>' . epta_icon( $w[0] ) . '<h3>' . $w[1] . '</h3><p>' . $w[2] . '</p></div>';
	$h .= '</div></div></section>';
	$h .= '<section class="sec tint"><div class="in two"><div><h2>Who We Are Looking For</h2><p>Qualified teachers who speak clear English, are kind to learners and make them talk. We choose with care: we check the documents, watch a speaking test, hold an interview and watch a sample lesson before anyone teaches our students.</p></div><ul class="need">';
	foreach ( array( 'You are 18 or older and live in Pakistan', 'You have a relevant degree, such as English, Linguistics or Education', 'You speak and write good English', 'You have a laptop or computer with a camera, and steady internet', 'You have headphones with a mic', 'You can share your CV and education documents', 'A TEFL or TESOL certificate is good to have. If you do not have it, you can do it while teaching' ) as $n ) $h .= '<li>' . epta_icon( 'check' ) . esc_html( $n ) . '</li>';
	$h .= '</ul></div></section>';
	$h .= '<section class="sec" id="how"><div class="in"><h2>How It Works</h2><ol class="steps">';
	foreach ( array( array( 'Apply Online', 'Fill in the form, add your documents and record a video of 1 to 2 minutes.' ), array( 'Speaking Test', 'You get three questions, one at a time, and answer them on camera. It takes about 5 minutes.' ), array( 'We Read It', 'Our team reads your answers and watches your videos. You can follow it on your private page.' ), array( 'Interview', 'You choose a time that suits you. We meet online and talk about your experience, your schedule and pay.' ), array( 'Sample Lesson', 'You teach a short lesson for our team.' ), array( 'Start Teaching', 'You get your teacher account and your first class.' ) ) as $s ) $h .= '<li><h3>' . $s[0] . '</h3><p>' . $s[1] . '</p></li>';
	$h .= '</ol></div></section>';
	$h .= '<section class="sec tint" id="questions"><div class="in two"><h2>Questions Teachers Ask</h2><div class="faq">';
	foreach ( epta_faq() as $q ) $h .= '<details><summary>' . esc_html( $q[0] ) . '</summary><p>' . esc_html( $q[1] ) . '</p></details>';
	$h .= '</div></div></section>';
	$h .= '<section class="last"><div class="in"><h2>Your Next Class Could Be Yours To Teach</h2>' . $apply . '</div></section>';
	$h .= '<section class="sec" id="find"><div class="in slim"><h2>Already Applied?</h2><p>Write the email address you used. We will send your private link again.</p><form id="findform" class="inline" novalidate><label class="sr" for="find-email">Email Address</label><input id="find-email" type="email" autocomplete="email" placeholder="Email Address"><button class="btn" type="submit">Send My Link</button></form><p class="note" role="status" hidden></p></div></section></div>';
	if ( $open ) $h .= epta_form_html();
	$h .= '</main>' . epta_foot() . '<noscript><p class="nojs">Please turn on JavaScript in your browser to fill in the form.</p></noscript>';
	return $h . epta_script( array( 'api' => esc_url_raw( rest_url( 'epta/v1' ) ), 'page' => $open ? 'apply' : 'closed', 'wa' => epta_wa_url( epta_opt( 'whatsapp' ) ) ) );
}

function epta_form_html() {
	$g = epta_fields(); $k = epta_file_kinds();
	$steps = array( 'about' => 'About You', 'teaching' => 'Your Teaching', 'docs' => 'Documents', 'schedule' => 'Schedule And Setup', 'english' => epta_opt( 'quiz' ) ? 'English Check' : 'Two Short Questions', 'video' => 'Intro Video', 'send' => 'Check And Send' );
	$intro = array( 'about' => 'Tell us who you are and how we can reach you.', 'teaching' => 'Tell us what you know and who you would like to teach.', 'docs' => 'Please share the documents you have. Only our own team sees them. Please do not add your CNIC here.', 'schedule' => 'When are you free, and what will you teach with?', 'english' => epta_opt( 'quiz' ) ? 'Ten quick questions and two short answers in your own words. Please do it without help.' : 'Please answer in your own words.', 'video' => 'A short hello, 1 to 2 minutes, in English. Only our own team watches it.', 'send' => 'Please read your answers once more. You can still change them.' );
	$draw = function ( $a ) { $o = ''; foreach ( $a as $key => $f ) $o .= epta_draw( $key, $f ); return $o; };
	$h = '<div id="apply" hidden><h1 class="sr">Apply To Teach With Easy Peasy English</h1><div class="prog"><div class="in"><div class="pt"><b id="pname"></b><span id="pnum"></span><span id="saved" role="status"></span></div><ol class="dots" id="dots" aria-label="Steps"></ol></div></div><form id="form" class="in slim" novalidate autocomplete="on"><div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>';
	foreach ( $steps as $s => $name ) {
		$h .= '<section class="step" data-step="' . $s . '" data-name="' . esc_attr( $name ) . '" hidden><h2 tabindex="-1">' . esc_html( $name ) . '</h2><p class="sub">' . esc_html( $intro[ $s ] ) . '</p><div class="fs">';
		if ( 'about' === $s ) $h .= '<div class="f wide tips" id="ready"><b>Keep These Ready</b><ul><li>Your CV (PDF, Word or a clear photo)</li><li>Your degree or latest marksheet, and your TEFL or TESOL certificate if you have one</li><li>A quiet, bright place to record a video of 1 to 2 minutes</li></ul><p class="help">Not ready yet? Start now and finish later. Your answers are saved on this device.</p></div>';
		if ( isset( $g[ $s ] ) ) $h .= $draw( $g[ $s ] );
		if ( 'docs' === $s ) foreach ( array( 'cv', 'degree', 'tefl', 'exp', 'photo' ) as $x ) $h .= epta_draw_file( $x, $k[ $x ] );
		if ( 'english' === $s ) {
			if ( epta_opt( 'quiz' ) ) { $n = 0; foreach ( epta_quiz() as $qk => $q ) {
				$n++; $o = '';
				foreach ( $q[1] as $i => $l ) $o .= '<label class="chip"><input type="radio" name="' . $qk . '" value="' . $i . '"><span>' . esc_html( $l ) . '</span></label>';
				$h .= '<fieldset class="f wide q" data-k="' . $qk . '" data-t="quiz" data-r><legend><i>' . $n . '</i> ' . esc_html( $q[0] ) . '</legend><div class="chips">' . $o . '</div><p class="err" role="alert" hidden></p></fieldset>';
			} }
			$h .= $draw( $g['words'] );
		}
		if ( 'video' === $s ) $h .= epta_video_html( $k['video'] );
		if ( 'send' === $s ) $h .= '<div class="f wide" id="review"></div>' . $draw( $g['consent'] );
		$h .= '</div></section>';
	}
	$h .= '<p class="err big" id="formerr" role="alert" hidden></p><div class="nav"><button type="button" class="btn line" id="back">Back</button><button type="submit" class="btn" id="next">Next</button></div><p class="small"><button type="button" class="txt" id="leave">Save And Leave</button> <button type="button" class="txt" id="startover">Clear The Form</button></p></form>'
		. '<section id="done" class="in slim done" hidden><div class="ok">' . epta_icon( 'check' ) . '</div><h2 tabindex="-1">Your Application Is Sent</h2><p>Your application number is <b id="dref"></b>. <span id="dmail"></span></p><p>Please save your private link. With it you can follow your application and choose your interview time.</p><p id="dnext" hidden><b>One more step:</b> take your speaking test now, or come back later with your private link. It takes about 5 minutes.</p><div class="copy"><input id="durl" readonly aria-label="Your Private Link"><button type="button" class="btn sm line" id="dcopy">Copy Link</button></div><p><a class="btn" id="dgo" href="#">See My Application</a></p></section></div>';
	return $h;
}
function epta_video_html( $x ) {
	return '<div class="f wide" id="vid" data-video data-mb="' . $x['mb'] . '"><div class="tips"><b>What To Say</b><ol><li>Your name and your city</li><li>Your teaching experience, or why you want to teach</li><li>Teach us one English word or sentence, as if we are your student</li></ol></div>'
		. '<div class="tabs" role="group" aria-label="How To Add Your Video"><button type="button" data-tab="rec" aria-pressed="true">' . epta_icon( 'cam' ) . 'Record Here</button><button type="button" data-tab="up" aria-pressed="false">' . epta_icon( 'file' ) . 'Choose A Video</button><button type="button" data-tab="link" aria-pressed="false">' . epta_icon( 'link' ) . 'Paste A Link</button></div>'
		. '<div data-pane="rec"><div class="cam"><video id="cam" playsinline muted></video><div id="camhint">Sit in a bright place and look at the camera.</div><span id="clock" hidden>0:00</span><b id="count" hidden></b></div><div class="camb"><button type="button" class="btn" id="copen">Open Camera</button><button type="button" class="btn rec" id="crec" hidden>Start Recording</button><button type="button" class="btn rec" id="cstop" hidden>Stop</button><button type="button" class="btn line" id="cagain" hidden>Record Again</button><button type="button" class="btn" id="cuse" hidden>Use This Video</button></div><p class="help">It stops by itself after 2 minutes. You can record again as many times as you like.</p></div>'
		. '<div data-pane="up" hidden><label class="drop"><input class="hid" type="file" id="vfile" accept="video/*,.mp4,.mov,.m4v,.webm,.3gp"><b>Choose A Video From Your Phone Or Computer</b><span>MP4, MOV or WebM, up to ' . $x['mb'] . ' MB</span></label></div>'
		. '<div data-pane="link" hidden><label for="vlink">Video Link</label><input type="url" id="vlink" inputmode="url" maxlength="480" placeholder="YouTube or Google Drive link"><p class="help">Make sure that anyone with the link can watch it. On YouTube choose Unlisted, on Google Drive choose Anyone With The Link.</p></div>'
		. '<ul class="list" id="vlist"></ul><p class="err" role="alert" hidden></p></div>';
}

/* ---------- The applicant's private page ---------- */
function epta_status_page( $a ) {
	$h = epta_head( 'My Application | Easy Peasy English', 'Your application to teach with Easy Peasy English.', false ) . '<body class="stat">' . epta_top() . '<main class="in slim">';
	if ( ! $a ) {
		status_header( 404 );
		return $h . '<section class="card"><h1>We Could Not Find This Application</h1><p>The link may be incomplete. Please open it again from your email, or ask for it once more.</p><p><a class="btn" href="' . esc_url( epta_page_url() . '#find' ) . '">Get My Link</a></p></section></main>' . epta_foot() . '</body></html>';
	}
	$st = epta_statuses(); $s = $a->status; $m = $a->meet;
	$sp = 'speaking' === $s || epta_speaking_done( $a ) || epta_speaking_open( $a ); // is the speaking test part of this application?
	$at = array( 'new' => 2, 'review' => 2, 'info' => 2, 'waiting' => 2, 'speaking' => 1, 'interview' => 3, 'lesson' => 4, 'hired' => 5 );
	if ( 'new' === $s && $sp && ! epta_speaking_done( $a ) ) $at['new'] = 1;
	$h .= '<section class="card"><p class="ref">' . esc_html( epta_ref( $a->id ) . ' · Sent ' . epta_when( $a->created, 'j M Y' ) ) . '</p><h1>' . esc_html( $st[ $s ][1] ) . '</h1><p>' . esc_html( $st[ $s ][2] ) . '</p>';
	if ( isset( $at[ $s ] ) ) {
		$h .= '<ol class="path">';
		$no = 0;
		foreach ( array( 'Received', 'Speaking Test', 'Review', 'Interview', 'Sample Lesson', 'Welcome' ) as $i => $n ) {
			if ( 1 === $i && ! $sp ) continue;
			$no++;
			$was = 'hired' === $s || ( $i < $at[ $s ] && ( 1 !== $i || epta_speaking_done( $a ) ) );
			$h .= '<li class="' . ( $was ? 'was' : ( $i === $at[ $s ] ? 'now' : '' ) ) . '"' . ( $i === $at[ $s ] ? ' aria-current="step"' : '' ) . '><i>' . ( $was ? epta_icon( 'check' ) : $no ) . '</i>' . $n . '</li>';
		}
		$h .= '</ol>';
	}
	$h .= '</section>';
	if ( $a->msg ) $h .= '<section class="card msg"><h2>' . epta_icon( 'chat' ) . 'Message From Our Team</h2><p>' . nl2br( make_clickable( esc_html( $a->msg ) ) ) . '</p></section>';
	$h .= epta_speaking_html( $a );
	if ( in_array( $s, epta_meet_steps(), true ) ) {
		$what = epta_status_name( $s ); $mins = (int) ( $m['mins'] ?? 30 );
		if ( $a->meet_at ) {
			$past = $a->meet_at + 60 * $mins < time();
			$link = (string) ( $m['link'] ?? '' );
			$h .= '<section class="card"><h2>Your ' . $what . ( $past ? ' Was On' : ' Is On' ) . '</h2><p class="when">' . esc_html( epta_when( $a->meet_at, 'l, j F Y' ) ) . '<br>' . esc_html( epta_when( $a->meet_at, 'g:i A' ) ) . ' Pakistan Time, ' . $mins . ' Minutes</p>';
			if ( ! $past ) $h .= '<div class="acts">' . ( $link ? '<a class="btn" href="' . esc_url( $link ) . '" target="_blank" rel="noopener noreferrer">Join The Meeting</a>' : '' ) . '<a class="btn line" target="_blank" rel="noopener noreferrer" href="' . esc_url( epta_gcal_url( $what . ' With Easy Peasy English', $a->meet_at, $mins, $link ) ) . '">Add To Google Calendar</a></div>' . ( $link ? '' : '<p class="help">We will send you the meeting link before the time.</p>' ) . '<p class="help">To change the time, please message us on WhatsApp.</p>';
			$h .= '</section>';
		} else {
			$slots = array();
			foreach ( (array) ( $m['slots'] ?? array() ) as $ts ) if ( $ts > time() + 300 && ! epta_time_taken( (int) $ts, $mins, $a->id ) ) $slots[] = (int) $ts;
			$h .= '<section class="card" id="slots"><h2>Choose Your ' . $what . ' Time</h2>';
			if ( $slots ) {
				$h .= '<p>All times are Pakistan time. It takes about ' . $mins . ' minutes.</p><fieldset class="slots"><legend class="sr">Times</legend>';
				foreach ( $slots as $ts ) $h .= '<label class="chip"><input type="radio" name="slot" value="' . $ts . '"><span><b>' . esc_html( epta_when( $ts, 'D, j M' ) ) . '</b> ' . esc_html( epta_when( $ts, 'g:i A' ) ) . '</span></label>';
				$h .= '</fieldset><p class="err" role="alert" hidden></p><button class="btn" type="button" data-do="pick">Book This Time</button>';
			} else $h .= '<p>There is no open time right now. Tell us when you are free, and we will send you new times.</p>';
			$h .= '<details class="other"' . ( $slots ? '' : ' open' ) . '><summary>None Of These Times Suit Me</summary><label for="other">Which days and times suit you?</label><textarea id="other" rows="3" maxlength="600"></textarea><p class="err" role="alert" hidden></p><button class="btn line" type="button" data-do="no-time">Send To The Team</button></details></section>';
		}
	}
	if ( 'info' === $s ) {
		$x = epta_file_kinds()['extra'];
		$have = '';
		foreach ( epta_files_of( $a->id ) as $f ) if ( 'extra' === $f->kind ) $have .= '<li><span>' . esc_html( $f->name ) . '</span><em>Sent</em></li>';
		$h .= '<section class="card" id="extra"><h2>Send What We Asked For</h2><div class="file" data-file="extra" data-mb="' . $x['mb'] . '" data-n="' . $x['n'] . '"><label class="btn sm line"><input class="hid" type="file" multiple accept="' . esc_attr( epta_accept( $x['m'] ) ) . '">Add Documents</label><p class="help">PDF, Word or clear photos, up to ' . $x['mb'] . ' MB each.</p><ul class="list">' . $have . '</ul><p class="err" role="alert" hidden></p></div><label for="extratext">Your Message</label><textarea id="extratext" rows="3" maxlength="1200"></textarea><p class="err" id="extraerr" role="alert" hidden></p><button class="btn" type="button" data-do="extra-done">Send To The Team</button></section>';
	}
	$h .= '<p class="under"><a class="btn sm line" target="_blank" rel="noopener noreferrer" href="' . esc_url( epta_wa_url( epta_opt( 'whatsapp' ), 'Assalam o Alaikum! My application number is ' . epta_ref( $a->id ) . '.' ) ) . '">Message Us On WhatsApp</a>' . ( epta_is_open_status( $s ) ? ' <button type="button" class="txt" data-do="withdraw">Take Back My Application</button>' : '' ) . '</p>';
	return $h . '</main>' . epta_foot() . epta_script( array( 'api' => esc_url_raw( rest_url( 'epta/v1' ) ), 'page' => 'status', 'token' => $a->token, 'chunk' => epta_chunk_size() ) );
}
