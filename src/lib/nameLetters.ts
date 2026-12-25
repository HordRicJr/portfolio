export type NameLetter = {
  /** The letter as it is shown: a capital, with its accent. */
  char: string;
  /** Its place in the alphabet, a = 0. */
  motif: number;
};

/** Letters that Unicode does not split into a base letter and an accent. */
const PLAIN: Record<string, string> = { ɔ: "o", ɛ: "e", ɖ: "d", ƒ: "f", ɣ: "g", ŋ: "n", ʋ: "v", ø: "o", ł: "l", đ: "d", ı: "i" };
const PAIRS: Record<string, string> = { œ: "oe", æ: "ae", ß: "ss" };

/** Splits a full name into words of letters. Accents and case do not change the motif. */
export function nameWords(name: string): NameLetter[][] {
  return name
    .normalize("NFC")
    .toLowerCase()
    .replace(/[œæß]/g, (pair) => PAIRS[pair])
    .split(/[^\p{L}\p{M}]+/u)
    .map((word) =>
      Array.from(word)
        .filter((letter) => /\p{L}/u.test(letter))
        .map((letter) => {
          const base = PLAIN[letter] ?? letter.normalize("NFD")[0];
          // Other alphabets have no drawing of their own; they share these ones.
          return { char: letter.toUpperCase(), motif: (base.codePointAt(0)! - 97 + 26 * 5000) % 26 };
        }),
    )
    .filter((word) => word.length > 0);
}

/**
 * The cells of one printed row, in reading order. Each row starts further into
 * the name, so that the same letter never forms a column.
 */
export function printRow(length: number, row: number) {
  const step = Math.max(1, Math.floor(length * 0.38));
  return Array.from({ length }, (_, i) => (i + row * step) % length);
}
