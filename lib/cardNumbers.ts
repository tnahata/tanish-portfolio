/**
 * Phone numbers for the event card, read from the environment on the server.
 * This repo is public, so they must never be written in it.
 */

/** Numbers in E.164 without the plus, the format wa.me expects. */
export type CardNumbers = { phones: string[]; whatsapp: string | null };

const INTERNATIONAL_NUMBER = /^\+[1-9]\d{7,14}$/;

/** "+<country code> <number>" becomes digits only. Null without a leading "+", since a guessed country code reaches a stranger. */
function parseNumber(raw: string | undefined): string | null {
  const number = (raw ?? '').replace(/[\s().-]/g, '');
  return INTERNATIONAL_NUMBER.test(number) ? number.slice(1) : null;
}

/** CARD_PHONES is a comma-separated list; CARD_WHATSAPP is one number. Missing or malformed ones are left out. */
export function readCardNumbers(): CardNumbers {
  const phones = (process.env.CARD_PHONES ?? '').split(',').map(parseNumber).filter((n): n is string => n !== null);
  return { phones: [...new Set(phones)], whatsapp: parseNumber(process.env.CARD_WHATSAPP) };
}
