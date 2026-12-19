
import { randomInt } from "node:crypto";

const CHARACTERS =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export const generateToken = (length = 32): string => {
    return Array.from(
        { length },
        () => CHARACTERS[randomInt(CHARACTERS.length)]
    ).join("");
};
