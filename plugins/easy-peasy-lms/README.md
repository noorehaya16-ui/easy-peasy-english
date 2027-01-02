# Easy Peasy English LMS — WordPress plugin

## 1.30.0
Holds everything from 1.29.0 below, plus:
- **New website menu** (`includes/site-header.php`): every course, game and page in sight on the computer; big tiles on the phone. It takes the place of the Elementor header; pages with their own design do not change. Back to the old menu: WordPress admin > Easy Peasy LMS > Website Menu.
- New levels in the library: B2, C1 and IELTS Preparation.
- Lesson practice: in a choice, capital letters and the end mark now count ("Monday" is right, "monday" is wrong). Typed answers stay flexible.

## 1.29.0
- **Course Library in two parts:** Easy Peasy Lessons, and Added by Teachers and Admin. Every added lesson shows who added it and when, and has its own numbers, so the course numbers do not move. Students see them as Extra Lessons from Your Teacher.
- **Removed from a live class:** the student taps Ask to Join Again and the teacher taps Let In. More > Removed Students also lets a student back in. Before, a guest was blocked for the whole day. Ending the class clears the list.
- **New accounts open at once**, also when the fee starts on a later date. The last day still counts from the fee date.
- A damaged recording with an empty piece no longer stops the daily clean-up.

## 1.28.0
Holds everything from 1.27.0 below, plus:
- New page **Online English Classes In Karachi** (/online-english-classes-karachi/): made by itself after the upload, for people in Karachi who search on Google. It says clearly that all classes are online.
- The old /student-portal/ address (still shown by Google) opens the LMS login.

## 1.27.0
Class timer: a clock counts down to the class as soon as the class link is opened (also before the camera is allowed), in the waiting room and on the dashboards of students and parents. After the class time it says that the teacher is coming. English and Urdu. If slow internet keeps the class room from loading for 15 seconds, the family gets a Try Again button.

## 1.26.0
Joins two different versions that were both called 1.25.0 (Google, and Games Room with Ready Homework).
- **Google, whole website** (`includes/site-seo.php`, text written in Yoast always wins): Urdu blogs say that they are in Urdu; pages without a sharing picture get the school's picture; the certificate pages, Take A Tour and the blog categories get a description; student certificate addresses are no longer listed in the sitemap (the links still work).
- Pre A1 course page: shorter Google title.
- **Games on their own page.** My Lessons shows only lessons. Quizzes And Games is a games room: next game with a big picture, a 3D picture on every game, games grouped by lesson, marks and stars. A lesson's Games tab shows its own games first. In kids games the steps are pictures.
- **Ready Homework.** Every lesson has its homework ready (lesson task, games, words, drawing, word cards, dialogue, listen and repeat, read aloud, one minute talk, grammar, pronunciation, American and British, writing, interview, real life, mistakes and more). The teacher chooses the class, ticks and presses Give; texts and due date are already there (kids also in Urdu) and can be changed. From: Homework, a lesson, Assigned Work, or the link after saving attendance.
- New homework types: **Voice Recording** (recorded on the page) and **Games**, which the LMS checks by itself with the marks.

## 1.24.0
- **American And British English** in every lesson: a card with the words of that lesson that differ (another word, spelling or sound), each with an American and a British recording, how to say it and an example. "Which Accent Is It?" plays one and the student chooses. The word list is tools/listen-audio/accent-words.txt.

## 1.23.0
Everything from 1.21.0 and 1.20.0 below, plus:
- **IELTS page:** /ielts-preparation-course/ with the test at a glance, Academic or General Training, the 6-week plan, a practice question and a band calculator.
- **Course pages and Google:** Pre A1, A1 and A2 carry the Analytics code from Site Kit, course information (schema), and their whole text in the page itself, not only drawn by the script.
- **WhatsApp and Enroll taps** are counted in Analytics (`whatsapp_click`, `enroll_click`) on every public page. Never in the portal, and no phone number or message is sent.
- A new course page gets all of this by itself.

## 1.21.0
- **Listening in lessons:** the voice no longer reads the speakers' names, the instructions or the questions. Every speaker has an own voice (woman or man).
- **Accent:** American and British next to Listen. The choice is remembered.
- Recordings (mp3) are played when a lesson has them, from uploads/epe-audio. Without a recording the best voice of the browser is used.
- "Check Your Understanding" plays the conversation again.

## 1.20.0
- **Registration form:** the family chooses the level and the class time of every child, and the child goes into that class straight away. "Not sure" and "Another time" are possible. A group can be hidden from the form (Edit group).
- **New registrations card:** level and class of each child separately, already filled in.
- **Teachers:** a New Students card (name and level only) with Add To Class. Teachers no longer see the family's names, phone numbers or email.
- **Dates:** every date box is day, month, year.

## 1.19.4
- Peasy's side guide is hidden on the course pages until her voice is recorded.

## 1.19.3
- **Live class, reactions switch:** the teacher can turn the students' reactions off and on (More, Class Rules). The teacher can still send reactions. A student who comes back after a lost connection keeps the rule.

## 1.19.2
- Course update for Kids and Phonics keeps games that were added on the site later (they stay behind the course games).

## 1.19.1
- **Hidden sections fixed:** headings such as "Key Vocabulary" or "Exercise 3: Choose The Best Answer" were treated as an answers section and hidden from students. Now only real answers sections (Answers, Answer Key, Model Answer) are.

## 1.19.0
- **Waiting room:** a student who is early can come in before the teacher. The page shows the class time and how long it takes, the own camera, a line that moves with the voice, and a test sound. Other waiting children are never shown. When the teacher starts, the child goes into the class by itself.
- The student home shows "Class Today At ..." with Go To The Waiting Room.
- The teacher sees before the start who is already waiting (names, only for the teacher).

## 1.18.1
- **Class sounds for everybody:** joining, leaving and raising a hand each have their own sound. The children also see who joined or left. If ten children come at once there is one sound, not ten.
- When the internet of a child stops for good, the class sees and hears it.
- **More > Class Sounds** switches the sounds off for yourself only.

## 1.18.0
- **Highlighter button** in the class: marks directly on the shared screen, no white board needed. If nothing is shared yet it asks for the screen first.
- **Screen And Board:** the white board opens next to the shared screen (above and below on a phone). Marks on the screen and on the board stay apart. Buttons: Screen, Screen And Board, Board.
- **All children on the side:** while the teacher shares or writes, the squares get smaller so everybody is visible without scrolling. Tap a child for the buttons.
- **Raised hands like in a meeting:** the children with a raised hand come first, with a number in the order they raised it. The orange button shows the names; the list has Ask To Speak, Lower Hand and Lower All Hands. Everybody sees the raised hands in the class picture.
- **Raise Hand / Lower Hand:** the student's button changes to Lower Hand, and the own picture shows the number in the line.
- **React button** for students and the teacher: Good, Love It, Well Done, Funny, Great, Yes, No, Help Me. The row stays open.
- Lighter video for classes with more than 3 children, so an ordinary laptop can do it.

## 1.17.0
- **More button in the class:** reactions, Pick A Student, Show A Picture (on the board, also from a phone), Lock Microphones, Close Chat, change or turn around the camera, change the microphone. "Ask to speak" on every student.
- **Class report** when the class ends: who came, for how long, stars, who was missing. Copy Report puts it on the clipboard. Pictures and the report are not saved on the website.
- Green line around the student who is speaking, name card when a camera is off, class clock, small sounds for "joined", "raised a hand" and "your turn".
- **Edit Recording:** silent parts (8 seconds or more) and internet breaks are cut by themselves after the class (can be switched off before the class). The teacher can cut more, bring parts back, find silent parts in older recordings, give the recording a name and hide it. The full recording always stays; students can only open the edited one. Recordings can now be moved forward and back.
- **Fixed:** a phone's screen no longer goes dark in a class; the chat can be closed on a phone; the camera can be allowed later; the same person on two devices no longer cuts the class again and again; stars, drawing and stage stay after a break; a full board opens for a student who comes late; a page that was open for a day keeps working.

## 1.16.1
- **Everybody sees everybody:** students and the school now see all children of the class in one picture with their names. While a screen is shared it is a small window; tap it to make it bigger.
- Weak internet: short breaks heal by themselves and the picture stays. A weak line gets a smaller picture before it breaks, the voice goes first, and the teacher sees "Weak Internet" on that student.

## 1.16.0
- **Watch The Live Class:** when a teacher is teaching, the admin's class card says "Live Now" and opens the class to watch and listen. The camera and microphone stay off and the teacher sees that the school joined.
- The class cards change by themselves when a class starts or ends.
- A second person can no longer break a running class by tapping Start. "Teach This Class Myself Instead" takes the class over on purpose.

## 1.15.1
- Relay settings are simpler: write the address as the relay company gives it, then tap Test Relay.

## 1.15.0
- **Class Link:** one link per class that never changes. All children can use it together and in every class. Each device has its own seat. "Make A New Link" stops the old one; a removed guest cannot come back that day with the same device.
- **Class does not close when the internet drops:** it stays open for 15 minutes, and the teacher and students come back by themselves (also after the teacher reloads the page).
- **Fixed:** a student who opened the class before the teacher got stuck on "Class not found".
- **Relay for mobile data:** Live class settings has a place for a Cloudflare TURN key. Without a relay many mobile networks give no picture and no sound.
- Sharper screen sharing, join without a microphone, "Tap To Hear Your Teacher" when a phone blocks the sound, microphone comes back after a call.

## 1.13.0
- Registration form: the fee proof is optional, with two buttons: Photo / Screenshot and PDF File. The school sees "No Fee Proof Yet" when nothing was sent.

## 1.12.1
- A wrong password in the WordPower or Games form now shows the right message (the portal was sending those forms to its own login page).

## 1.12.0
- **Assigned Work** (teacher and admin menu): choose a class or student and see all lessons given, what was taught, who finished, all homework, and the next lessons not given yet. Remove a lesson or homework from here.
- **No repeats:** the library marks lessons a class already has (Taught, Given, Homework Given) and can show only new lessons. Lessons already given are skipped, and homework already given is stopped, unless "Give again" is ticked.
- **Mark Taught:** one button in Assigned Work, or choose the lesson in the class report after class. The mark stays when a lesson is removed.
- **Guides in the portal:** a Guide page for teachers, students and parents (Roman Urdu, with pictures), a joining guide, and links that open without login (`?epe_guide=join`, `student`, `parent`, `benefits`). Download PDF always gives the newest guide without the removed parts; staff can send the PDF to WhatsApp from a phone. They are updated with every plugin version. Admin → Guides: remove a part or bring it back.
- Phones: the feedback boxes on the Review page no longer run out of their card.

## 1.11.1
- Phones: picture buttons, story lines, the microphone button and word cards in lessons no longer get cut or squashed. Tracing letters are pink.

## 1.11.0
- **Baby pink clay design (claymorphism):** soft puffy cards, buttons and tiles in solid baby pink, white and royal purple for every role. No yellow or violet left in the games.
- **Learning Portal font:** WordPress admin → Easy Peasy LMS → Website font. Six fonts to choose from (Nunito, Quicksand, Fredoka, Baloo 2, Poppins, Lexend); files are inside the plugin.
- **Registration complete page on phones:** Account, Name, Username and Password are now labelled.
- **Scorecard on phones:** the list of games is now one tidy block per game.
- Theme: baby pink page, white glass cards, royal purple buttons and header, gold lines (solid colours, no gradients).
- Theme guard: the Elementor theme painted lesson-game buttons purple on hover/focus, hiding the words. Our button colours now always win.
- Lesson photos show in full (no crop, no zoom): photo on top, title below. Blog thumbnails not cropped.
- Teacher Library: Lesson and Games tabs (games of the lesson plus the game lessons of the same unit).
- Student check (live theme CSS, phone and laptop, hover/tap/answer colours, every game played): fixed invisible greeting, lesson table headings (the theme turned them grey-white), "Lessons done" tile, log-out link, active tab on hover, locked tiles; lessons no longer wider than a phone; section colours darker for white text; "Lessons done" counts real lessons only.
- Teachers can create their own groups (My Classes → Create A Group), edit them, add and remove students, and delete an empty group. The admin still sees and changes every group.
- Quizzes and games follow their lesson: when a lesson is released, its own quizzes and games open for the student too (also games added later).
- REST: kids lessons can now be updated (words, pattern, games inside the lesson) for the lesson upgrade.
- Kids games: Trace fits whole words; Build The Sentence mixes the words itself.
- Practice writing boxes take long model answers (emails).
- Library Games tab: shows the quizzes and games that belong to the lesson (same rule as lesson numbers), with short names.
- Choice questions in practice: options in mixed order (the right answer is no longer always first).
- Game type names are general now: Role-Play, Put It In Order, Fill The Gaps.
- Live room: fills the whole window like a video call; everyone in square tiles; a shared screen or the board gets the big space with people on the side; camera and mic buttons before joining; option (on by default) to hide the teacher's camera in the recording (a name card instead; a shared screen is still recorded).

## Install
1. WordPress admin → Plugins → Add New → Upload Plugin → choose `easy-peasy-lms.zip` → Install → Activate.
2. Two pages are created automatically:
   - **/lms-login/** — login for students, parents and teachers
   - **/learning-portal/** — the portal (each person sees their own dashboard)
3. Add "LMS Login" to your website menu (Appearance → Menus / Editor → Navigation).
4. Open **/learning-portal/** while logged in as the WordPress admin to reach the Admin Dashboard
   (or WordPress admin → "Easy Peasy LMS" → Open the LMS Admin Dashboard).

## Course pages for parents
**/pre-a1-course/**, **/a1-course/** and **/a2-course/** are made automatically (Pages > set one to Draft to hide it).
They are built from `content/course-page/` (`python3 build.py plugin`); do not edit `data/course/` or `assets/course/` by hand.

## First setup (in this order)
1. Teachers tab → add teachers.
2. Groups tab → create class groups (name, level, teacher, time, days, Google Meet link).
3. Parents tab → add parents.
4. Students tab → add students (level, group, parent, start date, expiry date).
5. Lessons tab → add lessons to the library (text/HTML, YouTube link, PDF, audio, video, HTML lesson file).
6. Tick lessons → "Unlock for students" to release them to a group or one student (optionally from a future date).

## Who sees what
- **Admin**: everything — students, teachers, parents, groups, full library, all homework, reports, renewals.
- **Teacher**: only their own groups and students; the full course library; release lessons, assign homework,
  review homework and give written + video/audio feedback.
- **Student**: only lessons released to them, their homework, feedback and progress.
- **Parent**: only their own children — lessons, homework submitted/pending, feedback, progress.

## Access expiry
After a student's expiry date, lessons and homework close but the student can still log in and see old
homework, feedback and progress. Parents still see the history. To renew, edit the student and set a new expiry date.

## Privacy
Homework videos, files and lesson files are stored in `wp-content/uploads/epe-private/` and are only served
through a permission check. That folder is blocked with `.htaccess` (works on Hostinger/LiteSpeed and Apache).
If the site ever runs on Nginx, ask the host to deny direct access to `/wp-content/uploads/epe-private/`.

## Video homework size
Phone videos can be large. The upload limit is set by the hosting (shown on the homework form).
On Hostinger: hPanel → Advanced → PHP Configuration → raise `upload_max_filesize` and `post_max_size` (e.g. 256M).

## Not in this version (next phases)
Quizzes, learning games, listening activities as separate modules, attendance, and email/WhatsApp notifications.

## Trash (1.9.2)
Anything a teacher deletes (homework with submissions, lesson files, feedback files, class recordings, phonics sounds, lessons) goes to the Trash first. Only the admin sees the Trash tab, where items can be restored or deleted forever.

## Live Class Room Additions (1.9.3)
- Guest links for trial classes: the teacher makes a link for a class date on the class card (Guest Links). The guest opens it, writes a name and joins without an account. It works only on that date and stops when that class ends. Guests get no attendance, no recordings and no portal.
- Screen share with sound: Chrome asks which tab, window or screen; turn on "Also share tab audio" (or system audio) and the sound goes to every student and into the recording.
- Board: white board or drawing on top of a shared screen, with pen, highlighter, text, 5 colours, undo and clear. The teacher can let one student draw ("Let draw" on the student's picture).
- Timer (1 to 10 minutes) shown to everyone, Quick Question (Yes/No, True/False, A B C D or own answers, results with names for the teacher), stars for students, remove a student, full screen.

## Lesson And Games Pages, Monthly Report (1.10.0)
- A lesson now has two pages: **Lesson** (the lesson with its own small practice and the words of the unit) and **Games** (all the games of that lesson, plus the other games of the same unit). A "Play The Games" box closes every lesson.
- **Monthly Report** on every student page (staff, parent, student), with a month picker:
  skills this month with the change from last month, vocabulary (new words this month, words known well, words still practising, sounds), creative writing rubric (5 criteria out of 5 + longest writing in words), speaking and class habits (5 out of 5), classes attended, homework done and on time, games played, progress over 3 months, strengths, practise at home, next month, teacher's message, "Where Do These Marks Come From", and Print Or Save As PDF.
- The teacher fills the human part and ticks "Share" (parents see the report only after that) and can email the parents. Stored in user meta `epe_mr_YYYY-MM`.
