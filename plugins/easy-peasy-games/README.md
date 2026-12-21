
## 1.3.0: Premium Look, Real Phonics Sounds And 3D Pictures
- New calm, premium design for every game (brand plum and rose, soft cards, A/B/C/D answer badges, big picture answer cards).
- The old default violet/pink colours now show as the brand colours.
- `pic:ship` anywhere a word can go shows a built-in 3D picture (Fluent Emoji 3D, MIT licence) with the word under it. 190 kids words in `assets/pics/` (file name = word).
- `snd:sh` plays a real phonics recording from `assets/phonics/` (42 sounds, the same as the LMS). In a quiz, a line `snd:sh` gives a big Listen button that plays by itself. A group name can be a sound: `snd:sh: pic:ship, pic:fish`.
- Example phonics quiz question:
  ```
  Listen. Which picture starts with this sound?
  snd:sh
  * pic:ship
  - pic:chair
  - pic:thumb
  ```
