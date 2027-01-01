# Easy Peasy Level Test

Page `/level-test/` (made by itself when the plugin is activated). Shortcode `[easy_peasy_level_test]` shows a button to it on any page.

- `assets/questions.js`: 74 own questions (Pre A1 to C1). The first answer is always the correct one; the page mixes them.
- `assets/test.js`: rounds of 6 questions, 4 right answers pass. Pass: the next round is harder. Fail: easier. Ages 6 to 9 start at Pre A1, 10 to 13 at A1, 14 and older at A2. The course suggestions are in `choose()` and `COURSE` (facts from FACTS.md).
- Nothing is saved. Only the level and "child" or "adult" are counted in Analytics (`level_test_done`), and only when the LMS gives the Analytics code.
- Works without the LMS.

## 0.1.1
A weak skill now lowers the level (`settle()`): if fewer than half of the answers in a skill are right in the rounds that were passed, the level goes down one step, or two steps when none of three or more is right. The result says which skill needs practice.

## 0.1.0
First version.
