#!/bin/bash
# Loads our plugin zips TOGETHER on a real local WordPress (needed since WordPower 0.5.0 stopped the live site).
# Usage: tools/wp-local-test.sh <work folder> <zip> [<zip> ...]   Send a zip to the owner only after "ALL OK".
set -e
D="${1:?work folder}"; shift; mkdir -p "$D"; ZIPS=(); for z in "$@"; do ZIPS+=("$(realpath "$z")"); done; cd "$D"
if [ ! -f site/wp-load.php ]; then
  npm pack @wp-playground/wordpress-builds@0.9.19 >/dev/null 2>&1; mkdir -p pkg site x; tar xzf wp-playground-*.tgz -C pkg
  unzip -qo pkg/package/src/wordpress/wp-6.5.zip -d site; unzip -qo pkg/package/src/sqlite-database-integration/sqlite-database-integration.zip -d x
  Q=$(dirname "$(find x -name db.copy)"); cp -r "$Q" site/wp-content/plugins/sqlite-database-integration
  sed "s#{SQLITE_IMPLEMENTATION_FOLDER_PATH}#$PWD/site/wp-content/plugins/sqlite-database-integration#; s#{SQLITE_PLUGIN}#sqlite-database-integration/load.php#" "$Q/db.copy" > site/wp-content/db.php
  cat > site/wp-config.php <<'PHP'
<?php
foreach(array('DB_NAME','DB_USER','DB_PASSWORD','DB_HOST') as $k)define($k,'x');define('DB_CHARSET','utf8mb4');define('DB_COLLATE','');
$table_prefix='wp_';define('WP_DEBUG',true);define('WP_DEBUG_DISPLAY',true);define('DISABLE_WP_CRON',true);define('WP_HTTP_BLOCK_EXTERNAL',true);define('WP_HOME','http://localhost:8098');define('WP_SITEURL','http://localhost:8098');
if(!defined('ABSPATH'))define('ABSPATH',__DIR__.'/');require_once ABSPATH.'wp-settings.php';
PHP
  php -d error_reporting=0 -r '$_SERVER["HTTP_HOST"]="localhost:8098";define("WP_INSTALLING",true);require "site/wp-load.php";require_once ABSPATH."wp-admin/includes/upgrade.php";wp_install("Test","admin","a@example.com",true,"","local-test-only");' >/dev/null
fi
for z in "${ZIPS[@]}"; do unzip -qo "$z" -d site/wp-content/plugins; done
php -d error_reporting=1 -r '$_SERVER["HTTP_HOST"]="localhost:8098";require "site/wp-load.php";require_once ABSPATH."wp-admin/includes/plugin.php";$bad=0;
foreach(glob("site/wp-content/plugins/easy-peasy-*") as $p){$n=basename($p);$r=activate_plugin("$n/$n.php");echo $n,": ",is_wp_error($r)?$r->get_error_message():"loads","\n";$bad+=is_wp_error($r);}exit($bad?1:0);'
php -d error_reporting=1 -r '$_SERVER["HTTP_HOST"]="localhost:8098";require "site/wp-load.php";do_action("rest_api_init",rest_get_server());echo "second load with every plugin active: OK\nALL OK\n";'
