# Website content review, 30 November 2026

Four reviewers each applied one framework to the whole site: StoryBrand (Donald Miller), The Power of Pull (Rob Snyder), Nudge (Thaler & Sunstein) and Seth Godin's marketing principles. The audience was CEOs and CTOs who want to roll out AI in their companies. The reviewers ran four rounds: independent reviews, responses to each other, sign-off on a draft agreement, then a check of the built pages. This file records what they agreed. The working files from each round are not kept in the repo.

## Most compelling for CEOs/CTOs enabling AI (agreed by all four)
1. A speech model for each person, fine-tuned from a small open-source model. Transcription runs on their Mac. Each personal layer learns only from its owner.
2. The update check: a new version only replaces someone's model if it scores better on their own speech.
3. Errors travel: notes flow into other tools, AI tools included, unread, so mistakes land with your name on them.
4. Rollout is light: one short script, then ordinary fixes with visible "updated!" feedback, in any text field, including AI assistants.
5. Zero edit rate, as the test buyers hold any tool to.

## Contested items: resolutions
- **C1 → B.** H1 "Voice AI that learns your company's words.", eyebrow "For companies rolling out AI", animation directly beside or below as the demo. (SB, Nudge for; Pull and Godin can live with it, Godin on condition of this H1.)
- **C2 → "Meeting notes that know who said what."** SB's amendment. Not an absolute, and speaker names are confirmed via Voice Profiles. Nobody blocked it. Pull and Nudge objected only to the absolute; Godin can live with it.
- **C3 → A.** Drop "try first" (3–1; Pull can live with it).
- **C4 → A.** Cut Hoffman. SB's condition (a verified link) wasn't met: no source found. Everyone can live with it.
- **C5 → A.** No "Mac" in the hero (4–0). The subhead's "on their Mac" already filters.
- **C6 → A, plus Nudge's line.** "Your team is going to talk to its computers. Decide whose model is listening." / "Tell us the names and acronyms your tools always get wrong." / [Request a demo] / "Or keep fixing transcripts." (Pull can live with it.)

## Round-3 objections applied
- **A2 (SB):** the problem/tension comes before the "Rolling out AI shouldn't be a bet" band.
- **A5 (Pull):** "You're rolling out AI to your staff…"
- **A4/A22 (Godin, Nudge):** "Transcription runs on the Mac. Each person's speech is transcribed on their own computer." Never "stays on the Mac".
- **A7 (Nudge):** step 2 body "Each person reads it once, which gives their model a head start." The real scripts are generic (the app ships a standard reading passage).
- **A16 (Nudge):** row reads "each person's personal layer".
- "No training sessions" is dropped in favour of "Light on effort".
- **A18 (SB, optional):** "Next: summaries…" line not added (SB can live without it).


## Round-4 fixes (after checking the built pages)
- The products heading implied one company-wide model, so it now reads "Two products, built on models trained for each of your people."
- About's metric paragraph had the same problem, plus an unbacked "safer". It now reads "we train a model for each person on your team."
- Boardroom: "a name on every line" became "names on the speakers" (names come from Voice Profiles), "accurate record you can rely on" became "a record of who said what", and the closing band now reads "Know who said what."
- Dictation: "A model that's only yours" became "A personal layer that learns only from you".

## Product screens (second panel, same day)

The first set of screenshots was recreated from the internal prototype, which isn't meant to represent the product. They were replaced. A fresh panel of four reviewers (same frameworks) chose and specified new screens. They worked only from the site copy, the messaging above, and a functions-only list of what the product does today, and never saw the prototype or the repo. All four agreed on four screens, and the setup screen won the fifth slot two votes to one each:

1. **The update check** (Your model, and a crop on Home): one person's model shows two checks. One scored better and is now in use; one didn't score better, so they kept their current model. No scores, dates or version numbers.
2. **Learned "Ruairí"** (Dictation, Home step 3): fixing a name once in an email, with Dopple confirming it was added to the vocabulary.
3. **Dictating into an AI assistant** (Home products, Dictation): messy speech in, a clean request out, with names right and a word list in use.
4. **Boardroom on a call** (Boardroom, Home products): a separate panel floating over a video call, with named speakers, an unnamed "Speaker 3", and a reminder from the person's own notes.
5. **One short read** (Home step 2, Your model): the setup passage, shown as an excerpt.

In their final check the panel found nothing false. They had these fixed:
- the call panel looked built into the video app;
- the assistant window copied a well-known assistant's look;
- the setup screen highlighted reading position, which isn't a feature;
- a few layout issues.

The cast is fictional throughout: Halden Freight, Priya Raman, Ruairí Kehoe, Adaeze Okonkwo at Brightwater, project Kestrel.

### Home dashboard, second version (voiceprint)

People who saw the first home screen found it uninspiring: it didn't feel like a new interface between staff and their systems. They liked "Not your model, not your AI." but found it underplayed, couldn't see where settings were, and wanted to see what their model looks like while it trains. One suggested cymatics. So the app screens on Your model were redrawn as a dark, voice-first app built around each person's **voiceprint**: a cymatic pattern drawn from the pitch, harmonics and volume of their recordings.

- **Home** (Your model › "What people actually do"): the voiceprint and "Not your model, not your AI." are the top half, with where transcription runs and the latest update check. Below: the ready band, recent dictations with right/wrong, word lists and Boardroom. Settings is always in the side menu.
- **Your model** (replaces the old update-check screen): a large live pattern while the person reads the head-start passage, a key (pitch sets the symmetry, harmonics add the detail, volume sets the size), and every version of their model as its own pattern: current, one that didn't score better and was never installed, an earlier one, and the open-source base.
- **Settings:** the update check (always on), what the personal layer learns from, read the passage again, hotkey, microphone, word list, where transcription runs, clear dictation history, Boardroom voice profiles and the notes reminders come from.

**The voiceprint isn't in the app yet.** All three screens carry "Concept design. The voiceprint isn't in the app yet." under the image (the `concept` flag on `Shot`). Remove the flag once it ships. The light screens on Home, Dictation and Boardroom are unchanged, so the site now shows two app styles; restyle them if the dark app becomes the direction.

On the founder's request the voiceprint also leads the home page: it turns beside the headline, replaying the pitch, harmonics and volume measured from the prototype's higher demo voice, with no sound. The self-editing sentence moved beside "Mistakes don't stay in the notes anymore." and now plays when it scrolls into view.

A working prototype of the voiceprint is in `docs/concepts/voiceprint-prototype.html` (open it in Chrome to use the microphone). The engine is `docs/concepts/cymatics.js`: YIN pitch, spectral centroid and RMS from the Web Audio API, smoothed with lerp and whole-number hysteresis, drawn as a k-fold Chladni field with harmonograph rings on a canvas.

## Open questions for the founder (and what the site says until they are answered)
1. **Cross-company pooling** (role/industry layers): will it be opt-in? Meanwhile: "Each person's personal layer learns only from them."
2. **Where clean-up/rewriting and Boardroom processing run**, and whether anything calls an outside model. Meanwhile: only "Transcription runs on the Mac."
3. **What customers own** (models, IP). Meanwhile: no ownership language.
4. **Boardroom:** are summaries, "who owes what", history search, calendar names, and the Dictation dictionary in meetings live? Meanwhile: removed.
5. **Data handling:** cloud history default, whether field text goes into training, training location, encryption specifics. Meanwhile: "Bring your security questions."
6. **Privacy draft:** the "use and disclose it for any business purpose" clause contradicts "not your data". Fix it before any data page is linked.
7. **Speed stats:** need a source. Meanwhile: cut.
8. **Demo:** can it run a prospect's own words? Meanwhile: don't promise it.
9. **Retraining:** is it started by hand (the Train Model button and its checklist) or automatic? The site currently says a new version "can be trained" once enough transcriptions are reviewed.
10. **Reading scripts:** the app ships a generic passage today. When company-tailored scripts arrive, the site can say so.
