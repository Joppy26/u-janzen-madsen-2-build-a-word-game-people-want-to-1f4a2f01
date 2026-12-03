// main.js — one clear job: start Wordgyre and wire the player to it.
// It boots the screens, runs the round clock, handles mouse and keyboard,
// and stages the deterministic screenshot modes (?shot=howto|play|end&seed=N).

import { clearArc, newRound, selectTile, submitWord, tickSecond, undoTile } from "./game.js";
import { makeRng } from "./rng.js";
import { canJoinArc } from "./ring.js";
import { buildRing, mountRules, render, showScreen } from "./render.js";
import { buildShot } from "./shots.js";
import { playAccept, playEnd, playReject, playSelect, playTick, toggleSound } from "./sound.js";

const $ = (id) => document.getElementById(id);

let state = { screen: "start" };
let rng = makeRng((Date.now() % 2147483647) || 1);
let timer = null;

/** Stop the round clock. */
function stopTimer() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}

/** Start the round clock: one tick a second until time runs out. */
function startTimer() {
  stopTimer();
  timer = setInterval(() => {
    if (state.screen !== "play") return;
    if (state.timeLeft <= 11 && state.timeLeft > 1) playTick();
    if (tickSecond(state)) {
      stopTimer();
      playEnd();
    }
    render(state);
  }, 1000);
}

/** Begin a fresh round from the start or end screen. */
function startRound() {
  rng = makeRng((Date.now() % 2147483647) || 1);
  state = newRound(rng);
  render(state, { snap: true });
  startTimer();
}

/** A tile was clicked: trace it, or take the trace back to before it. */
function onTile(position) {
  if (state.screen !== "play" || state.paused) return;
  if (state.arc.includes(position)) {
    const index = state.arc.indexOf(position);
    state.arc = state.arc.slice(0, index);
    state.message = "";
    render(state);
    return;
  }
  if (selectTile(state, position)) playSelect();
  render(state);
}

/** Submit the traced word and animate the ring when it scores. */
function onSubmit() {
  if (state.screen !== "play" || state.paused) return;
  const used = state.arc.slice();
  const result = submitWord(state, rng);
  if (result === "ok") {
    playAccept();
    // A fresh deal after a dead ring snaps to its new letters; a normal turn animates.
    render(state, state.freshDeal ? { snap: true } : { turn: { usedPositions: used } });
    state.freshDeal = false;
  } else {
    playReject();
    render(state);
  }
}

/** Type a letter: trace the matching tile next to the arc, if there is one. */
function onLetterKey(letter) {
  if (state.screen !== "play" || state.paused) return;
  const wanted = letter.toUpperCase();
  for (let position = 0; position < state.letters.length; position++) {
    if (state.letters[position] === wanted && canJoinArc(state.arc, position)) {
      if (selectTile(state, position)) playSelect();
      render(state);
      return;
    }
  }
}

function wire() {
  mountRules();
  buildRing(onTile);
  $("playBtn").addEventListener("click", startRound);
  $("againBtn").addEventListener("click", startRound);
  $("submitBtn").addEventListener("click", onSubmit);
  $("undoBtn").addEventListener("click", () => {
    if (state.screen !== "play") return;
    undoTile(state);
    render(state);
  });
  $("clearBtn").addEventListener("click", () => {
    if (state.screen !== "play") return;
    clearArc(state);
    render(state);
  });
  $("howtoBtn").addEventListener("click", () => {
    if (state.screen === "play") state.paused = true;
    $("howtoOverlay").classList.remove("hidden");
  });
  $("closeHowto").addEventListener("click", () => {
    $("howtoOverlay").classList.add("hidden");
    state.paused = false;
  });
  $("soundBtn").addEventListener("click", () => {
    $("soundBtn").textContent = `Sound: ${toggleSound() ? "on" : "off"}`;
  });
  document.addEventListener("keydown", (event) => {
    if (state.screen !== "play" || state.paused) {
      if (event.key === "Enter" && state.screen === "start") startRound();
      return;
    }
    if (event.key === "Enter") onSubmit();
    else if (event.key === "Backspace") {
      undoTile(state);
      render(state);
    } else if (event.key === "Escape") {
      clearArc(state);
      render(state);
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      onLetterKey(event.key);
    }
  });
}

/** Boot: a screenshot mode stages its picture; anything else shows the title. */
function boot() {
  wire();
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  if (shot === "howto" || shot === "play" || shot === "end") {
    const seed = Number(params.get("seed") ?? "7") || 7;
    state = buildShot(shot, seed);
    showScreen(state.screen);
    render(state, { snap: true });
    return;
  }
  showScreen("start");
}

boot();
