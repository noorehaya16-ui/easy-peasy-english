# Listening Recordings
Voices: Kokoro 82M (Apache 2.0, free), American and British, made on our own machine.
1. `kokoro-onnx` and `soundfile` in a venv; model files `kokoro.onnx` and `voices.bin` from the kokoro-onnx GitHub release.
2. `php parts.php` writes `parts.json` from the saved live lessons (paths at the top of the file).
3. `python make.py <shard> <shards>` makes `<key>-us.mp3` and `<key>-uk.mp3`; it can be stopped and started again.
4. `python3 push.py <folder>` puts them on the site.
The key belongs to the exact text: after a dialogue is changed, make its recording again.
