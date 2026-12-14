# Lesson And Game Formats (LMS 1.9.0)

## Business English Levels
| Level key | Name | For |
|---|---|---|
| `business-starter` | Business English: Starter (A2) | People with basic English |
| `business` | Business English: Intermediate (B1) | The existing course |
| `business-advanced` | Business English: Advanced (B2) | Confident speakers |

All three use the same 8 week topics.

## Practice Inside A Lesson
Write these inside the lesson content (any section except "Answers"):

| Write | Student sees |
|---|---|
| `I [[work]] in sales.` | A gap to type into |
| `She [[is\|'s]] here.` | A gap; each answer after `\|` is right |
| `[[*Could you help me? / Help me now.]]` | Choice buttons; `*` marks the right one |
| `[[write: Good morning. My name is Ali.]]` | A writing box; the model answer shows after Check |

Each section gets Check Answers, Show Correct Answers, Try Again (wrong ones only) and Reset. The lesson has a progress bar and a total score.
When a lesson has practice, its "Answers" section is shown to teachers only.

## Game Types (kind "game", first line `type: ...`)
Blocks are separated by one empty line.

**Meeting Role-Play** (`type: roleplay`, at least 3 situations)
```
type: roleplay

Your manager says: "Can you send me the report by 5 pm?"
* Certainly. I will send it before 5 pm. = Clear, polite and confirms the time.
- Ok ok. = Too short and informal for a manager.
- Why so early? = Sounds rude to a manager.
```

**Email Builder** (`type: order`, at least 3 tasks; 3 to 9 parts each, in the right order)
```
type: order

Build an email to confirm a meeting.
Dear Mr. Ahmed,
Thank you for your email.
I am happy to confirm our meeting on Monday at 10 am.
Best regards,
```

**Find The Mistake** (`type: mistake`, at least 3 lines; the wrong part between `*`)
```
type: mistake

Please *revert back* to me today. = reply | "Revert" already means go back.
```

**Word Race** (`type: race`, at least 6 words; 60 seconds, 10 words a round)
```
type: race

deadline = the last day to finish work
```

**Sort It** (`type: sort`, at least 3 lines)
```
type: sort

groups: Formal | Informal
Formal: I would like to request a meeting.
Informal: Hey, can we meet?
```

**Fill The Email** (`type: gaps`, at least 2 texts; optional `extra:` wrong words)
```
type: gaps

Dear Ms. Rabia,
Thank you for your [[email]]. I am writing to [[confirm]] our meeting.
extra: send, hello
```

A game without a `type:` line is the classic word game (`word = meaning` lines: Match and Spell).
