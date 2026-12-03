// ring.js — one clear job: the 12-letter ring and the arc a player traces on it.
// The ring is a circle of 12 letter tiles. A word is a contiguous arc of the ring,
// read either way round: the player extends the arc from either end, never reusing
// a tile. After every accepted word the ring TURNS one step and the used tiles
// are replaced with fresh letters, so the board never sits still.

import { drawLetter, isVowel, VOWELS } from "./letters.js";
import { pick, shuffle } from "./rng.js";
import { isWord } from "./words.js";

export const RING_SIZE = 12;
export const MIN_WORD = 3;

/** Deal a fresh ring: 12 letters with at least 3 vowels, shuffled. */
export function dealRing(rng) {
  const letters = [];
  // Guarantee vowels so the ring can almost always spell something.
  for (let i = 0; i < 3; i++) letters.push(pick(rng, VOWELS));
  while (letters.length < RING_SIZE) letters.push(drawLetter(rng));
  return shuffle(rng, letters);
}

/** The neighbour positions of a ring position, either way round. */
export function neighbours(position) {
  return [(position + RING_SIZE - 1) % RING_SIZE, (position + 1) % RING_SIZE];
}

/**
 * Can this position join the arc? A tile joins when the arc is empty (any tile
 * starts a word) or when it touches either end of the arc and is not in it yet.
 */
export function canJoinArc(arc, position) {
  if (arc.includes(position)) return false;
  if (arc.length === 0) return true;
  const [first, last] = [arc[0], arc[arc.length - 1]];
  return neighbours(first).includes(position) || neighbours(last).includes(position);
}

/**
 * Join a position to the arc, at the end it touches. Returns a new arc, or null
 * when the tile cannot join (callers show "tiles must touch on the ring").
 */
export function joinArc(arc, position) {
  if (!canJoinArc(arc, position)) return null;
  if (arc.length === 0) return [position];
  // The arc stays in the order the player traced it: a tile touching the traced
  // end extends the word forward, one touching the traced start extends it back.
  // A single tile has no start or end yet, so the second tile always extends forward.
  if (arc.length === 1) return [arc[0], position];
  const last = arc[arc.length - 1];
  if (neighbours(last).includes(position)) return [...arc, position];
  return [position, ...arc];
}

/** The word spelled by an arc of the ring, in the order the player traced it. */
export function arcWord(letters, arc) {
  return arc.map((position) => letters[position]).join("");
}

/** True when the arc wraps the ring's seam (uses both position 0 and 11). */
export function arcWrapsSeam(arc) {
  return arc.includes(0) && arc.includes(RING_SIZE - 1);
}

/**
 * Turn the ring after an accepted word: the used tiles are replaced with fresh
 * letters, then every letter steps one position round, so the board literally
 * turns under the player. Returns the new letters.
 */
export function turnRing(letters, usedPositions, rng) {
  const next = letters.slice();
  for (const position of usedPositions) next[position] = drawLetter(rng);
  // One step round: the letter at the last position moves to the first.
  return [next[RING_SIZE - 1], ...next.slice(0, RING_SIZE - 1)];
}

/** True when the ring holds no vowel at all (rare; the caller re-deals then). */
export function ringHasVowel(letters) {
  return letters.some((letter) => isVowel(letter));
}

/**
 * Find any word the ring can spell: scan every arc, longest first.
 * Returns { arc, word } or null when the ring holds no word at all.
 */
export function findPlayableArc(letters) {
  for (let length = 7; length >= MIN_WORD; length--) {
    for (let start = 0; start < RING_SIZE; start++) {
      for (const direction of [1, -1]) {
        const arc = [];
        for (let step = 0; step < length; step++) {
          arc.push((start + direction * step + RING_SIZE * 2) % RING_SIZE);
        }
        const word = arcWord(letters, arc);
        if (isWord(word)) return { arc, word };
      }
    }
  }
  return null;
}
