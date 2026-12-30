# 3D Reels (Free)

The owner's idiom poster characters, moving, in 3D places. **This is the style the owner asked for** (idioms pack characters). The Blender-built people (`people.py`, `cast.py`, `office.py`) were rejected on 30 Dec; do not use them.

## Steps For A Reel
1. `upscale.py realesrgan-x4plus content/idioms/cartoons/NNN.jpg pictures/NNN.png`: 4x bigger, clean picture (BSD licensed model from the `realesrgan-ncnn-py` wheel, run with `ncnn`).
2. `puppet.py`: add the picture's eye, mouth, head and arm positions to `C` (pixels of the 4x picture).
3. `places.py office|roof|class|garden|dhaba 1188 2112 32 places/NAME.png`: 3D place with an empty board (Blender `bpy`).
4. `node words.js ../reels/reels/01-i-am-agree.js words/`: board words and captions.
5. `film.py shots01 places pictures words out.mp4 [voice.mp3]`: joins everything. With a voice file the lips follow the voice. `--still 1,5` for test pictures.

Setup: one Python venv with `bpy`, one with `opencv-python-headless numpy ncnn`.

## Rules
- Never use a poster picture that has a stock website watermark (14, 48, 67, 68, 101, 115, 118, 134, 136, 154 and any other found). Look at the big picture first.
- Ready pictures: 163, 165, 168, 169, 180, 193 (the same girl) and 109 (boy).
- Small cross-shaped pendants are painted out (`pend`).
