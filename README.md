# Learning Ham Radio

**Learn. Listen. Transmit.** An independent, receive-only introduction to US Technician study. The v0.9 course has 47 lessons and three reviews across ten weeks. Aim for five 15-minute sessions per week and pause whenever you need to. Local study requires no account, radio or keys.

## Quick start

On your phone, open the [private pilot](https://learning-ham-radio.clint-crick.workers.dev/), sign in with the authorized Cloudflare account and wait for **Ready offline**. See [installation, progress transfer and releases](HOSTING.md). Check the footer for the installed version. A push to this repository does not automatically update the hosted pilot.

The app name returns to **Today**. **Guest** or **Account** opens the profile section of Progress. On a configured Worker, sign in and opt into [automatic sync or daily reminders](docs/ACCOUNTS-AND-REMINDERS.md#using-v09-with-a-configured-worker) separately.

### Sharing a lesson or question

Choose **Copy lesson link** on Today or **Copy question link** beside a question. For example, [lesson 12](https://learning-ham-radio.clint-crick.workers.dev/#/lesson/12) resumes the recipient’s own lesson, while [T4B02](https://learning-ham-radio.clint-crick.workers.dev/#/question/T4B02) opens a fresh practice attempt. Links contain no answers, notes or account information. The pilot still requires Cloudflare Access.

During a lesson check, the address and **Copy question link** follow the question, for example `#/lesson/7/question/T3C05`. Back and Forward revisit questions. Opening a question URL starts with blank choices. When the link points outside the learner’s current unanswered check, it opens practice and **Resume lesson** returns to their saved step. **Copy lesson link** always shares the lesson itself. Finish an active exam or review before starting independent practice.

### Local development

Use Node 24.24.0 and npm 10 or 11. From a clean checkout run

```sh
npm ci
npm run dev
```

Open the localhost URL Vite prints. Development uses live reload. For offline use and installation run

```sh
npm run build
npm run preview
```

Visit the preview URL, wait for **Ready offline**, then reopen the same URL in the same browser profile. Use the browser’s install or Add to Home Screen command where supported. A physical phone needs a secure origin such as HTTPS or device-local localhost. Plain HTTP on a laptop LAN address cannot provide the offline experience.

Tabs in the same browser profile at the same address follow saved progress. If two tabs change the same history simultaneously, the first save wins and the other tab asks you to retry. Study in one tab at a time. Each scheme, hostname and port has separate storage. To move from development to preview or a new profile, use **Progress → Export JSON**, then **Progress → Restore JSON**. Make a backup before replacing data. Reopening Today resumes even after missed study days. Choose Listen for audio and transcript. Playback and answer review never finish a lesson.

## Local radio

Open **Local** (`#/local`) and filter by area or listening equipment. For a UV-5R8W choose **FM handheld**. The [HARA bulletin](https://www.qsl.net/k8lod/) lists six linked repeater outputs and the [regional repeater feed](https://www.broadcastify.com/listen/feed/40699). Press play on Broadcastify. Other counties’ nets may use entirely separate systems. For HF, choose a receiver near Michigan on the [Receiverbook map](https://www.receiverbook.de/map) and enter the indicated kHz and sideband. A scheduled window does not confirm live activity or receiver availability.

Regional schedules come from [Schoolcraft](https://www.scararadio.org/), [Delta](https://k8pl.org/call-nets/), [Copper Country](https://ccraa.net/) and [Keweenaw](https://kcra-mi.net/). For Houghton, the Copper Country home page and Keweenaw agree on 8 PM Eastern. For the Upper Peninsula HF net, alerts use the [Michigan ARPSC listing](https://mi-arpsc.org/net/UPN/). Delta lists a different Sunday time. Check club notices before traveling.

**Add this date** saves a single 30-minute calendar entry with the selected alert. Your calendar controls whether imported alarms fire. Signed-in users can also enable recurring push for individual events. Neither listening nor reminders change course progress.

## Independent practice

Open **Glossary** to search radio terms offline. Dotted links in lessons and practice open definitions. Terms in answer choices have separate links below the answers. The URL keeps the current question and open definition together, for example `#/lesson/7/question/T3C05?term=diffraction`. Close the dialog or use Back to keep studying. A glossary search can also be shared, for example `#/glossary?q=ionospheric&term=ionosphere`.

During Learn, open **Try another example** and predict the result before tapping **Show reasoning**. Each session has one optional text exercise outside the narrated lesson. These do not affect your score. All 409 questions explain each wrong choice after checking or submitting an exam. Expand **Compare the other choices** to see the remaining explanations.

Under **Progress → Spaced review**, misses, guesses and exam flags return after 10 minutes. A confident correct answer starts a one-day interval. Further confident answers when due extend it to 3, 7, 14 and then 30 days. Early confident repeats preserve the due date. The app rebuilds this schedule offline from dated attempts, including restored or synced history. Reviews do not change your lesson completion, submitted scores or push reminders.

**Exam readiness** on Progress and Exam summarizes the latest five submitted exams. Compare your score trend, average and pass count with your current streak of scores at or above 30. Passing takes 26 of 35. Three consecutive scores of 30 or higher is a personal study goal. Expand **Scores by area** on Progress to retry a miss or flag in a weak area. The dashboard stays hidden during an active exam.

Open **Progress → Practice by topic** after checking a question. The latest scored answer per question counts across lesson checks, reviews, bank practice and submitted exams. Misses come first, followed by guesses and exam flags. Each topic offers one retry at a time. Answer correctly without guessing to clear that question here. The original lesson review queue and exam results stay intact. After a bank answer, **Try another on this topic** opens a related question when one is still untried. Topic practice waits until any active exam or quick review is finished.

Open **Progress → Progress by week** to compare completions, distinct lesson questions tried, items to review and approximate study time. Guest results stay in the current browser. A configured Worker can offer [Google sign-in, manual or automatic sync and daily reminders](docs/ACCOUNTS-AND-REMINDERS.md). The Vite preview is guest-only.

Open **Lab → Repeater** to work through three fictional listings. Compare the caller’s input frequency and access tone with the listener’s output. **Lab → Net check-in** is a four-turn text rehearsal. It uses no microphone, live radio or personal call sign.

Choose Learn and then Practice question bank to search all 409 prompts by ID, text or group. Check an answer, mark guesses and revisit misses using the review filter. Bank practice is unavailable during an active exam. Lab lets you adjust squelch and volume against four timed signals, compare wavelengths and look up a local receive-only exercise. Lab controls reset on leaving. Only explicit lesson completion changes course completion.

## Technician exam

Open Exam and select a date covered by the installed pool. Each test samples 35 questions, one per group, avoiding the previous exam's questions. Flag uncertain answers and use the number grid to revisit them. Leave the tab or pause to return later via Exam. Answer all 35 before submitting. The score history tracks passes at 26/35 and the personal target of three consecutive scores of 30 or more. Course completion and lesson scores are independent. Exam history is included in guest backups.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Local and CI end-to-end tests use Playwright with installed Google Chrome. The suite launches a production preview on 127.0.0.1 port 4193. It checks keyboard activation, narrow and wide screens, axe accessibility scans, offline reopening, time changes, audio position and transfer between profiles. Check a physical phone, actual audio, installation and receiver behavior before release.

## Structure

- `src/content` holds readable lessons, stable course and activity metadata, explanations and the corrected 409-item pool. Each question has one scheduled check with an original explanation. The three reviews combine practical tasks with fresh questions. Independent practice and quick reviews can repeat questions without increasing unique coverage. The domain selector resolves supported dates, jurisdiction and element.
- `src/domain` contains framework-independent transitions and projections. The ordered IndexedDB event log in `src/storage.ts` records unique IDs and question revisions. Keep version 1 backups readable when adding migrations.
- `src/main.tsx` renders Today, Learn and Progress. Vite builds a versioned cache from local assets using `worker/offline.js`. Use **Check for updates** in the footer and **Update now** to reload once the new cache is ready.
- `worker/index.ts` serves health, session and optional account endpoints. Cloudflare Access protects the private deployment. The Worker requires both a D1 binding and Google client ID to enable accounts. There is no automatic sync.

Open Learn to switch lessons. Each saves its own step, choices and listening position. Finish prompts are optional. Progress includes approximate foreground study minutes sampled every ten seconds, unique question coverage and a quick review of up to five missed or guessed items from finished checks. Time alone cannot advance the course.

## Technician course

Use **Learn → Study week** to narrow the list. Sessions 20, 40 and 50 are scheduled reviews. A separate **Quick review** never completes a session. All exercises can be done without transmitting. Treat the electrical and site exercises as paper scenarios.

### Week 1 · Listening basics

1. [Why is my radio silent?](src/content/01.md)
2. [Where does a voice come from?](src/content/02.md)
3. [Channel or frequency?](src/content/03.md)
4. [How long is a wave?](src/content/04.md)
5. [Why did the signal fade?](src/content/05.md)

### Week 2 · Signals and stations

6. [Which way should I hold it?](src/content/06.md)
7. [How far can I hear?](src/content/07.md)
8. [Where does the audio go?](src/content/08.md)
9. [FM or single sideband?](src/content/09.md)
10. [Which filter fits the voice?](src/content/10.md)

### Week 3 · Repeaters and nets

11. [Can we talk directly?](src/content/11.md)
12. [Which side do I listen to?](src/content/12.md)
13. [What opens the gate?](src/content/13.md)
14. [How far can one voice go?](src/content/14.md)
15. [When is it my turn?](src/content/15.md)

### Week 4 · Licensing and station control

16. [Who keeps a channel usable?](src/content/16.md)
17. [When does a pass become a license?](src/content/17.md)
18. [Who is responsible at the controls?](src/content/18.md)
19. [Start an identification clock](src/content/19.md)
20. [Review 1 · Follow the whole exchange](src/content/20.md)

### Week 5 · Band limits and electrical units

21. [Will the whole signal fit?](src/content/21.md)
22. [Who is the message for?](src/content/22.md)
23. [A battery on the shelf](src/content/23.md)
24. [One frequency, three displays](src/content/24.md)
25. [Count doublings on a signal path](src/content/25.md)

### Week 6 · Circuits and power

26. [Solve for the missing label](src/content/26.md)
27. [One loop or two branches?](src/content/27.md)
28. [Budget the watts](src/content/28.md)
29. [Why does frequency matter?](src/content/29.md)
30. [Inside a volume control](src/content/30.md)

### Week 7 · Components and schematics

31. [Spot the one-way path](src/content/31.md)
32. [Read connections instead of distances](src/content/32.md)
33. [Trace the lamp in T-1](src/content/33.md)
34. [Compare T-2 and T-3](src/content/34.md)
35. [Draw the meter first](src/content/35.md)

### Week 8 · Antennas and feed lines

36. [Fit a wave to a whip](src/content/36.md)
37. [Where did the gain come from?](src/content/37.md)
38. [Follow ten watts down a cable](src/content/38.md)
39. [What comes back down the line?](src/content/39.md)
40. [Review 2 · The rainy-day fault](src/content/40.md)

### Week 9 · Troubleshooting and operating

41. [Which device is struggling?](src/content/41.md)
42. [Why do loud words break up?](src/content/42.md)
43. [Chase a moving beacon](src/content/43.md)
44. [Find a hidden signal](src/content/44.md)
45. [Which signal fits the job?](src/content/45.md)

### Week 10 · Networks and station safety

46. [What happens to a damaged packet?](src/content/46.md)
47. [Is unplugged always safe?](src/content/47.md)
48. [Trace the entire fall zone](src/content/48.md)
49. [Who can reach the antenna?](src/content/49.md)
50. [Review 3 · Plan a field day](src/content/50.md)

See [contributing](CONTRIBUTING.md), [security](SECURITY.md), [MIT code license](LICENSE), [CC BY teaching materials](CONTENT-LICENSE.md) and [source credits](ATTRIBUTION.md).
