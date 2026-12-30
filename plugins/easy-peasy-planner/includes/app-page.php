<?php
/** The planner opens like an app: no site header, footer or chat button over it. The way back to the website is inside the planner. */
if ( ! defined( 'ABSPATH' ) ) exit;
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<?php wp_head(); ?>
<style>html{margin-top:0}body.epp-app-page{margin:0;padding:0;background:#ffeaf2}.epp-app-page .epp-glass{min-height:100vh;min-height:100dvh;padding-bottom:12px;box-sizing:border-box}.epp-app-page .joinchat{display:none!important}</style>
</head>
<body <?php body_class( 'epp-app-page' ); ?>>
<?php wp_body_open(); while ( have_posts() ) { the_post(); if ( post_password_required() ) echo get_the_password_form(); else echo do_shortcode( '[easy_peasy_planner type="' . epp_page_type( get_post() ) . '"]' ); } wp_footer(); ?>
</body>
</html>
