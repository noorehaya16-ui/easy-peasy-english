<?php
/* American And British English: every lesson shows the differences in its own words, with sound for both. */
if ( ! defined( 'ABSPATH' ) ) exit;

/** The words of this lesson that differ: different word or spelling first, then one of each sound rule, rare words first. */
function epe_accent_pick( $html, $level ) {
	static $data = null;
	if ( null === $data ) $data = require EPE_DIR . 'includes/accent-data.php';
	$t = preg_replace( array( '#<h[234].*?</h[234]>#is', '#\[\[\*?([^/|\]]*)[^\]]*\]\]#', '#<[^>]+>|&nbsp;#' ), array( ' ', '$1', ' ' ), $html );
	$t = str_replace( '’', "'", preg_replace( '/\s+/', ' ', html_entity_decode( $t, ENT_QUOTES | ENT_HTML5, 'UTF-8' ) ) );
	$hit = array();
	foreach ( $data as $id => $e ) if ( preg_match( '~' . $e[1] . '~', $t ) ) $hit[ $id ] = $e;
	uasort( $hit, function ( $a, $b ) { return $a[8] - $b[8]; } );
	$kid = in_array( $level, array( 'pre-a1', 'phonics', 'a1', 'a2' ), true );
	$max = $kid ? 3 : 5; $out = array(); $seen = array();
	foreach ( $hit as $id => $e ) if ( in_array( $e[0], array( 'w', 's' ), true ) && count( $out ) < ( $kid ? 1 : 3 ) ) $out[ $id ] = $e;
	foreach ( array( true, false ) as $one )
		foreach ( $hit as $id => $e ) {
			if ( count( $out ) >= $max ) break;
			if ( isset( $out[ $id ] ) || in_array( $e[0], array( 'w', 's' ), true ) || ( $one && isset( $seen[ $e[0] ] ) ) ) continue;
			$out[ $id ] = $e; $seen[ $e[0] ] = 1;
		}
	return $out;
}

function epe_accent_card( $html, $level ) {
	$pick = epe_accent_pick( $html, $level );
	if ( ! $pick ) return '';
	$rules = array(
		'w' => array( 'Different Word', 'Two words for the same thing.' ),
		's' => array( 'Different Spelling', 'The same word with another spelling.' ),
		't' => array( 'Different Sound', 'American: the t sounds like a quick d. British: a clear t.' ),
		'a' => array( 'Different Sound', 'American: a short a, as in cat. British: a long ah, as in car.' ),
		'r' => array( 'Different Sound', 'American: you hear the r. British: the r is silent.' ),
		'o' => array( 'Different Sound', 'American: an open ah. British: a short, round o.' ),
		'y' => array( 'Different Sound', 'American: oo. British: yoo.' ),
		'x' => array( 'Different Sound', 'The word sounds quite different. Listen to both.' ),
	);
	$h = '';
	foreach ( $pick as $id => $e ) {
		$h .= '<div class="epe-ab-item"><div class="epe-ab-rule"><strong>' . $rules[ $e[0] ][0] . '</strong> ' . $rules[ $e[0] ][1] . '</div><div class="epe-ab-two">';
		foreach ( array( array( 'us', 'American', 2, 4, 6 ), array( 'uk', 'British', 3, 5, 7 ) ) as $a )
			$h .= '<div class="epe-ab-side"><span class="epe-ab-name">' . $a[1] . '</span><span class="epe-ab-word">' . esc_html( $e[ $a[2] ] ) . '</span>'
				. ( '' !== $e[ $a[3] ] ? '<span class="epe-ab-say">' . esc_html( $e[ $a[3] ] ) . '</span>' : '' )
				. '<span class="epe-ab-ex">' . esc_html( $e[ $a[4] ] ) . '</span>'
				. '<button type="button" class="epe-btn epe-btn-small epe-btn-light epe-ab-play" data-src="' . esc_url( EPE_URL . "assets/accent/$id-{$a[0]}.mp3" ) . '" data-acc="' . $a[0] . '" aria-label="' . esc_attr( 'Listen: ' . $a[1] . ', ' . $e[ $a[2] ] ) . '">Listen</button></div>';
		$h .= '</div></div>';
	}
	$urdu = in_array( $level, array( 'pre-a1', 'phonics', 'a1', 'a2' ), true ) ? '<p class="epe-urdu">امریکی اور برطانوی انگلش کا فرق سنیں۔ دونوں صحیح ہیں۔</p>' : '';
	return '<section class="epe-sec epe-sec-ab"><div class="epe-sec-head"><span class="epe-sec-ico">' . epe_icon( 'listen', 22 ) . '</span><span class="epe-sec-title">American And British English</span></div><div class="epe-sec-body epe-ab">'
		. '<p>Both are correct. Listen to the difference. Then choose one and keep it.</p>' . $urdu . $h
		. '<div class="epe-ab-quiz"><strong>Which Accent Is It?</strong> <button type="button" class="epe-btn epe-btn-small epe-ab-ask">Play One</button> <button type="button" class="epe-btn epe-btn-small epe-btn-light epe-ab-pick" data-acc="us" disabled>American</button> <button type="button" class="epe-btn epe-btn-small epe-btn-light epe-ab-pick" data-acc="uk" disabled>British</button> <span class="epe-ab-res" aria-live="polite"></span></div></div></section>';
}

/** Puts the card after the first conversation (where the accent buttons are), else before the homework, else at the end. */
function epe_accent_add( $out, $html, $level ) {
	$card = epe_accent_card( $html, $level );
	if ( '' === $card ) return $out;
	epe_enqueue_practice();
	$p = strpos( $out, ' data-listen="' );
	if ( false !== $p && false !== ( $q = strpos( $out, '</section>', $p ) ) ) return substr_replace( $out, $card, $q + 10, 0 );
	$p = strpos( $out, '<section class="epe-sec epe-sec-homework' );
	return false !== $p ? substr_replace( $out, $card, $p, 0 ) : $out . $card;
}
