<?php
/**
 * Portal Registration: private, single-use links that paid families use to create their own accounts.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/* ---------- Helpers ---------- */

function epe_register_url( $args = array() ) {
	$id  = (int) get_option( 'epe_page_register' );
	$url = $id ? get_permalink( $id ) : home_url( '/portal-registration/' );
	return $args ? add_query_arg( $args, $url ) : $url;
}

function epe_login_url() {
	$id = (int) get_option( 'epe_page_login' );
	return $id ? get_permalink( $id ) : wp_login_url();
}

/** Digits only, Pakistani 03xx… numbers turned into 923xx… for wa.me links. */
function epe_wa_number( $phone ) {
	$d = preg_replace( '/\D+/', '', (string) $phone );
	if ( 0 === strpos( $d, '00' ) ) $d = substr( $d, 2 );
	if ( 11 === strlen( $d ) && '0' === $d[0] ) $d = '92' . substr( $d, 1 );
	return $d;
}

/** wa.me link. Print it with esc_attr(), not esc_url(): esc_url() removes the %0A line breaks. */
function epe_whatsapp_url( $phone, $text ) {
	$n = epe_wa_number( $phone );
	return 'https://wa.me/' . $n . '?text=' . rawurlencode( $text );
}

function epe_login_details_text( $username, $password ) {
	return "Assalam o Alaikum! Your Easy Peasy English portal login:\n\nLogin page: " . epe_login_url() . "\nUsername: $username\nPassword: $password\n\nPlease keep these details safe.";
}

function epe_get_invite_by_code( $code ) {
	global $wpdb;
	$code = preg_replace( '/[^A-Za-z0-9]/', '', (string) $code );
	if ( ! $code ) return null;
	return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . epe_table( 'invites' ) . ' WHERE code = %s', $code ) );
}

/** One of: active, used, expired, cancelled. */
function epe_invite_state( $inv ) {
	if ( 'active' !== $inv->status ) return $inv->status;
	if ( $inv->link_expires && epe_today() > $inv->link_expires ) return 'expired';
	return 'active';
}

function epe_invite_message( $inv ) {
	$url = epe_register_url( array( 'code' => $inv->code ) );
	$who = 'adult' === $inv->kind ? 'yourself' : ( $inv->children > 1 ? 'your children' : 'your child' );
	return "Assalam o Alaikum! Thank you, we have received your fee. 🌟\n\nPlease register $who on the Easy Peasy English learning portal using this private link:\n$url\n\n"
		. ( $inv->link_expires ? 'This link works once and is valid until ' . epe_fmt_date( $inv->link_expires ) . ".\n" : '' )
		. 'After registering you will be logged in straight away.';
}

/** A password a child can type: a friendly word and four numbers, e.g. mango4821. */
function epe_easy_password() {
	$w = array( 'apple', 'mango', 'lemon', 'tiger', 'happy', 'sunny', 'star', 'smile', 'panda', 'rocket', 'cookie', 'rainbow' );
	return $w[ wp_rand( 0, count( $w ) - 1 ) ] . wp_rand( 1000, 9999 );
}

function epe_unique_username( $name ) {
	$base = sanitize_user( strtolower( remove_accents( preg_replace( '/\s+/', '', strtok( trim( $name ), ' ' ) ) ) ), true );
	$base = preg_replace( '/[^a-z0-9]/', '', $base );
	if ( strlen( $base ) < 3 ) $base = 'student';
	for ( $i = 0; $i < 50; $i++ ) {
		$u = $base . wp_rand( 100, 999 );
		if ( ! username_exists( $u ) ) return $u;
	}
	return $base . wp_rand( 10000, 99999 );
}

/* ---------- Admin: create / cancel links ---------- */

epe_handler( 'epe_create_invite', 'admin', function () {
	global $wpdb;
	$label = epe_post_text( 'label' );
	$level = epe_valid_level( epe_post_text( 'level' ) );
	if ( ! $label || ! $level ) epe_fail( 'Please enter the family / student name and choose a level.' );
	$gid  = (int) epe_post( 'group_id' );
	$days = max( 1, min( 60, (int) epe_post( 'valid_days' ) ) );
	$kind = 'adult' === epe_post_text( 'kind' ) ? 'adult' : 'family';
	$code = '';
	for ( $i = 0; $i < 5 && ( ! $code || epe_get_invite_by_code( $code ) ); $i++ ) $code = wp_generate_password( 12, false );
	$wpdb->insert( epe_table( 'invites' ), array(
		'code'         => $code,
		'label'        => $label,
		'phone'        => epe_post_text( 'phone' ),
		'kind'         => $kind,
		'children'     => 'adult' === $kind ? 1 : max( 1, min( 5, (int) epe_post( 'children' ) ) ),
		'level'        => $level,
		'group_id'     => $gid && epe_get_group( $gid ) ? $gid : 0,
		'start_date'   => epe_clean_date( epe_post( 'start' ) ) ? epe_clean_date( epe_post( 'start' ) ) : null,
		'expiry'       => epe_clean_date( epe_post( 'expiry' ) ) ? epe_clean_date( epe_post( 'expiry' ) ) : null,
		'link_expires' => gmdate( 'Y-m-d', strtotime( epe_today() . " +$days days" ) ),
		'status'       => 'active',
		'created_by'   => get_current_user_id(),
		'created_at'   => epe_now(),
	) );
	$inv = epe_get_invite_by_code( $code );
	$url = epe_register_url( array( 'code' => $code ) );
	epe_done( 'Registration link for <strong>' . esc_html( $label ) . '</strong> is ready: <code class="epe-code">' . esc_html( $url ) . '</code> '
		. '<a class="epe-btn epe-btn-small epe-btn-wa" target="_blank" rel="noopener" href="' . esc_attr( epe_whatsapp_url( $inv->phone, epe_invite_message( $inv ) ) ) . '">💬 Send on WhatsApp</a> '
		. '<button type="button" class="epe-btn epe-btn-small epe-btn-light epe-copy" data-copy="' . esc_attr( $url ) . '">Copy link</button>' );
} );

epe_handler( 'epe_cancel_invite', 'admin', function () {
	global $wpdb;
	$wpdb->update( epe_table( 'invites' ), array( 'status' => 'cancelled' ), array( 'id' => (int) epe_post( 'invite_id' ), 'status' => 'active' ) );
	epe_done( 'Link cancelled. It can no longer be used.' );
} );

/** New password for a student or parent, sent straight to WhatsApp. */
epe_handler( 'epe_whatsapp_password', 'admin', function () {
	$uid = (int) epe_post( 'user_id' );
	$u   = get_userdata( $uid );
	if ( ! $u || ! array_intersect( array( 'epe_student', 'epe_parent', 'epe_teacher' ), (array) $u->roles ) ) epe_fail( 'User not found.' );
	$pw = wp_generate_password( 8, false );
	wp_set_password( $pw, $uid );
	$phone = get_user_meta( $uid, 'epe_phone', true );
	if ( ! $phone && epe_is_student( $uid ) ) {
		foreach ( epe_student_parent_ids( $uid ) as $pid ) {
			$phone = get_user_meta( $pid, 'epe_phone', true );
			if ( $phone ) break;
		}
	}
	// The same new login also goes by email: the account's own email, or the parents' emails for a child.
	$to = array();
	if ( is_email( $u->user_email ) ) $to[] = $u->user_email;
	if ( epe_is_student( $uid ) ) {
		foreach ( epe_student_parent_ids( $uid ) as $pid ) { $pu = get_userdata( $pid ); if ( $pu && is_email( $pu->user_email ) ) $to[] = $pu->user_email; }
	}
	if ( $to ) {
		$sent = wp_mail( array_values( array_unique( $to ) ), 'Your new Easy Peasy English password', "Assalam o Alaikum!\n\nHere is the new login for " . $u->display_name . ":\n\nLogin ID (username): " . $u->user_login . "\nPassword: " . $pw
			. "\n\nLog in here: " . epe_login_url() . "\n\nPlease keep this email safe.\n\nEasy Peasy English — Learn & Have Fun" );
		update_user_meta( $uid, 'epe_pw_mail', array( 'time' => epe_now(), 'status' => $sent ? 'sent' : 'failed', 'to' => implode( ', ', array_unique( $to ) ) ) );
	} else {
		update_user_meta( $uid, 'epe_pw_mail', array( 'time' => epe_now(), 'status' => 'none', 'to' => '' ) );
	}
	// Not wp_redirect(): it strips the %0A line breaks WhatsApp needs. The URL is built by us (fixed host, encoded text).
	nocache_headers();
	header( 'Location: ' . epe_whatsapp_url( $phone, epe_login_details_text( $u->user_login, $pw ) ), true, 302 );
	exit;
} );

function epe_whatsapp_password_button( $uid ) {
	$h = epe_form( 'epe_whatsapp_password', false, 'epe-inline' );
	$h = str_replace( '<form ', '<form target="_blank" ', $h );
	return $h . '<input type="hidden" name="user_id" value="' . (int) $uid . '"><button class="epe-btn epe-btn-small epe-btn-wa" onclick="return confirm(\'This makes a NEW password, opens WhatsApp with the login details and also emails them. Continue?\')">💬 New password (WhatsApp + email)</button></form>';
}

function epe_view_admin_invites() {
	global $wpdb;
	$groups = array();
	foreach ( epe_get_groups() as $g ) if ( 'active' === $g->status ) $groups[ $g->id ] = epe_group_label( $g ) . ' (' . epe_level_label( $g->level ) . ')';

	$f  = epe_form( 'epe_create_invite' ) . '<div class="epe-grid2">';
	$f .= epe_field( 'Family / student name', epe_input( 'label', '', 'text', 'required placeholder="e.g. Mrs Khan (Ayesha)"' ), 'Only for you, to recognise the link.' );
	$f .= epe_field( 'WhatsApp number (optional)', epe_input( 'phone', '', 'tel', 'placeholder="03xx xxxxxxx"' ), 'Opens the chat with this number directly.' );
	$f .= epe_field( 'Who fills the form', epe_select( 'kind', array( 'family' => 'Parent (for their child / children)', 'adult' => 'Adult student (for themselves)' ) ) );
	$f .= epe_field( 'Number of children paid for', epe_select( 'children', array( 1 => '1', 2 => '2', 3 => '3', 4 => '4', 5 => '5' ) ), 'Only for parent links.' );
	$f .= epe_field( 'Level', epe_select( 'level', epe_level_options(), '', 'Choose level', 'required' ) );
	$f .= epe_field( 'Group (class time)', epe_select( 'group_id', $groups, '', 'No group yet' ) );
	$f .= epe_field( 'Access start date', epe_input( 'start', epe_today(), 'date' ) );
	$f .= epe_field( 'Access expiry date', epe_input( 'expiry', gmdate( 'Y-m-d', strtotime( epe_today() . ' +1 month' ) ), 'date' ), 'As per the fee paid.' );
	$f .= epe_field( 'Link works for', epe_select( 'valid_days', array( 3 => '3 days', 7 => '7 days', 14 => '14 days', 30 => '30 days' ), 7 ) );
	$f .= '</div><button class="epe-btn">Create registration link</button></form>';

	$fu  = epe_family_form_url();
	$msg = "Assalam o Alaikum! 🌟 Please register on the Easy Peasy English learning portal with this form (one form for all your children). You can add the fee screenshot or PDF at the end:\n" . $fu . "\n\nYour login ID and password will come to your email.";
	$fc  = '<p class="epe-muted">Send this link only to families who are joining. It is <strong>not</strong> on the website menu or the login page. One form for up to 10 children, with the fee screenshot or PDF if they have it (optional, kept for your record). Their login comes by email and the lessons open straight away. New families show on the Dashboard so you can choose their level and class.</p>'
		. '<p><code class="epe-code">' . esc_html( $fu ) . '</code></p><p>'
		. '<a class="epe-btn epe-btn-small epe-btn-wa" target="_blank" rel="noopener" href="' . esc_attr( epe_whatsapp_url( '', $msg ) ) . '">💬 Send on WhatsApp</a> '
		. '<button type="button" class="epe-btn epe-btn-small epe-btn-light epe-copy" data-copy="' . esc_attr( $fu ) . '">Copy link</button> '
		. '<a class="epe-btn epe-btn-small epe-btn-light" target="_blank" href="' . esc_url( $fu ) . '">👀 Open the form</a> '
		. epe_button_form( 'epe_form_key_new', array(), '🔄 Make a new link', 'The old link will stop working. Continue?', 'epe-btn epe-btn-small epe-btn-light' ) . '</p>';
	$top = epe_card( '📝 Family Registration Form', $fc );
	$h  = '<p class="epe-muted">Or, after a family sends the fee screenshot on WhatsApp, create a private one-time link here and send it to them. The link works <strong>once</strong>. When they fill the form, their accounts are created with the level, group and access dates you chose, and they are logged in straight away.</p>';
	$h .= epe_details( '+ New registration link', $f, true );

	$rows = array();
	foreach ( $wpdb->get_results( 'SELECT * FROM ' . epe_table( 'invites' ) . ' ORDER BY created_at DESC LIMIT 100' ) as $inv ) {
		$state = epe_invite_state( $inv );
		$badge = array(
			'active'    => '<span class="epe-badge epe-badge-not-started">Waiting · until ' . esc_html( epe_fmt_date( $inv->link_expires ) ) . '</span>',
			'used'      => '<span class="epe-badge epe-badge-active">Registered ' . esc_html( epe_fmt_date( $inv->used_at ) ) . '</span>',
			'expired'   => '<span class="epe-badge epe-badge-archived">Link expired</span>',
			'cancelled' => '<span class="epe-badge epe-badge-archived">Cancelled</span>',
		)[ $state ];
		if ( 'used' === $state ) {
			$badge .= '<br><small>' . esc_html( (string) $inv->accounts ) . '</small>';
			if ( 'failed' === $inv->email_status ) $badge .= '<br><small class="epe-warn">❌ Email not delivered — send details on WhatsApp</small>';
		}
		$actions = '';
		if ( 'active' === $state ) {
			$actions = '<a class="epe-btn epe-btn-small epe-btn-wa" target="_blank" rel="noopener" href="' . esc_attr( epe_whatsapp_url( $inv->phone, epe_invite_message( $inv ) ) ) . '">💬 WhatsApp</a> '
				. '<button type="button" class="epe-btn epe-btn-small epe-btn-light epe-copy" data-copy="' . esc_attr( epe_register_url( array( 'code' => $inv->code ) ) ) . '">Copy</button> '
				. '<a class="epe-btn epe-btn-small epe-btn-light" href="' . esc_url( epe_register_url( array( 'code' => $inv->code ) ) ) . '">✍️ Fill for them</a> '
				. epe_button_form( 'epe_cancel_invite', array( 'invite_id' => $inv->id ), 'Cancel', 'Cancel this link?' );
		} elseif ( 'used' === $state && $inv->used_by ) {
			$actions = epe_whatsapp_password_button( $inv->used_by );
		}
		$rows[] = array(
			'<strong>' . esc_html( $inv->label ) . '</strong>' . ( $inv->phone ? '<br><small>' . esc_html( $inv->phone ) . '</small>' : '' ),
			esc_html( 'adult' === $inv->kind ? 'Adult student' : $inv->children . ' child' . ( $inv->children > 1 ? 'ren' : '' ) ),
			esc_html( epe_level_label( $inv->level ) . ( $inv->group_id ? ' · ' . epe_group_label( epe_get_group( $inv->group_id ) ) : '' ) ),
			esc_html( epe_fmt_date( $inv->expiry ) ),
			$badge,
			$actions,
		);
	}
	return $top . $h . epe_card( 'Registration links', epe_table_html( array( 'Family', 'For', 'Level / group', 'Access until', 'Status', '' ), $rows, 'No links yet.' ) . '<p class="epe-muted">✍️ <strong>Fill for them</strong>: if a family cannot fill the form, open it yourself and create their accounts; you stay logged in and get a WhatsApp button with their login details.</p>' )
		. epe_card( 'Settings', epe_school_wa_form() );
}

/* ---------- Public: the registration form ---------- */

/** The secret key of the family registration form. Only people the school sends the link to can open it. */
function epe_form_key( $new = false ) {
	$k = (string) get_option( 'epe_form_key' );
	if ( $new || strlen( $k ) < 10 ) { $k = wp_generate_password( 14, false ); update_option( 'epe_form_key', $k, false ); }
	return $k;
}
function epe_form_key_ok( $k ) {
	$real = (string) get_option( 'epe_form_key' );
	return strlen( $real ) >= 10 && hash_equals( $real, (string) $k );
}
function epe_family_form_url() {
	return epe_register_url( array( 'form' => epe_form_key() ) );
}

function epe_pay_modes() {
	return array( 'Bank transfer' => 'Bank transfer', 'Easypaisa' => 'Easypaisa', 'JazzCash' => 'JazzCash', 'Cash' => 'Cash', 'Other' => 'Other' );
}

function epe_register_fail( $code, $msg ) {
	$data = array( 'msg' => $msg, 'old' => array() );
	foreach ( array( 'parent_name', 'phone', 'email', 'pay_mode', 'pay_bank', 'pay_holder', 'start', 'months', 'adult_name', 'adult_age', 'adult_job', 'city' ) as $k ) $data['old'][ $k ] = epe_post_text( $k );
	foreach ( array( 'child_names', 'child_phones', 'child_levels', 'child_groups' ) as $k ) $data['old'][ $k ] = array_map( 'sanitize_text_field', (array) epe_post( $k, array() ) );
	$token = wp_generate_password( 16, false );
	set_transient( 'epe_reg_err_' . $token, $data, 10 * MINUTE_IN_SECONDS );
	wp_safe_redirect( epe_register_url( array_filter( array( 'code' => $code, 'form' => $code ? '' : preg_replace( '/[^A-Za-z0-9]/', '', (string) epe_post( 'form' ) ), 'err' => $token ) ) ) );
	exit;
}

/** Families waiting for the school to check their fee screenshot (parent user IDs, newest first). */
function epe_signups_pending() {
	$l = get_option( 'epe_signups', array() );
	return is_array( $l ) ? array_values( array_filter( array_map( 'intval', $l ) ) ) : array();
}

/** Fee proof on the form: one button for a photo, one for a PDF. Some phones only open the gallery when both share a button. */
function epe_fee_picker( $again = false ) {
	$h = '<div class="epe-feepick"><p class="epe-feepick-t"><strong>Fee Screenshot Or PDF (Optional)</strong></p><div class="epe-feepick-b">';
	foreach ( array( 'fee_shot' => array( '📸 Photo / Screenshot', 'image/*' ), 'fee_pdf' => array( '📄 PDF File', '.pdf,application/pdf' ) ) as $n => $b ) {
		$h .= '<label class="epe-btn epe-btn-light">' . $b[0] . '<input type="file" name="' . $n . '" accept="' . $b[1] . '"></label>';
	}
	$h .= '</div><p class="epe-feepick-n" role="status" data-none="No file chosen. You can also register without it.">' . ( $again ? 'Please choose the file again, or register without it.' : 'No file chosen. You can also register without it.' ) . '</p>'
		. '<button type="button" class="epe-btn epe-btn-small epe-btn-light epe-feepick-x" hidden>✕ Remove File</button></div>';
	return $h . '<script>(function(){var w=document.querySelector(".epe-feepick");if(!w)return;var i=w.querySelectorAll("input"),n=w.querySelector(".epe-feepick-n"),x=w.querySelector(".epe-feepick-x");'
		. 'function none(t){i.forEach(function(a){a.value=""});n.textContent=t||n.getAttribute("data-none");n.className="epe-feepick-n"+(t?" is-bad":"");x.hidden=true}'
		. 'i.forEach(function(a){a.addEventListener("change",function(){var f=a.files&&a.files[0];if(!f)return none();if(f.size>8388608)return none("This file is too big. Please choose one up to 8 MB, or register without it.");'
		. 'i.forEach(function(b){if(b!==a)b.value=""});n.textContent="Chosen: "+f.name;n.className="epe-feepick-n is-ok";x.hidden=false})});x.addEventListener("click",function(){none()})})();</script>';
}

function epe_handle_registration() {
	global $wpdb;
	$code = preg_replace( '/[^A-Za-z0-9]/', '', (string) epe_post( 'code' ) );
	$open = '' === $code; // the public family form: fee screenshot instead of a private link
	if ( ! wp_verify_nonce( epe_post( '_wpnonce' ), 'epe_register_' . $code ) ) epe_register_fail( $code, 'The form expired. Please try again.' );
	if ( '' !== (string) epe_post( 'website' ) ) wp_die( 'Spam detected.' ); // honeypot
	$inv = null;
	if ( $open && ! epe_form_key_ok( epe_post( 'form' ) ) ) wp_die( 'This registration link is not valid any more. Please ask Easy Peasy English for the new link.', 'Registration', array( 'response' => 403 ) );
	if ( ! $open ) {
		$inv = epe_get_invite_by_code( $code );
		if ( ! $inv || 'active' !== epe_invite_state( $inv ) ) epe_register_fail( $code, 'This link is not valid any more.' );
	}
	$kind = $inv ? $inv->kind : 'family';

	$current   = wp_get_current_user();
	$as_admin  = is_user_logged_in() && epe_is_admin( $current->ID ); // admin fills the form for the family
	$as_parent = is_user_logged_in() && epe_is_parent( $current->ID ) && 'family' === $kind;
	if ( is_user_logged_in() && ! $as_admin && ! $as_parent ) {
		epe_register_fail( $code, 'You are logged in as ' . $current->display_name . '. Please log out first, then open the form again.' );
	}
	if ( $open && ! $as_admin ) { // flood guard for the public form
		$ipk = 'epe_rg_' . md5( epe_client_ip() );
		$n   = (int) get_transient( $ipk );
		if ( $n >= 6 ) epe_register_fail( $code, 'Too many forms were sent from this connection. Please try again in an hour or contact us on WhatsApp.' );
		set_transient( $ipk, $n + 1, HOUR_IN_SECONDS );
	}

	// Children: up to 10 on the public form (or as many as the link was made for).
	$kids = array();
	if ( 'family' === $kind ) {
		$max    = $inv ? max( 1, (int) $inv->children ) : 10;
		$names  = array_values( (array) epe_post( 'child_names', array() ) );
		$phones = array_values( (array) epe_post( 'child_phones', array() ) );
		$klv    = array_values( (array) epe_post( 'child_levels', array() ) );
		$kgr    = array_values( (array) epe_post( 'child_groups', array() ) );
		for ( $i = 0; $i < 10; $i++ ) {
			$n = isset( $names[ $i ] ) ? substr( sanitize_text_field( $names[ $i ] ), 0, 60 ) : '';
			if ( '' === $n ) continue;
			$kid = array( 'name' => $n, 'phone' => isset( $phones[ $i ] ) ? substr( sanitize_text_field( $phones[ $i ] ), 0, 30 ) : '', 'level' => '', 'group' => 0 );
			if ( $open ) { // 1.20.0: the family chooses the level and class time of each child
				$c = epe_child_class_check( $n, isset( $klv[ $i ] ) ? sanitize_text_field( $klv[ $i ] ) : '', isset( $kgr[ $i ] ) ? sanitize_text_field( $kgr[ $i ] ) : '' );
				if ( ! is_array( $c ) ) epe_register_fail( $code, $c );
				list( $kid['level'], $kid['group'] ) = $c;
			}
			$kids[] = $kid;
		}
		if ( ! $kids ) epe_register_fail( $code, 'Please write the name of your child.' );
		if ( count( $kids ) > $max ) epe_register_fail( $code, 'This link is for ' . $max . ' ' . ( $max > 1 ? 'children' : 'child' ) . ' only. Please contact Easy Peasy English to add more.' );
	}

	$email = sanitize_email( epe_post( 'email' ) );
	if ( $email && ! is_email( $email ) ) epe_register_fail( $code, 'The email address is not valid.' );
	if ( ! $email && ! $as_admin && ! $as_parent ) epe_register_fail( $code, 'Please write your email address. We send the login ID and password there.' );
	$phone = epe_post_text( 'phone' );
	$city  = substr( epe_post_text( 'city' ), 0, 60 );
	$name  = '';
	if ( ! $as_parent ) {
		$name = epe_post_text( 'adult' === $kind ? 'adult_name' : 'parent_name' );
		if ( ! $name ) epe_register_fail( $code, 'adult' === $kind ? 'Please write your full name.' : 'Please write the parent / guardian name.' );
		if ( strlen( epe_wa_number( $phone ) ) < 10 ) epe_register_fail( $code, 'Please write the full WhatsApp number of the parent.' );
		if ( $email && email_exists( $email ) ) epe_register_fail( $code, 'This email already has an account. Please use another email, or log in first and then fill the form to add more children.' );
	}

	// Fee details (public form only — a private link means the fee was already checked).
	$fee = null;
	if ( $open ) {
		$mode   = epe_post_text( 'pay_mode' );
		$holder = substr( epe_post_text( 'pay_holder' ), 0, 80 );
		$months = (int) epe_post( 'months' );
		$start  = epe_clean_date( epe_post( 'start' ) );
		if ( ! isset( epe_pay_modes()[ $mode ] ) ) epe_register_fail( $code, 'Please choose how the fee was paid.' );
		if ( ! $holder ) epe_register_fail( $code, 'Please write the name of the account holder who paid the fee.' );
		if ( ! in_array( $months, array( 1, 2, 3 ), true ) ) epe_register_fail( $code, 'Please choose how many months the fee is for.' );
		if ( ! $start ) epe_register_fail( $code, 'Please choose the starting date.' );
		// The fee proof is optional: a photo / screenshot (fee_shot) or a PDF (fee_pdf).
		$up = null;
		foreach ( array( 'fee_shot', 'fee_pdf' ) as $ff ) {
			if ( $up || empty( $_FILES[ $ff ]['name'] ) ) continue;
			$tip = ' You can choose another photo (JPG / PNG) or PDF up to 8 MB, or register without it and send it on WhatsApp later.';
			if ( ! empty( $_FILES[ $ff ]['size'] ) && $_FILES[ $ff ]['size'] > 8 * MB_IN_BYTES ) epe_register_fail( $code, 'The fee file is too big.' . $tip );
			$up = epe_save_upload( $ff, 'fee' );
			if ( is_wp_error( $up ) ) epe_register_fail( $code, 'Fee file: ' . $up->get_error_message() . $tip );
		}
		$fee = array( 'mode' => $mode, 'bank' => substr( epe_post_text( 'pay_bank' ), 0, 60 ), 'holder' => $holder, 'months' => $months,
			'start' => $start, 'expiry' => gmdate( 'Y-m-d', strtotime( $start . ' +' . $months . ' months -1 day' ) ),
			'file' => $up ? $up[0] : '', 'file_name' => $up ? $up[1] : '', 'time' => epe_now(), 'status' => 'pending' );
	}

	// Claim a private link (works only once, even if the form is sent twice).
	if ( $inv ) {
		$claimed = $wpdb->query( $wpdb->prepare( 'UPDATE ' . epe_table( 'invites' ) . " SET status = 'used', used_at = %s WHERE id = %d AND status = 'active'", epe_now(), $inv->id ) );
		if ( ! $claimed ) epe_register_fail( $code, 'This link has already been used.' );
	}

	$password = epe_easy_password(); // one password for the whole family, sent by email
	$created  = array();
	$kid_ids  = array();
	$student_meta = function ( $sid, $kphone, $klevel = '', $kgroup = 0 ) use ( $inv, $fee, $phone, $as_admin ) {
		update_user_meta( $sid, 'epe_level', $inv ? $inv->level : $klevel );
		update_user_meta( $sid, 'epe_start', $inv ? ( $inv->start_date ? $inv->start_date : epe_today() ) : min( $fee['start'], epe_today() ) ); // the account opens at once; the fee months still count from the chosen date
		update_user_meta( $sid, 'epe_expiry', $inv ? (string) $inv->expiry : $fee['expiry'] );
		update_user_meta( $sid, 'epe_status', 'active' ); // lessons open straight away; the fee screenshot is kept for the record
		update_user_meta( $sid, 'epe_source', $fee ? ( $fee['file'] ? 'registration form (fee proof sent)' : 'registration form (no fee proof yet)' ) : ( $as_admin ? 'registration link (filled by admin)' : 'registration link' ) );
		update_user_meta( $sid, 'epe_phone', $kphone ? $kphone : $phone );
		if ( $inv && $inv->group_id ) epe_add_to_group( $inv->group_id, $sid );
		if ( ! $inv && $kgroup ) epe_add_to_group( $kgroup, $sid );
	};
	$undo = function ( $msg ) use ( $inv, $wpdb, $code ) {
		if ( $inv ) $wpdb->update( epe_table( 'invites' ), array( 'status' => 'active', 'used_at' => null ), array( 'id' => $inv->id ) );
		epe_register_fail( $code, $msg );
	};

	if ( 'adult' === $kind ) {
		$username = epe_unique_username( $name );
		$r = epe_create_user( 'epe_student', $username, $name, $email, $password );
		if ( is_wp_error( $r ) ) $undo( $r->get_error_message() );
		$main = $r[0];
		$student_meta( $main, '' );
		update_user_meta( $main, 'epe_details', array_filter( array( 'Age' => (int) epe_post( 'adult_age' ) ? (int) epe_post( 'adult_age' ) : '', 'Job / study' => substr( epe_post_text( 'adult_job' ), 0, 80 ), 'City' => $city, 'Email' => $email, 'WhatsApp' => $phone ) ) );
		$created[] = array( 'role' => 'Student', 'name' => $name, 'username' => $username );
	} else {
		if ( $as_parent ) {
			$main = $current->ID;
			$name = $current->display_name;
			if ( $phone ) update_user_meta( $main, 'epe_phone', $phone ); else $phone = get_user_meta( $main, 'epe_phone', true );
			if ( ! $email ) $email = $current->user_email;
		} else {
			$username = epe_unique_username( $name );
			$r = epe_create_user( 'epe_parent', $username, $name, $email, $password );
			if ( is_wp_error( $r ) ) $undo( $r->get_error_message() );
			$main = $r[0];
			update_user_meta( $main, 'epe_phone', $phone );
			update_user_meta( $main, 'epe_source', $fee ? ( $fee['file'] ? 'registration form (fee proof sent)' : 'registration form (no fee proof yet)' ) : 'registration link' );
			update_user_meta( $main, 'epe_details', array_filter( array( 'Email' => $email, 'WhatsApp' => $phone ) ) );
			$created[] = array( 'role' => 'Parent', 'name' => $name, 'username' => $username );
		}
		foreach ( $kids as $k ) {
			$cu = epe_unique_username( $k['name'] );
			$r  = epe_create_user( 'epe_student', $cu, $k['name'], '', $password );
			if ( is_wp_error( $r ) ) continue;
			$student_meta( $r[0], $k['phone'], $k['level'], $k['group'] );
			update_user_meta( $r[0], 'epe_details', array_filter( array( 'Parent' => $name, 'Parent WhatsApp' => $phone, 'Own WhatsApp' => $k['phone'], 'Parent email' => $email ) ) );
			$wpdb->replace( epe_table( 'parent_child' ), array( 'parent_id' => $main, 'student_id' => $r[0] ) );
			$kid_ids[] = $r[0];
			$created[] = array( 'role' => 'Child', 'name' => $k['name'], 'username' => $cu );
		}
		if ( $as_parent ) wp_set_password( $password, $main ); // the whole family keeps one password
	}

	if ( $fee ) {
		$fee['kids'] = 'adult' === $kind ? array( $main ) : $kid_ids;
		update_user_meta( $main, 'epe_signup', $fee );
		update_option( 'epe_signups', array_slice( array_values( array_unique( array_merge( array( $main ), epe_signups_pending() ) ) ), 0, 300 ), false );
	}

	// Email the login IDs and the password to the family, and tell the school.
	$mail_to = $email;
	$email_status = 'none';
	$lines = array();
	foreach ( $created as $c ) $lines[] = $c['role'] . ': ' . $c['name'] . "\n   Login ID (username): " . $c['username'] . "\n   Password: " . $password;
	if ( $mail_to ) {
		$body = "Assalam o Alaikum!\n\nWelcome to Easy Peasy English. Your learning portal is ready. 🌟\n\n" . implode( "\n\n", $lines )
			. "\n\nLog in here: " . epe_login_url() . "\n\n"
			. "Please keep this email safe. If you forget the password, tap \"Forgot password?\" on the login page.\n\nEasy Peasy English — Learn & Have Fun";
		$email_status = wp_mail( $mail_to, 'Your Easy Peasy English login ID and password', $body ) ? 'sent' : 'failed';
	}
	if ( $fee ) { $fee['email'] = $email_status; update_user_meta( $main, 'epe_signup', $fee ); }
	$admin_mail = get_option( 'admin_email' );
	if ( is_email( $admin_mail ) && ! $as_admin ) {
		$txt = ( $inv ? 'Link: ' . $inv->label . ' · ' . epe_level_label( $inv->level ) . "\n" : '' )
			. 'Parent / student: ' . $name . "\nWhatsApp: " . $phone . "\n" . ( $email ? 'Email: ' . $email . "\n" : '' );
		foreach ( $kids as $i => $k ) $txt .= 'Child ' . ( $i + 1 ) . ': ' . $k['name'] . ( $k['phone'] ? ' · WhatsApp ' . $k['phone'] : '' ) . ( $inv ? '' : ' · ' . ( $k['level'] ? epe_level_label( $k['level'] ) : 'LEVEL NOT SURE' ) . ' · ' . ( $k['group'] ? epe_group_label( epe_get_group( $k['group'] ) ) : 'NO CLASS TIME YET' ) ) . "\n";
		if ( $fee ) $txt .= "\nFee: " . $fee['mode'] . ( $fee['bank'] ? ' (' . $fee['bank'] . ')' : '' ) . ' · paid by ' . $fee['holder'] . ' · ' . $fee['months'] . ' month' . ( $fee['months'] > 1 ? 's' : '' ) . ' from ' . epe_fmt_date( $fee['start'] ) . "\n"
			. "Fee proof: " . ( $fee['file'] ? 'sent (' . ( preg_match( '/\.pdf$/i', $fee['file'] ) ? 'PDF' : 'photo' ) . ')' : 'NOT sent yet. Please ask for it on WhatsApp' ) . "\n"
			. "\nSee the registration, or change a level / class (log in first): " . add_query_arg( 'epe_back', 'requests', epe_login_url() ) . "\n";
		$txt .= "\nAccounts: " . implode( ', ', wp_list_pluck( $created, 'username' ) ) . "\nLogin email to the family: " . array( 'sent' => 'sent', 'failed' => 'NOT delivered — send the login on WhatsApp from the portal', 'none' => 'no email' )[ $email_status ] . "\n";
		wp_mail( $admin_mail, '🎉 New registration: ' . $name, "A family has registered on the portal.\n\n" . $txt );
	}
	if ( $inv ) {
		$wpdb->update( epe_table( 'invites' ), array(
			'used_by'      => $main,
			'accounts'     => implode( ', ', wp_list_pluck( $created, 'username' ) ),
			'email_status' => $email_status,
		), array( 'id' => $inv->id ) );
	}

	if ( $as_admin ) {
		$rows = '';
		$wl   = array();
		foreach ( $created as $c ) {
			$wl[]  = $c['role'] . ' (' . $c['name'] . ")\nUsername: " . $c['username'] . "\nPassword: " . $password;
			$rows .= '<br>' . esc_html( $c['role'] . ' · ' . $c['name'] ) . ' — <strong>' . esc_html( $c['username'] ) . '</strong> / <strong>' . esc_html( $password ) . '</strong>';
		}
		$text = "Assalam o Alaikum! Your Easy Peasy English portal is ready.\n\nLogin page: " . epe_login_url() . "\n\n" . implode( "\n\n", $wl ) . "\n\nPlease keep these details safe.";
		epe_notice( 'Accounts created for ' . esc_html( $inv ? $inv->label : $name ) . ' — copy these now, the password will not be shown again:' . $rows
			. '<br><a class="epe-btn epe-btn-small epe-btn-wa" target="_blank" rel="noopener" href="' . esc_attr( epe_whatsapp_url( $phone ? $phone : ( $inv ? $inv->phone : '' ), $text ) ) . '">💬 Send login details on WhatsApp</a>' );
		wp_safe_redirect( epe_tab_url( $inv ? 'invites' : 'overview' ) );
		exit;
	}
	if ( ! is_user_logged_in() ) {
		wp_set_current_user( $main );
		wp_set_auth_cookie( $main, true );
	}
	foreach ( $created as $i => $c ) $created[ $i ]['password'] = $password;
	set_transient( 'epe_reg_done_' . $main, array( 'created' => $created, 'email' => $email_status, 'mail_to' => $mail_to, 'pending' => (bool) $fee ), 30 * MINUTE_IN_SECONDS );
	wp_safe_redirect( epe_register_url( array( 'done' => 1 ) ) );
	exit;
}
add_action( 'admin_post_nopriv_epe_register', 'epe_handle_registration' );
add_action( 'admin_post_epe_register', 'epe_handle_registration' );

add_shortcode( 'epe_register', function () {
	epe_enqueue();
	$wrap = function ( $inner ) { return '<div class="epe-app alignwide epe-login-wrap"><div class="epe-login epe-register">' . epe_logo_html( true ) . $inner . '</div></div>'; };

	// Finished: show the login details once.
	if ( isset( $_GET['done'] ) && is_user_logged_in() ) {
		$d = get_transient( 'epe_reg_done_' . get_current_user_id() );
		if ( ! $d ) return $wrap( '<h2>You are registered 🎉</h2><p><a class="epe-btn epe-btn-big" href="' . esc_url( epe_portal_url() ) . '">Open my portal</a></p>' );
		$rows = '';
		foreach ( $d['created'] as $c ) {
			$rows .= '<tr><td data-label="Account">' . esc_html( $c['role'] ) . '</td><td data-label="Name">' . esc_html( $c['name'] ) . '</td><td data-label="Username"><strong>' . esc_html( $c['username'] ) . '</strong></td><td data-label="Password">'
				. ( ! empty( $c['password'] ) ? '<strong>' . esc_html( $c['password'] ) . '</strong>' : 'the password you chose' ) . '</td></tr>';
		}
		$h  = '<h2>Registration complete! 🎉</h2>';
		$h .= '<div class="epe-notice epe-notice-warn">📸 <strong>Take a screenshot of this page</strong> — these are your login details.</div>';
		$h .= '<div class="epe-table-wrap"><table class="epe-table"><thead><tr><th>Account</th><th>Name</th><th>Username</th><th>Password</th></tr></thead><tbody>' . $rows . '</tbody></table></div>';
		$h .= '<p>Login page: <a href="' . esc_url( epe_login_url() ) . '">' . esc_html( epe_login_url() ) . '</a></p>';
		if ( 'sent' === $d['email'] ) $h .= '<p class="epe-muted">We also emailed these details to ' . esc_html( $d['mail_to'] ) . ' (check the spam folder too).</p>';
		if ( 'failed' === $d['email'] ) $h .= '<p class="epe-muted">The email could not be sent, so please keep the screenshot.</p>';
		$h .= '<p><a class="epe-btn epe-btn-big" href="' . esc_url( epe_portal_url() ) . '">Open my portal →</a></p>';
		return $wrap( $h );
	}

	$code = isset( $_GET['code'] ) ? preg_replace( '/[^A-Za-z0-9]/', '', wp_unslash( $_GET['code'] ) ) : '';
	$open = '' === $code;
	$fkey = isset( $_GET['form'] ) ? preg_replace( '/[^A-Za-z0-9]/', '', wp_unslash( $_GET['form'] ) ) : '';
	if ( $open && ! epe_form_key_ok( $fkey ) && ! ( is_user_logged_in() && epe_is_admin() ) ) {
		$wa = epe_school_wa();
		return $wrap( '<h2>Portal Registration</h2><div class="epe-notice">📝 Registration is by invitation only. Please ask Easy Peasy English on WhatsApp for the registration link.</div>'
			. ( $wa ? '<p><a class="epe-btn epe-btn-wa" target="_blank" rel="noopener" href="https://wa.me/' . esc_attr( $wa ) . '">💬 WhatsApp Easy Peasy English</a></p>' : '' )
			. '<p>Already registered? <a href="' . esc_url( epe_login_url() ) . '">Log in here</a>.</p>' );
	}
	if ( $open && ! $fkey ) $fkey = epe_form_key(); // admin preview
	$inv  = $open ? null : epe_get_invite_by_code( $code );
	if ( ! $open && ( ! $inv || 'active' !== epe_invite_state( $inv ) ) ) {
		$why = ! $inv ? 'This registration link is not valid.' : array(
			'used'      => 'This registration link has already been used.',
			'expired'   => 'This registration link has expired.',
			'cancelled' => 'This registration link has been cancelled.',
		)[ epe_invite_state( $inv ) ];
		return $wrap( '<h2>Portal Registration</h2><div class="epe-notice epe-notice-warn">' . esc_html( $why ) . '</div>'
			. '<p>Already registered? <a href="' . esc_url( epe_login_url() ) . '">Log in here</a>.</p>' );
	}
	$kind = $inv ? $inv->kind : 'family';

	$err = null; $old = array();
	if ( isset( $_GET['err'] ) ) {
		$key = 'epe_reg_err_' . preg_replace( '/[^A-Za-z0-9]/', '', wp_unslash( $_GET['err'] ) );
		$e   = get_transient( $key );
		delete_transient( $key );
		if ( $e ) { $err = $e['msg']; $old = $e['old']; }
	}
	$o = function ( $k ) use ( $old ) { return isset( $old[ $k ] ) ? $old[ $k ] : ''; };

	$user      = wp_get_current_user();
	$as_parent = is_user_logged_in() && epe_is_parent( $user->ID ) && 'family' === $kind;
	$as_admin  = is_user_logged_in() && epe_is_admin( $user->ID );
	if ( is_user_logged_in() && ! $as_parent && ! $as_admin ) {
		return $wrap( '<h2>Portal Registration</h2><div class="epe-notice epe-notice-warn">You are logged in as ' . esc_html( $user->display_name ) . '. Please <a href="' . esc_url( wp_logout_url( epe_register_url( array_filter( array( 'code' => $code ) ) ) ) ) . '">log out</a> and open the form again.</div>' );
	}
	$sel = function ( $name, $opts, $cur, $extra = 'required' ) {
		$x = '<select name="' . esc_attr( $name ) . '" ' . $extra . '><option value="">Choose…</option>';
		foreach ( $opts as $v => $l ) $x .= '<option value="' . esc_attr( $v ) . '"' . selected( (string) $cur, (string) $v, false ) . '>' . esc_html( $l ) . '</option>';
		return $x . '</select>';
	};

	$h  = '<h2>Portal Registration</h2>';
	$h .= $inv ? '<p>Level: <strong>' . esc_html( epe_level_label( $inv->level ) ) . '</strong>' . ( $inv->group_id ? ' · Class: <strong>' . esc_html( epe_group_label( epe_get_group( $inv->group_id ) ) ) . '</strong>' : '' ) . '</p>'
		: '<p class="epe-muted">Please fill this form <strong>after paying the fee</strong>. One form for all your children. Your login ID and password come to your email straight away.</p>';
	$h .= $err ? '<div class="epe-notice epe-notice-error">' . esc_html( $err ) . '</div>' : '';
	$h .= $as_admin ? '<div class="epe-notice epe-notice-warn">✍️ <strong>Admin:</strong> you are filling this form for ' . ( $inv ? '<strong>' . esc_html( $inv->label ) . '</strong>' : 'a family' ) . '. The login ID and password are made automatically. You will not be logged out.</div>' : '';
	$h .= '<form class="epe-form epe-regform" method="post" enctype="multipart/form-data" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" onsubmit="var b=this.querySelector(\'button[type=submit]\');b.disabled=true;b.textContent=\'Please wait…\';">';
	$h .= '<input type="hidden" name="action" value="epe_register"><input type="hidden" name="code" value="' . esc_attr( $code ) . '">' . ( $open ? '<input type="hidden" name="form" value="' . esc_attr( $fkey ) . '">' : '' ) . wp_nonce_field( 'epe_register_' . $code, '_wpnonce', false, false );
	$h .= '<div style="position:absolute;left:-9999px" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></div>';
	$mreq = $as_admin ? '' : 'required ';

	if ( 'adult' === $kind ) {
		$h .= '<h4>🧑 Student details</h4><div class="epe-grid2">';
		$h .= epe_field( 'Full name', epe_input( 'adult_name', $o( 'adult_name' ), 'text', 'required' ) );
		$h .= epe_field( 'Age', epe_input( 'adult_age', $o( 'adult_age' ), 'number', 'min="12" max="99"' ) );
		$h .= epe_field( 'Job / study (optional)', epe_input( 'adult_job', $o( 'adult_job' ), 'text', 'placeholder="e.g. student, teacher, business"' ) );
		$h .= epe_field( 'City', epe_input( 'city', $o( 'city' ), 'text' ) );
		$h .= epe_field( 'WhatsApp number', epe_input( 'phone', $o( 'phone' ) ? $o( 'phone' ) : ( $as_admin && $inv ? $inv->phone : '' ), 'tel', 'required placeholder="03xx xxxxxxx"' ) );
		$h .= epe_field( 'Email' . ( $as_admin ? ' (optional)' : '' ), epe_input( 'email', $o( 'email' ), 'email', $mreq . 'placeholder="name@gmail.com"' ), '📧 The login ID and password are sent to this email.' );
		$h .= '</div>';
	} else {
		if ( $as_parent ) {
			$h .= '<p class="epe-muted">You are logged in as <strong>' . esc_html( $user->display_name ) . '</strong>. The children will be added to your parent account.</p>';
			$h .= epe_field( 'Parent WhatsApp number', epe_input( 'phone', get_user_meta( $user->ID, 'epe_phone', true ), 'tel' ) );
		} else {
			$h .= '<h4>👨‍👩‍👧 Parent / guardian</h4><div class="epe-grid2">';
			$h .= epe_field( 'Parent / guardian name', epe_input( 'parent_name', $o( 'parent_name' ), 'text', 'required' ) );
			$h .= epe_field( 'Parent WhatsApp number', epe_input( 'phone', $o( 'phone' ) ? $o( 'phone' ) : ( $as_admin && $inv ? $inv->phone : '' ), 'tel', 'required placeholder="03xx xxxxxxx"' ) );
			$h .= epe_field( 'Email' . ( $as_admin ? ' (optional)' : '' ), epe_input( 'email', $o( 'email' ), 'email', $mreq . 'placeholder="name@gmail.com"' ), '📧 The login ID and password are sent to this email.' );
			$h .= '</div>';
		}
		$max   = $inv ? max( 1, min( 10, (int) $inv->children ) ) : 10;
		$names = (array) $o( 'child_names' ); $phones = (array) $o( 'child_phones' ); $klv = (array) $o( 'child_levels' ); $kgr = (array) $o( 'child_groups' );
		$shown = 1;
		for ( $i = 0; $i < $max; $i++ ) if ( ! empty( $names[ $i ] ) || ! empty( $phones[ $i ] ) ) $shown = $i + 1;
		$h .= '<h4>🧒 Children</h4>';
		for ( $i = 0; $i < $max; $i++ ) {
			$h .= '<div class="epe-kid"' . ( $i >= $shown ? ' hidden' : '' ) . '><p class="epe-kid-title"><strong>Child ' . ( $i + 1 ) . '</strong>'
				. ( $i ? ' <button type="button" class="epe-btn epe-btn-small epe-btn-light epe-kid-x" onclick="var b=this.closest(\'.epe-kid\');b.querySelectorAll(\'input,select\').forEach(function(x){x.value=\'\'});b.hidden=true;this.form.querySelector(\'.epe-addkid\').hidden=false;">✕ Remove</button>' : '' ) . '</p><div class="epe-grid2">';
			$h .= epe_field( 'Child ' . ( $i + 1 ) . ' name', epe_input( 'child_names[]', isset( $names[ $i ] ) ? $names[ $i ] : '', 'text', $i ? '' : 'required' ) );
			$h .= epe_field( 'Child ' . ( $i + 1 ) . ' WhatsApp (optional)', epe_input( 'child_phones[]', isset( $phones[ $i ] ) ? $phones[ $i ] : '', 'tel', 'placeholder="03xx xxxxxxx"' ) );
			if ( $open ) $h .= epe_child_class_fields( $i + 1, isset( $klv[ $i ] ) ? $klv[ $i ] : '', isset( $kgr[ $i ] ) ? $kgr[ $i ] : '', ! $i );
			$h .= '</div></div>';
		}
		if ( $max > 1 ) $h .= '<p><button type="button" class="epe-btn epe-btn-light epe-addkid"' . ( $shown >= $max ? ' hidden' : '' ) . ' onclick="var k=this.form.querySelector(\'.epe-kid[hidden]\');if(k){k.hidden=false;k.querySelector(\'input\').focus();}if(!this.form.querySelector(\'.epe-kid[hidden]\'))this.hidden=true;">+ Add another child</button> <small class="epe-muted">(up to ' . $max . ')</small></p>';
	}

	if ( $open ) {
		$months = array( 1 => '1 month', 2 => '2 months', 3 => '3 months' );
		$h .= '<h4>💳 Fee payment</h4><div class="epe-grid2">';
		$h .= epe_field( 'Payment mode', $sel( 'pay_mode', epe_pay_modes(), $o( 'pay_mode' ) ) );
		$h .= epe_field( 'Bank / app name', epe_input( 'pay_bank', $o( 'pay_bank' ), 'text', 'placeholder="e.g. Meezan Bank, HBL, Easypaisa"' ) );
		$h .= epe_field( 'Account holder name (who paid the fee)', epe_input( 'pay_holder', $o( 'pay_holder' ), 'text', 'required' ) );
		$h .= epe_field( 'Fee paid for', $sel( 'months', $months, $o( 'months' ) ) );
		$h .= epe_field( 'Starting date', epe_input( 'start', $o( 'start' ) ? $o( 'start' ) : epe_today(), 'date', 'required' ) );
		$h .= '</div>' . epe_fee_picker( $err );
	}
	$h .= '<p class="epe-muted">🔐 You do not need to make a username or password. We make them for you and ' . ( $as_admin ? 'show them to you' : 'send them to your email' ) . ' right away' . ( 'family' === $kind ? ' (one password for the whole family)' : '' ) . '.</p>';
	$h .= '<button type="submit" class="epe-btn epe-btn-big">' . ( $as_admin ? 'Create the accounts' : 'Register' ) . '</button></form>';
	if ( $open && 'family' === $kind ) $h .= epe_child_class_js();
	$h .= '<p class="epe-muted">Already registered? <a href="' . esc_url( epe_login_url() ) . '">Log in here</a>.</p>';
	return $wrap( $h );
} );


/* ---------- Admin: check the fee and open the lessons ---------- */

function epe_signups_card() {
	$ids = epe_signups_pending();
	if ( ! $ids ) return '';
	$groups = array();
	foreach ( epe_get_groups() as $g ) if ( 'active' === $g->status ) $groups[ $g->id ] = epe_group_label( $g ) . ' (' . epe_level_label( $g->level ) . ')';
	$h = '<p class="epe-muted">Families who filled the registration form. Their accounts are already open. The fee screenshot or PDF is here for your record (if they sent one) — each child is already in the class the family chose. Change a level, class or date here if it is wrong, then tap <strong>Save</strong>. If all is right, tap <strong>Done</strong>.</p>';
	foreach ( $ids as $pid ) {
		$u  = get_userdata( $pid );
		$sg = get_user_meta( $pid, 'epe_signup', true );
		if ( ! $u || ! is_array( $sg ) ) continue;
		$kids  = array_filter( array_map( 'get_userdata', (array) $sg['kids'] ) );
		$kl    = array();
		foreach ( $kids as $k ) { $kp = get_user_meta( $k->ID, 'epe_phone', true ); $kl[] = esc_html( $k->display_name ) . ' <small>(' . esc_html( $k->user_login ) . ( $kp && $kp !== get_user_meta( $pid, 'epe_phone', true ) ? ' · 📱 ' . esc_html( $kp ) : '' ) . ')</small>'; }
		$phone = get_user_meta( $pid, 'epe_phone', true );
		$url   = epe_file_url( 'fee', $pid );
		$img   = empty( $sg['file'] ) ? '<div class="epe-nofee">No Fee Proof Yet<small>Please ask for it on WhatsApp</small></div>' : ( preg_match( '/\.pdf$/i', $sg['file'] ) ? '<a class="epe-btn epe-btn-small epe-btn-light" target="_blank" href="' . esc_url( $url ) . '">📄 Open fee PDF</a>'
			: '<a target="_blank" href="' . esc_url( $url ) . '" title="Open full size"><img class="epe-feeshot" src="' . esc_url( $url ) . '" alt="Fee screenshot"></a>' );
		$info  = '<p><strong>' . esc_html( $u->display_name ) . '</strong> · 📱 ' . esc_html( $phone ) . ( $u->user_email ? ' · ' . esc_html( $u->user_email ) : '' ) . ' · ' . esc_html( epe_fmt_date( $sg['time'] ) ) . '</p>'
			. '<p>🧒 ' . ( $kl ? implode( ', ', $kl ) : '—' ) . '</p>'
			. '<p>💳 ' . esc_html( $sg['mode'] . ( $sg['bank'] ? ' · ' . $sg['bank'] : '' ) ) . ' · paid by <strong>' . esc_html( $sg['holder'] ) . '</strong> · <strong>' . (int) $sg['months'] . ' month' . ( $sg['months'] > 1 ? 's' : '' ) . '</strong></p>'
			. ( isset( $sg['email'] ) && 'sent' !== $sg['email'] ? '<p class="epe-warn">⚠️ The login email was not delivered — send the login on WhatsApp after approving.</p>' : '' );
		$f  = epe_form( 'epe_signup_ok' ) . '<input type="hidden" name="parent" value="' . (int) $pid . '"><div class="epe-grid2">';
		foreach ( $kids as $k ) {
			$kl2 = (string) get_user_meta( $k->ID, 'epe_level', true );
			$kg2 = epe_student_group_ids( $k->ID );
			$kg2 = $kg2 ? (int) reset( $kg2 ) : 0;
			$f  .= epe_field( $k->display_name . ': level', epe_select( 'kid_level[' . (int) $k->ID . ']', epe_level_options(), $kl2, 'Choose level' ) );
			$f  .= epe_field( $k->display_name . ': group (class time)', epe_select( 'kid_group[' . (int) $k->ID . ']', $kg2 && ! isset( $groups[ $kg2 ] ) ? $groups + array( $kg2 => epe_group_label( epe_get_group( $kg2 ) ) ) : $groups, $kg2 ? $kg2 : '', 'No group yet' ) . '<input type="hidden" name="kid_was[' . (int) $k->ID . ']" value="' . $kg2 . '">' );
		}
		$f .= epe_field( 'Access start', epe_input( 'start', min( $sg['start'], epe_today() ), 'date' ), 'The account is open from this day. Fee starts ' . epe_fmt_date( $sg['start'] ) . '.' );
		$f .= epe_field( 'Access until', epe_input( 'expiry', $sg['expiry'], 'date' ) );
		$f .= '</div><button class="epe-btn">💾 Save</button></form> ';
		$f .= epe_button_form( 'epe_signup_seen', array( 'parent' => $pid ), 'Done', '', 'epe-btn epe-btn-small epe-btn-light' )
			. ( $phone ? ' <a class="epe-btn epe-btn-small epe-btn-light" target="_blank" rel="noopener" href="https://wa.me/' . esc_attr( epe_wa_number( $phone ) ) . '">💬 Chat</a>' : '' );
		$h .= '<div class="epe-signup">' . '<div class="epe-signup-shot">' . $img . '</div><div>' . $info . $f . '</div></div>';
	}
	return epe_card( '🎉 New registrations (' . count( $ids ) . ')', $h );
}

function epe_signup_remove( $pid ) {
	update_option( 'epe_signups', array_values( array_diff( epe_signups_pending(), array( (int) $pid ) ) ), false );
}

epe_handler( 'epe_signup_ok', 'admin', function () {
	$pid = (int) epe_post( 'parent' );
	$sg  = get_user_meta( $pid, 'epe_signup', true );
	if ( ! is_array( $sg ) ) epe_fail( 'This registration was not found.' );
	global $wpdb;
	$levels = (array) epe_post( 'kid_level', array() );
	$gids   = (array) epe_post( 'kid_group', array() );
	$was    = (array) epe_post( 'kid_was', array() );
	$start  = epe_clean_date( epe_post( 'start' ) );
	$expiry = epe_clean_date( epe_post( 'expiry' ) );
	$names  = array();
	foreach ( (array) $sg['kids'] as $sid ) {
		if ( ! epe_is_student( $sid ) ) continue;
		$level = isset( $levels[ $sid ] ) ? epe_valid_level( sanitize_text_field( $levels[ $sid ] ) ) : '';
		$gid   = isset( $gids[ $sid ] ) ? (int) $gids[ $sid ] : 0;
		$old   = isset( $was[ $sid ] ) ? (int) $was[ $sid ] : 0;
		if ( $level ) update_user_meta( $sid, 'epe_level', $level );
		if ( $start ) update_user_meta( $sid, 'epe_start', $start );
		if ( $expiry ) update_user_meta( $sid, 'epe_expiry', $expiry );
		if ( $gid !== $old ) { // only when it was changed here: a teacher may have moved the child in the meantime
			if ( $gid && epe_get_group( $gid ) ) epe_add_to_group( $gid, $sid );
			if ( $old ) $wpdb->delete( epe_table( 'group_students' ), array( 'group_id' => $old, 'student_id' => (int) $sid ) );
		}
		$names[] = get_userdata( $sid )->display_name;
	}
	$sg['status'] = 'seen';
	update_user_meta( $pid, 'epe_signup', $sg );
	epe_signup_remove( $pid );
	epe_done( 'Saved for ' . esc_html( implode( ', ', $names ) ) . '.' );
} );

epe_handler( 'epe_signup_seen', 'admin', function () {
	$pid = (int) epe_post( 'parent' );
	$sg  = get_user_meta( $pid, 'epe_signup', true );
	if ( is_array( $sg ) ) { $sg['status'] = 'seen'; update_user_meta( $pid, 'epe_signup', $sg ); }
	epe_signup_remove( $pid );
	epe_done( 'Removed from the list. A fee screenshot or PDF stays on the student page.' );
} );

epe_handler( 'epe_form_key_new', 'admin', function () {
	epe_form_key( true );
	epe_done( 'New registration form link made. The old link does not work any more.' );
} );
