<?php
/**
 * Research: every day the studio looks at what competitors published and what did unusually well.
 *   YouTube   > the public feed of each channel (no login)
 *   Instagram > Meta's Business Discovery, once Instagram is connected (professional accounts only)
 *   TikTok, Facebook > Meta and TikTok give no other page's posts to an app without a long review, so a daily Claude task sends these
 * Only titles, links and numbers are kept, never the videos. The topic is the lesson; the words must be our own.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

const EPSO_WATCH = array(
	array( 'place' => 'youtube', 'id' => 'UCidwQmDhb04piVVK_eyBAdg', 'name' => 'AQ English' ),
	array( 'place' => 'youtube', 'id' => 'UCLjnzxE22FZtN2oaQsFoI5A', 'name' => 'Vocabineer' ),
	array( 'place' => 'youtube', 'id' => 'UCVKVq1rWnyWiDbyLsAcEpQg', 'name' => 'AW English' ),
	array( 'place' => 'youtube', 'id' => 'UCr-w3Qy0J_tOWXbN0oWo6qQ', 'name' => 'English With Ak' ),
	array( 'place' => 'youtube', 'id' => 'UCOtm57EUdtsWqQY7xtfTUBA', 'name' => 'Asad Yaqub IELTS' ),
	array( 'place' => 'youtube', 'id' => 'UC6fI7yTsQSS2aU-4PS2Ucnw', 'name' => 'Syed Ejaz Bukhari' ),
	array( 'place' => 'youtube', 'id' => 'UCfEUlJPs-C3zxhhlFxP7SYg', 'name' => 'English with Mubeen' ),
	array( 'place' => 'youtube', 'id' => 'UCcsEWoK5WchvOxuwQmq57gQ', 'name' => 'Learn English with Roshni' ),
	array( 'place' => 'youtube', 'id' => 'UCjkgIhfQslrvum53c4yZvGw', 'name' => 'English With Faatima' ),
	array( 'place' => 'youtube', 'id' => 'UCTYn3gi104-gKrWMDiPAA6Q', 'name' => 'Angrezify' ),
	array( 'place' => 'instagram', 'id' => 'imangreziwala', 'name' => 'Muhammad Akmal' ),
	array( 'place' => 'instagram', 'id' => 'englishwithpalak_', 'name' => 'English With Palak' ),
	array( 'place' => 'instagram', 'id' => 'asaaanenglish', 'name' => 'Asaan English' ),
	array( 'place' => 'instagram', 'id' => 'dominoenglishlearning', 'name' => 'Domino English Learning' ),
	array( 'place' => 'tiktok', 'id' => 'englishwithez', 'name' => 'EnglishWithEz' ),
	array( 'place' => 'tiktok', 'id' => 'engrary_yt', 'name' => 'Rehan English Wala' ),
	array( 'place' => 'facebook', 'id' => 'englishwithfarahadil', 'name' => 'English with Farah Adil' ),
	array( 'place' => 'facebook', 'id' => 'dailylifevocabularyandsentence', 'name' => 'Daily Life English Vocabulary' ),
);
const EPSO_PLACES = array( 'youtube' => 'YouTube', 'instagram' => 'Instagram', 'tiktok' => 'TikTok', 'facebook' => 'Facebook' );

/** What a title is about. The first match counts. */
const EPSO_TOPICS = array(
	'IELTS And Exams'      => 'ielts|\bpte\b|duolingo|toefl|band \d',
	'Kids And Parents'     => '\bkids?\b|child|bach|parent|mother|phonics|son\b|daughter',
	'Feelings'             => 'anger|angry|gussa|gusse|sad\b|happy|love|emotion|غص',
	'Dua And Wishes'       => 'dua\b|wish|eid|ramadan|ramzan|islamic|دعا',
	'Home And Daily Life'  => 'kitchen|food|house|home|shopping|routine|vegetable|fruit|cook|appointment',
	'Stories And Real Life' => 'story|stories|how i |my journey|my complete|became|changed',
	'Mistakes'             => 'mistake|wrong|ghalat|ghalti|stop saying|don.t say| vs ',
	'Pronunciation'        => 'pronounc|pronunciation|accent|silent',
	'Idioms And Phrases'   => 'idiom|phrase',
	'Daily Sentences'      => 'sentence|conversation|speaking practice|jumle|فقر|جمل',
	'Words'                => 'vocabulary|\bwords?\b|meaning',
	'Reading And News'     => 'newspaper|dawn\b|editorial|reading practice|\bread\b',
	'Grammar'              => 'grammar|tense|verb|preposition|use of|modal|clause|noun|\barticles?\b',
	'Speaking Tips'        => 'speak|fluen|improve|beginner',
);

function epso_watch() {
	$w = get_option( 'epso_watch', null );
	return is_array( $w ) ? $w : EPSO_WATCH;
}
function epso_watch_key( $s ) { return $s['place'] . ':' . strtolower( $s['id'] ); }

function epso_topic( $title ) {
	foreach ( EPSO_TOPICS as $name => $re ) if ( preg_match( '/' . $re . '/iu', $title ) ) return $name;
	return 'Other';
}
function epso_plain_title( $t ) {
	$t = html_entity_decode( (string) $t, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	$t = preg_replace( '/[\x{1F000}-\x{1FAFF}\x{2600}-\x{27BF}\x{FE0F}]/u', '', $t );
	return mb_substr( trim( sanitize_text_field( (string) $t ) ), 0, 160 );
}

/* ---------- Looking ---------- */

/** YouTube has one list of everything new, and more lists of the same channel: new Shorts, most watched videos, most watched Shorts. */
function epso_look_youtube( $s ) {
	$out = epso_youtube_list( 'channel_id=' . rawurlencode( $s['id'] ) );
	if ( is_wp_error( $out ) ) return $out;
	$code = rawurlencode( substr( $s['id'], 2 ) );
	$new  = epso_youtube_list( 'playlist_id=UUSH' . $code );
	if ( ! is_wp_error( $new ) ) $out += $new;
	// A channel without Shorts has no such list, so an error here is nothing to tell.
	foreach ( array( 'UULP', 'UUPS' ) as $kind ) {
		$best = epso_youtube_list( 'playlist_id=' . $kind . $code );
		if ( is_wp_error( $best ) ) continue;
		foreach ( $best as $id => $x ) $out[ $id ] = ( $out[ $id ] ?? array( 'old' => true ) + $x ) + array( 'best' => true );
	}
	return $out;
}
function epso_youtube_list( $which ) {
	$r = wp_remote_get( 'https://www.youtube.com/feeds/videos.xml?' . $which, array( 'timeout' => 10 ) );
	if ( is_wp_error( $r ) ) return $r;
	if ( 200 !== (int) wp_remote_retrieve_response_code( $r ) ) return new WP_Error( 'epso_look', 'YouTube gave no list for this channel (' . (int) wp_remote_retrieve_response_code( $r ) . ').' );
	if ( ! function_exists( 'simplexml_load_string' ) ) return new WP_Error( 'epso_look', 'The website needs the PHP extension SimpleXML. Hostinger can switch it on.' );
	$old = libxml_use_internal_errors( true );
	$x   = simplexml_load_string( wp_remote_retrieve_body( $r ), 'SimpleXMLElement', LIBXML_NONET );
	libxml_clear_errors();
	libxml_use_internal_errors( $old );
	if ( ! $x ) return new WP_Error( 'epso_look', 'The list from YouTube could not be read.' );
	$out = array();
	foreach ( $x->entry as $e ) {
		$media = $e->children( 'media', true )->group;
		$id    = (string) $e->children( 'yt', true )->videoId;
		$views = $media->community->statistics;
		if ( ! $id || ! $views ) continue;
		$url         = esc_url_raw( (string) $e->link->attributes()->href, array( 'https' ) );
		$out[ $id ] = array( 'title' => epso_plain_title( (string) $e->title ), 'url' => $url, 'views' => (int) $views->attributes()->views, 'at' => (int) strtotime( (string) $e->published ), 'kind' => false !== strpos( $url, '/shorts/' ) ? 'Short' : 'Video' );
	}
	return $out;
}

function epso_look_instagram( $s ) {
	$a = epso_account();
	if ( ! $a || empty( $a['ig_id'] ) || get_option( 'epso_reconnect' ) ) return new WP_Error( 'epso_later', 'Connect Instagram in Accounts first.' );
	$q = 'business_discovery.username(' . $s['id'] . '){followers_count,media.limit(25){id,caption,like_count,comments_count,view_count,media_type,permalink,timestamp,media_url,thumbnail_url}}';
	$r = epso_graph( 'GET', $a['ig_id'], array( 'fields' => $q ), epso_secret( 'page_token' ) );
	// Some accounts give no picture addresses: then the numbers alone.
	if ( is_wp_error( $r ) ) $r = epso_graph( 'GET', $a['ig_id'], array( 'fields' => str_replace( ',media_url,thumbnail_url', '', $q ) ), epso_secret( 'page_token' ) );
	if ( is_wp_error( $r ) ) return $r;
	update_option( 'epso_followers', array( epso_watch_key( $s ) => (int) ( $r['business_discovery']['followers_count'] ?? 0 ) ) + (array) get_option( 'epso_followers', array() ), false );
	$out = array();
	foreach ( (array) ( $r['business_discovery']['media']['data'] ?? array() ) as $m ) {
		$out[ $m['id'] ] = array(
			'title' => epso_plain_title( strtok( (string) ( $m['caption'] ?? '' ), "\n" ) ) ?: 'Post Without Words', 'url' => esc_url_raw( $m['permalink'] ?? '', array( 'https' ) ), 'at' => (int) strtotime( $m['timestamp'] ?? '' ),
			'views' => (int) ( $m['view_count'] ?? 0 ), 'likes' => (int) ( $m['like_count'] ?? 0 ) + (int) ( $m['comments_count'] ?? 0 ), 'kind' => 'VIDEO' === ( $m['media_type'] ?? '' ) ? 'Reel' : 'Picture',
			'pic' => esc_url_raw( (string) ( $m['thumbnail_url'] ?? ( 'VIDEO' === ( $m['media_type'] ?? '' ) ? '' : ( $m['media_url'] ?? '' ) ) ), array( 'https' ) ),
		);
	}
	return $out;
}

/** One competitor: new numbers, and what was gained since the last look (about a day). */
function epso_look( $s ) {
	$key = epso_watch_key( $s );
	$new = 'youtube' === $s['place'] ? epso_look_youtube( $s ) : ( 'instagram' === $s['place'] ? epso_look_instagram( $s ) : new WP_Error( 'epso_later', 'The daily Claude task looks at this one.' ) );
	$all = get_option( 'epso_seen', array() );
	$was = $all[ $key ] ?? array( 'items' => array(), 'at' => 0 );
	if ( is_wp_error( $new ) ) {
		$was['note'] = $new->get_error_message();
	} else {
		foreach ( $new as $id => $x ) {
			$o    = $was['items'][ $id ] ?? null;
			$n    = $x['views'] ?: ( $x['likes'] ?? 0 );
			$base = $o['base'] ?? null; // number and time of the look about a day ago
			if ( ! $base ) $base = array( $n, time() );
			elseif ( time() - $base[1] > 20 * HOUR_IN_SECONDS ) {
				$x['gain'] = (int) max( 0, round( ( $n - $base[0] ) * DAY_IN_SECONDS / ( time() - $base[1] ) ) );
				$base      = array( $n, time() );
			} elseif ( isset( $o['gain'] ) ) $x['gain'] = $o['gain'];
			$x['base'] = $base;
			if ( empty( $x['best'] ) && ! empty( $o['best'] ) ) $x['best'] = true;
			if ( $o && empty( $o['old'] ) ) unset( $x['old'] );
			$was['items'][ $id ] = $x;
		}
		uasort( $was['items'], function ( $a, $b ) { return $b['at'] <=> $a['at']; } );
		// The newest 60, and the 20 most watched of each kind however old they are.
		$keep = array_slice( $was['items'], 0, 60, true );
		$best = array_filter( $was['items'], function ( $x ) { return ! empty( $x['best'] ); } );
		uasort( $best, function ( $a, $b ) { return $b['views'] <=> $a['views']; } );
		foreach ( array( 'Short', 'Video' ) as $k ) $keep += array_slice( array_filter( $best, function ( $x ) use ( $k ) { return $k === $x['kind']; } ), 0, 20, true );
		$was = array( 'items' => $keep, 'at' => time() );
	}
	$was['tried'] = time();
	$all          = get_option( 'epso_seen', array() );
	$all[ $key ]  = $was;
	update_option( 'epso_seen', $all, false );
}

/** Two competitors at each 5-minute tick until everyone was looked at today. */
function epso_research_tick( $max = 2, $force = false ) {
	$seen  = get_option( 'epso_seen', array() );
	$until = time() + 40;
	foreach ( epso_watch() as $s ) {
		if ( ! in_array( $s['place'], array( 'youtube', 'instagram' ), true ) ) continue;
		$was  = $seen[ epso_watch_key( $s ) ] ?? array();
		$last = (int) ( $was['tried'] ?? 0 );
		// No answer: ask again after 3 hours, not only tomorrow.
		if ( $force ? time() - $last < 60 : ( empty( $was['note'] ) ? wp_date( 'Y-m-d', $last ) === wp_date( 'Y-m-d' ) : time() - $last < 3 * HOUR_IN_SECONDS ) ) continue;
		if ( $max-- < 1 || time() > $until ) return;
		epso_look( $s );
	}
}

/* ---------- What it means ---------- */

/** Every post of the last days (0: of any age) with "times": how many times the usual number of that same account. */
function epso_research_items( $days = 60 ) {
	$seen = get_option( 'epso_seen', array() );
	$out  = array();
	foreach ( epso_watch() as $s ) {
		$items = $seen[ epso_watch_key( $s ) ]['items'] ?? array();
		$nums  = array();
		// Pictures have no views on Instagram, so views and likes are never mixed.
		// Shorts and long videos have their own usual number. Old most-watched posts would make it too high.
		foreach ( $items as $x ) if ( $x['at'] < time() - 2 * DAY_IN_SECONDS && empty( $x['old'] ) ) $nums[ ( $x['views'] ? 'views' : 'likes' ) . $x['kind'] ][] = $x['views'] ?: ( $x['likes'] ?? 0 );
		foreach ( $nums as $k => $l ) { sort( $l ); $nums[ $k ] = count( $l ) > 4 ? max( 1, $l[ (int) floor( ( count( $l ) - 1 ) / 2 ) ] ) : 0; }
		foreach ( $items as $x ) {
			if ( $days && $x['at'] < time() - $days * DAY_IN_SECONDS ) continue;
			$k     = $x['views'] ? 'views' : 'likes';
			$n     = $x['views'] ?: ( $x['likes'] ?? 0 );
			$usual = $nums[ $k . $x['kind'] ] ?? 0;
			$out[] = array( 'place' => $s['place'], 'who' => $s['name'], 'title' => $x['title'], 'url' => $x['url'], 'kind' => $x['kind'], 'at' => $x['at'], 'n' => $n, 'what' => $k, 'gain' => $x['gain'] ?? null, 'times' => $usual ? round( $n / $usual, 1 ) : null, 'topic' => epso_topic( $x['title'] ), 'key' => epso_watch_key( $s ), 'pic' => $x['pic'] ?? '', 'best' => ! empty( $x['best'] ) );
		}
	}
	return $out;
}

function epso_research_view() {
	$all = epso_research_items();
	$top = array_values( array_filter( $all, function ( $x ) { return $x['times'] && $x['times'] >= 1.5 && $x['n'] >= ( 'views' === $x['what'] ? 300 : 30 ); } ) );
	usort( $top, function ( $a, $b ) { return $b['times'] * log( 10 + $b['n'] ) <=> $a['times'] * log( 10 + $a['n'] ); } );
	$up = array_values( array_filter( epso_research_items( 0 ), function ( $x ) { return $x['gain']; } ) );
	usort( $up, function ( $a, $b ) { return $b['gain'] <=> $a['gain']; } );
	$g = array();
	foreach ( $all as $x ) if ( $x['times'] && 'Other' !== $x['topic'] && $x['at'] < time() - 2 * DAY_IN_SECONDS ) $g[ $x['topic'] ][] = $x['times'];
	$topics = array();
	foreach ( $g as $t => $l ) if ( count( $l ) > 2 ) { sort( $l ); $topics[] = array( 'topic' => $t, 'posts' => count( $l ), 'times' => $l[ (int) floor( ( count( $l ) - 1 ) / 2 ) ] ); }
	usort( $topics, function ( $a, $b ) { return $b['times'] <=> $a['times']; } );
	$seen  = get_option( 'epso_seen', array() );
	$watch = array();
	foreach ( epso_watch() as $s ) {
		$x       = $seen[ epso_watch_key( $s ) ] ?? array();
		$watch[] = $s + array( 'key' => epso_watch_key( $s ), 'at' => $x['at'] ?? 0, 'note' => $x['note'] ?? '' );
	}
	$ideas = get_option( 'epso_ideas', null );
	if ( ! is_array( $ideas ) ) $ideas = (array) json_decode( (string) file_get_contents( EPSO_DIR . 'data/viral.json' ), true );
	return array( 'top' => array_slice( $top, 0, 24 ), 'rising' => array_slice( $up, 0, 10 ), 'topics' => $topics, 'found' => array_values( get_option( 'epso_found', array() ) ), 'ideas' => $ideas, 'watch' => $watch, 'last' => $watch ? max( array_column( $watch, 'at' ) ) : 0 );
}

/** The short form for the Auto Pilot task. */
function epso_research_brief() {
	$v = epso_research_view();
	$f = function ( $x ) { return array( 'topic' => $x['topic'] ?? '', 'title' => $x['title'], 'where' => $x['place'], 'times_usual' => $x['times'] ?? null ); };
	return array( 'rule' => 'Take only the topic. Never copy a title, sentence, order or picture. Write our own words.', 'topics' => array_slice( $v['topics'], 0, 6 ), 'did_well' => array_map( $f, array_slice( $v['top'], 0, 10 ) ), 'tiktok_facebook' => array_map( $f, array_slice( $v['found'], 0, 10 ) ) );
}

/* ---------- REST ---------- */

function epso_r_research() { return epso_research_view(); }
function epso_r_research_now() {
	if ( function_exists( 'set_time_limit' ) ) @set_time_limit( 90 );
	epso_research_tick( 40, true );
	return epso_research_view();
}

function epso_r_watch( $req ) {
	$b    = epso_body( $req );
	$list = epso_watch();
	if ( ! empty( $b['remove'] ) ) {
		$list = array_values( array_filter( $list, function ( $s ) use ( $b ) { return epso_watch_key( $s ) !== $b['remove']; } ) );
		$seen = get_option( 'epso_seen', array() );
		unset( $seen[ (string) $b['remove'] ] );
		update_option( 'epso_seen', $seen, false );
		update_option( 'epso_watch', $list, false );
		return epso_research_view();
	}
	$place = (string) ( $b['place'] ?? '' );
	$name  = trim( (string) ( $b['name'] ?? '' ) );
	if ( ! isset( EPSO_PLACES[ $place ] ) || '' === $name ) return new WP_Error( 'epso_bad', 'Write the name of the account.', array( 'status' => 400 ) );
	if ( count( $list ) >= 40 ) return new WP_Error( 'epso_full', '40 accounts are the most. Remove one first.', array( 'status' => 409 ) );
	// A full address or @name: only the name is used, so no other website is ever opened.
	if ( preg_match( '#/(UC[\w-]{22})#', $name, $m ) || preg_match( '/^(UC[\w-]{22})$/', $name, $m ) ) $name = $m[1];
	elseif ( preg_match( '#(?:youtube|instagram|tiktok|facebook)\.com/@?([\w.\-]+)#i', $name, $m ) ) $name = $m[1];
	$name = ltrim( $name, '@' );
	if ( ! preg_match( '/^[\w.\-]{2,60}$/', $name ) ) return new WP_Error( 'epso_bad', 'Paste the address of the account, or its @name.', array( 'status' => 400 ) );
	$s = array( 'place' => $place, 'id' => $name, 'name' => $name );
	if ( 'youtube' === $place ) {
		if ( ! preg_match( '/^UC[\w-]{22}$/', $name ) ) {
			$r = wp_remote_get( 'https://www.youtube.com/@' . rawurlencode( $name ), array( 'timeout' => 20, 'headers' => array( 'Accept-Language' => 'en' ) ) );
			if ( is_wp_error( $r ) || ! preg_match( '#(?:"externalId":"|/channel/|"browseId":")(UC[\w-]{22})#', wp_remote_retrieve_body( $r ), $m ) ) return new WP_Error( 'epso_bad', 'This YouTube channel was not found. Check the @name.', array( 'status' => 404 ) );
			$s['id'] = $m[1];
		}
	}
	foreach ( $list as $o ) if ( epso_watch_key( $o ) === epso_watch_key( $s ) ) return new WP_Error( 'epso_twice', 'This account is already in the list.', array( 'status' => 409 ) );
	$list[] = $s;
	update_option( 'epso_watch', $list, false );
	epso_look( $s );
	return epso_research_view();
}

/**
 * From the daily Claude task: {"found":[{place,who,title,url,n,what,why}], "ideas":[{title,why,kind,caption,slides[],say}]}.
 * "found" takes the place of yesterday's list of the same platform; new ideas go on top of the old ones.
 */
function epso_r_research_add( $req ) {
	$b = epso_body( $req );
	if ( ! empty( $b['found'] ) && is_array( $b['found'] ) ) {
		$new = array();
		foreach ( array_slice( $b['found'], 0, 40 ) as $x ) {
			$url = esc_url_raw( (string) ( $x['url'] ?? '' ), array( 'https' ) );
			if ( ! is_array( $x ) || ! isset( EPSO_PLACES[ $x['place'] ?? '' ] ) || empty( $x['title'] ) || ! $url ) continue;
			$new[] = array( 'place' => $x['place'], 'who' => epso_plain_title( $x['who'] ?? '' ), 'title' => epso_plain_title( $x['title'] ), 'url' => $url, 'n' => max( 0, (int) ( $x['n'] ?? 0 ) ), 'what' => 'likes' === ( $x['what'] ?? '' ) ? 'likes' : 'views', 'why' => epso_plain_title( $x['why'] ?? '' ), 'topic' => epso_topic( $x['title'] ), 'day' => time() );
		}
		$places = array_column( $new, 'place' );
		$keep   = array_filter( get_option( 'epso_found', array() ), function ( $x ) use ( $places ) { return ! in_array( $x['place'], $places, true ); } );
		update_option( 'epso_found', array_slice( array_merge( $new, $keep ), 0, 60 ), false );
	}
	if ( ! empty( $b['ideas'] ) && is_array( $b['ideas'] ) ) {
		$new = array();
		foreach ( array_slice( $b['ideas'], 0, 10 ) as $x ) {
			if ( ! is_array( $x ) || empty( $x['title'] ) || empty( $x['caption'] ) ) continue;
			$slides = array();
			foreach ( array_slice( (array) ( $x['slides'] ?? array() ), 0, 10 ) as $s ) if ( $s = epso_clean_card( $s ) ) { unset( $s['on'], $s['media'] ); $slides[] = $s; }
			if ( count( $slides ) < 2 ) continue;
			$new[] = array( 'title' => epso_plain_title( $x['title'] ), 'why' => epso_plain_title( $x['why'] ?? '' ), 'kind' => 'reel' === ( $x['kind'] ?? '' ) ? 'reel' : 'carousel', 'caption' => trim( sanitize_textarea_field( (string) $x['caption'] ) ), 'slides' => $slides, 'say' => trim( sanitize_textarea_field( (string) ( $x['say'] ?? '' ) ) ), 'day' => time() );
		}
		update_option( 'epso_ideas', array_slice( array_merge( $new, epso_research_view()['ideas'] ), 0, 40 ), false );
	}
	return epso_research_view();
}
