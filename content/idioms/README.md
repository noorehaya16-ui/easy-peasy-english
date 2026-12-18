# Idiom Of The Day: Owner's Posters

- `images/NNN.jpg`: the 200 full posters from the owner's two PDFs (1-100 = PDF 1, 101-200 = PDF 2).
- `cartoons/NNN.jpg`: only the cartoon picture of each poster, with the title, Urdu and example text removed.
- `idioms.tsv` / `idioms.json`: idiom, Urdu meaning, example sentence and notes for every poster.
  `same_idiom_as` points to the first poster with the same idiom; `public_ok` is false for 101 (stock-photo watermark).
- `tools/`: the scripts that made the cartoon crops (`crop_cartoons.py`, then `crop_fix_manual.py` for 23 hand-checked posters).

Notes: 186 different idioms (some posters repeat an idiom). Example sentences are typed as on the posters, with missing punctuation added; the `note` column says what was changed or looks wrong.
