import { loadGameModel } from "./data-model.js";

const state = {
  model: null,
  activePhaseId: null,
  streak: 0,
  bestStreak: 0,
};

const narratorText = document.getElementById("narratorText");
const phaseMenu = document.getElementById("phaseMenu");
const activityPanel = document.getElementById("activityPanel");
const phaseTitle = document.getElementById("phaseTitle");
const promptText = document.getElementById("promptText");
const choiceGrid = document.getElementById("choiceGrid");
const backToMenuButton = document.getElementById("backToMenuButton");
const activityImage = document.getElementById("activityImage");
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

function getPhaseById(phaseId) {
  return state.model.phases.find((phase) => phase.id === phaseId);
}

function getFirstActivity(phaseId) {
  const phase = getPhaseById(phaseId);
  return phase && Array.isArray(phase.activities) ? phase.activities[0] : null;
}

async function safePlayAudio(src) {
  const audio = new Audio(src);
  try {
    await audio.play();
    return true;
  } catch (error) {
    console.warn("Audio could not be played:", error);
    return false;
  }
}

function renderMedia(activity) {
  playSoundButton.classList.add("hidden");
  playSoundButton.onclick = null;
  activityImage.classList.add("hidden");
  activityImage.removeAttribute("src");
  activityImage.onload = null;
  activityImage.onerror = null;
  mediaPlaceholder.classList.remove("hidden");
  mediaPlaceholder.textContent = "Media placeholder";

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
      const played = await safePlayAudio(activity.audio.src);
      if (!played) {
        setNarrator("That sound file is not loaded yet. We can still pick an answer!");
      }
    };
  }
}

function handleChoice(activity, choice, button) {
  const isCorrect = choice === activity.correctChoice;
  if (isCorrect) {
    button.classList.add("correct");
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    updateStreakUI();
    const milestone = state.streak > 0 && state.streak % 5 === 0;
    celebrate(milestone);
    setNarrator(
      milestone
        ? "Five in a row! Rocket cheers and sparkle fireworks!"
        : randomLine(state.model.narrator.successLines, "Great job!"),
    );
    return;
  }

  button.classList.add("incorrect");
  state.streak = 0;
  updateStreakUI();
  setNarrator(randomLine(state.model.narrator.retryLines, "Good try! Let's look again!"));
}

function renderChoices(activity) {
  choiceGrid.textContent = "";
  activity.choices.forEach((choice) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice-button";
    button.textContent = choice;
    button.addEventListener("click", () => handleChoice(activity, choice, button));
    choiceGrid.appendChild(button);
  });
}

function renderActivity(phaseId) {
  const phase = getPhaseById(phaseId);
  const activity = getFirstActivity(phaseId);
  if (!phase || !activity) {
    setNarrator("This phase is still getting ready. Let's pick another adventure!");
    return;
  }

  phaseTitle.textContent = phase.title;
  promptText.textContent = activity.prompt;
  renderMedia(activity);
  renderChoices(activity);
  activityPanel.classList.remove("hidden");
  setNarrator(`Zooming into ${phase.title}! ${phase.subtitle}`);
}

function showPhaseMenu() {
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
