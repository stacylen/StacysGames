import { loadGameModel } from "./data-model.js?v=20261203b";

const state = {
  model: null,
  activePhaseId: null,
  activeActivityIndex: 0,
  streak: 0,
  bestStreak: 0,
  activeAudio: null,
  answerLocked: false,
  audioUnlocked: false,
  audioContext: null,
  audioDiagnostics: {
    audioContextState: "not-created",
    audioUnlocked: false,
    currentAudioPath: "none",
    fileLoad: "idle",
    playResult: "idle",
    playbackError: "none",
    volume: "n/a",
    muted: "n/a",
  },
};

const narratorText = document.getElementById("narratorText");
const unlockAudioButton = document.getElementById("unlockAudioButton");
const testDogBarkButton = document.getElementById("testDogBarkButton");
const phaseMenu = document.getElementById("phaseMenu");
const activityPanel = document.getElementById("activityPanel");
const phaseTitle = document.getElementById("phaseTitle");
const promptText = document.getElementById("promptText");
const choiceGrid = document.getElementById("choiceGrid");
const feedbackBubble = document.getElementById("feedbackBubble");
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
const diagAudioContextState = document.getElementById("diagAudioContextState");
const diagAudioUnlocked = document.getElementById("diagAudioUnlocked");
const diagCurrentAudioPath = document.getElementById("diagCurrentAudioPath");
const diagFileLoad = document.getElementById("diagFileLoad");
const diagPlayResult = document.getElementById("diagPlayResult");
const diagPlaybackError = document.getElementById("diagPlaybackError");
const diagVolume = document.getElementById("diagVolume");
const diagMuted = document.getElementById("diagMuted");

const AUDIO_UNLOCK_TEST = {
  src: "./audio/animals/dog-bark-kwahmah-277058.mp3",
  clip: {
    startSeconds: 0,
    endSeconds: 0.6,
    volume: 0.82,
    fadeOutMs: 120,
  },
};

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

function updateAudioDiagnosticState(patch) {
  state.audioDiagnostics = { ...state.audioDiagnostics, ...patch };
  diagAudioContextState.textContent = state.audioDiagnostics.audioContextState;
  diagAudioUnlocked.textContent = String(state.audioDiagnostics.audioUnlocked);
  diagCurrentAudioPath.textContent = state.audioDiagnostics.currentAudioPath;
  diagFileLoad.textContent = state.audioDiagnostics.fileLoad;
  diagPlayResult.textContent = state.audioDiagnostics.playResult;
  diagPlaybackError.textContent = state.audioDiagnostics.playbackError;
  diagVolume.textContent = String(state.audioDiagnostics.volume);
  diagMuted.textContent = String(state.audioDiagnostics.muted);
}

function describeError(error) {
  if (!error) {
    return "none";
  }
  const name = error.name || "Error";
  const message = error.message || String(error);
  return `${name}: ${message}`;
}

function updateAudioUnlockUI() {
  if (state.audioUnlocked) {
    unlockAudioButton.textContent = "Sound is ready!";
    unlockAudioButton.classList.add("unlocked");
    unlockAudioButton.disabled = true;
    updateAudioDiagnosticState({ audioUnlocked: true });
    return;
  }
  unlockAudioButton.textContent = "Tap to Start with Sound";
  unlockAudioButton.classList.remove("unlocked");
  unlockAudioButton.disabled = false;
  updateAudioDiagnosticState({ audioUnlocked: false });
}

async function unlockAudioByGesture() {
  if (state.audioUnlocked) {
    return true;
  }

  const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
  try {
    if (AudioContextCtor) {
      if (!state.audioContext) {
        state.audioContext = new AudioContextCtor();
      }
      if (state.audioContext.state === "suspended") {
        await state.audioContext.resume();
      }
      updateAudioDiagnosticState({ audioContextState: state.audioContext.state });
    }
    state.audioUnlocked = true;
    updateAudioUnlockUI();
    return true;
  } catch (error) {
    console.warn("Audio unlock failed:", error);
    state.audioUnlocked = false;
    updateAudioDiagnosticState({
      audioContextState: state.audioContext ? state.audioContext.state : "not-created",
      playbackError: describeError(error),
      playResult: "unlock-rejected",
    });
    updateAudioUnlockUI();
    return false;
  }
}

// Called synchronously inside any tap so the tap itself counts as the audio-unlock gesture.
function ensureAudioContextFromGesture() {
  const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextCtor) {
    return null;
  }
  try {
    if (!state.audioContext) {
      state.audioContext = new AudioContextCtor();
    }
    if (state.audioContext.state === "suspended") {
      state.audioContext.resume().catch(() => {});
    }
    if (!state.audioUnlocked) {
      state.audioUnlocked = true;
      updateAudioUnlockUI();
    }
    return state.audioContext;
  } catch (error) {
    console.warn("Audio context could not start:", error);
    return null;
  }
}

function playToneSequence(notes, type, peakGain) {
  const ctx = state.audioContext;
  if (!ctx) {
    return;
  }
  try {
    const now = ctx.currentTime + 0.02;
    notes.forEach(([hz, offset, length]) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(hz, now + offset);
      env.gain.setValueAtTime(0.0001, now + offset);
      env.gain.exponentialRampToValueAtTime(peakGain, now + offset + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, now + offset + length);
      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + length + 0.05);
    });
  } catch (error) {
    console.warn("Tone sequence failed:", error);
  }
}

// Gentle descending "uh-oh" (two soft notes), clearly audible but never a buzzer.
function playRetryCueIfUnlocked() {
  if (!state.audioContext) {
    return;
  }
  playToneSequence(
    [
      [523.25, 0, 0.22],
      [392.0, 0.22, 0.34],
    ],
    "triangle",
    0.32,
  );
}

function playCelebrationChimeIfUnlocked(milestone) {
  if (!state.audioContext) {
    return;
  }
  const notes = milestone
    ? [
        [523.25, 0, 0.18],
        [659.25, 0.12, 0.18],
        [783.99, 0.24, 0.18],
        [1046.5, 0.36, 0.4],
      ]
    : [
        [659.25, 0, 0.16],
        [783.99, 0.12, 0.16],
        [1046.5, 0.24, 0.32],
      ];
  playToneSequence(notes, "triangle", 0.22);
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
    if (typeof state.activeAudio.stopClip === "function") {
      state.activeAudio.stopClip();
    } else {
      state.activeAudio.pause();
      state.activeAudio.currentTime = 0;
    }
  } catch (error) {
    console.warn("Could not stop active audio:", error);
  }
  state.activeAudio = null;
}

const decodedClipCache = new Map();
const TARGET_LOUDNESS = 0.3; // about -10 dBFS for the loud parts of every clip
const MAX_BOOST = 24;

async function getDecodedBuffer(src) {
  if (decodedClipCache.has(src)) {
    return decodedClipCache.get(src);
  }
  const pending = (async () => {
    const response = await fetch(src);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} for ${src}`);
    }
    const bytes = await response.arrayBuffer();
    return new Promise((resolve, reject) => {
      const result = state.audioContext.decodeAudioData(bytes, resolve, reject);
      if (result && typeof result.then === "function") {
        result.then(resolve, reject);
      }
    });
  })();
  decodedClipCache.set(src, pending);
  pending.catch(() => decodedClipCache.delete(src));
  return pending;
}

// Measures the loud portion of the clip (top 25% of 50 ms frames) so quiet recordings get boosted.
function computeLoudnessBoost(buffer, startSeconds, endSeconds) {
  const sr = buffer.sampleRate;
  const s = Math.floor(startSeconds * sr);
  const e = Math.min(buffer.length, Math.floor(endSeconds * sr));
  const frame = Math.max(1, Math.floor(sr * 0.05));
  const frameEnergies = [];
  let peak = 0;
  for (let f = s; f < e; f += frame) {
    let sum = 0;
    const fe = Math.min(e, f + frame);
    for (let c = 0; c < buffer.numberOfChannels; c += 1) {
      const data = buffer.getChannelData(c);
      for (let i = f; i < fe; i += 1) {
        const v = Math.abs(data[i]);
        sum += v * v;
        if (v > peak) {
          peak = v;
        }
      }
    }
    frameEnergies.push(sum / ((fe - f) * buffer.numberOfChannels));
  }
  if (frameEnergies.length === 0 || peak <= 0) {
    return 1;
  }
  frameEnergies.sort((a, b) => b - a);
  const top = frameEnergies.slice(0, Math.max(1, Math.ceil(frameEnergies.length * 0.25)));
  const loudRms = Math.sqrt(top.reduce((acc, x) => acc + x, 0) / top.length);
  const rmsBoost = TARGET_LOUDNESS / Math.max(loudRms, 1e-6);
  const peakBoost = 1.6 / peak; // allow a little limiter work, not heavy distortion
  return Math.max(1, Math.min(MAX_BOOST, rmsBoost, peakBoost));
}

async function playBoostedClip(audioConfig) {
  const ctx = state.audioContext;
  const src = audioConfig.src;
  const clip = audioConfig.clip || {};
  const trim = clampNumber(typeof clip.volume === "number" ? clip.volume : 0.85, 0.1, 1);
  const fadeOutMs = clampNumber(typeof clip.fadeOutMs === "number" ? clip.fadeOutMs : 180, 0, 2500);

  updateAudioDiagnosticState({ currentAudioPath: src, fileLoad: "loading", playResult: "pending", playbackError: "none", muted: false });
  const buffer = await getDecodedBuffer(src);
  updateAudioDiagnosticState({ fileLoad: `loaded (${buffer.duration.toFixed(2)}s)` });

  const startSeconds = Math.min(clampNumber(clip.startSeconds, 0, 3600), Math.max(0, buffer.duration - 0.1));
  const rawEnd = typeof clip.endSeconds === "number" ? clip.endSeconds : buffer.duration;
  const endSeconds = Math.max(startSeconds + 0.1, Math.min(rawEnd, buffer.duration));
  const duration = endSeconds - startSeconds;
  const boost = computeLoudnessBoost(buffer, startSeconds, endSeconds);
  const finalGain = boost * trim;

  if (ctx.state === "suspended") {
    await ctx.resume();
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const gainNode = ctx.createGain();
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -8;
  limiter.knee.value = 4;
  limiter.ratio.value = 16;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.12;
  source.connect(gainNode);
  gainNode.connect(limiter);
  limiter.connect(ctx.destination);

  const t0 = ctx.currentTime + 0.01;
  gainNode.gain.setValueAtTime(finalGain, t0);
  const fadeSeconds = Math.min(fadeOutMs / 1000, duration / 2);
  if (fadeSeconds > 0) {
    gainNode.gain.setValueAtTime(finalGain, t0 + duration - fadeSeconds);
    gainNode.gain.linearRampToValueAtTime(0.0001, t0 + duration);
  }
  source.start(t0, startSeconds, duration);

  const handle = {
    stopClip() {
      try {
        source.stop();
      } catch (error) {
        // already stopped
      }
    },
  };
  state.activeAudio = handle;
  source.onended = () => {
    if (state.activeAudio === handle) {
      state.activeAudio = null;
    }
  };
  updateAudioDiagnosticState({
    playResult: "resolved (web-audio)",
    volume: `trim ${trim.toFixed(2)} x boost ${boost.toFixed(1)} = ${finalGain.toFixed(2)}`,
    muted: false,
  });
  return true;
}

async function safePlayAudio(audioConfig) {
  if (!audioConfig || !audioConfig.src) {
    updateAudioDiagnosticState({
      currentAudioPath: "none",
      fileLoad: "missing-src",
      playResult: "rejected",
      playbackError: "Error: Missing audio source",
    });
    return false;
  }
  stopActiveAudio();

  if (state.audioContext) {
    try {
      return await playBoostedClip(audioConfig);
    } catch (error) {
      console.warn("Boosted playback failed, falling back to basic audio:", error);
      updateAudioDiagnosticState({ playbackError: `web-audio: ${describeError(error)}` });
    }
  }
  return playBasicAudio(audioConfig);
}

async function playBasicAudio(audioConfig) {
  const src = audioConfig.src;
  const clip = audioConfig.clip || {};
  const startSeconds = clampNumber(clip.startSeconds, 0, 3600);
  const endSeconds = typeof clip.endSeconds === "number" ? clip.endSeconds : null;
  const volume = clampNumber(typeof clip.volume === "number" ? clip.volume : 0.68, 0.2, 1);
  const fadeOutMs = clampNumber(typeof clip.fadeOutMs === "number" ? clip.fadeOutMs : 220, 0, 2500);
  const audio = new Audio(src);
  audio.preload = "auto";
  audio.muted = false;
  audio.volume = volume;
  state.activeAudio = audio;
  updateAudioDiagnosticState({
    currentAudioPath: src,
    fileLoad: "loading",
    playResult: "pending",
    playbackError: "none",
    volume: audio.volume.toFixed(2),
    muted: audio.muted,
  });
  try {
    audio.addEventListener(
      "loadeddata",
      () => {
        updateAudioDiagnosticState({ fileLoad: "loaded" });
      },
      { once: true },
    );
    audio.addEventListener(
      "error",
      () => {
        updateAudioDiagnosticState({ fileLoad: "error" });
      },
      { once: true },
    );
    const applyClipStart = () => {
      if (startSeconds <= 0) {
        return;
      }
      const maxStart = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration - 0.15 : startSeconds;
      audio.currentTime = Math.max(0, Math.min(startSeconds, maxStart));
    };
    if (audio.readyState >= 1) {
      applyClipStart();
    } else {
      audio.addEventListener("loadedmetadata", applyClipStart, { once: true });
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
    updateAudioDiagnosticState({
      playResult: "resolved",
      playbackError: "none",
      volume: audio.volume.toFixed(2),
      muted: audio.muted,
    });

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
    updateAudioDiagnosticState({
      playResult: "rejected",
      playbackError: describeError(error),
      volume: audio.volume.toFixed(2),
      muted: audio.muted,
    });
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
    playSoundButton.textContent = "Hear the Animal";
    playSoundButton.onclick = async () => {
      ensureAudioContextFromGesture();
      const unlocked = await unlockAudioByGesture();
      if (!unlocked) {
        setNarrator("Let's tap Tap to Start with Sound first.");
        return;
      }
      const played = await safePlayAudio(activity.audio);
      if (!played) {
        setNarrator("Oops! That sound did not play this time. Tap Hear the Animal again.");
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

let feedbackTimer = null;

function showFeedbackBubble(kind, icon, message, durationMs) {
  if (!feedbackBubble) {
    return;
  }
  clearTimeout(feedbackTimer);
  feedbackBubble.className = "feedback-bubble hidden";
  feedbackBubble.textContent = "";
  void feedbackBubble.offsetWidth; // restart bounce animation on repeated taps
  const iconEl = document.createElement("span");
  iconEl.className = "feedback-icon";
  iconEl.textContent = icon;
  feedbackBubble.appendChild(iconEl);
  feedbackBubble.appendChild(document.createTextNode(message));
  feedbackBubble.className = `feedback-bubble ${kind}`;
  if (durationMs) {
    feedbackTimer = setTimeout(hideFeedbackBubble, durationMs);
  }
}

function hideFeedbackBubble() {
  clearTimeout(feedbackTimer);
  if (feedbackBubble) {
    feedbackBubble.className = "feedback-bubble hidden";
    feedbackBubble.textContent = "";
  }
}

function getRetryLine(phase, activity) {
  if (activity.countingSet || (phase && phase.id === "counting")) {
    return "Good try, Anna Ruth! Count them one more time.";
  }
  if (activity.audio) {
    return "Good try, Anna Ruth! Listen again and pick another one.";
  }
  return randomLine(
    ["Good try, Anna Ruth! Let's try another one.", "Oopsie! Good try! Pick a different one."],
    "Good try, Anna Ruth! Let's try again.",
  );
}

function handleChoice(activity, choice, button) {
  if (state.answerLocked) {
    return;
  }
  const phase = getPhaseById(state.activePhaseId);
  if (!phase) {
    return;
  }
  ensureAudioContextFromGesture();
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
    playCelebrationChimeIfUnlocked(milestone);
    activityPanel.classList.add("success-pop");
    setTimeout(() => activityPanel.classList.remove("success-pop"), 380);
    const successLine = countingWin
      ? getCountingSuccessLine(activity)
      : milestone
      ? "Five in a row! Rocket cheers and sparkle fireworks!"
      : randomLine(state.model.narrator.successLines, "Great job!");
    setNarrator(successLine);
    showFeedbackBubble("great-job", "🎉", successLine, 0);
    moveForwardAfterCorrect(phase);
    return;
  }

  button.classList.remove("incorrect");
  void button.offsetWidth;
  button.classList.add("incorrect");
  activityPanel.classList.remove("retry-pop");
  void activityPanel.offsetWidth;
  activityPanel.classList.add("retry-pop");
  setTimeout(() => activityPanel.classList.remove("retry-pop"), 420);
  playRetryCueIfUnlocked();
  state.streak = 0;
  updateStreakUI();
  const retryLine = getRetryLine(phase, activity);
  setNarrator(retryLine);
  showFeedbackBubble("try-again", "🤔", `Not quite! ${retryLine.replace(/^Good try, Anna Ruth! /, "Good try! ")}`, 2600);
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
  hideFeedbackBubble();
  renderMedia(activity);
  renderChoices(activity);
  updateActivityNav(phase);
  activityPanel.classList.remove("hidden");
  setNarrator(`Zooming into ${phase.title}! ${phase.subtitle}`);
}

function showPhaseMenu() {
  state.answerLocked = false;
  stopActiveAudio();
  hideFeedbackBubble();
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
  updateAudioUnlockUI();
  updateAudioDiagnosticState({
    audioContextState: state.audioContext ? state.audioContext.state : "not-created",
    audioUnlocked: state.audioUnlocked,
  });
  setNarrator(state.model.narrator.intro);
}

unlockAudioButton.addEventListener("click", async () => {
  const unlocked = await unlockAudioByGesture();
  if (!unlocked) {
    setNarrator("Tap again and we will get the sound ready.");
    return;
  }
  const warmupPlayed = await safePlayAudio(AUDIO_UNLOCK_TEST);
  if (warmupPlayed) {
    setNarrator("Awesome! Sound is ready. Tap TEST DOG BARK or Hear the Animal!");
    return;
  }
  setNarrator("Sound unlock worked, but bark playback failed. Check Audio Diagnostic.");
});

testDogBarkButton.addEventListener("click", async () => {
  const unlocked = await unlockAudioByGesture();
  if (!unlocked) {
    setNarrator("Please tap Tap to Start with Sound first.");
    return;
  }
  const played = await safePlayAudio(AUDIO_UNLOCK_TEST);
  if (played) {
    setNarrator("Dog bark played! Tap again to replay.");
    return;
  }
  setNarrator("Dog bark failed. See Audio Diagnostic for exact error.");
});

backToMenuButton.addEventListener("click", showPhaseMenu);
init();
