# Pilot test checklist

Review these milestones in the current app. You can jump to any lesson under Learn. If you already finished the first lesson, try a new one for the blank-answer check. Keep your original browser profile and export a guest backup before testing a restore.

## v0.13.0 · Lesson introductions, glossary and navigation

- [ ] Start lesson 9. Read Intro before Predict. Check that FM and SSB make sense without looking them up. On Learn, reopen Lesson intro and compare the two bandwidth bars.
- [ ] Open the SSB definition. Use Back to close it and Forward to reopen it. Confirm the selected prediction stays put.
- [ ] Open Glossary in a new tab from the main navigation. Search for “ionospheric” and copy the resulting definition URL. Confirm the original tab still shows the lesson.
- [ ] Copy the address of lesson 7 question T3C05. Open it in a fresh profile. Check that it shows question 2 of 4 with no selection and leaves saved progress intact.
- [ ] On a phone, long-press the home and account links and check that their addresses end with `#/today` and `#/progress`. Check the version in the footer and reopen the lesson offline.

## v0.12 · Explanations, spaced review and exam readiness

- [ ] Open T7A07 in the bank. Choose A and check it. Confirm the Morse key explanation appears and compare C and D. Try a correct answer on another question and compare all three alternatives.
- [ ] Leave the miss for 10 minutes. Open Progress offline, start the due review and confirm the question opens blank. Answer correctly without guessing and check the next review date.
- [ ] Submit an exam with a flag. Expand Scores by area on Progress and retry the flagged question. Verify the submitted score stays fixed. Compare the chart with Exam history after multiple submissions.

## Topic practice

- [ ] In the question bank, open T4B02 and choose B. Check that the encoder explanation appears only after checking the answer. Expand the comparison to see C and D.
- [ ] Reload Progress offline. Under Practice by topic, choose tuning. The retry should open with all choices blank. Choose A, check it and try another question on tuning if one is available.
- [ ] Confirm that the confident answer clears T4B02 from topic practice without changing lesson completion or exam scores.
- [ ] Flag a question on an exam. Pause and verify that topic practice is unavailable. After submitting, a correct flagged item should appear in topic practice.

## Feedback fixes · 28379ed

- [ ] On a fresh question, no answer is selected and Check answer is disabled. Pick A and check it.
- [ ] On the next question, pick B, mark a guess and reload the explicit question link. Confirm the question opens blank.
- [ ] Leave the writing prompts blank and complete a lesson even after a miss.

## v0.2 · 8f5d390

- [ ] Open Learn and try lesson 2. Switch to lesson 4 midway, then return to lesson 2.
- [ ] Choose a phone experiment, predict before revealing the answer, then try the receiver path in another lesson. No signal is a valid observation.
- [ ] Play a narration, pause, reload and reopen Listen. Compare it with the transcript.
- [ ] Once a check is finished with guesses or misses, open Quick review under Progress. Try up to five items. Confirm the lesson still requires explicit completion.
- [ ] Compare the approximate study minutes with a real session. The display samples foreground lesson time, including idle reading.

## v0.3 · a719601

- [ ] In Exam choose a supported date. Answer, flag, pause and reopen. Check that feedback stays hidden.
- [ ] Submit 35 answers. Compare your score and flags with the answer review. Try another exam and inspect the history.

## v0.4 · Lab and practice bank

- [ ] Play the tones at low volume. Raise volume, then lower squelch. Compare which tones pass.
- [ ] Change 150 MHz to 450 MHz. The two-meter plot should now fit three cycles.
- [ ] Under Learn, open the question bank and search T6C02. Inspect the figure. Mark a guess and check your answer. Find it under Only mistakes and guesses.
- [ ] After Ready offline appears, reopen without a connection. Verify the Lab, bank and your saved lesson still work.

## v0.5 · Repeaters and nets

- [ ] Check the footer for v0.5.0. Open Learn and find Week 3. Try lesson 12 and compare the listing with Lab → Repeater.
- [ ] Choose a wrong frequency, then the right frequency with a wrong tone. Look for two different explanations. Match both settings to relay the voice.
- [ ] Open Lab → Net check-in. Try checking in too early, then follow the invitation through the phonetic spelling exercise. Return to Today and check that your course step is unchanged.
- [ ] Open the same preview in two tabs. Make a prediction in one tab and confirm the other picks up your choice. Continue in the second tab.

## v0.6 · Ten-week course

- [ ] Check for v0.6.0 in the footer. In Learn, select Week 4 and open session 20. Rehearse the input, output and check-in. Leave both Finish fields blank and complete the session.
- [ ] Try 21 and 26. Compare the occupied bandwidth and Ohm’s law results with your own calculations.
- [ ] With Ready offline showing, go offline. Try sessions 33 and 34. Compare labels in all three diagrams with the quiz explanations. Use the paper option in 35.
- [ ] In 40, diagnose the rainy-day problem. In 43, predict which way the frequency moves. In 49, calculate the average power. Use paper only for safety exercises.
- [ ] Start session 50, close the app and reopen it. Finish the review, then choose See course. Check that earlier unfinished lessons remain available.

## v0.7 · Examples and weekly progress

- [ ] Open Learn → Week 4 → 16. Listen for the distinction between ARES and RACES. On the Learn step, try the optional example and reveal its reasoning.
- [ ] On T1A01 choose A. Check the explanation for A and expand Compare the other choices. In the practice bank try the same question again. No feedback should appear before checking.
- [ ] In session 50, compare the paths in the two logs. Check the updated narration and use the extra example to distinguish a satellite pass from a duct.
- [ ] Open Progress → Progress by week. Retry a missed question confidently and check that it clears from review without increasing the question count.

## v0.8 · Optional account pilot

- [ ] Confirm ordinary preview still starts in guest mode. Use [a configured local Worker](ACCOUNTS-AND-REMINDERS.md#local-setup-and-verification) for account testing.
- [ ] With a synthetic guest history, connect a test Google account, copy guest work and sync. On a second browser profile sync before studying. Verify the same lesson step and blank personal notes.
- [ ] Advance on the second device, sync, then sync again on the first. Compare weekly progress. Make separate edits on both and confirm a conflict leaves both local copies intact.
- [ ] Verify sign-out returns to guest history. Check another account cannot see the first profile. Test deletion only on disposable data.

Use a separate profile for restore tests. A real phone installation, listening quality and hands-on radio observations still need human review.
