# pushall.sh <folder> <log>: puts all built adult lessons live that are not in the log yet, 3 at a time
cd /home/user/epe-repo; touch $2
ls content/lesson-upgrade/$1/*.json | while read f; do i=$(basename $f .json); grep -q "^OK $i$" $2 || echo $f; done | xargs -P 3 -I{} sh -c 'i=$(basename {} .json); if python3 -I tools/push-lesson-upgrade.py {} > /tmp/claude-0/s/986581841108/scratchpad/plog-$i.txt 2>&1; then echo "OK $i" >> '$2'; else echo "FAIL $i" >> '$2'; fi'
