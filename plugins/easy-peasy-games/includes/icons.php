<?php
/**
 * Drawn line icons (no emoji). Used for game types, cards and the lock screen.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epg_icon_paths() {
	return array(
		'quiz'        => '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
		'gameshow'    => '<path d="M8 4h8v6a4 4 0 0 1-8 0z"/><path d="M8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 14v4M8 21h8"/>',
		'truefalse'   => '<path d="M3 12l4 4 7-8"/><path d="M15 14l6 6M21 14l-6 6"/>',
		'match'       => '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
		'memory'      => '<rect x="3" y="5" width="8" height="12" rx="2"/><rect x="13" y="7" width="8" height="12" rx="2"/><path d="M7 9v4M17 11v4"/>',
		'findmatch'   => '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
		'flashcards'  => '<rect x="3" y="6" width="14" height="12" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v10"/>',
		'balloon'     => '<path d="M12 3a6 6 0 0 1 6 6c0 4-3.5 7-6 7s-6-3-6-7a6 6 0 0 1 6-6z"/><path d="M11 16l1 2 1-2M12 18c0 2-2 2-2 4"/>',
		'whack'       => '<path d="M4 20h16"/><path d="M6 20c0-4 2.7-7 6-7s6 3 6 7"/><circle cx="10.5" cy="16" r=".6" fill="currentColor"/><circle cx="13.5" cy="16" r=".6" fill="currentColor"/><path d="M14 4l5 5M16.5 6.5 12 11"/>',
		'anagram'     => '<rect x="3" y="8" width="6" height="8" rx="1.5"/><rect x="9" y="8" width="6" height="8" rx="1.5"/><rect x="15" y="8" width="6" height="8" rx="1.5"/><path d="M6 5c2-2 10-2 12 0M18 19c-2 2-10 2-12 0"/>',
		'hangman'     => '<path d="M12 3a6 6 0 0 1 6 6c0 4-3.5 7-6 7s-6-3-6-7a6 6 0 0 1 6-6z"/><path d="M11 16l1 2 1-2M12 18c0 2-2 2-2 4"/>',
		'typeanswer'  => '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
		'wordsearch'  => '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/><path d="M5 19 19 5" stroke-width="2.4"/>',
		'crossword'   => '<path d="M3 9h12v6H3zM9 3h6v18H9z"/>',
		'unjumble'    => '<path d="M4 7h6v4a2 2 0 1 0 0 4v4H4zM10 7h6v4a2 2 0 1 1 0 4v4h-6"/><path d="M16 11h4v8h-4"/>',
		'missingword' => '<path d="M3 17h5M16 17h5"/><path d="M10 19h4" stroke-dasharray="2 2"/><path d="M15 3l4 4-8 8H7v-4z"/>',
		'groupsort'   => '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8 13h8"/>',
		'speedsort'   => '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
		'rankorder'   => '<path d="M10 6h11M10 12h11M10 18h11"/><path d="M4 5l1-1v4M3.5 11h2l-2 3h2M3.5 17h2v4h-2M3.5 19h2"/>',
		'wheel'       => '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7M5.6 5.6l5 5M13.4 13.4l5 5M18.4 5.6l-5 5M10.6 13.4l-5 5"/>',
		'openbox'     => '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8C10 4 6 4 7 7c.5 1 3 1 5 1zM12 8c2-4 6-4 5-1-.5 1-3 1-5 1z"/>',
		'randomcards' => '<path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-3-3h-3"/>',
		'crown'       => '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/><path d="M5 19h14"/>',
		'lock'        => '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
		'game'        => '<rect x="2" y="7" width="20" height="10" rx="5"/><path d="M7 10v4M5 12h4"/><circle cx="16" cy="11" r=".8" fill="currentColor"/><circle cx="18" cy="13" r=".8" fill="currentColor"/>',
	);
}

function epg_icon( $name, $size = 24 ) {
	$p = epg_icon_paths();
	if ( ! isset( $p[ $name ] ) ) $name = 'game';
	return '<svg class="ezg-svg" width="' . (int) $size . '" height="' . (int) $size . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' . $p[ $name ] . '</svg>';
}
