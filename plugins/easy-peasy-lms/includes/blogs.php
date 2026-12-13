<?php
/**
 * Free blog listing (no Elementor Pro needed).
 *   [epe_blogs]                    all English blogs (everything except the "urdu" category)
 *   [epe_blogs category="urdu"]    only Urdu blogs (shown right-to-left in Jameel Noori Nastaleeq)
 * Options: per_page="9" exclude="urdu" category="slug,slug"
 */
if ( ! defined( 'ABSPATH' ) ) exit;

function epe_blogs_css() {
	$url  = function_exists( 'epe_urdu_font_url' ) ? epe_urdu_font_url() : '';
	$face = "@font-face{font-family:'EPE Blog Urdu';src:local('Jameel Noori Nastaleeq')" . ( $url ? ",url('" . esc_url_raw( $url ) . "')" : '' ) . ";font-display:swap;unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF}";
	return $face . '
.epb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:28px;margin:10px 0 30px}
@media(max-width:640px){.epb-grid{gap:20px}}
.epb-card{display:flex;flex-direction:column;background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 10px 30px rgba(76,29,149,.10);border:1px solid #efe8fb;transition:transform .2s,box-shadow .2s}
.epb-card:hover{transform:translateY(-4px);box-shadow:0 16px 40px rgba(76,29,149,.18)}
.epb-img{display:block;aspect-ratio:16/9;background:linear-gradient(135deg,#6c2bd9,#ec4899);overflow:hidden}
.epb-img img{width:100%!important;height:100%!important;object-fit:cover;display:block;transition:transform .4s;max-width:none!important;border-radius:0!important}
.epb-card:hover .epb-img img{transform:scale(1.05)}
.epb-noimg{display:grid;place-items:center;height:100%;color:#fff;font-size:48px}
.epb-body{display:flex;flex-direction:column;gap:10px;padding:20px 22px 22px;flex:1}
.epb-meta{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:13px;color:#6b6480}
.epb-cat{background:#f3ecff;color:#6c2bd9;border-radius:999px;padding:3px 10px;font-weight:600;font-size:12px}
.epb-title{margin:0!important;font-size:20px!important;line-height:1.35!important;font-weight:700!important}
.epb-title a{color:#1f1534!important;text-decoration:none!important}
.epb-title a:hover{color:#6c2bd9!important}
.epb-excerpt{margin:0!important;color:#4b4560;font-size:15px;line-height:1.6}
.epb-more{margin-top:auto;align-self:flex-start;display:inline-block;background:linear-gradient(120deg,#6c2bd9,#ec4899);color:#fff!important;text-decoration:none!important;border-radius:999px;padding:9px 18px;font-weight:700;font-size:14px}
.epb-more:hover{filter:brightness(1.08)}
.epb-rtl .epb-body{direction:rtl;text-align:right}
.epb-rtl .epb-title,.epb-rtl .epb-title a,.epb-rtl .epb-excerpt,.epb-rtl .epb-more{font-family:"EPE Blog Urdu","Jameel Noori Nastaleeq","Plus Jakarta Sans",sans-serif!important;letter-spacing:0!important}
.epb-rtl .epb-title{font-size:24px!important;line-height:1.9!important;font-weight:400!important}
.epb-rtl .epb-excerpt{font-size:18px;line-height:2}
.epb-rtl .epb-more{align-self:flex-start;font-weight:400;font-size:17px;padding:6px 18px 10px}
.epb-pages{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0 30px}
.epb-pages a,.epb-pages span{min-width:42px;text-align:center;padding:9px 14px;border-radius:999px;border:1px solid #e9e3f5;color:#6c2bd9;text-decoration:none;font-weight:700;background:#fff}
.epb-pages .current{background:#6c2bd9;color:#fff;border-color:#6c2bd9}
.epb-empty{text-align:center;color:#6b6480;padding:30px}
@media (max-width:767px){.epb-card.epb-rtl .epb-title{font-size:21px!important;line-height:1.75!important}.epb-card.epb-rtl .epb-excerpt{font-size:17px!important;line-height:1.9!important}}
';
}

add_shortcode( 'epe_blogs', function ( $atts ) {
	$a = shortcode_atts( array( 'category' => '', 'exclude' => '', 'per_page' => 9 ), $atts, 'epe_blogs' );
	$cats = array_filter( array_map( 'sanitize_title', explode( ',', (string) $a['category'] ) ) );
	$excl = array_filter( array_map( 'sanitize_title', explode( ',', (string) $a['exclude'] ) ) );
	if ( ! $cats && ! $excl && '' === $a['exclude'] ) $excl = array( 'urdu' ); // default: English blogs
	$page = max( 1, isset( $_GET['bp'] ) ? (int) $_GET['bp'] : 1 );
	$args = array(
		'post_type'           => 'post',
		'post_status'         => 'publish',
		'posts_per_page'      => max( 1, min( 48, (int) $a['per_page'] ) ),
		'paged'               => $page,
		'ignore_sticky_posts' => true,
		'no_found_rows'       => false,
	);
	$tax = array();
	if ( $cats ) $tax[] = array( 'taxonomy' => 'category', 'field' => 'slug', 'terms' => $cats );
	if ( $excl ) $tax[] = array( 'taxonomy' => 'category', 'field' => 'slug', 'terms' => $excl, 'operator' => 'NOT IN' );
	if ( $tax ) $args['tax_query'] = $tax;
	$q = new WP_Query( $args );

	$h = '<style>' . epe_blogs_css() . '</style>';
	if ( ! $q->have_posts() ) return $h . '<p class="epb-empty">No blogs yet.</p>';
	$h .= '<div class="epb-grid">';
	while ( $q->have_posts() ) {
		$q->the_post();
		$id    = get_the_ID();
		$title = get_the_title();
		$text  = wp_strip_all_tags( has_excerpt() ? get_the_excerpt() : strip_shortcodes( get_post_field( 'post_content', $id ) ) );
		$urdu  = preg_match_all( '/[\x{0600}-\x{06FF}]/u', $title . ' ' . mb_substr( $text, 0, 200 ) ) > 10;
		$words = $urdu ? 26 : 22;
		$ex    = wp_trim_words( $text, $words, '…' );
		$cat   = get_the_category( $id );
		$link  = get_permalink();
		$img   = has_post_thumbnail() ? get_the_post_thumbnail( $id, 'medium_large', array( 'loading' => 'lazy', 'alt' => esc_attr( $title ) ) ) : '<span class="epb-noimg">📖</span>';
		$h .= '<article class="epb-card' . ( $urdu ? ' epb-rtl' : '' ) . '">'
			. '<a class="epb-img" href="' . esc_url( $link ) . '" aria-hidden="true" tabindex="-1">' . $img . '</a>'
			. '<div class="epb-body"><div class="epb-meta">' . ( $cat ? '<span class="epb-cat">' . esc_html( $cat[0]->name ) . '</span>' : '' ) . '<span>' . esc_html( get_the_date() ) . '</span></div>'
			. '<h3 class="epb-title"><a href="' . esc_url( $link ) . '">' . esc_html( $title ) . '</a></h3>'
			. '<p class="epb-excerpt">' . esc_html( $ex ) . '</p>'
			. '<a class="epb-more" href="' . esc_url( $link ) . '">' . ( $urdu ? 'مزید پڑھیں ←' : 'Read more →' ) . '</a></div></article>';
	}
	$h .= '</div>';
	if ( $q->max_num_pages > 1 ) {
		$h .= '<nav class="epb-pages">' . paginate_links( array(
			'base'      => esc_url_raw( add_query_arg( 'bp', '%#%' ) ),
			'format'    => '',
			'current'   => $page,
			'total'     => $q->max_num_pages,
			'prev_text' => '←',
			'next_text' => '→',
		) ) . '</nav>';
	}
	wp_reset_postdata();
	return $h;
} );

/* Mobile fix: the "Urdu Blogs" page (2817) hero heading has a -70px desktop margin that pushed it off-screen on phones. */
add_action( 'wp_head', function () {
	if ( ! is_page( 2817 ) ) return;
	echo '<style id="epe-mobile-fix">@media (max-width:767px){'
		. '.elementor-2817 .elementor-element.elementor-element-ed614f2>.elementor-widget-container{margin-left:0!important}'
		. '.elementor-2817 .elementor-element.elementor-element-ed614f2 .elementor-heading-title{line-height:1.1!important;text-align:left!important}'
		. "}</style>\n";
}, 99 );
