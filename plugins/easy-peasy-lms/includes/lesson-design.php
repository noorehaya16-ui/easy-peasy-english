<?php
/**
 * Premium lesson design (1.8.0): lesson numbers and units, a picture banner for every lesson,
 * section cards with drawn icons (no emoji), dialogue bubbles, tidy tables and spacing.
 * Works on the lessons that already exist: their HTML is re-styled when it is shown.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** Remove emoji (pictographs, dingbats, flags, joiners) from text or HTML. Arrows and letters stay. */
function epe_strip_emoji( $s ) {
	$s = preg_replace( '/[\x{1F000}-\x{1FAFF}\x{2600}-\x{27BF}\x{2B00}-\x{2BFF}\x{2300}-\x{23FF}\x{FE0E}\x{FE0F}\x{200D}\x{20E3}\x{E0020}-\x{E007F}\x{3030}\x{303D}\x{3297}\x{3299}\x{24C2}\x{2122}\x{2139}\x{2934}\x{2935}\x{25AA}-\x{25FE}]/u', '', (string) $s );
	return preg_replace( '/[ \t]{2,}/', ' ', $s );
}

/** Drawn line icons (24×24, stroke). */
function epe_icon( $name, $size = 22 ) {
	$p = array(
		'goal'     => '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
		'warm'     => '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2.5-5 .5 2 1.5 2.5 2.5 2.5C12 8 11 6 12 3z"/>',
		'words'    => '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M8 7h7M8 11h5"/>',
		'learn'    => '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
		'dialogue' => '<path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-3-3h-3"/>',
		'practice' => '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
		'speak'    => '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
		'homework' => '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
		'answers'  => '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>',
		'story'    => '<path d="M2 5c3-1.5 6-1.5 10 1 4-2.5 7-2.5 10-1v14c-3-1.5-6-1.5-10 1-4-2.5-7-2.5-10-1z"/><path d="M12 6v14"/>',
		'listen'   => '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
		'task'     => '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18"/>',
		'mistake'  => '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
		'discuss'  => '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17h.01"/>',
		'phrases'  => '<path d="M7 7h4v4H8v3a2 2 0 0 1-2 2"/><path d="M15 7h4v4h-3v3a2 2 0 0 1-2 2"/>',
		'star'     => '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
		'lesson'   => '<path d="M2 5c3-1.5 6-1.5 10 1 4-2.5 7-2.5 10-1v14c-3-1.5-6-1.5-10 1-4-2.5-7-2.5-10-1z"/><path d="M12 6v14"/>',
		'quiz'     => '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l1.5 1.5L12 7M8 14l1.5 1.5L12 13M14 8h3M14 14h3"/>',
		'game'     => '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r="1"/><circle cx="18" cy="13.5" r="1"/>',
		'lock'     => '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
		'check'    => '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
		'play'     => '<path d="M7 4l13 8-13 8z"/>',
		'clock'    => '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
		'home'     => '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
		'bag'      => '<path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M9 13h6"/>',
		'user'     => '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
		'users'    => '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14a5 5 0 0 1 6 5"/>',
		'edit'     => '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
		'chat'     => '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
		'link'     => '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
		'chart'    => '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
		'note'     => '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h5"/>',
		'video'    => '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-3v10l-6-3z"/>',
		'calendar' => '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
		'mail'     => '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
		'key'      => '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
		'trash'    => '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
		'pause'    => '<path d="M8 5v14M16 5v14"/>',
		'alert'    => '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
		'phone'    => '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
		'download' => '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
		'upload'   => '<path d="M12 15V3M7 8l5-5 5 5M4 21h16"/>',
		'sound'    => '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
		'refresh'  => '<path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4"/>',
		'image'    => '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
		'eye'      => '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
		'globe'    => '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
		'camera'   => '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13" r="4"/>',
		'x'        => '<path d="M6 6l12 12M18 6L6 18"/>',
		'folder'   => '<path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v11H3z"/>',
		'wifi'     => '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01"/>',
		'shield'   => '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
		'card'     => '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
		'live'     => '<circle cx="12" cy="12" r="5" fill="currentColor"/><circle cx="12" cy="12" r="9"/>',
		'send'     => '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
		'stop'     => '<rect x="6" y="6" width="12" height="12" rx="2"/>',
		'puzzle'   => '<path d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4v-4a2 2 0 1 0 0-4z"/>',
		'blend'    => '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
		'help'     => '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.1.9-1.1 1.8"/><path d="M12 16.8v.1"/>',
		'eraser'   => '<path d="M7 21h13M5 15l9-9 5 5-9 9H7z"/>',
	);
	$d = isset( $p[ $name ] ) ? $p[ $name ] : $p['star'];
	return '<svg class="epe-ico epe-ico-' . esc_attr( $name ) . '" width="' . (int) $size . '" height="' . (int) $size . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' . $d . '</svg>';
}

/** Which icon and colour a section heading gets. */
function epe_section_kind( $heading ) {
	$h = trim( strtolower( $heading ) );
	// 1.19.1: only a real answers section is hidden from students, not "Key Vocabulary" or "Exercise 3: Choose The Best Answer"
	if ( ! preg_match( '/^exercise\b[^:]*:/', $h ) && preg_match( '/\banswers\b|\banswer key\b|^key$|^(model|sample) answer\b/', $h ) ) return 'answers';
	$map = array(
		'homework' => array( 'homework' ),
		'goal'     => array( 'goal', 'objective', 'aim' ),
		'warm'     => array( 'warm' ),
		'mistake'  => array( 'mistake', 'error', 'wrong' ),
		'dialogue' => array( 'dialogue', 'conversation', 'model dialog', 'chat' ),
		'listen'   => array( 'listen', 'transcript', 'teacher reads', 'audio' ),
		'story'    => array( 'story', 'reading', 'read ' ),
		'speak'    => array( 'speak', 'retell', 'present', 'speech', 'say it', 'pronunc' ),
		'phrases'  => array( 'phrase', 'expression', 'language for', 'useful', 'collocation', 'idiom' ),
		'words'    => array( 'word', 'vocabular', 'notice' ),
		'learn'    => array( 'learn', 'rule', 'grammar', 'focus', 'summary', 'tip' ),
		'practice' => array( 'practice', 'exercise', 'fix', 'gap', 'your turn', 'write', 'check', 'quiz', 'question' ),
		'task'     => array( 'task', 'situation', 'case', 'role', 'step', 'guide', 'challenge', 'variation', 'decision' ),
		'discuss'  => array( 'debate', 'discuss', 'opinion', 'for and against', 'predict' ),
	);
	foreach ( $map as $k => $words ) foreach ( $words as $w ) if ( false !== strpos( $h, $w ) ) return $k;
	return 'star';
}

/** Short lesson name: "Spoken English: Ordering Food" → "Ordering Food" when the unit is already shown. */
function epe_lesson_short_title( $l ) {
	$t = trim( epe_strip_emoji( $l->title ) );
	$bare = preg_replace( '/^(?:Unit|Week)\s*\d+\s*[·–\-:]\s*/u', '', (string) $l->topic );
	foreach ( array( $l->topic, $bare, epe_level_label( $l->level ) ) as $p ) {
		if ( $p && 0 === stripos( $t, $p . ': ' ) ) $t = trim( substr( $t, strlen( $p ) + 2 ) );
	}
	$t = preg_replace( '/^lesson\s*\d+\s*[–—:\-.]\s*/iu', '', $t );
	return $t;
}

/**
 * Units and numbers for a level: id => array( unit, unit_name, n, parent ).
 * Units follow the level's topic list. Lessons are numbered through the whole level;
 * a quiz or game is joined to the lesson whose title it starts with.
 */
function epe_lesson_numbers( $level ) {
	static $cache = array();
	if ( isset( $cache[ $level ] ) ) return $cache[ $level ];
	$levels = epe_levels();
	$topics = isset( $levels[ $level ] ) ? array_values( $levels[ $level ]['topics'] ) : array();
	$rows   = epe_get_lessons( $level );
	$unit_of = function ( $topic ) use ( &$topics ) {
		// "Unit 16 · Transport" or "Week 3 – Pronouns": the number is in the name.
		if ( preg_match( '/^(?:Unit|Week)\s*(\d+)\s*[·–\-:]/u', (string) $topic, $m ) ) return (int) $m[1];
		$i = array_search( $topic, $topics, true );
		if ( false === $i ) { $topics[] = $topic; $i = count( $topics ) - 1; }
		return $i + 1;
	};
	$unit = function ( $r ) use ( $unit_of ) { return '' === (string) $r->ext_id ? EPE_ADDED_UNIT : $unit_of( $r->topic ? $r->topic : 'Other' ); };
	usort( $rows, function ( $a, $b ) use ( $unit ) {
		$ua = $unit( $a ); $ub = $unit( $b );
		if ( $ua !== $ub ) return $ua - $ub;
		if ( (int) $a->sort_order !== (int) $b->sort_order ) return (int) $a->sort_order - (int) $b->sort_order;
		return (int) $a->id - (int) $b->id;
	} );
	$out = array(); $n = 0; $na = 0; $lessons = array();
	foreach ( $rows as $r ) {
		$u = $unit( $r );
		if ( 'lesson' === ( $r->kind ? $r->kind : 'lesson' ) ) {
			$out[ (int) $r->id ] = array( 'unit' => $u, 'unit_name' => $r->topic ? $r->topic : 'Other', 'n' => EPE_ADDED_UNIT === $u ? ++$na : ++$n, 'parent' => 0 );
			$lessons[ (int) $r->id ] = $r->title;
		}
	}
	foreach ( $rows as $r ) {
		if ( isset( $out[ (int) $r->id ] ) ) continue;
		$parent = 0;
		foreach ( $lessons as $lid => $t ) {
			if ( 0 === strpos( $r->title, $t . ' –' ) || 0 === strpos( $r->title, $t . ' -' ) || 0 === strpos( $r->title, $t . ':' ) ) { $parent = $lid; break; }
		}
		$out[ (int) $r->id ] = array( 'unit' => $parent && ( EPE_ADDED_UNIT === $out[ $parent ]['unit'] || '' === (string) $r->ext_id ) ? $out[ $parent ]['unit'] : $unit( $r ), 'unit_name' => $r->topic ? $r->topic : 'Other', 'n' => $parent ? $out[ $parent ]['n'] : 0, 'parent' => $parent );
	}
	return $cache[ $level ] = $out;
}

/** 1.29.0: who added this lesson on the website ("Teacher Amna", "Admin"), or '' for a lesson of the Easy Peasy course (those have an ext_id). */
function epe_lesson_added_by( $l ) {
	if ( '' !== (string) $l->ext_id ) return '';
	$kept = (array) get_option( 'epe_lesson_added_by', array() ); // teachers whose account was deleted later
	if ( ! empty( $kept[ (int) $l->id ] ) ) return 'Teacher ' . $kept[ (int) $l->id ];
	$uid = (int) $l->created_by;
	return $uid && epe_is_teacher( $uid ) && ! epe_is_admin( $uid ) ? 'Teacher ' . epe_name( $uid ) : 'Admin';
}
/** Added lessons are one part of their own, after the units of the course, with their own numbers. */
define( 'EPE_ADDED_UNIT', 900 );

/** "Unit 2 · Lesson 05" (or "Lesson 05 · Quiz"). */
function epe_lesson_label( $l ) {
	if ( is_user_logged_in() && function_exists( 'epe_student_lesson_label' ) && epe_is_student() && ! epe_is_staff() ) {
		$s = epe_student_lesson_label( $l, get_current_user_id() ); // students see their own serial numbers
		if ( $s ) return $s;
	}
	$num = epe_lesson_numbers( $l->level );
	if ( empty( $num[ (int) $l->id ] ) ) return '';
	$x    = $num[ (int) $l->id ];
	$kind = $l->kind ? $l->kind : 'lesson';
	$s    = $x['unit'] >= EPE_ADDED_UNIT ? 'Added' : 'Unit ' . $x['unit'];
	if ( $x['n'] ) $s .= ' · Lesson ' . sprintf( '%02d', $x['n'] );
	if ( 'lesson' !== $kind ) $s .= ' · ' . ( 'game' === $kind ? 'Game' : ( 'listening' === $kind ? 'Listening' : 'Quiz' ) );
	return $s;
}

/** The lesson's picture, or the picture of its lesson (for its quiz/game), or another picture from the same unit. */
function epe_lesson_image( $l ) {
	if ( ! empty( $l->image ) ) return $l->image;
	$num = epe_lesson_numbers( $l->level );
	$x   = isset( $num[ (int) $l->id ] ) ? $num[ (int) $l->id ] : null;
	if ( $x && $x['parent'] ) {
		$p = epe_get_lesson( $x['parent'] );
		if ( $p && ! empty( $p->image ) ) return $p->image;
	}
	global $wpdb;
	$img = $wpdb->get_var( $wpdb->prepare( 'SELECT image FROM ' . epe_table( 'lessons' ) . " WHERE level = %s AND topic = %s AND image <> '' ORDER BY sort_order, id LIMIT 1", $l->level, (string) $l->topic ) );
	return $img ? $img : '';
}

/** Hero banner at the top of a lesson. */
function epe_lesson_hero( $l ) {
	$img   = epe_lesson_image( $l );
	$label = epe_lesson_label( $l );
	$kind  = $l->kind ? $l->kind : 'lesson';
	$h  = '<header class="epe-hero' . ( $img ? ' has-img' : '' ) . '"' . ( $img ? ' style="--hero:url(' . esc_url( $img ) . ')"' : '' ) . '>';
	$h .= '<div class="epe-hero-in">';
	$h .= '<div class="epe-hero-chips"><span class="epe-chip">' . esc_html( epe_level_label( $l->level ) ) . '</span>';
	if ( $l->topic ) $h .= '<span class="epe-chip epe-chip-soft">' . esc_html( epe_strip_emoji( $l->topic ) ) . '</span>';
	$by = epe_lesson_added_by( $l );
	if ( $by ) $h .= '<span class="epe-chip epe-chip-soft">' . esc_html( 'Added by ' . $by ) . '</span>';
	$h .= '</div>';
	if ( $label ) $h .= '<div class="epe-hero-num">' . epe_icon( 'lesson' === $kind ? 'lesson' : ( 'game' === $kind ? 'game' : 'quiz' ), 18 ) . esc_html( $label ) . '</div>';
	$h .= '<h2 class="epe-hero-title">' . esc_html( epe_lesson_short_title( $l ) ) . '</h2>';
	if ( $l->description ) $h .= '<p class="epe-hero-desc">' . esc_html( epe_strip_emoji( $l->description ) ) . '</p>';
	$h .= '</div></header>';
	return $h;
}

/** Dialogue lines "Name: text" → chat bubbles. Returns '' when the block is not a dialogue. */
function epe_dialogue_bubbles( $html ) {
	$plain = preg_replace( '#</p>\s*<p[^>]*>|<br\s*/?>#i', "\n", $html );
	$plain = preg_replace( '#</?p[^>]*>#i', "\n", $plain );
	$lines = array_values( array_filter( array_map( 'trim', explode( "\n", $plain ) ), 'strlen' ) );
	$out = array(); $names = array(); $hits = 0;
	foreach ( $lines as $line ) {
		if ( preg_match( '#^(?:<(?:strong|b)>)?\s*([A-Z][\p{L} .\'\-]{0,24}?)\s*:\s*(?:</(?:strong|b)>)?\s*(.+)$#u', $line, $m ) && false === strpos( $m[1], ' ' . ' ' ) ) {
			$name = trim( wp_strip_all_tags( $m[1] ) );
			if ( ! isset( $names[ $name ] ) ) $names[ $name ] = count( $names ) % 2;
			$out[] = '<div class="epe-say-row' . ( $names[ $name ] ? ' is-right' : '' ) . '"><span class="epe-say-name">' . esc_html( $name ) . '</span><div class="epe-say-bubble">' . $m[2] . '</div></div>';
			$hits++;
		} else {
			$out[] = '<p class="epe-say-note">' . $line . '</p>';
		}
	}
	if ( $hits < 3 || count( $names ) > 4 ) return '';
	return '<div class="epe-chat">' . implode( '', $out ) . '</div>';
}

/** Turn a lesson's HTML into section cards. */
function epe_format_lesson_html( $html ) {
	$html  = epe_strip_emoji( $html );
	$html  = preg_replace( '#<p>\s*</p>#', '', $html );
	$practice = epe_has_practice( $html );
	$staff    = epe_is_staff();
	if ( $practice ) epe_enqueue_practice();
	$parts = preg_split( '#(<h[234][^>]*>.*?</h[234]>)#is', $html, -1, PREG_SPLIT_DELIM_CAPTURE | PREG_SPLIT_NO_EMPTY );
	$out   = '';
	$intro = '';
	$i     = 0;
	$cnt   = count( $parts );
	$last  = array(); // the last conversation, for the listening questions after it
	while ( $i < $cnt ) {
		$part = $parts[ $i ];
		if ( ! preg_match( '#^<h[234][^>]*>(.*?)</h[234]>$#is', $part, $hm ) ) { $intro .= $part; $i++; continue; }
		$title = trim( wp_strip_all_tags( $hm[1] ) );
		$body  = ( $i + 1 < $cnt && ! preg_match( '#^<h[234]#i', $parts[ $i + 1 ] ) ) ? $parts[ $i + 1 ] : '';
		$i    += $body ? 2 : 1;
		$kind  = epe_section_kind( $title );
		$listen = $practice ? epe_listen_attr( $title, $kind, $body, $last ) : '';
		$body  = preg_replace( '#<table#i', '<div class="epe-table-wrap"><table', $body );
		$body  = preg_replace( '#</table>#i', '</table></div>', $body );
		if ( 'dialogue' === $kind || 'listen' === $kind ) {
			$chat = epe_dialogue_bubbles( $body );
			if ( $chat ) $body = $chat;
		}
		$head = '<span class="epe-sec-ico">' . epe_icon( $kind, 22 ) . '</span><span class="epe-sec-title">' . esc_html( $title ) . '</span>';
		if ( 'answers' === $kind && $practice ) {
			// With practice, students get their answers by pressing Check. The answer key is for teachers only.
			if ( $staff ) $out .= '<details class="epe-sec epe-sec-answers"><summary class="epe-sec-head">' . $head . '<span class="epe-sec-more">Teachers Only</span></summary><div class="epe-sec-body">' . $body . '</div></details>';
			continue;
		}
		if ( $practice && epe_has_practice( $body ) ) {
			$out .= '<section class="epe-sec epe-sec-' . esc_attr( $kind ) . ' epe-has-practice"' . $listen . '><div class="epe-sec-head">' . $head . '</div><div class="epe-sec-body">' . epe_practice_fields( $body ) . '</div></section>';
			continue;
		}
		if ( 'answers' === $kind ) {
			$out .= '<details class="epe-sec epe-sec-answers"><summary class="epe-sec-head">' . $head . '<span class="epe-sec-more">Show</span></summary><div class="epe-sec-body">' . $body . '</div></details>';
		} else {
			$out .= '<section class="epe-sec epe-sec-' . esc_attr( $kind ) . '"' . $listen . '><div class="epe-sec-head">' . $head . '</div><div class="epe-sec-body">' . $body . '</div></section>';
		}
	}
	if ( trim( wp_strip_all_tags( $intro ) ) ) {
		$intro = preg_replace( '#<table#i', '<div class="epe-table-wrap"><table', $intro );
		$intro = preg_replace( '#</table>#i', '</table></div>', $intro );
		$out   = '<div class="epe-sec epe-sec-intro' . ( $practice && epe_has_practice( $intro ) ? ' epe-has-practice' : '' ) . '"><div class="epe-sec-body">' . ( $practice ? epe_practice_fields( $intro ) : $intro ) . '</div></div>' . $out;
	}
	if ( $practice ) $out = '<div class="epe-practice-lesson">' . $out . '</div>';
	return $out;
}
