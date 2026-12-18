/**
 * Data and pure helpers for the event business card at /card.
 *
 * Everything the card shows comes from CARD_PROFILE, so the contact page, the
 * QR "show" screen and the downloadable vCard never disagree.
 */

export const CARD_PROFILE = {
  firstName: 'Tanish',
  lastName: 'Nahata',
  fullName: 'Tanish Nahata',
  title: 'Software Engineer',
  focus: 'AI Agents · Full-Stack Systems · Startups',
  email: 'tanishnahata2002@gmail.com',
  // E.164 without the plus, the format wa.me expects.
  whatsappDigits: '16084713774',
  phoneDisplay: '+1 (608) 471-3774',
  website: 'https://tanishnahata.com',
  links: [
    { label: 'LinkedIn', handle: 'linkedin.com/in/tanish-nahata', href: 'https://www.linkedin.com/in/tanish-nahata' },
    { label: 'GitHub', handle: 'github.com/tnahata', href: 'https://github.com/tnahata' },
    { label: 'X', handle: 'x.com/NahataTanish', href: 'https://x.com/NahataTanish' },
  ],
} as const;

export const CARD_PATH = '/card';
export const CARD_SHOW_PATH = '/card/show';
export const CARD_VCARD_PATH = '/card/contact';
export const EVENT_PARAM = 'event';

/** True for /card and everything under it, which render without the site nav and footer. */
export function isCardPath(pathname: string | null): boolean {
  return pathname === CARD_PATH || (pathname?.startsWith(`${CARD_PATH}/`) ?? false);
}

const EVENT_MAX_LENGTH = 40;
// Letters (any script), digits, spaces and a few separators; everything else is dropped.
const EVENT_DISALLOWED = /[^\p{L}\p{N} &'.\-]/gu;

/**
 * Cleans the ?event= value so it is safe to show and to put in a WhatsApp message.
 * Returns null when nothing usable is left.
 */
export function sanitizeEvent(raw: string | string[] | undefined): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return null;
  const cleaned = value.replace(EVENT_DISALLOWED, '').replace(/\s+/g, ' ').trim().slice(0, EVENT_MAX_LENGTH).trim();
  return cleaned.length > 0 ? cleaned : null;
}

/** The opening of the WhatsApp introduction; the visitor's name follows it. */
export function whatsappIntro(event: string | null): string {
  return event ? `Hi Tanish, we met at ${event}. My name is` : 'Hi Tanish, we just met. My name is';
}

/** A wa.me link that opens a chat with the intro and the visitor's name already typed. */
export function whatsappLink(event: string | null, visitorName: string): string {
  const name = visitorName.trim();
  const text = name ? `${whatsappIntro(event)} ${name}.` : `${whatsappIntro(event)} `;
  return `https://wa.me/${CARD_PROFILE.whatsappDigits}?text=${encodeURIComponent(text)}`;
}

/** The URL a scanned QR code opens: the card, tagged with the event when there is one. */
export function cardUrl(origin: string, event: string | null): string {
  const url = new URL(CARD_PATH, origin);
  if (event) url.searchParams.set(EVENT_PARAM, event);
  return url.toString();
}

function escapeVCard(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
}

/** A vCard 3.0 document, the version iOS and Android Contacts both import. */
export function buildVCard(event: string | null): string {
  const p = CARD_PROFILE;
  const note = event ? `Met at ${event}.` : 'Saved from tanishnahata.com/card.';
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVCard(p.lastName)};${escapeVCard(p.firstName)};;;`,
    `FN:${escapeVCard(p.fullName)}`,
    `TITLE:${escapeVCard(p.title)}`,
    `TEL;TYPE=CELL:+${p.whatsappDigits}`,
    `EMAIL;TYPE=INTERNET:${p.email}`,
    `URL:${p.website}`,
    ...p.links.map((link) => `URL;TYPE=${link.label.toUpperCase()}:${link.href}`),
    `NOTE:${escapeVCard(note)}`,
    'END:VCARD',
  ];
  return lines.join('\r\n') + '\r\n';
}
