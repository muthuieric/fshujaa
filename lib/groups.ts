import { randomInt } from "node:crypto";

// No letters or digits that look alike, since people copy these from a board
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export const createJoinCode = () => Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
export const tidyJoinCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
