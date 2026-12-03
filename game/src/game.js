// game.js — one clear job: the rules of one round of Wordgyre.
// Pure logic, no DOM: it deals the ring, judges words, keeps score and time,
// and says what happened in plain words the screen can show.

import { VOWELS, wordBasePoints } from "./letters.js";
import { pick } from "./rng.js";
import { arcWord, arcWrapsSeam, dealRing, findPlayableArc, joinArc, MIN_WORD, RING_SIZE, turnRing } from "./ring.js";
import { isWord } from "./words.js";

export const ROUND_SECONDS = 120;
export const LOOP_BONUS = 10;
export const KEY_MULTIPLIER = 2;

/** Start a fresh round: deal a ring, pick its key letter, zero the score. */
export function newRound(rng) {
  let letters = dealRing(rng);
  // A round never starts on a dead ring: re-deal until some word is spellable.
  let tries = 0;
  while (findPlayableArc(letters) === null && tries < 20) {
    letters = dealRing(rng);
    tries++;
  }
  return {
    screen: "play",
    letters,
    keyLetter: pick(rng, letters.filter((letter) => VOWELS.includes(letter)) ?? letters[0]),
    arc: [],
    found: [],
    score: 0,
    timeLeft: ROUND_SECONDS,
    message: "",
    messageKind: "",
    lastPoints: null,
    paused: false,
  };
}

/** The word the player is tracing right now, or "" when nothing is traced. */
export function currentWord(state) {
  return arcWord(state.letters, state.arc);
}

/** Points the traced word would score right now, with its bonuses named. */
export function previewPoints(state) {
  const word = currentWord(state);
  if (word.length < MIN_WORD) return null;
  const base = wordBasePoints(word);
  const keyed = word.includes(state.keyLetter);
  const looped = arcWrapsSeam(state.arc);
  const total = base * (keyed ? KEY_MULTIPLIER : 1) + (looped ? LOOP_BONUS : 0);
  return { word, base, keyed, looped, total };
}

/** Trace one more tile into the word. Returns false when the tile cannot join. */
export function selectTile(state, position) {
  const next = joinArc(state.arc, position);
  if (next === null) {
    state.message = "Tiles must touch on the ring — trace an arc, either way round.";
    state.messageKind = "bad";
    return false;
  }
  state.arc = next;
  state.message = "";
  return true;
}

/** Take the last traced tile back off. */
export function undoTile(state) {
  state.arc = state.arc.slice(0, -1);
  state.message = "";
}

/** Clear the traced word. */
export function clearArc(state) {
  state.arc = [];
  state.message = "";
}

/**
 * Submit the traced word. Returns "ok", "short", "not-word" or "already-found",
 * and on "ok" scores it, turns the ring and records the word.
 */
export function submitWord(state, rng) {
  const word = currentWord(state);
  if (word.length < MIN_WORD) {
    state.message = `Too short — words need at least ${MIN_WORD} letters.`;
    state.messageKind = "bad";
    return "short";
  }
  if (!isWord(word)) {
    state.message = `"${word.toUpperCase()}" is not in the word list. The ring stays put.`;
    state.messageKind = "bad";
    return "not-word";
  }
  if (state.found.some((entry) => entry.word === word)) {
    state.message = `"${word.toUpperCase()}" is already found this round.`;
    state.messageKind = "bad";
    return "already-found";
  }
  const preview = previewPoints(state);
  const points = preview.total;
  state.found.push({ word, points, keyed: preview.keyed, looped: preview.looped });
  state.score += points;
  state.lastPoints = { word, points, keyed: preview.keyed, looped: preview.looped };
  const used = state.arc.slice();
  state.arc = [];
  state.letters = turnRing(state.letters, used, rng);
  let tail = " — the ring turns!";
  // A turn never leaves a dead ring: when no word is spellable, fresh letters.
  if (findPlayableArc(state.letters) === null) {
    let tries = 0;
    do {
      redeal(state, rng);
      tries++;
    } while (findPlayableArc(state.letters) === null && tries < 20);
    tail = " — no words left on that ring, so fresh letters!";
    state.freshDeal = true;
  }
  const bits = [];
  if (preview.keyed) bits.push(`key letter ${state.keyLetter} ×${KEY_MULTIPLIER}`);
  if (preview.looped) bits.push(`loop bonus +${LOOP_BONUS}`);
  state.message = `+${points} for "${word.toUpperCase()}"${bits.length ? ` (${bits.join(", ")})` : ""}${tail}`;
  state.messageKind = "good";
  return "ok";
}

/** One second of the round clock. Returns true when time just ran out. */
export function tickSecond(state) {
  if (state.screen !== "play" || state.paused) return false;
  state.timeLeft -= 1;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.screen = "end";
    return true;
  }
  return false;
}

/** The best word of the round so far, or null when none is found yet. */
export function bestWord(state) {
  if (state.found.length === 0) return null;
  return state.found.reduce((best, entry) => (entry.points > best.points ? entry : best));
}

/** True when the round is over. */
export function isOver(state) {
  return state.screen === "end";
}

/** Re-deal the ring (used when a deal holds no playable word at all). */
export function redeal(state, rng) {
  state.letters = dealRing(rng);
  state.arc = [];
}
