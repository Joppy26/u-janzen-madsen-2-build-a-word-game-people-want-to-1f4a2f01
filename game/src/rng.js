// rng.js — one clear job: deterministic randomness for Wordgyre.
// Screenshot modes deal from a seed so every render is reproducible;
// live rounds seed from the clock.

/** mulberry32: a tiny seeded random-number generator. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random integer from 0 (inclusive) to n (exclusive) using rng. */
export function randomInt(rng, n) {
  return Math.floor(rng() * n);
}

/** Shuffle a copy of an array in place order using rng; returns the array. */
export function shuffle(rng, items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomInt(rng, i + 1);
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
  return items;
}

/** Pick one element of items using rng. */
export function pick(rng, items) {
  return items[randomInt(rng, items.length)];
}
