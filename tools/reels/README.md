# Peasy Reels
1080x1920 animated videos with the same 3D Peasy as the website mascot.
- `reels/NN-name.js`: one video (captions with times, Peasy poses, board pictures).
- Check: `node render.js reels/01-i-am-agree.js /tmp/x --still 1,5,9`. Video: `node render.js reels/01-i-am-agree.js out.mp4 --audio voice.mp3` (the mouth follows the voice; first move the times in the reel file to fit the voice).
- Keep words out of the bottom 370px and the right edge: app buttons cover them.
- `scenery.js`: moving scenes (office, rooftop, classroom, garden, dhaba). A reel picks them with `scenes:[[seconds,'office'],...]`. Match the scene to what is being said.
- `sh sheet.sh reels/01-x.js out.jpg "1 5 9"`: contact sheet; always include a moment just after each scene change.
