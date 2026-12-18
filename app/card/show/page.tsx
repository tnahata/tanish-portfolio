import type { Metadata } from 'next';
import { headers } from 'next/headers';
import QRCode from 'qrcode';
import { CARD_PROFILE, cardUrl, meetingPlaceLabel, readMeetingPlace } from '@/lib/card';
import styles from '../card.module.css';

export const metadata: Metadata = {
  title: 'Tanish Nahata · Scan to connect',
  robots: { index: false },
};

type ShowPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const FALLBACK_ORIGIN = 'https://tanishnahata.com';

/** Origin of this request, so preview deployments encode their own URL in the QR. */
async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  if (!host) return FALLBACK_ORIGIN;
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

/** Full-screen QR to hold up at an event; scanning opens /card carrying the event and city. */
export default async function ShowPage({ searchParams }: ShowPageProps) {
  const place = readMeetingPlace(await searchParams);
  const placeLabel = meetingPlaceLabel(place);
  const target = cardUrl(await requestOrigin(), place);
  const svg = await QRCode.toString(target, { type: 'svg', errorCorrectionLevel: 'M', margin: 0, color: { dark: '#111111', light: '#ffffff' } });

  return (
    <main className={`${styles.page} ${styles.showPage}`}>
      <div className={styles.qrFrame}>
        <div className={styles.qr} role="img" aria-label={`QR code that opens ${target}`} data-target={target} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      <p className={styles.eyebrow}>Scan to connect</p>
      <h1 className={styles.showName}>{CARD_PROFILE.fullName}</h1>
      <p className={styles.org}>{CARD_PROFILE.organization}</p>
      {placeLabel && <span className={styles.eventTag}>{placeLabel}</span>}
      <p className={styles.showHint}>Save contact · WhatsApp · LinkedIn · GitHub · Email</p>
    </main>
  );
}
