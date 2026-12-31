<?php
/**
 * The planner opens like an app: no site header, footer or chat button over it.
 * wp_head() and wp_footer() are left out on purpose. The website's theme, Elementor and extra CSS restyle every button,
 * input and font, and that broke the planner's look. Only the planner's own files are printed here.
 */
if ( ! defined( 'ABSPATH' ) ) exit;
the_post();
$epp_body = post_password_required() ? get_the_password_form() : do_shortcode( '[easy_peasy_planner type="' . epp_page_type( get_post() ) . '"]' );
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title><?php echo esc_html( wp_get_document_title() ); ?></title>
<?php if ( function_exists( 'wp_robots' ) ) wp_robots(); rel_canonical(); wp_site_icon(); epp_head_tags(); wp_print_styles( array( 'epp', 'epp-glass', 'epp-light', 'epp-dash', 'epp-paper' ) ); ?>
<style>html{margin:0;-webkit-text-size-adjust:100%}body.epp-app-page{margin:0;padding:0;background:#ffeaf2;font-size:16px;line-height:1.5}.epp-app-page .epp-glass{min-height:100vh;min-height:100dvh;padding-bottom:12px;box-sizing:border-box}</style>
</head>
<body class="epp-app-page">
<?php echo $epp_body; wp_print_scripts( array( 'epp-chars', 'epp-options', 'epp' ) ); ?>
</body>
</html>
