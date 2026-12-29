#!/bin/sh
# sh sheet.sh reels/01-x.js out.jpg "0.8 2.5 ..." : contact sheet of moments
d=$(mktemp -d); node "$(dirname "$0")/render.js" "$1" $d/s --still $(echo $3|tr ' ' ,) || exit 1
i=0; for t in $3; do cp $d/s-$t.jpg $d/$(printf %03d $i).jpg; i=$((i+1)); done
ffmpeg -v error -y -i $d/%03d.jpg -vf "scale=480:-2,tile=4x$(( (i+3)/4 ))" -frames:v 1 "$2"; rm -r $d
