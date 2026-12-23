<?php
/** Private or public planner, and the "Planner" item in the website menu. Private: only the site owner (administrator) sees it. */
if ( ! defined( 'ABSPATH' ) ) exit;

function epp_public() { return ! empty( epp_settings()['public'] ); }
function epp_can_see() { return epp_public() || current_user_can( 'manage_options' ); }
function epp_private_key() { return hash_hmac( 'sha256', 'epp-private', wp_salt( 'auth' ) ); }

/** Keep a response out of LiteSpeed and other page caches. */
function epp_no_cache() {
	if ( ! defined( 'DONOTCACHEPAGE' ) ) define( 'DONOTCACHEPAGE', true );
	do_action( 'litespeed_control_set_nocache', 'easy peasy planner' );
}

/** The owner's own code: opens everything for the administrator, made once. */
function epp_owner_code() {
	$codes = epp_codes(); $c = (string) get_option( 'epp_owner_code', '' );
	if ( $c && isset( $codes[ $c ] ) ) return empty( $codes[ $c ]['revoked'] ) ? $c : '';
	$c = epp_make_code(); $codes = epp_codes();
	$codes[ $c ] = array( 'type' => 'both', 'note' => 'Owner (Do Not Share)', 'created' => gmdate( 'Y-m-d' ), 'expires' => '', 'uses' => 0, 'max' => 10, 'devices' => array() );
	update_option( 'epp_codes', $codes, false ); update_option( 'epp_owner_code', $c, false );
	return $c;
}

/** Planner data: never cached for another visitor, and closed to the public while the planner is private. */
add_filter( 'rest_pre_dispatch', function ( $res, $server, $req ) {
	if ( 0 !== strpos( $req->get_route(), '/epp/v1' ) ) return $res;
	epp_no_cache();
	if ( null !== $res || epp_can_see() || hash_equals( epp_private_key(), (string) $req->get_header( 'x-epp-key' ) ) ) return $res;
	return new WP_Error( 'epp_private', 'The planner is not open yet.', array( 'status' => 403 ) );
}, 10, 3 );
add_filter( 'rest_post_dispatch', function ( $res, $server, $req ) {
	if ( $res instanceof WP_REST_Response && 0 === strpos( $req->get_route(), '/epp/v1' ) ) $res->header( 'Cache-Control', 'no-store, private' );
	return $res;
}, 10, 3 );

/** Turn the planner private or public: only the plugin's own two pages change. */
function epp_set_public( $on ) {
	$s = epp_settings(); $s['public'] = $on ? 1 : 0; update_option( 'epp_settings', $s );
	foreach ( array( 'adults_page', 'kids_page' ) as $k ) if ( $s[ $k ] && 'page' === get_post_type( $s[ $k ] ) ) wp_update_post( array( 'ID' => $s[ $k ], 'post_status' => $on ? 'publish' : 'private' ) );
	do_action( 'litespeed_purge_all' );
}
add_filter( 'private_title_format', function ( $f, $post ) { $s = epp_settings(); return $post && in_array( (int) $post->ID, array( (int) $s['adults_page'], (int) $s['kids_page'] ), true ) ? '%s' : $f; }, 10, 2 );

function epp_menu_links() {
	$s = epp_settings(); $o = array();
	foreach ( array( 'adults' => 'Adults Planner', 'kids' => 'Kids Planner' ) as $t => $n ) { $p = (int) $s[ $t . '_page' ]; if ( $p && in_array( get_post_status( $p ), array( 'publish', 'private' ), true ) ) $o[] = array( $n, get_permalink( $p ) ); }
	return $o;
}

/** Website menu: added while the page loads (not saved in the menu), so while private it is never sent to visitors, even with page caching. */
add_action( 'wp_footer', function () {
	if ( ! epp_can_see() ) return; $l = epp_menu_links(); if ( ! $l ) return;
	echo '<script data-no-optimize="1" data-no-defer="1">(function(L){document.querySelectorAll("ul.elementor-nav-menu").forEach(function(ul){'
		. 'if(ul.querySelector(".epp-menu"))return;var tab=!!ul.closest("[aria-hidden=true]");'
		. 'function a(t,u,c){var e=document.createElement("a");e.href=u;e.textContent=t;e.className=c;if(tab)e.tabIndex=-1;return e;}'
		. 'var li=document.createElement("li");li.className="menu-item menu-item-has-children epp-menu";li.appendChild(a("Planner",L[0][1],"elementor-item"));'
		. 'var s=document.createElement("ul");s.className="sub-menu elementor-nav-menu--dropdown";L.forEach(function(x){var i=document.createElement("li");i.className="menu-item";i.appendChild(a(x[0],x[1],"elementor-sub-item"));s.appendChild(i);});li.appendChild(s);'
		. 'var after=null;Array.prototype.forEach.call(ul.children,function(c){var k=c.querySelector(":scope>a");if(k&&/\/wordpower\//.test(k.href))after=c;});'
		. 'if(after)after.after(li);else ul.appendChild(li);});})(' . wp_json_encode( $l ) . ');</script>' . "\n";
}, 1 );

/** Black admin bar at the top: owner only. */
add_action( 'admin_bar_menu', function ( $bar ) {
	if ( ! current_user_can( 'manage_options' ) ) return; $l = epp_menu_links(); if ( ! $l ) return;
	$bar->add_node( array( 'id' => 'epp', 'title' => epp_public() ? 'Planner' : 'Planner (Private)', 'href' => admin_url( 'admin.php?page=epp' ) ) );
	foreach ( $l as $i => $x ) $bar->add_node( array( 'id' => 'epp-' . $i, 'parent' => 'epp', 'title' => $x[0], 'href' => $x[1] ) );
}, 90 );

/** Admin card: who can see the planner. */
add_action( 'admin_init', function () {
	if ( ! current_user_can( 'manage_options' ) || empty( $_POST['epp_vis'] ) ) return;
	check_admin_referer( 'epp_vis' ); epp_set_public( 'public' === $_POST['epp_vis'] );
	wp_safe_redirect( admin_url( 'admin.php?page=epp' ) ); exit;
} );
function epp_vis_card() {
	$on = epp_public();
	echo '<div class="card" style="max-width:900px"><h2>Who Can See The Planner</h2><p><strong>' . ( $on ? 'Public: Everyone Can See It' : 'Private: Only You Can See It' ) . '</strong></p><p>' . ( $on ? 'The planner pages and the "Planner" menu item are open to every visitor.' : 'Visitors do not see the "Planner" menu item and cannot open the pages. You see both while you are logged in.' ) . '</p><p>';
	foreach ( epp_menu_links() as $x ) echo '<a class="button" href="' . esc_url( $x[1] ) . '" target="_blank">Open ' . esc_html( $x[0] ) . '</a> ';
	echo '</p><form method="post" onsubmit="return confirm(\'' . ( $on ? 'Hide the planner from visitors?' : 'Open the planner to every visitor?' ) . '\')">'; wp_nonce_field( 'epp_vis' );
	echo '<input type="hidden" name="epp_vis" value="' . ( $on ? 'private' : 'public' ) . '"><button class="button button-primary">' . ( $on ? 'Make It Private' : 'Open It For Everyone' ) . '</button></form></div>';
}
