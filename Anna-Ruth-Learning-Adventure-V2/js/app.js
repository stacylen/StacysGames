import { loadGameModel } from "./data-model.js";

const state = {
  model: null,
  activePhaseId: null,
  activeActivityIndex: 0,
  streak: 0,
  bestStreak: 0,
  activeAudio: null,
  answerLocked: false,
};

const narratorText = document.getElementById("narratorText");
const phaseMenu = document.getElementById("phaseMenu");
const activityPanel = document.getElementById("activityPanel");
const phaseTitle = document.getElementById("phaseTitle");
const promptText = document.getElementById("promptText");
const choiceGrid = document.getElementById("choiceGrid");
const backToMenuButton = document.getElementById("backToMenuButton");
const activityNav = document.getElementById("activityNav");
const activityCounterText = document.getElementById("activityCounterText");
const activityImage = document.getElementById("activityImage");
const countingGallery = document.getElementById("countingGallery");
const mediaPlaceholder = document.getElementById("mediaPlaceholder");
const playSoundButton = document.getElementById("playSoundButton");
const celebrationLayer = document.getElementById("celebrationLayer");
const streakValue = document.getElementById("streakValue");
const bestStreakValue = document.getElementById("bestStreakValue");

function randomLine(lines, fallback) {
  if (!Array.isArray(lines) || lines.length === 0) {
    return fallback;
  }
  return lines[Math.floor(Math.random() * lines.length)];
}

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const swapIndex = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[swapIndex];
    copy[swapIndex] = tmp;
  }
  return copy;
}

function setNarrator(text) {
  narratorText.textContent = text;
}

function updateStreakUI() {
  streakValue.textContent = String(state.streak);
  bestStreakValue.textContent = String(state.bestStreak);
}

function spawnCelebrationParticles(count, color) {
  for (let i = 0; i < count; i += 1) {
    const dot = document.createElement("div");
    dot.className = "burst";
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.bottom = `${Math.random() * 40}%`;
    dot.style.backgroundColor = color[Math.floor(Math.random() * color.length)];
    celebrationLayer.appendChild(dot);
    setTimeout(() => dot.remove(), 950);
  }
}

function celebrate(isMilestone) {
  const normalPalette = ["#ff595e", "#8ac926", "#1982c4", "#ffca3a", "#6a4c93"];
  const milestonePalette = ["#ff006e", "#ffbe0b", "#3a86ff", "#8338ec", "#fb5607"];
  spawnCelebrationParticles(isMilestone ? 42 : 22, isMilestone ? milestonePalette : normalPalette);
}

function megaCelebrate() {
  const megaPalette = ["#ff006e", "#ffbe0b", "#3a86ff", "#8338ec", "#fb5607", "#2ec4b6"];
  spawnCelebrationParticles(70, megaPalette);
  setTimeout(() => spawnCelebrationParticles(60, megaPalette), 220);
  setTimeout(() => spawnCelebrationParticles(60, megaPalette), 460);
}

function getPhaseById(phaseId) {
  return state.model.phases.find((phase) => phase.id === phaseId);
}

function clampNumber(value, min, max) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

function fadeOutAndPause(audio, startVolume, fadeOutMs) {
  const steps = 8;
  const intervalMs = Math.max(12, Math.round(fadeOutMs / steps));
  let step = 0;
  const timer = setInterval(() => {
    step += 1;
    const nextVolume = startVolume * (1 - step / steps);
    audio.volume = Math.max(0, nextVolume);
    if (step >= steps) {
      clearInterval(timer);
      audio.pause();
      audio.currentTime = 0;
      audio.volume = startVolume;
    }
  }, intervalMs);
}

function stopActiveAudio() {
  if (!state.activeAudio) {
    return;
  }
  try {
    state.activeAudio.pause();
    state.activeAudio.currentTime = 0;
  } catch (error) {
    console.warn("Could not stop active audio:", error);
  }
  state.activeAudio = null;
}

async function safePlayAudio(audioConfig) {
  if (!audioConfig || !audioConfig.src) {
    return false;
  }
  stopActiveAudio();

  const src = audioConfig.src;
  const clip = audioConfig.clip || {};
  const startSeconds = clampNumber(clip.startSeconds, 0, 3600);
  const endSeconds = typeof clip.endSeconds === "number" ? clip.endSeconds : null;
  const volume = clampNumber(typeof clip.volume === "number" ? clip.volume : 0.72, 0.15, 1);
  const fadeInMs = clampNumber(typeof clip.fadeInMs === "number" ? clip.fadeInMs : 140, 0, 1500);
  const fadeOutMs = clampNumber(typeof clip.fadeOutMs === "number" ? clip.fadeOutMs : 220, 0, 2500);
  const audio = new Audio(src);
  state.activeAudio = audio;
  audio.volume = fadeInMs > 0 ? 0 : volume;
  try {
    await new Promise((resolve) => {
      if (audio.readyState >= 1) {
        resolve();
        return;
      }
      audio.addEventListener("loadedmetadata", resolve, { once: true });
      audio.addEventListener("error", resolve, { once: true });
    });

    if (startSeconds > 0) {
      const maxStart = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration - 0.15 : startSeconds;
      audio.currentTime = Math.max(0, Math.min(startSeconds, maxStart));
    }

    if (typeof endSeconds === "number" && endSeconds > startSeconds) {
      const stopAt = endSeconds;
      const onTimeUpdate = () => {
        if (audio.currentTime >= stopAt) {
          audio.removeEventListener("timeupdate", onTimeUpdate);
          if (fadeOutMs > 0) {
            fadeOutAndPause(audio, volume, fadeOutMs);
          } else {
            audio.pause();
            audio.currentTime = 0;
            audio.volume = volume;
          }
          if (state.activeAudio === audio) {
            state.activeAudio = null;
          }
        }
      };
      audio.addEventListener("timeupdate", onTimeUpdate);
    }

    await audio.play();
    if (fadeInMs > 0) {
      const start = performance.now();
      const animate = (now) => {
        const ratio = Math.min(1, (now - start) / fadeInMs);
        audio.volume = volume * ratio;
        if (ratio < 1 && !audio.paused) {
          requestAnimationFrame(animate);
        }
      };
      requestAnimationFrame(animate);
    } else {
      audio.volume = volume;
    }

    audio.addEventListener(
      "ended",
      () => {
        if (state.activeAudio === audio) {
          state.activeAudio = null;
        }
      },
      { once: true },
    );
    return true;
  } catch (error) {
    console.warn("Audio could not be played:", error);
    if (state.activeAudio === audio) {
      state.activeAudio = null;
    }
    return false;
  }
}

function renderMedia(activity) {
  stopActiveAudio();
  countingGallery.className = "counting-gallery hidden";
  playSoundButton.classList.add("hidden");
  playSoundButton.onclick = null;
  countingGallery.textContent = "";
  activityImage.classList.add("hidden");
  activityImage.removeAttribute("src");
  activityImage.onload = null;
  activityImage.onerror = null;
  mediaPlaceholder.classList.remove("hidden");
  mediaPlaceholder.textContent = "Media placeholder";

  if (activity.countingSet && activity.countingSet.imageSrc && Number.isInteger(activity.countingSet.count)) {
    const count = clampNumber(activity.countingSet.count, 1, 5);
    countingGallery.className = `counting-gallery count-${count}`;
    mediaPlaceholder.classList.add("hidden");
    for (let i = 0; i < count; i += 1) {
      const card = document.createElement("div");
      card.className = "counting-card";
      const img = document.createElement("img");
      img.src = activity.countingSet.imageSrc;
      img.alt = `${activity.countingSet.imageAlt || "Animal"} ${i + 1}`;
      img.addEventListener("error", () => {
        card.textContent = "Animal image missing";
      });
      card.appendChild(img);
      countingGallery.appendChild(card);
    }
    return;
  }

  if (activity.image && activity.image.src) {
    activityImage.alt = activity.image.alt || "Activity image";
    activityImage.onerror = () => {
      activityImage.classList.add("hidden");
      mediaPlaceholder.classList.remove("hidden");
      mediaPlaceholder.textContent = "Image not added yet. Placeholder active.";
    };
    activityImage.onload = () => {
      activityImage.classList.remove("hidden");
      mediaPlaceholder.classList.add("hidden");
    };
    activityImage.src = activity.image.src;
  }

  if (activity.audio && activity.audio.src) {
    playSoundButton.classList.remove("hidden");
    playSoundButton.onclick = async () => {
      const played = await safePlayAudio(activity.audio);
      if (!played) {
        setNarrator("That sound file is not loaded yet. We can still pick an answer!");
      }
    };
  }
}

function disableChoiceButtons() {
  const buttons = choiceGrid.querySelectorAll("button.choice-button");
  buttons.forEach((choiceButton) => {
    choiceButton.disabled = true;
  });
}

function getProgressText(phase) {
  const total = Array.isArray(phase.activities) ? phase.activities.length : 0;
  return `${state.activeActivityIndex + 1} / ${Math.max(total, 1)}`;
}

function advanceToActivity(phaseId, nextIndex) {
  activityPanel.classList.add("question-advance");
  setTimeout(() => {
    state.activeActivityIndex = nextIndex;
    renderActivity(phaseId);
    activityPanel.classList.remove("question-advance");
  }, 220);
}

function finishPhase(phase) {
  state.answerLocked = true;
  megaCelebrate();
  setNarrator(`SUPER STAR, Anna Ruth! You finished ${phase.title}! Pick another adventure!`);
  setTimeout(() => {
    state.answerLocked = false;
    showPhaseMenu();
  }, 1700);
}

function moveForwardAfterCorrect(phase) {
  const total = Array.isArray(phase.activities) ? phase.activities.length : 0;
  const isLast = state.activeActivityIndex >= total - 1;
  if (isLast) {
    finishPhase(phase);
    return;
  }
  setTimeout(() => {
    advanceToActivity(phase.id, state.activeActivityIndex + 1);
    state.answerLocked = false;
  }, 1250);
}

function getCountingSuccessLine(activity) {
  const promptMatch = typeof activity.prompt === "string" ? activity.prompt.match(/how many\s+(.+?)\s+do you see\?/i) : null;
  const animalLabel = promptMatch && promptMatch[1] ? promptMatch[1].toLowerCase() : "animals";
  const count = String(activity.correctChoice);
  const lines = [
    `YES! ${count} ${animalLabel}! Fantastic counting, Anna Ruth!`,
    `Woo-hoo! You found ${count} ${animalLabel}!`,
    `Great job, Anna Ruth! ${count} ${animalLabel} is exactly right!`,
  ];
  return randomLine(lines, `You got it! ${count} is right!`);
}

function handleChoice(activity, choice, button) {
  if (state.answerLocked) {
    return;
  }
  const phase = getPhaseById(state.activePhaseId);
  if (!phase) {
    return;
  }
  const isCorrect = choice === activity.correctChoice;
  if (isCorrect) {
    state.answerLocked = true;
    disableChoiceButtons();
    button.classList.add("correct");
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    updateStreakUI();
    const milestone = state.streak > 0 && state.streak % 5 === 0;
    const countingWin = Boolean(activity.countingSet);
    celebrate(milestone || countingWin);
    activityPanel.classList.add("success-pop");
    setTimeout(() => activityPanel.classList.remove("success-pop"), 380);
    setNarrator(
      countingWin
        ? getCountingSuccessLine(activity)
        : milestone
        ? "Five in a row! Rocket cheers and sparkle fireworks!"
        : randomLine(state.model.narrator.successLines, "Great job!"),
    );
    moveForwardAfterCorrect(phase);
    return;
  }

  button.classList.add("incorrect");
  state.streak = 0;
  updateStreakUI();
  setNarrator("Good try, Anna Ruth! Count them one more time.");
}

function renderChoices(activity) {
  choiceGrid.textContent = "";
  const randomizedChoices = shuffleArray(activity.choices);
  randomizedChoices.forEach((choice) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice-button";
    button.textContent = choice;
    button.addEventListener("click", () => handleChoice(activity, choice, button));
    choiceGrid.appendChild(button);
  });
}

function updateActivityNav(phase) {
  const total = Array.isArray(phase.activities) ? phase.activities.length : 0;
  if (total <= 0) {
    activityNav.classList.add("hidden");
    activityCounterText.textContent = "1 / 1";
    return;
  }

  activityNav.classList.remove("hidden");
  activityCounterText.textContent = getProgressText(phase);
}

function renderActivity(phaseId) {
  const phase = getPhaseById(phaseId);
  const activities = phase && Array.isArray(phase.activities) ? phase.activities : [];
  const activity = activities[state.activeActivityIndex];
  if (!phase || !activity) {
    setNarrator("This phase is still getting ready. Let's pick another adventure!");
    return;
  }

  phaseTitle.textContent = phase.title;
  state.answerLocked = false;
  phaseMenu.classList.add("hidden");
  activityPanel.classList.toggle("counting-mode", phase.id === "counting");
  promptText.textContent = activity.prompt;
  renderMedia(activity);
  renderChoices(activity);
  updateActivityNav(phase);
  activityPanel.classList.remove("hidden");
  setNarrator(`Zooming into ${phase.title}! ${phase.subtitle}`);
}

function showPhaseMenu() {
  state.answerLocked = false;
  stopActiveAudio();
  phaseMenu.classList.remove("hidden");
  activityPanel.classList.add("hidden");
  setNarrator("Pick your next adventure phase, Anna Ruth!");
}

function renderPhaseMenu() {
  phaseMenu.textContent = "";
  state.model.phases.forEach((phase) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "phase-button";
    button.innerHTML = `${phase.title}<small>${phase.subtitle}</small>`;
    button.addEventListener("click", () => {
      state.activePhaseId = phase.id;
      state.activeActivityIndex = 0;
      renderActivity(phase.id);
    });
    phaseMenu.appendChild(button);
  });
}

async function init() {
  state.model = await loadGameModel();
  renderPhaseMenu();
  updateStreakUI();
  setNarrator(state.model.narrator.intro);
}

backToMenuButton.addEventListener("click", showPhaseMenu);
init();
