<?php
/**
 * Plugin Name: Easy Peasy Mascot
 * Description: Peasy, the talking 3D guide for the homepage. Add the shortcode [easy_peasy_mascot] to a page. Peasy welcomes visitors in Urdu or English and gives a guided tour of the courses.
 * Version: 0.3.1
 * Author: Easy Peasy English
 * Requires at least: 5.8
 * Requires PHP: 7.4
 * Text Domain: easy-peasy-mascot
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'EPE_PZ_VERSION', '0.3.1' );
define( 'EPE_PZ_URL', plugin_dir_url( __FILE__ ) );

/** Link settings, with defaults taken from the current website. */
function epe_pz_link_fields() {
	return array(
		'enroll'   => array( 'Enroll Now Button', '/enroll/' ),
		'whatsapp' => array( 'WhatsApp Number For Trial Class (Digits Only)', '923162138218' ),
		'prea1'    => array( 'Pre A1 Course Page', '/courses/' ),
		'a1'       => array( 'A1 Course Page', '/courses/' ),
		'a2'       => array( 'A2 Course Page', '/courses/' ),
		'basic'    => array( 'Basic English Course Page', '/basic-english-course/' ),
		'spoken'   => array( 'Spoken English Course Page', '/spoken-english-course/' ),
		'ielts'    => array( 'IELTS Preparation Course Page', '/courses/' ),
		'business' => array( 'Business English Course Page', '/business-english-course/' ),
		'one'      => array( 'One-on-One Classes Page', '/one-on-one-session/' ),
		'wordpower'=> array( 'WordPower Page', '/wordpower/' ),
		'games'    => array( 'English Games Page', '/games/' ),
	);
}

function epe_pz_links() {
	$saved = get_option( 'epe_pz_links', array() );
	$out   = array();
	foreach ( epe_pz_link_fields() as $key => $f ) {
		$v = isset( $saved[ $key ] ) && '' !== $saved[ $key ] ? $saved[ $key ] : $f[1];
		// Kids levels: open the course content page made by the LMS (1.10.0 or newer), with Peasy ready to explain it.
		if ( '/courses/' === $v && in_array( $key, array( 'prea1', 'a1', 'a2' ), true ) && function_exists( 'epe_course_url' ) ) {
			$page = epe_course_url( 'prea1' === $key ? 'pre-a1' : $key );
			if ( $page ) {
				$v = $page . '#peasy';
			}
		}
		if ( 'whatsapp' === $key ) {
			$out[ $key ] = preg_replace( '/\D/', '', $v );
		} else {
			$out[ $key ] = ( 0 === strpos( $v, '/' ) ) ? home_url( $v ) : $v;
		}
	}
	return $out;
}

/** +923162138218 shown as +92 316 2138218. */
function epe_pz_phone( $d ) {
	if ( 12 === strlen( $d ) && 0 === strpos( $d, '92' ) ) {
		return '+92 ' . substr( $d, 2, 3 ) . ' ' . substr( $d, 5 );
	}
	return '+' . $d;
}

/* ---------- Settings page: Settings > Easy Peasy Mascot ---------- */
add_action( 'admin_menu', function () {
	add_options_page( 'Easy Peasy Mascot', 'Easy Peasy Mascot', 'manage_options', 'easy-peasy-mascot', 'epe_pz_settings_page' );
} );

add_action( 'admin_init', function () {
	register_setting( 'epe_pz', 'epe_pz_links', array(
		'type'              => 'array',
		'sanitize_callback' => 'epe_pz_sanitize',
		'default'           => array(),
	) );
} );

function epe_pz_sanitize( $in ) {
	$out = array();
	if ( ! is_array( $in ) ) {
		return $out;
	}
	foreach ( epe_pz_link_fields() as $key => $f ) {
		if ( ! isset( $in[ $key ] ) ) {
			continue;
		}
		$v = trim( wp_unslash( $in[ $key ] ) );
		if ( 'whatsapp' === $key ) {
			$out[ $key ] = preg_replace( '/\D/', '', $v );
		} elseif ( '' === $v || 0 === strpos( $v, '/' ) ) {
			$out[ $key ] = sanitize_text_field( $v );
		} else {
			$out[ $key ] = esc_url_raw( $v );
		}
	}
	return $out;
}

function epe_pz_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$saved = get_option( 'epe_pz_links', array() );
	?>
	<div class="wrap">
		<h1>Easy Peasy Mascot</h1>
		<p>Put the shortcode <code>[easy_peasy_mascot]</code> on a page, in an Elementor <strong>Shortcode</strong> widget inside a full-width section.</p>
		<p>Choose where each button goes. A link that starts with <code>/</code> is a page on this website. Leave a box empty to use the default shown in grey.</p>
		<form method="post" action="options.php">
			<?php settings_fields( 'epe_pz' ); ?>
			<table class="form-table" role="presentation">
				<?php foreach ( epe_pz_link_fields() as $key => $f ) : ?>
					<tr>
						<th scope="row"><label for="epe-pz-<?php echo esc_attr( $key ); ?>"><?php echo esc_html( $f[0] ); ?></label></th>
						<td><input type="text" class="regular-text" id="epe-pz-<?php echo esc_attr( $key ); ?>" name="epe_pz_links[<?php echo esc_attr( $key ); ?>]" value="<?php echo esc_attr( isset( $saved[ $key ] ) ? $saved[ $key ] : '' ); ?>" placeholder="<?php echo esc_attr( $f[1] ); ?>"></td>
					</tr>
				<?php endforeach; ?>
			</table>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}

add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), function ( $links ) {
	array_unshift( $links, '<a href="' . esc_url( admin_url( 'options-general.php?page=easy-peasy-mascot' ) ) . '">Settings</a>' );
	return $links;
} );

/* ---------- Shortcode ---------- */
add_action( 'wp_enqueue_scripts', function () {
	wp_register_style( 'epe-pz', EPE_PZ_URL . 'assets/peasy.css', array(), EPE_PZ_VERSION );
	wp_register_script( 'epe-pz-three', EPE_PZ_URL . 'assets/three.min.js', array(), '0.128.0', true );
	wp_register_script( 'epe-pz', EPE_PZ_URL . 'assets/peasy.js', array( 'epe-pz-three' ), EPE_PZ_VERSION, true );
} );

add_shortcode( 'easy_peasy_mascot', 'epe_pz_shortcode' );

function epe_pz_shortcode() {
	static $done = false;
	if ( $done ) {
		return ''; // Peasy can only be on a page once.
	}
	$done = true;

	wp_enqueue_style( 'epe-pz' );
	wp_enqueue_script( 'epe-pz' );

	$l     = epe_pz_links();
	$trial = 'https://wa.me/' . $l['whatsapp'] . '?text=' . rawurlencode( 'Assalam o Alaikum, I want to book a trial class.' );
	$u     = function ( $k ) use ( $l ) {
		return esc_url( $l[ $k ] );
	};
	$play  = '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>';

	ob_start();
	?>
<div id="epe-pz" class="epe-pz" data-base="<?php echo esc_url( EPE_PZ_URL . 'assets/' ); ?>" data-ver="<?php echo esc_attr( EPE_PZ_VERSION ); ?>">
<section class="wrap hero">
  <div>
    <h1>Where Learning English Feels Like An Adventure</h1>
    <p class="lead">Live online English courses for kids, teenagers and adults across Pakistan, with games and practice between lessons.</p>
    <div class="btns">
      <a class="btn pri" id="epe-pz-b-demo" href="<?php echo $u( 'enroll' ); ?>">Enroll Now</a>
      <a class="btn sec" id="epe-pz-b-trial" href="<?php echo esc_url( $trial ); ?>" target="_blank" rel="noopener">Book A Trial Class</a>
      <a class="btn sec" href="#epe-pz-courses">View All Courses</a>
    </div>
  </div>
  <div class="stage" id="epe-pz-stage">
    <div class="ctl">
      <div class="seg" role="group" aria-label="Language">
        <button type="button" id="epe-pz-l-ur" aria-pressed="true"><span class="ur">اردو</span></button>
        <button type="button" id="epe-pz-l-en" aria-pressed="false">English</button>
      </div>
      <button type="button" class="play" id="epe-pz-play"><?php echo $play; ?><span>Suniye</span></button>
      <button type="button" class="play alt" id="epe-pz-tour"><?php echo $play; ?><span>Sab Dikhao</span></button>
      <button type="button" class="play re" id="epe-pz-re"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a7 7 0 1 1-6.6 4.7" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M4 4v6h6z" fill="#fff"/></svg><span>Shuru Se</span></button>
    </div>
    <div class="tourbar" id="epe-pz-tb" role="group" aria-label="Tour">
      <button type="button" class="play snd" id="epe-pz-tb-snd" hidden><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#fff"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg><span>Awaz Chalayen</span></button>
      <button type="button" class="play" id="epe-pz-tb-re"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a7 7 0 1 1-6.6 4.7" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M4 4v6h6z" fill="#fff"/></svg><span>Shuru Se</span></button>
      <button type="button" class="play alt" id="epe-pz-tb-x"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="#fff"/></svg><span>Band Karein</span></button>
    </div>
  </div>
</section>

<section class="sec2" id="epe-pz-courses"><div class="wrap">
  <h2>Our Live Courses</h2>
  <p class="pill" id="epe-pz-c-live"><b>Every Class Is Live</b> with a teacher. Group classes have up to 10 students.</p>
  <h3>For Kids</h3>
  <div class="cards">
    <div class="card" id="epe-pz-c-prea1"><i>P</i><span class="tag">3 To 5 Years</span><b>Pre A1</b><p class="hook">Is Your Child Shy To Speak English?</p><p>Children aged 3 to 5 learn to speak English through play, along with all 42 phonics sounds, blending sounds into words, colours, shapes and animals. 3 months.</p><a href="<?php echo $u( 'prea1' ); ?>">View Course</a></div>
    <div class="card" id="epe-pz-c-a1"><i>A1</i><span class="tag">6 To 9 Years</span><b>A1</b><p class="hook">Learns English At School But Can't Speak It?</p><p>Speaking practice in every live class, along with grammar, vocabulary, reading and creative writing. Ages 6 to 9, 2 months.</p><a href="<?php echo $u( 'a1' ); ?>">View Course</a></div>
    <div class="card" id="epe-pz-c-a2"><i>A2</i><span class="tag">10 To 13 Years</span><b>A2</b><p class="hook">Can't Make Sentences When Speaking, And Essays Feel Hard?</p><p>Speaking, reading comprehension and creative writing, step by step. Ages 10 to 13, 2 months.</p><a href="<?php echo $u( 'a2' ); ?>">View Course</a></div>
  </div>
  <h3>For Teens And Adults</h3>
  <div class="cards">
    <div class="card" id="epe-pz-c-basic"><i>B</i><span class="tag">A1 And A2 Level</span><b>Basic English</b><p class="hook">Can't Understand English, Or Understand It But Can't Speak?</p><p>Start from the base: grammar, everyday words and speaking practice in every class. For A1 and A2 level, 3 months.</p><a href="<?php echo $u( 'basic' ); ?>">View Course</a></div>
    <div class="card" id="epe-pz-c-spoken"><i>S</i><span class="tag">B1 And B2 Level</span><b>Spoken English</b><p class="hook">You Can Speak, But You Stumble?</p><p>Build fluency, pronunciation and voice modulation through group conversations and role plays. For B1 and B2 level, 2 months.</p><a href="<?php echo $u( 'spoken' ); ?>">View Course</a></div>
    <div class="card" id="epe-pz-c-ielts"><i>I</i><span class="tag">One-on-One</span><b>IELTS Preparation</b><p class="hook">Worried About Your Band Score, Especially Speaking?</p><p>Speaking practice, practice tests, feedback and exam strategy with your own teacher. 6 weeks, one-on-one.</p><a href="<?php echo $u( 'ielts' ); ?>">View Course</a></div>
    <div class="card" id="epe-pz-c-biz"><i>E</i><span class="tag">One-on-One</span><b>Business English</b><p class="hook">Lose Confidence Speaking In Meetings Or Writing Emails?</p><p>Practise meetings, presentations, emails and negotiations with your own teacher. One-on-one only.</p><a href="<?php echo $u( 'business' ); ?>">View Course</a></div>
    <div class="card" id="epe-pz-c-one"><i>1</i><span class="tag">Every Age</span><b>One-on-One Classes</b><p class="hook">Shy To Speak In A Group, Or Can't Match Class Timings?</p><p>Your own teacher, the whole class time for you to speak, and a plan and timing made around you. For every age.</p><a href="<?php echo $u( 'one' ); ?>">View Course</a></div>
  </div>
</div></section>

<section class="sec2 prac" id="epe-pz-practice"><div class="wrap">
  <h2>Practice At Home, Between Classes</h2>
  <p class="sub">Tools that keep students learning after the class ends.</p>
  <div class="cards">
    <div class="card" id="epe-pz-c-word"><i>W</i><b>WordPower</b><p>Learn new English words every day with quick practice and tests.</p><a href="<?php echo $u( 'wordpower' ); ?>">Open WordPower</a></div>
    <div class="card" id="epe-pz-c-games"><i>G</i><b>English Games</b><p>Short games that revise what was taught in class.</p><a href="<?php echo $u( 'games' ); ?>">Play A Game</a></div>
  </div>
</div></section>

<section class="cta" id="epe-pz-cta"><div class="wrap">
  <h2>Ready To Start Learning?</h2>
  <p>Book a trial class or enroll online. You can also message us on WhatsApp at <?php echo esc_html( epe_pz_phone( $l['whatsapp'] ) ); ?>.</p>
  <div class="btns" style="justify-content:center"><a class="btn pri" id="epe-pz-b-demo2" href="<?php echo $u( 'enroll' ); ?>" style="border-color:#fff">Enroll Now</a><a class="btn sec" id="epe-pz-b-trial2" href="<?php echo esc_url( $trial ); ?>" target="_blank" rel="noopener">Book A Trial Class</a></div>
</div></section>

<canvas id="epe-pz-c" aria-hidden="true"></canvas>
<div id="epe-pz-bub" aria-live="polite"></div>
<audio id="epe-pz-a" preload="metadata"></audio>
</div>
	<?php
	return ob_get_clean();
}
