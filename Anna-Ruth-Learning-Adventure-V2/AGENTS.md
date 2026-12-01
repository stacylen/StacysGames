# Anna Ruth Learning Adventure V2 - Agent Requirements

## Core guardrail

- Never edit files in `../Anna-Ruth-Zoo/`. Version 1 is read-only.
- All V2 implementation work must stay inside `Anna-Ruth-Learning-Adventure-V2/`.

## Game identity

- Title: **Anna Ruth's Big Learning Adventure**
- Audience: Anna Ruth, age 2.5, highly verbal and advanced for her age.
- Tone: G-rated, colorful, exciting, animated, encouraging, touch-friendly.
- Experience goal: feels like a lively children's animated adventure, not a worksheet or plain quiz.

## Narrator design

- Use an original high-energy narrator persona:
  - mischievous cartoon energy
  - excited zoo-guide personality
  - playful higher-pitched delivery
  - funny reactions and warm encouragement
- Never imitate or reproduce recognizable copyrighted character voices.
- Prefer architecture that can later swap in pre-recorded/synthesized narration.

## Feedback behavior

- Correct answers should celebrate enthusiastically using combinations of:
  applause, clapping, bells, whistles, confetti, stars, movement, dancing, rockets.
- Use fireworks only for major milestones.
- Wrong answers must stay gentle and encouraging.
- Never shame, harshly buzz, or frighten.

## Animation expectations

- Use substantial animation and varied motion.
- Avoid one-motion-for-everything behavior.
- Where practical:
  - monkeys swing
  - birds flap
  - fish swim
  - elephants sway/trunk-move
  - lions walk/stretch
  - chickens peck
  - vehicles move appropriately
- Use animated scene transitions.

## Learning phases

1. Counting
   - Ask for specific animals (example: "How many lions do you see?")
   - Avoid generic "how many animals" prompts.
   - Use large, countable subjects.
   - Include streak/progress with milestone celebrations.

2. Animal Identification
   - Use large real animal photographs where approved media exists.
   - Present two large answer choices.
   - Choices must be clearly distinct for a 2.5-year-old.
   - Do not intentionally use near-identical confusing options.

3. Animal Sounds
   - Use authentic or realistically representative licensed audio.
   - Provide large press-to-play sound controls and identify-the-animal flow.

4. Colors
   - Teach colors with recolorable objects/vehicles.
   - Do not recolor realistic animal photographs for color questions.

5. Vehicles and Machines
   - Include: Car, Pickup truck, Dump truck, Bulldozer, Road grader, 18-wheeler,
     Bicycle, Unicycle, School bus, City bus.
   - Activity types can include identity, wheel counting, color, sound, and simple purpose.

6. Gentle Safety
   - Include mild caution content for: Rattlesnake, Wasp, Spider, Grizzly bear,
     Shark, Wolf, Coyote.
   - Teach simple safety actions:
     "Stay back", "Don't touch", "Tell a grown-up", "Stay with a grown-up".
   - Never use jump scares, screams, gore, or frightening visuals.

## Animal master list

Dog, Cat, Lion, Hippopotamus, Rhinoceros, Elephant, Tiger, Monkey, Horse, Cow,
Chicken, Turkey, Donkey, Gorilla, Squirrel, Raccoon, Opossum, Deer with antlers,
Baby calf, Foal, Ox, Coyote, Wolf, Hedgehog, Grizzly bear, Salmon, Whale, Shark,
Spider, Wasp, Rattlesnake, Crow

## Media policy

- Source priority:
  1. User-supplied photos/audio
  2. Public-domain
  3. Clearly licensed reusable media
- Never use unlicensed random internet media.
- Maintain media credits/license tracking in `docs/`.
- Real photos should be large, centered, proportional, and uncropped where practical.

## Architecture and quality

- Keep V2 as modular static web app for GitHub Pages.
- Mobile-first, iPhone portrait first, desktop compatible.
- Use large touch targets, readable text, simple navigation.
- Before milestone completion verify:
  - file paths
  - JavaScript errors
  - asset loading behavior
  - responsive layout
  - graceful fallback for missing media/audio
  - no broken buttons
