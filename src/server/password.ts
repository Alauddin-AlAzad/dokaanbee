import bcrypt from "bcryptjs";

const ROUNDS = 12;

export const MIN_PASSWORD = 8;

export const hashPassword = (plain: string) => bcrypt.hash(plain, ROUNDS);

export const verifyPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash);

/** A real hash to compare against when the email is unknown, so timing does not reveal which emails exist. */
export const DUMMY_HASH = "$2b$12$iwV5yFTSt4U72gm7DLjxSe0mL4sb4iCl6u88XNDw8UkbBtbGiT0Ga";
