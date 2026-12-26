/**
 * Data and pure helpers for the event business card at /card.
 *
 * Everything the card shows comes from CARD_PROFILE, so the contact page, the
 * QR "show" screen and the downloadable vCard never disagree. Phone numbers are
 * the exception: they live in the environment, see lib/cardNumbers.ts.
 */

import type { CardNumbers } from './cardNumbers';

export const CARD_PROFILE = {
  firstName: 'Tanish',
  lastName: 'Nahata',
  fullName: 'Tanish Nahata',
  // Shown as an affiliation, not a job title.
  organization: 'APT Electronics',
  email: 'tanish@tanishnahata.com',
  links: [
    { label: 'LinkedIn', vcardType: 'LINKEDIN', handle: 'linkedin.com/in/tanish-nahata', href: 'https://www.linkedin.com/in/tanish-nahata' },
    { label: 'GitHub', vcardType: 'GITHUB', handle: 'github.com/tnahata', href: 'https://github.com/tnahata' },
    { label: 'X', vcardType: 'X', handle: 'x.com/NahataTanish', href: 'https://x.com/NahataTanish' },
    { label: 'APT Electronics', vcardType: 'WORK', handle: 'aptindia.net', href: 'https://www.aptindia.net' },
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

export const CITY_PARAM = 'city';

const EVENT_MAX_LENGTH = 40;
const CITY_MAX_LENGTH = 30;
// Visitor fields are free text, but bounded so the prefilled message stays readable.
export const VISITOR_FIELD_MAX_LENGTH = 60;
// Letters and their marks (any script), digits, spaces and the symbols names use ("AI/ML", "C++"); everything else is dropped.
const TEXT_DISALLOWED = /[^\p{L}\p{M}\p{N} &'.,/+#()\-]/gu;

/** Where we met, read from the QR link (?event=…&city=…). */
export type MeetingPlace = { event: string | null; city: string | null };

/** What the visitor tells me about themselves on the card. */
export type Visitor = { name: string; company: string; topic: string };

type SearchParams = Record<string, string | string[] | undefined>;

function sanitizeText(raw: string | string[] | null | undefined, maxLength: number): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return null;
  const cleaned = value.replace(TEXT_DISALLOWED, '').replace(/\s+/g, ' ').trim().slice(0, maxLength).trim();
  return cleaned.length > 0 ? cleaned : null;
}

/** Cleans a ?event= value so it is safe to show and to put in a message. Null when nothing usable is left. */
export function sanitizeEvent(raw: string | string[] | null | undefined): string | null {
  return sanitizeText(raw, EVENT_MAX_LENGTH);
}

/** Reads and cleans the meeting place from the page's query string. */
export function readMeetingPlace(params: SearchParams | URLSearchParams): MeetingPlace {
  const get = (key: string) => (params instanceof URLSearchParams ? params.get(key) : params[key]);
  return { event: sanitizeEvent(get(EVENT_PARAM)), city: sanitizeText(get(CITY_PARAM), CITY_MAX_LENGTH) };
}

/** Query string that carries the meeting place to another card URL, including the leading "?" when non-empty. */
export function meetingPlaceQuery(place: MeetingPlace): string {
  const params = new URLSearchParams();
  if (place.event) params.set(EVENT_PARAM, place.event);
  if (place.city) params.set(CITY_PARAM, place.city);
  const query = params.toString();
  return query ? `?${query}` : '';
}

/** "Mumbai" / "JITO Connect · Mumbai" / null: the short label shown on the card and QR screen. */
export function meetingPlaceLabel(place: MeetingPlace): string | null {
  const parts = [place.event, place.city].filter((part): part is string => part !== null);
  return parts.length > 0 ? parts.join(' · ') : null;
}

/** "18 Dec": the visitor's local date, so the message says when we met. */
export function formatMetDate(date: Date): string {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function sentence(text: string): string {
  const trimmed = text.trim().replace(/[.\s]+$/, '');
  return trimmed ? `${trimmed}.` : '';
}

/**
 * The introduction the visitor sends me, on WhatsApp or by email.
 * Example: "Hi Tanish, we met at JITO Connect in Mumbai on 18 Dec. I'm Priya Shah from Acme. We talked about agent evals."
 */
export function composeIntro(place: MeetingPlace, visitor: Visitor, metDate: string | null): string {
  let met = 'Hi Tanish, we met';
  if (place.event) met += ` at ${place.event}`;
  if (place.city) met += ` in ${place.city}`;
  if (!place.event && !place.city) met = 'Hi Tanish, we just met';
  if (metDate) met += ` on ${metDate}`;

  const name = visitor.name.trim();
  const company = visitor.company.trim();
  const topic = visitor.topic.trim();
  const parts = [sentence(met)];
  if (name) parts.push(sentence(company ? `I'm ${name} from ${company}` : `I'm ${name}`));
  else if (company) parts.push(sentence(`I'm from ${company}`));
  if (topic) parts.push(sentence(`We talked about ${topic}`));
  return parts.join(' ');
}

/** Email subject for the introduction, e.g. "Priya Shah: we met at JITO Connect". */
export function introSubject(place: MeetingPlace, visitor: Visitor): string {
  const where = place.event ?? place.city;
  const about = where ? `we met at ${where}` : 'nice to meet you';
  const name = visitor.name.trim();
  return name ? `${name}: ${about}` : about.charAt(0).toUpperCase() + about.slice(1);
}

/** A wa.me link that opens a chat with the introduction already typed. */
export function whatsappLink(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/** Gmail's web compose window, which works where no mail app is set up for mailto: links. */
export function gmailComposeLink(subject: string, body: string): string {
  const params = new URLSearchParams({ view: 'cm', fs: '1', to: CARD_PROFILE.email, su: subject, body });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

/** A mailto: link for the visitor's own mail app. */
export function mailtoLink(subject: string, body: string): string {
  return `mailto:${CARD_PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** The URL a scanned QR code opens: the card, carrying where we met. */
export function cardUrl(origin: string, place: MeetingPlace): string {
  return new URL(`${CARD_PATH}${meetingPlaceQuery(place)}`, origin).toString();
}

function escapeVCard(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
}

/** One TEL line per number, with the WhatsApp one labelled so it is clear which to message. */
function phoneLines({ phones, whatsapp }: CardNumbers): string[] {
  const numbers = whatsapp && !phones.includes(whatsapp) ? [...phones, whatsapp] : phones;
  return numbers.flatMap((number) =>
    number === whatsapp ? [`item1.TEL:+${number}`, 'item1.X-ABLabel:WhatsApp'] : [`TEL;TYPE=CELL:+${number}`],
  );
}

/** A vCard 3.0 document, the version iOS and Android Contacts both import. */
export function buildVCard(place: MeetingPlace, numbers: CardNumbers): string {
  const p = CARD_PROFILE;
  const label = [place.event, place.city].filter(Boolean).join(', ');
  const note = label ? `Met at ${label}.` : 'Saved from tanishnahata.com/card.';
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVCard(p.lastName)};${escapeVCard(p.firstName)};;;`,
    `FN:${escapeVCard(p.fullName)}`,
    `ORG:${escapeVCard(p.organization)}`,
    ...phoneLines(numbers),
    `EMAIL;TYPE=INTERNET:${p.email}`,
    ...p.links.map((link) => `URL;TYPE=${link.vcardType}:${link.href}`),
    `NOTE:${escapeVCard(note)}`,
    'END:VCARD',
  ];
  return lines.join('\r\n') + '\r\n';
}
