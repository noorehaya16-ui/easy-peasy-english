<?php
/**
 * Guides inside the portal (1.12.0): teacher, student, parent and joining guide in Roman Urdu.
 * The text and pictures come with the plugin (assets/guide, built by docs/portal-manual/build.py), so every update
 * brings the newest guide. The admin can remove any part (option epe_guide_hidden) and bring it back.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_guides() {
	static $g = null;
	if ( null === $g ) {
		$g = json_decode( (string) file_get_contents( EPE_DIR . 'assets/guide/guides.json' ), true );
		$g = is_array( $g ) ? $g : array();
	}
	return $g;
}

function epe_guide_hidden() { return array_values( array_filter( (array) get_option( 'epe_guide_hidden', array() ), 'is_string' ) ); }

/** Guides that may be opened without logging in (their links are sent on WhatsApp). */
function epe_guide_public() { return array( 'join', 'student', 'parent', 'benefits' ); }
function epe_guide_url( $role ) { return add_query_arg( 'epe_guide', $role, epe_portal_url() ); }

/** Which guides a logged-in person sees; the first one is their own. */
function epe_my_guides() {
	if ( epe_is_admin() ) return array( 'teacher', 'student', 'parent', 'join', 'benefits' );
	if ( epe_is_teacher() ) return array( 'teacher', 'student', 'parent' );
	if ( epe_is_parent() ) return array( 'parent', 'student' );
	return array( 'student' );
}

function epe_guide_text( $s ) { return wp_kses( $s, array( 'b' => array(), 'br' => array() ) ); }

/** One PDF of the guide as it is now: ready page pictures, without the parts the admin removed; step and page numbers are written here. */
function epe_guide_pdf( $role ) {
	$dir   = EPE_DIR . 'assets/guide/pages/';
	$all   = json_decode( (string) file_get_contents( $dir . 'pages.json' ), true );
	$hid   = epe_guide_hidden();
	$pages = array();
	foreach ( isset( $all[ $role ] ) ? $all[ $role ] : array() as $p ) {
		if ( ! in_array( $role . ':' . $p['id'], $hid, true ) && is_readable( $dir . $p['file'] ) ) $pages[] = $p;
	}
	if ( ! $pages ) return '';
	$w = 675; $h = 930; $k = 0.75; // the pages are drawn 900 x 1240 px
	$txt = function ( $t ) { return str_replace( array( '\\', '(', ')' ), array( '\\\\', '\\(', '\\)' ), str_replace( '·', "\xB7", $t ) ); };
	$obj = array( 1 => '<</Type/Catalog/Pages 2 0 R>>', 2 => '', 3 => '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>' );
	$kids = array(); $n = 0; $step = 0;
	foreach ( $pages as $p ) {
		$n++;
		$img  = file_get_contents( $dir . $p['file'] );
		$size = getimagesize( $dir . $p['file'] );
		$c    = "q $w 0 0 $h 0 0 cm /I Do Q\n";
		if ( $p['pill'] ) {
			$step++;
			$c .= sprintf( "BT /F 15 Tf 1 1 1 rg %.1F %.1F Td (%s) Tj ET\n", $p['pill'][0] * $k, $h - $p['pill'][1] * $k - 5.2, $txt( $p['pre'] . $step ) );
		}
		$c .= sprintf( "BT /F 13 Tf 0.43 0.37 0.5 rg %.1F 24 Td (%s) Tj ET\n", $w - 41 - 7.4 * strlen( $n . ' / ' . count( $pages ) ), $n . ' / ' . count( $pages ) );
		$o = count( $obj );
		$kids[]         = ( $o + 1 ) . ' 0 R';
		$obj[ $o + 1 ] = "<</Type/Page/Parent 2 0 R/MediaBox[0 0 $w $h]/Resources<</Font<</F 3 0 R>>/XObject<</I " . ( $o + 3 ) . ' 0 R>>>>/Contents ' . ( $o + 2 ) . ' 0 R>>';
		$obj[ $o + 2 ] = '<</Length ' . strlen( $c ) . ">>\nstream\n" . $c . "\nendstream";
		$obj[ $o + 3 ] = '<</Type/XObject/Subtype/Image/Width ' . (int) $size[0] . '/Height ' . (int) $size[1] . '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' . strlen( $img ) . ">>\nstream\n" . $img . "\nendstream";
	}
	$obj[2] = '<</Type/Pages/Count ' . count( $kids ) . '/Kids[' . implode( ' ', $kids ) . ']>>';
	$out = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"; $at = array();
	foreach ( $obj as $i => $b ) { $at[ $i ] = strlen( $out ); $out .= "$i 0 obj\n$b\nendobj\n"; }
	$x    = strlen( $out );
	$out .= "xref\n0 " . ( count( $obj ) + 1 ) . "\n0000000000 65535 f \n";
	foreach ( $at as $a ) $out .= sprintf( "%010d 00000 n \n", $a );
	return $out . "trailer\n<</Size " . ( count( $obj ) + 1 ) . "/Root 1 0 R>>\nstartxref\n$x\n%%EOF";
}

function epe_guide_pdf_url( $role ) { return add_query_arg( 'epe_guide_pdf', $role, epe_portal_url() ); }

/** ?epe_guide_pdf=student: the PDF. Public guides open for everyone, the teacher guide only for staff. */
add_action( 'template_redirect', function () {
	if ( empty( $_GET['epe_guide_pdf'] ) ) return;
	$role = sanitize_key( $_GET['epe_guide_pdf'] );
	$ok   = in_array( $role, epe_guide_public(), true ) || ( is_user_logged_in() && in_array( $role, epe_my_guides(), true ) && epe_is_staff() );
	$pdf  = $ok ? epe_guide_pdf( $role ) : '';
	if ( ! $pdf ) wp_die( 'This guide is not available. Please log in to the portal first.', 'Guide', array( 'response' => 404 ) );
	nocache_headers();
	do_action( 'litespeed_control_set_nocache', 'epe guide pdf' );
	while ( ob_get_level() ) ob_end_clean();
	header( 'Content-Type: application/pdf' );
	header( 'X-Robots-Tag: noindex' );
	header( 'Content-Disposition: attachment; filename="Easy-Peasy-' . ( 'benefits' === $role ? 'Portal-Benefits' : ucfirst( $role ) . '-Guide' ) . '.pdf"' );
	header( 'Content-Length: ' . strlen( $pdf ) );
	echo $pdf; // phpcs:ignore
	exit;
}, 2 );

function epe_guide_html( $role, $manage = false ) {
	$all = epe_guides();
	if ( empty( $all[ $role ] ) ) return epe_card( '', '<p class="epe-muted">This guide is not available.</p>' );
	$g     = $all[ $role ];
	$hid   = epe_guide_hidden();
	$items = array(); $gone = array();
	foreach ( $g['items'] as $x ) {
		if ( in_array( $role . ':' . $x['id'], $hid, true ) ) $gone[] = $x; else $items[] = $x;
	}
	$h = '<div class="epe-guide"><div class="epe-guide-top"><h2>' . esc_html( $g['title'] ) . '</h2><p>' . esc_html( $g['sub'] ) . '</p>'
		. '<div class="epe-guide-acts"><a class="epe-btn" href="' . esc_url( epe_guide_pdf_url( $role ) ) . '">' . epe_icon( 'download', 16 ) . ' Download PDF</a>'
		. ( $manage || epe_is_staff() ? '<button type="button" class="epe-btn epe-btn-wa epe-guide-share" hidden data-pdf="' . esc_url( epe_guide_pdf_url( $role ) ) . '" data-name="' . esc_attr( sanitize_title( $g['title'] ) ) . '.pdf">Send PDF On WhatsApp</button>' : '' ) . '</div></div>'
		. '<script>(function(){var b=document.querySelector(".epe-guide-share");if(!b||!navigator.canShare)return;var f=null;try{if(!navigator.canShare({files:[new File(["x"],"x.pdf",{type:"application/pdf"})]}))return}catch(e){return}b.hidden=false;var t=b.textContent;function send(){return navigator.share({files:[f]}).then(function(){b.textContent=t},function(e){b.textContent=e&&e.name==="NotAllowedError"?"PDF Is Ready, Tap Again To Send":t})}b.addEventListener("click",function(){if(f)return send();b.textContent="Getting The PDF…";b.disabled=true;fetch(b.dataset.pdf,{credentials:"same-origin"}).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(x){f=new File([x],b.dataset.name,{type:"application/pdf"});b.disabled=false;return send()}).catch(function(){b.disabled=false;b.textContent="Please Use Download PDF"})})})();</script>';
	if ( $manage ) {
		$h .= '<div class="epe-guide-admin">';
		if ( in_array( $role, epe_guide_public(), true ) ) {
			$url = epe_guide_url( $role );
			$h  .= '<p><strong>Link to send (opens without login):</strong><br><a href="' . esc_url( $url ) . '">' . esc_html( $url ) . '</a></p><p><a class="epe-btn epe-btn-small epe-btn-wa" target="_blank" rel="noopener" href="' . esc_attr( epe_whatsapp_url( '', "Assalam o Alaikum! Easy Peasy English " . $g['title'] . ":\n" . $url ) ) . '">Send Link On WhatsApp</a></p>';
		} else {
			$h .= '<p>Teachers see this guide in their own portal menu.</p>';
		}
		$h .= '<p class="epe-muted">Remove any part you do not want to show. It also leaves the PDF. You can bring it back at any time.</p>';
		if ( $gone ) {
			$h .= '<details class="epe-details" open><summary>Removed Parts (' . count( $gone ) . ')</summary><div>';
			foreach ( $gone as $x ) $h .= '<div class="epe-guide-gone"><span>' . esc_html( $x['title'] ) . '</span>' . epe_button_form( 'epe_guide_toggle', array( 'item' => $role . ':' . $x['id'], 'show' => 1 ), 'Bring Back' ) . '</div>';
			$h .= '</div></details>';
		}
		$h .= '</div>';
	}
	if ( ! $items ) return $h . '<p class="epe-muted">This guide is empty.</p></div>';
	$h .= '<nav class="epe-guide-toc" aria-label="Guide">';
	foreach ( $items as $i => $x ) $h .= '<a href="#epe-g-' . esc_attr( $x['id'] ) . '">' . ( $i + 1 ) . '. ' . esc_html( $x['title'] ) . '</a>';
	$h .= '</nav>';
	$now = implode( '.', array_slice( explode( '.', EPE_VERSION ), 0, 2 ) );
	foreach ( $items as $i => $x ) {
		$new = $x['since'] && 0 === strpos( $x['since'] . '.', $now . '.' );
		$h  .= '<section class="epe-guide-step" id="epe-g-' . esc_attr( $x['id'] ) . '"><div class="epe-guide-head"><span class="epe-guide-no">' . esc_html( ! empty( $x['label'] ) ? $x['label'] . ' · ' : 'Step ' ) . ( $i + 1 ) . '</span>' . ( $new ? '<span class="epe-badge epe-badge-ok">New</span>' : '' )
			. ( $manage ? '<span class="epe-guide-del">' . epe_button_form( 'epe_guide_toggle', array( 'item' => $role . ':' . $x['id'] ), 'Remove', 'Remove this part from the guide? You can bring it back later.', 'epe-btn epe-btn-small epe-btn-danger' ) . '</span>' : '' ) . '</div>'
			. '<h3>' . esc_html( $x['title'] ) . '</h3><p class="epe-muted">' . epe_guide_text( $x['sub'] ) . '</p><div class="epe-guide-row">'
			. '<img class="skip-lazy" data-no-lazy="1" src="' . esc_url( EPE_URL . 'assets/guide/' . $x['id'] . '.webp?ver=' . EPE_VERSION ) . '" width="' . (int) $x['w'] . '" height="' . (int) $x['h'] . '" alt="' . esc_attr( $x['title'] ) . '"><ol>';
		foreach ( $x['steps'] as $li ) $h .= '<li>' . epe_guide_text( $li ) . '</li>';
		$h .= '</ol></div>' . ( $x['tip'] ? '<p class="epe-guide-tip"><b>Yaad Rakhein:</b> ' . epe_guide_text( $x['tip'] ) . '</p>' : '' ) . '</section>';
	}
	if ( $g['qa'] ) {
		$h .= '<section class="epe-guide-step"><h3>Aam Masle Aur Un Ka Hal</h3>';
		foreach ( $g['qa'] as $q ) $h .= '<div class="epe-guide-qa"><strong>' . esc_html( $q['q'] ) . '</strong><br>' . epe_guide_text( $q['a'] ) . '</div>';
		$h .= '</section>';
	}
	return $h . '</div>';
}

/** The Guide tab. */
function epe_view_guide() {
	$mine = epe_my_guides();
	$role = isset( $_GET['guide'] ) ? sanitize_key( $_GET['guide'] ) : '';
	if ( ! in_array( $role, $mine, true ) ) $role = $mine[0];
	$h = '';
	if ( count( $mine ) > 1 ) {
		$h = '<div class="epe-pills">';
		foreach ( $mine as $r ) $h .= '<a class="epe-pill' . ( $r === $role ? ' is-active' : '' ) . '" href="' . esc_url( epe_tab_url( 'guide', array( 'guide' => $r ) ) ) . '">' . esc_html( epe_guides()[ $r ]['title'] ?? $r ) . '</a>';
		$h .= '</div>';
	}
	return $h . epe_guide_html( $role, epe_is_admin() );
}

/** A guide opened from its WhatsApp link, without login. */
function epe_guide_public_page( $role ) {
	if ( ! in_array( $role, epe_guide_public(), true ) ) $role = 'join';
	return '<p><a href="' . esc_url( epe_portal_url() ) . '">← Go to the portal</a></p>' . epe_guide_html( $role );
}

epe_handler( 'epe_guide_toggle', 'admin', function () {
	list( $role, $id ) = array_pad( explode( ':', epe_post_text( 'item' ), 2 ), 2, '' );
	$title = '';
	foreach ( epe_guides()[ $role ]['items'] ?? array() as $x ) if ( $x['id'] === $id ) $title = $x['title'];
	if ( ! $title ) epe_fail( 'This guide part was not found.' );
	$hid = array_diff( epe_guide_hidden(), array( $role . ':' . $id ) );
	if ( '1' !== epe_post( 'show' ) ) $hid[] = $role . ':' . $id;
	update_option( 'epe_guide_hidden', array_values( $hid ), false );
	epe_done( ( '1' === epe_post( 'show' ) ? 'Back in the guide: ' : 'Removed from the guide: ' ) . esc_html( $title ) . '.' );
} );
