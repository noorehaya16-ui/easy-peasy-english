# Listening Recordings
Voices: Kokoro 82M (Apache 2.0, free), American and British, made on our own machine.
1. Python 3.12 venv with `misaki[en]`, `kokoro-onnx`, `soundfile`, the spaCy model `en_core_web_sm` 3.8.0 (GitHub release), and without `spacy-curated-transformers`; model files `kokoro.onnx` and `voices.bin` from the kokoro-onnx GitHub release.
2. `php parts.php` writes `parts.json` from the saved live lessons (paths at the top of the file).
3. `python make.py <shard> <shards>` makes `<key>-us.mp3` and `<key>-uk.mp3`; it can be stopped and started again.
4. `python3 push.py <folder>` puts them on the site.
The key belongs to the exact text: after a dialogue is changed, make its recording again.

`say.py` turns text into sounds. It holds how Pakistani names and food words are said, and reads phone numbers digit by digit. Add new names there.

## American And British English (the card in every lesson)
`accent-words.txt`: one line for each word (type; pattern; American; British; how to say it; example). `accent-count.py` checks it against the saved live lessons, `accent-clips.py` makes the clips in `assets/accent`, and `includes/accent-data.php` in the LMS holds the same list. Types: w word, s spelling, t / a / r / o / y sound rules, x other.
