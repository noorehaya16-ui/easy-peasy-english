# 3D Reels (Blender, Free)

Original 3D people and rooms for the social videos. No stock art and no paid tools.

- `kit.py`: materials, shapes, props, lights, camera. (`Person` in this file is the old, rejected look.)
- `people.py`: the current people. `talk(0..1)`, `blink(0..1)`, `gaze(x,z)`, `head.rotation_euler`.
- `cast.py`: the regular cast (Bilal, Sana, Kamran). Add new characters here.
- `office.py`: the office scene.

Setup: `python3 -m venv /tmp/bl && /tmp/bl/bin/pip install bpy fonttools brotli`

- Still: `/tmp/bl/bin/python office.py 1080 1920 24 out.png`
- Motion test: `/tmp/bl/bin/python office.py 540 960 10 outdir 15 3` (15 fps, 3 seconds, PNG frames; finished frames are skipped on a re-run)
