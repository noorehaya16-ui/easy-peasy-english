<?php
/**
 * Updates from the site's own Media Library.
 *
 * Upload a zip named "<plugin-folder>-v1.2.3.zip" (for example easy-peasy-wordpower-v0.2.0.zip)
 * to Media as an administrator. WordPress then shows "Update now" for the plugin on the Plugins page,
 * and with "Enable auto-updates" switched on it installs it by itself.
 * Only zips uploaded by an administrator count, and only a higher version than the one installed.
 * The same class is in every Easy Peasy plugin; the first one loaded is used by all.
 */
if ( ! defined( 'ABSPATH' ) ) exit;

if ( ! class_exists( 'EPE_Media_Updater' ) ) {
	class EPE_Media_Updater {
		private $file; private $slug; private $version; private $base;

		public function __construct( $file, $slug, $version ) {
			$this->file = $file; $this->slug = $slug; $this->version = $version;
			$this->base = plugin_basename( $file );
			add_filter( 'pre_set_site_transient_update_plugins', array( $this, 'check' ) );
			add_filter( 'plugins_api', array( $this, 'info' ), 20, 3 );
			add_action( 'add_attachment', array( $this, 'uploaded' ) );
		}

		/** Newest admin-uploaded zip for this plugin: array( version, url ) or null. */
		public function latest() {
			$found = get_posts( array(
				'post_type' => 'attachment', 'post_status' => 'inherit', 'posts_per_page' => 60,
				'post_mime_type' => array( 'application/zip', 'application/x-zip-compressed', 'application/x-zip', 'application/octet-stream' ),
				'orderby' => 'date', 'order' => 'DESC', 'suppress_filters' => true,
			) );
			$best = null;
			foreach ( $found as $a ) {
				$name = basename( (string) get_attached_file( $a->ID ) );
				if ( ! preg_match( '/^' . preg_quote( $this->slug, '/' ) . '-v(\d+\.\d+\.\d+)(?:-\d+)?\.zip$/', $name, $m ) ) continue;
				if ( ! user_can( (int) $a->post_author, 'manage_options' ) ) continue;
				if ( ! $best || version_compare( $m[1], $best[0], '>' ) ) $best = array( $m[1], wp_get_attachment_url( $a->ID ) );
			}
			return $best;
		}

		public function check( $t ) {
			if ( ! is_object( $t ) ) $t = new stdClass();
			$l = $this->latest();
			$item = (object) array( 'id' => $this->base, 'slug' => $this->slug, 'plugin' => $this->base, 'new_version' => $this->version, 'url' => home_url( '/' ), 'package' => '' );
			if ( $l && version_compare( $l[0], $this->version, '>' ) ) {
				$item->new_version = $l[0]; $item->package = $l[1];
				if ( ! isset( $t->response ) ) $t->response = array();
				$t->response[ $this->base ] = $item;
				if ( isset( $t->no_update[ $this->base ] ) ) unset( $t->no_update[ $this->base ] );
			} else {
				if ( ! isset( $t->no_update ) ) $t->no_update = array();
				$t->no_update[ $this->base ] = $item; // lets "Enable auto-updates" show for this plugin
				if ( isset( $t->response[ $this->base ] ) ) unset( $t->response[ $this->base ] );
			}
			return $t;
		}

		public function info( $res, $action, $args ) {
			if ( 'plugin_information' !== $action || ( $args->slug ?? '' ) !== $this->slug ) return $res;
			$l = $this->latest();
			$d = get_plugin_data( $this->file, false, false );
			return (object) array(
				'name' => $d['Name'], 'slug' => $this->slug, 'version' => $l ? $l[0] : $this->version, 'author' => $d['Author'],
				'homepage' => home_url( '/' ), 'download_link' => $l ? $l[1] : '',
				'sections' => array( 'description' => esc_html( $d['Description'] ) ),
			);
		}

		/** A new zip for this plugin was uploaded: check again now, not in 12 hours. */
		public function uploaded( $id ) {
			if ( 0 === strpos( basename( (string) get_attached_file( $id ) ), $this->slug . '-v' ) ) delete_site_transient( 'update_plugins' );
		}
	}
}
