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
