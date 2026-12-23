<?php
/**
 * Premium look: no emojis in the portal. Every emoji in the portal HTML becomes a drawn line icon
 * (epe_icon) or is removed. Only text between tags is changed — attributes, scripts and form fields stay as they are.
 */
defined( 'ABSPATH' ) || exit;

/** Emoji (without U+FE0F) => icon name. Anything not listed is removed. */
function epe_emoji_icons() {
	return array(
		'🏠' => 'home', '🎒' => 'bag', '👩‍🏫' => 'user', '👨‍👩‍👧' => 'users', '🕒' => 'clock', '⏳' => 'clock', '⏰' => 'clock',
		'📚' => 'lesson', '📖' => 'lesson', '✏' => 'edit', '✍' => 'edit', '💬' => 'chat', '🔗' => 'link', '📊' => 'chart',
		'📝' => 'note', '📋' => 'note', '📄' => 'note', '🔒' => 'lock', '🔑' => 'key', '🎮' => 'game', '🧩' => 'puzzle', '⭐' => 'star',
		'🎥' => 'video', '✅' => 'check', '✔' => 'check', '📨' => 'mail', '📧' => 'mail', '🔴' => 'live', '📅' => 'calendar',
		'❌' => 'x', '🛡' => 'shield', '⚠' => 'alert', '📱' => 'phone', '📲' => 'phone', '🗑' => 'trash', '⏸' => 'pause',
		'▶' => 'play', '📥' => 'download', '📤' => 'upload', '🗣' => 'speak', '🎤' => 'speak', '🎙' => 'speak', '🎧' => 'listen',
		'🔊' => 'sound', '📶' => 'wifi', '🖼' => 'image', '👁' => 'eye', '👀' => 'eye', '🌐' => 'globe', '🔤' => 'words',
		'💳' => 'card', '📸' => 'camera', '🔄' => 'refresh', '❓' => 'help', '🔁' => 'refresh', '📁' => 'folder', '⏹' => 'stop',
	);
}

function epe_emoji_regex() {
	return '/(?:[\x{1F000}-\x{1FAFF}\x{2600}-\x{2712}\x{2714}\x{2716}-\x{27BF}\x{2B50}\x{2B55}\x{23E9}-\x{23FA}\x{25AA}\x{25AB}\x{25B6}\x{25FB}-\x{25FE}]\x{FE0F}?(?:\x{200D}[\x{1F000}-\x{1FAFF}\x{2600}-\x{27BF}]\x{FE0F}?)*)/u';
}

/** Replace emojis in a piece of plain text (already escaped HTML text). */
function epe_deemoji_text( $text ) {
	static $map = null;
	if ( null === $map ) $map = epe_emoji_icons();
	$out = preg_replace_callback( epe_emoji_regex(), function ( $m ) use ( $map ) {
		$k = str_replace( "\u{FE0F}", '', $m[0] );
		return isset( $map[ $k ] ) ? epe_icon( $map[ $k ], 18 ) : '';
	}, $text );
	if ( null === $out ) return $text;
	// Tidy the space an icon or a removed emoji leaves behind.
	$out = preg_replace( '/(<\/svg>)\s+(?=<svg)/', '$1', $out );
	return preg_replace( '/[ \t]{2,}/', ' ', $out );
}

/** Replace emojis in the text of an HTML string (not inside tags, scripts, styles or textareas). */
function epe_deemoji_html( $html ) {
	if ( ! is_string( $html ) || '' === $html || ! preg_match( epe_emoji_regex(), $html ) ) return $html;
	$parts = preg_split( '/(<script\b.*?<\/script>|<style\b.*?<\/style>|<textarea\b.*?<\/textarea>|<[^>]*>)/is', $html, -1, PREG_SPLIT_DELIM_CAPTURE );
	if ( false === $parts ) return $html;
	foreach ( $parts as $i => $p ) {
		if ( '' === $p || '<' === $p[0] ) continue;
		$parts[ $i ] = epe_deemoji_text( $p );
	}
	return implode( '', $parts );
}

/** Text without any emoji (for titles, e-mail subjects and labels). */
function epe_no_emoji( $text ) {
	$out = preg_replace( epe_emoji_regex(), '', (string) $text );
	return null === $out ? $text : trim( preg_replace( '/[ \t]{2,}/', ' ', $out ) );
}

add_filter( 'do_shortcode_tag', function ( $out, $tag ) {
	return in_array( $tag, array( 'epe_portal', 'epe_login', 'epe_register', 'epe_blogs' ), true ) ? epe_deemoji_html( $out ) : $out;
}, 20, 2 );
