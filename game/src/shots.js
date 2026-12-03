// shots.js — one clear job: deterministic demo states for screenshots.
// A screenshot URL such as ?shot=play&seed=7 builds the same board every time:
// the ring is dealt from the seed, a few words are played for real through the
// game rules, and one word is left traced, mid-round. Nothing here is shown
// to a player; it only stages the three pictures the entry is judged by.

import { currentWord, newRound, redeal, selectTile, submitWord } from "./game.js";
import { makeRng } from "./rng.js";
import { findPlayableArc } from "./ring.js";

/** Play real words through the rules until count are found, re-dealing if stuck. */
function playDemoWords(state, rng, count) {
  let found = 0;
  let attempts = 0;
  while (found < count && attempts < 40) {
    attempts++;
    const hit = findPlayableArc(state.letters);
    if (hit === null) {
      redeal(state, rng);
      continue;
    }
    for (const position of hit.arc) selectTile(state, position);
    if (submitWord(state, rng) === "ok") found++;
  }
  state.message = "";
  state.arc = [];
  return found;
}

/**
 * Build the state a screenshot mode shows.
 * shot is "howto", "play" or "end"; seed fixes the deal and every draw after it.
 */
export function buildShot(shot, seed) {
  const rng = makeRng(seed);
  if (shot === "howto") {
    // A full round state shown on the title screen, so the top bar reads 0 / 2:00 / 0.
    return { ...newRound(rng), screen: "start" };
  }
  const state = newRound(rng);
  if (shot === "play") {
    playDemoWords(state, rng, 3);
    // Leave one word traced, mid-round, so the picture shows a word in progress.
    let traced = false;
    let attempts = 0;
    while (!traced && attempts < 40) {
      attempts++;
      const hit = findPlayableArc(state.letters);
      if (hit === null) {
        redeal(state, rng);
        continue;
      }
      for (const position of hit.arc) selectTile(state, position);
      traced = currentWord(state).length >= 3;
    }
    state.timeLeft = 87;
    state.message = "";
    return state;
  }
  // shot === "end": a finished round with a full word list.
  playDemoWords(state, rng, 8);
  state.timeLeft = 0;
  state.screen = "end";
  state.arc = [];
  state.message = "";
  return state;
}
