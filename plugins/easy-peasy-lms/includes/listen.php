<?php
/**
 * Listening in lessons: what is read aloud, who says it, and the recorded files.
 * Only the words that people really say are read: no speaker names, no instructions, no questions.
 * Recordings live in uploads/epe-audio/<key>-us.mp3 and <key>-uk.mp3. The key comes from the text, so a changed
 * lesson never plays an old recording. Without a recording the browser's own voice reads the same lines.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/** f = woman or girl, m = man or boy. */
function epe_speaker_gender( $name ) {
	$n = strtolower( trim( preg_replace( '/\s+/', ' ', $name ) ) );
	if ( preg_match( '/^(mr|uncle)\b/', $n ) || preg_match( '/\((bilal|mr\.? \w+)\)/', $n ) ) return 'm';
	if ( preg_match( '/^(mrs|ms|miss|aunt|aunty|student a)\b/', $n ) ) return 'f';
	$f = ' a adeela agent aliya amma amna anna anum areeba asma ayesha bisma bushra chloe dadi daughter emma faiza farah farzana grandmother hania helpline hiba hina hira iman kiran komal laiba laura lubna mahira mahnoor mama maria mariam maryam mehak mehwish mina mother nadia nani nida nimra noor rabia receptionist reporter rida rimsha rubina rukhsana sadaf sadia saima saira samina sana sara shazia sidra sister sobia sumaira tania teacher uzma vaneeza woman yusra zainab zara zoya ';
	foreach ( explode( ' ', preg_replace( '/[^a-z ]/', '', $n ) ) as $w ) if ( '' !== $w && false !== strpos( $f, ' ' . $w . ' ' ) ) return 'f';
	return 'm';
}

/** "Caller", "Customer" ...: the conversation often tells who it is ("This is Mrs. Wyne", "Good morning, sir"). */
function epe_role_gender( $who, $lines, $people ) {
	$g = epe_speaker_gender( $who );
	if ( ! preg_match( '/^(caller|customer|client|clerk|manager|owner|visitor|buyer|agent|receptionist|trainer|coach|teacher|helpline|officer|waiter|assistant|doctor|shopkeeper|driver|guard|traveller|tourist|supplier|[ab])$/', $who ) ) return $g;
	foreach ( $lines as $x ) {
		$own = strtolower( $x['s'] ) === $who;
		if ( $own && preg_match( "/\\b(?:[Tt]his is|[Mm]y name is|[Mm]y name's|I'm|I am) ((?:Mrs|Mr|Ms|Miss)\\.? )?([A-Z][a-z]+)/", $x['t'], $m ) && ( $m[1] || 'f' === epe_speaker_gender( $m[2] ) || preg_match( '/^(Ali|Ahmed|Bilal|Imran|Usman|Hamid|Kamran|Farhan|Tariq|Hassan|Hamza|Omar|Salman|Saad|Asif|Adnan|Faisal|Kashif|Rashid|Zubair|Naveed)$/', $m[2] ) ) ) return epe_speaker_gender( $m[1] . $m[2] );
		if ( ! $own && 2 === $people ) {
			if ( preg_match( "/\\b(madam|ma'am|Mrs|Ms|Miss)\\b/", $x['t'] ) && ! preg_match( '/\b(this is|from|with|to|speak|for|our|and) (Mrs|Ms|Miss)/i', $x['t'] ) ) return 'f';
			if ( preg_match( '/\bsir\b/i', $x['t'] ) ) return 'm';
		}
	}
	return $g;
}

/** Text as a voice should read it. */
function epe_speech_text( $s ) {
	$s = html_entity_decode( wp_strip_all_tags( preg_replace( array( '#([^\s.,!?;:>])\s*<br\s*/?>#iu', '#<br\s*/?>#i' ), array( '$1, ', ' ' ), $s ) ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	$s = str_replace( array( '’', '‘', '“', '”', '…' ), array( "'", "'", '"', '"', '...' ), $s );
	$s = preg_replace( '/\((?:very )?(?:laughs?|laughing|quietly|whispers?|smiles?|sighs?)\)\s*/i', '', $s ); // stage directions
	$s = str_replace( 'PS:', 'P.S.', $s );
	$s = preg_replace( '/_{2,}/', '...', preg_replace( '/[\x{2190}-\x{21FF}]/u', '', $s ) );
	$s = preg_replace( '#\s+/+(\s+|$)#', ', ', $s );                                  // "I went to the market / and ..." (a pause)
	$s = preg_replace( '/,\s*,/', ',', preg_replace( '/([.!?,;:]),\s/', '$1 ', $s ) );
	$s = preg_replace( '/\bRs\.?\s*([\d,]+)/', '$1 rupees', $s );
	$s = preg_replace( '/\bPKR\s*([\d,]+)/', '$1 rupees', $s );
	$s = preg_replace( '/\b(Mr|Mrs|Ms|Dr)\s+(?=[A-Z])/', '$1. ', $s );
	// "MORning", "aFTERnoon", "TEN" show the stress on the page. A voice should read them as normal words.
	$keep = array( 'TV', 'UK', 'USA', 'US', 'UAE', 'ID', 'OK', 'PE', 'AM', 'PM', 'HR', 'IT', 'CV', 'PIN', 'ATM', 'SIM', 'SMS', 'PDF', 'KPI', 'EOD', 'ASAP', 'FYI', 'ETA', 'OOO', 'BBC', 'CEO', 'VIP', 'GPS', 'USB', 'AC', 'DVD', 'NADRA', 'CNIC', 'BBA', 'TL', 'WI', 'FI' );
	$s = str_replace( array( 'MAN-ager', 're-PORT', 'laHORE' ), array( 'manager', 'report', 'Lahore' ), $s );
	$s = preg_replace( '/(?<!\d)(?<!\d\s)\bAM\b/', 'am', $s );
	$s = preg_replace_callback( "/[A-Za-z]*[A-Z]{2,}[A-Za-z]*(?:'[A-Z]+\b)?/", function ( $m ) use ( $keep ) {
		$w = $m[0];
		if ( in_array( $w, $keep, true ) || preg_match( '/^[A-Z]+s$/', $w ) || preg_match( '/^[A-Z][a-z]+[A-Z]{2,}$/', $w ) ) return $w;
		return ctype_upper( $w[0] ) && strtoupper( $w ) !== $w ? ucfirst( strtolower( $w ) ) : strtolower( $w );
	}, $s );
	return trim( preg_replace( '/\s+/u', ' ', $s ) );
}

/** The spoken lines of one lesson section: array( array( 's' => speaker, 't' => text ) ). */
function epe_listen_lines( $title, $kind, $body ) {
	if ( preg_match( '/^(before|teacher notes|listen and (circle|choose)|dialogue questions|song actions|speaking task|role[- ]?(?:play|cards?))|listen for/i', $title ) ) return array();
	$lines = array();
	// 1. Table with Speaker and Line.
	if ( preg_match_all( '#<table.*?</table>#is', $body, $tables ) ) {
		foreach ( $tables[0] as $t ) {
			if ( ! preg_match( '#<th[^>]*>\s*(?:<[^>]+>)*\s*Speaker#i', $t ) ) continue;
			preg_match_all( '#<tr[^>]*>\s*<td[^>]*>(.*?)</td>\s*<td[^>]*>(.*?)</td>#is', $t, $r, PREG_SET_ORDER );
			foreach ( $r as $x ) $lines[] = array( 's' => trim( wp_strip_all_tags( $x[1] ) ), 't' => epe_speech_text( $x[2] ) );
		}
	}
	$script = (bool) preg_match( '/shadow|script|transcript/i', $title );
	if ( ! $lines && ! $script && ! in_array( $kind, array( 'dialogue', 'listen' ), true ) ) return array();
	if ( ! $lines ) {
		$part = explode( '[[', $body );
		$text = $part[0];
		if ( count( $part ) > 1 ) $text = preg_replace( '#<ol[^>]*>(?:(?!</ol>).)*$#is', '', $text ); // the questions
		$text = preg_replace( '#<(ul|table)\b.*?</\1>#is', '', $text );
		$text = preg_replace( '#<p class="epe-urdu">.*?</p>#is', '', $text );
		preg_match_all( $script ? '#<(p|li)\b[^>]*>(.*?)</\1>#is' : '#<(p)\b[^>]*>(.*?)</\1>#is', $text, $ps );
		$named = array(); $prose = array();
		foreach ( $ps[2] as $p ) {
			// 2. "Name: text" lines.
			foreach ( preg_split( '#<br\s*/?>#i', $p ) as $ln ) {
				if ( preg_match( '#^\s*(?:<(?:strong|b)>)?\s*([A-Z][\p{L} .\'()\-]{0,28}?)\s*:\s*(?:</(?:strong|b)>)?\s*(.+)$#su', $ln, $m ) && ! preg_match( '/^(Teacher|Students?|Listen|Note|Announcement)$/', $m[1] . ( preg_match( '/^(read|students)/i', wp_strip_all_tags( $m[2] ) ) ? '' : 'x' ) ) )
					$named[] = array( 's' => trim( wp_strip_all_tags( $m[1] ) ), 't' => epe_speech_text( $m[2] ) );
			}
			// 3. A text, a story, a song.
			$plain = epe_speech_text( $p );
			if ( preg_match( '/^(Choose|Answer|Now (check|answer|choose|listen)|Write|True or false|Tick|Put the|Complete)\b/i', $plain ) ) { if ( $prose ) break; continue; }
			if ( preg_match( '/^(Teacher:|Teacher,|Students?\b.*\b(listen|close)|Tap |Listen\b.*\b(to|then|twice|again|carefully|and|once|Listen Slowly)\b|Your teacher\b|Read the\b|Play the\b|Close your\b|Close the\b|Who says|Two words to (?:check|remember)|Detail question|Then (check|say|read|answer)|Say (each|the)|Repeat\b)/i', $plain ) && ! preg_match( '/^Listen (up|carefully, please)/', $plain ) ) continue;
			if ( preg_match( '#^\s*<strong>[^<]*</strong>\s*$#i', $p ) ) continue; // a small heading
			if ( '' !== $plain ) $prose[] = array( 's' => '', 't' => $plain );
		}
		$lines = count( $named ) > 2 ? $named : ( strlen( implode( '', wp_list_pluck( $prose, 't' ) ) ) >= 60 ? $prose : array() );
	}
	// Notes such as "To: Mr. Rashid" are not spoken.
	$lines = array_values( array_filter( $lines, function ( $x ) { return preg_match( '/[a-z0-9]/i', $x['t'] ) && ! preg_match( '/^(To|From|Phone|Message|Furniture|Things in a room|Position words|Detail question|Situation)$/', $x['s'] ); } ) );
	// Every speaker gets an own voice: f1, f2, m1, m2 ...
	$people = array_unique( array_map( 'strtolower', wp_list_pluck( $lines, 's' ) ) );
	$slot = array(); $n = array( 'f' => 0, 'm' => 0 );
	foreach ( $lines as &$x ) {
		$k = preg_replace( '/^line \d+$/', '', strtolower( $x['s'] ) );
		if ( ! isset( $slot[ $k ] ) ) { $g = '' === $k ? 'f' : epe_role_gender( $k, $lines, count( $people ) ); $slot[ $k ] = $g . ( $n[ $g ]++ % 3 + 1 ); }
		$x['v'] = $slot[ $k ];
	}
	unset( $x );
	return $lines;
}

function epe_listen_key( $lines ) {
	return substr( md5( implode( "\n", array_map( function ( $x ) { return $x['v'] . '|' . $x['t']; }, $lines ) ) ), 0, 20 );
}

function epe_listen_dir() {
	$u = wp_upload_dir( null, false );
	return array( 'dir' => $u['basedir'] . '/epe-audio', 'url' => set_url_scheme( $u['baseurl'] . '/epe-audio' ) );
}

/** Recordings that exist for a key: array( 'us' => url, 'uk' => url ). */
function epe_listen_files( $key ) {
	$d = epe_listen_dir(); $out = array();
	foreach ( array( 'us', 'uk' ) as $a ) {
		if ( is_file( $d['dir'] . "/$key-$a.mp3" ) ) $out[ $a ] = $d['url'] . "/$key-$a.mp3";
		elseif ( is_file( EPE_DIR . "assets/listen/$key-$a.mp3" ) ) $out[ $a ] = EPE_URL . "assets/listen/$key-$a.mp3";
	}
	return $out;
}

/** Attribute with everything the player needs. $last keeps the conversation for a "Check Your Understanding" section after it. */
function epe_listen_attr( $title, $kind, $body, &$last ) {
	$lines = epe_listen_lines( $title, $kind, $body );
	if ( $lines ) $last = $lines;
	elseif ( $last && 'listen' === $kind && preg_match( '/^listening/i', $title ) ) $lines = $last;
	if ( ! $lines ) return '';
	$say = array_map( function ( $x ) { return array( $x['v'], $x['t'] ); }, $lines );
	return ' data-listen="' . esc_attr( wp_json_encode( array( 'lines' => $say, 'files' => (object) epe_listen_files( epe_listen_key( $lines ) ) ) ) ) . '"';
}

/** All listening parts of a lesson's HTML, for making recordings: key => lines. */
function epe_listen_parts( $html ) {
	$out = array();
	$p   = preg_split( '#<h[234][^>]*>(.*?)</h[234]>#is', epe_strip_emoji( $html ), -1, PREG_SPLIT_DELIM_CAPTURE );
	for ( $i = 1; $i + 1 < count( $p ); $i += 2 ) {
		$t = trim( wp_strip_all_tags( $p[ $i ] ) );
		$l = epe_listen_lines( $t, epe_section_kind( $t ), $p[ $i + 1 ] );
		if ( $l ) $out[ epe_listen_key( $l ) ] = $l;
	}
	return $out;
}

add_action( 'rest_api_init', function () {
	$can = function () { return current_user_can( 'manage_options' ); };
	register_rest_route( 'epe/v1', '/listen', array(
		array( 'methods' => 'GET', 'permission_callback' => $can, 'callback' => function ( WP_REST_Request $r ) {
			global $wpdb;
			$level = epe_valid_level( sanitize_key( (string) $r->get_param( 'level' ) ) );
			if ( ! $level ) return new WP_Error( 'epe_bad_level', 'Unknown level.', array( 'status' => 400 ) );
			$out = array();
			foreach ( $wpdb->get_results( $wpdb->prepare( 'SELECT id, content FROM ' . epe_table( 'lessons' ) . " WHERE level = %s AND kind = 'lesson'", $level ) ) as $l )
				foreach ( epe_listen_parts( (string) $l->content ) as $k => $lines ) $out[ $k ] = array( 'lesson' => (int) $l->id, 'lines' => $lines, 'have' => array_keys( epe_listen_files( $k ) ) );
			return $out;
		} ),
		// Adds one recording. It never replaces anything except the recording of the same text.
		array( 'methods' => 'POST', 'permission_callback' => $can, 'callback' => function ( WP_REST_Request $r ) {
			$key = (string) $r->get_param( 'key' ); $acc = (string) $r->get_param( 'accent' );
			$bin = $r->get_body();
			if ( ! preg_match( '/^[a-f0-9]{20}$/', $key ) || ! in_array( $acc, array( 'us', 'uk' ), true ) ) return new WP_Error( 'epe_bad_key', 'Wrong key or accent.', array( 'status' => 400 ) );
			if ( strlen( $bin ) < 500 || strlen( $bin ) > 8 * MB_IN_BYTES || ! preg_match( '/^(ID3|\xFF[\xE2-\xFB])/', $bin ) ) return new WP_Error( 'epe_bad_audio', 'This is not an mp3 file.', array( 'status' => 400 ) );
			$d = epe_listen_dir();
			if ( ! wp_mkdir_p( $d['dir'] ) || false === file_put_contents( $d['dir'] . "/$key-$acc.mp3", $bin ) ) return new WP_Error( 'epe_write', 'Could not save the file.', array( 'status' => 500 ) );
			return array( 'ok' => true, 'url' => $d['url'] . "/$key-$acc.mp3" );
		} ),
	) );
} );
