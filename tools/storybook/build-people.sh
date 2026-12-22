#!/bin/sh
# NODE_MODULES = folder with three and esbuild
cd "$(dirname "$0")" && NODE_PATH=$NODE_MODULES "$NODE_MODULES/.bin/esbuild" people3d.src.js --bundle --minify --format=iife --target=es2019 --legal-comments=none --outfile=../../plugins/easy-peasy-storybook/assets/people3d.js
