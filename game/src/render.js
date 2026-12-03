// render.js — one clear job: draw Wordgyre's screens into the DOM.
// It owns the 12 ring tiles, keeps each tile's position as the ring turns,
// and turns game state into readable text on every screen.

import { currentWord, previewPoints, bestWord } from "./game.js";
import { RING_SIZE } from "./ring.js";

const RING_RADIUS = 196;
const STEP_DEGREES = 360 / RING_SIZE;

const $ = (id) => document.getElementById(id);

const screens = {
  start: () => $("screen-start"),
  play: () => $("screen-play"),
  end: () => $("screen-end"),
};

// One tile element per slot; a slot travels round the ring as it turns.
const tiles = [];
let tileAngles = [];
let tilePositions = [];

function tileTransform(angle) {
  return `rotate(${angle}deg) translateY(${-RING_RADIUS}px) rotate(${-angle}deg)`;
}

/** Build the 12 tiles once; onTile receives the tile's current ring position. */
export function buildRing(onTile) {
  const ring = $("ring");
  ring.textContent = "";
  tiles.length = 0;
  tileAngles = [];
  tilePositions = [];
  for (let slot = 0; slot < RING_SIZE; slot++) {
    const el = document.createElement("div");
    el.className = "tile";
    el.addEventListener("click", () => onTile(tilePositions[slot]));
    ring.appendChild(el);
    tiles.push(el);
    tileAngles.push(slot * STEP_DEGREES);
    tilePositions.push(slot);
  }
}

/** Copy the how-to-play rules into the start screen and the overlay. */
export function mountRules() {
  const template = $("rulesTemplate");
  for (const target of ["rulesStart", "rulesOverlay"]) {
    const host = $(target);
    host.textContent = "";
    host.appendChild(template.content.cloneNode(true));
  }
}

/** Place every tile at its position at once, with no travel animation. */
function snapTiles(letters) {
  for (let slot = 0; slot < RING_SIZE; slot++) {
    tileAngles[slot] = tilePositions[slot] * STEP_DEGREES;
    const el = tiles[slot];
    el.style.transition = "none";
    el.style.transform = tileTransform(tileAngles[slot]);
    el.textContent = letters[tilePositions[slot]];
    el.classList.remove("selected", "pop");
    void el.offsetWidth;
    el.style.transition = "";
  }
}

/**
 * Animate one turn of the ring: every slot steps one position round, and the
 * slots that land on a replaced tile pop with their fresh letter.
 */
function turnTiles(letters, usedPositions) {
  const fresh = usedPositions.map((p) => (p + 1) % RING_SIZE);
  for (let slot = 0; slot < RING_SIZE; slot++) {
    tilePositions[slot] = (tilePositions[slot] + 1) % RING_SIZE;
    tileAngles[slot] += STEP_DEGREES;
    const el = tiles[slot];
    el.style.transform = tileTransform(tileAngles[slot]);
    el.textContent = letters[tilePositions[slot]];
    el.classList.remove("pop");
    if (fresh.includes(tilePositions[slot])) {
      void el.offsetWidth;
      el.classList.add("pop");
    }
  }
}

/** Show one screen and hide the other two. */
export function showScreen(name) {
  for (const [key, get] of Object.entries(screens)) {
    get().classList.toggle("hidden", key !== name);
  }
}

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function renderTopbar(state) {
  $("score").textContent = String(state.score);
  const time = $("time");
  time.textContent = formatTime(state.timeLeft);
  time.classList.toggle("low", state.timeLeft <= 10 && state.screen === "play");
  $("wordCount").textContent = String(state.found.length);
}

function renderWordBar(state) {
  const word = currentWord(state);
  const current = $("currentWord");
  if (word === "") {
    current.textContent = "Trace an arc on the ring…";
    current.classList.add("word-empty");
  } else {
    current.textContent = word.toUpperCase();
    current.classList.remove("word-empty");
  }
  const preview = previewPoints(state);
  $("pointsPreview").textContent = preview === null ? "" : `${preview.total} pts${preview.keyed ? "  ·  key letter ×2" : ""}${preview.looped ? "  ·  loop bonus +10" : ""}`;
  const message = $("message");
  message.textContent = state.message;
  message.className = `message ${state.messageKind}`;
}

function renderFoundList(state) {
  const list = $("foundList");
  list.textContent = "";
  const found = state.found.slice().reverse();
  for (const entry of found) {
    const li = document.createElement("li");
    const word = document.createElement("span");
    word.textContent = entry.word.toUpperCase();
    const right = document.createElement("span");
    const pts = document.createElement("span");
    pts.className = "pts";
    pts.textContent = `+${entry.points}`;
    right.appendChild(pts);
    if (entry.keyed) {
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = "KEY ×2";
      right.appendChild(tag);
    }
    if (entry.looped) {
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = "LOOP +10";
      right.appendChild(tag);
    }
    li.appendChild(word);
    li.appendChild(right);
    list.appendChild(li);
  }
  $("foundEmpty").classList.toggle("hidden", state.found.length > 0);
}

function renderEnd(state) {
  $("finalScore").textContent = String(state.score);
  $("finalCount").textContent = String(state.found.length);
  const best = bestWord(state);
  $("finalBest").textContent = best === null ? "—" : `${best.word.toUpperCase()} (+${best.points})`;
  const list = $("finalList");
  list.textContent = "";
  for (const entry of state.found) {
    const li = document.createElement("li");
    const word = document.createElement("span");
    word.textContent = entry.word.toUpperCase();
    const pts = document.createElement("span");
    pts.className = "pts";
    pts.textContent = `+${entry.points}`;
    li.appendChild(word);
    li.appendChild(pts);
    list.appendChild(li);
  }
}

/**
 * Draw the whole game from state. Pass { turn: { usedPositions } } on the frame
 * right after a word is accepted so the ring visibly turns; pass { snap: true }
 * for a fresh deal so tiles jump to their places without travelling.
 */
export function render(state, opts = {}) {
  showScreen(state.screen);
  renderTopbar(state);
  if (state.screen === "play") {
    $("keyLetter").textContent = state.keyLetter;
    if (opts.snap) {
      tilePositions = Array.from({ length: RING_SIZE }, (_, i) => i);
      snapTiles(state.letters);
    } else if (opts.turn) {
      turnTiles(state.letters, opts.turn.usedPositions);
    } else {
      for (let slot = 0; slot < RING_SIZE; slot++) {
        tiles[slot].textContent = state.letters[tilePositions[slot]];
      }
    }
    for (let slot = 0; slot < RING_SIZE; slot++) {
      tiles[slot].classList.toggle("selected", state.arc.includes(tilePositions[slot]));
    }
    renderWordBar(state);
    renderFoundList(state);
  } else if (state.screen === "end") {
    renderEnd(state);
  }
}
