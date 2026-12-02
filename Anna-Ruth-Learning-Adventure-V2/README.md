# Anna Ruth's Big Learning Adventure (V2)

This folder contains Version 2 of the game as a modular static web app.

## Important

- `../Anna-Ruth-Zoo/` is Version 1 and is read-only.
- All V2 changes must stay inside `Anna-Ruth-Learning-Adventure-V2/`.

## Current milestone

This foundation includes:

- Mobile-first playable shell
- Six-phase learning menu
- Data-driven content model (`data/game-content.json`)
- Narrator messaging with gentle retry prompts
- Streak tracking and milestone celebrations
- Graceful fallbacks for missing image/audio assets

## Checkpoint status: kid-friendly gameplay and working audio

Working now:

- "Tap to Start with Sound" unlocks browser audio from a direct tap; answer and "Hear the Animal" taps also unlock audio.
- Animal sounds play through Web Audio with automatic loudness boost plus a limiter, so quiet recordings (horse, lion, crow, chicken, cat) are audible.
- Phase 1 Counting: large animal photo cards, randomized answers, auto-advance after a correct answer, double-tap lock, big phase-complete celebration.
- Wrong answers in every phase: pink "Not quite! Good try!" bubble, shaking button, gentle two-note cue (no buzzer), and no advancing.
- Phase 2 Animal ID and Phase 3 Animal Sounds use the approved photos and sounds.

Known incomplete (intentionally not filled in this checkpoint):

- **Phase 4 Colors**: has only one activity, uses a placeholder image, and has no sound.
- **Phase 5 Vehicles & Machines**: has only one activity, uses a placeholder image, and has no sound.
- The temporary "TEST DOG BARK" button and Audio Diagnostic panel are still visible and should be removed or hidden in a later pass.

## Folder structure

```text
Anna-Ruth-Learning-Adventure-V2/
  index.html
  README.md
  AGENTS.md
  css/
  js/
  images/
    animals/
    vehicles/
    backgrounds/
    ui/
  audio/
    animals/
    vehicles/
    narration/
    music/
    sound-effects/
  data/
  docs/
```

## Running locally

Open `index.html` in a browser. For best compatibility with module loading and JSON fetch, run through a simple local static server when available.

## Media licensing workflow

Track every added media asset in:

- `docs/media-credits-and-licenses.csv`

Use source priority:

1. User-supplied media
2. Public-domain media
3. Clearly licensed reusable media
