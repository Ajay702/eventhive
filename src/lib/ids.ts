import { randomInt } from "crypto";

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

// No 0/O or 1/I so codes are easy to read out at a check-in desk.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function randomCode(length: number) {
  let out = "";
  for (let i = 0; i < length; i++) out += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return out;
}

/** Unique, unguessable registration ID such as EVH-7K2M9QXP (32^8 ≈ 10^12 combinations). */
export function registrationCode() {
  return `EVH-${randomCode(8)}`;
}
