// letters.js — one clear job: the letter bag and the point value of each letter.
// Values follow the familiar tile-game shape (common letters cheap, rare letters dear),
// with the bag weighted so a fresh ring almost always holds playable words.

export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

export const VOWELS = ["A", "E", "I", "O", "U"];

// A weighted bag: each letter appears as often as it shows up in everyday words,
// so draws feel like English instead of alphabet soup.
const BAG = (
  "AAAAAAAAA" + "BB" + "CC" + "DDDD" + "EEEEEEEEEEEE" + "FF" + "GGG" + "HH" +
  "IIIIIIIII" + "J" + "K" + "LLLL" + "MM" + "NNNNNN" + "OOOOOOOO" + "PP" + "Q" +
  "RRRRRR" + "SSSSSS" + "TTTTTT" + "UUUU" + "VV" + "WW" + "X" + "YY" + "Z"
).split("");

/** The point value of one letter. */
export function letterValue(letter) {
  return LETTER_VALUES[letter] ?? 1;
}

/** The points of a whole word, before any bonus. */
export function wordBasePoints(word) {
  let total = 0;
  for (const letter of word.toUpperCase()) total += letterValue(letter);
  return total;
}

/** Draw one letter from the bag using rng. */
export function drawLetter(rng) {
  return BAG[Math.floor(rng() * BAG.length)];
}

/** True when the letter is a vowel. */
export function isVowel(letter) {
  return VOWELS.includes(letter);
}
