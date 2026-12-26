import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { CARD_PROFILE, CARD_VCARD_PATH, meetingPlaceQuery, readMeetingPlace } from '@/lib/card';
import { readCardNumbers } from '@/lib/cardNumbers';
import Introduce from './Introduce';
import styles from './card.module.css';

export const metadata: Metadata = {
  title: 'Tanish Nahata · Contact card',
  description: 'Save my contact, say hi on WhatsApp or email, or find me on LinkedIn and GitHub.',
  robots: { index: false },
};

type CardPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** The page a scanned QR code opens: who I am and every way to stay in touch. */
export default async function CardPage({ searchParams }: CardPageProps) {
  const place = readMeetingPlace(await searchParams);
  const p = CARD_PROFILE;

  return (
    <main className={styles.page}>
      <div className={styles.column}>
        <section className={styles.card} aria-label="Business card">
          {/* The event stays out of sight here; it only shapes the introduction and the saved note. */}
          <div className={styles.cardTop}>
            <span className={styles.monogram} aria-hidden="true">
              TN
            </span>
          </div>
          <h1 className={styles.name}>{p.fullName}</h1>
          <p className={styles.org}>{p.organization}</p>
          <div className={styles.cardFoot}>
            <span>{p.email}</span>
          </div>
        </section>

        <div className={styles.actions}>
          <a className={`${styles.button} ${styles.primary}`} href={`${CARD_VCARD_PATH}${meetingPlaceQuery(place)}`} data-action="save-contact">
            Save contact
          </a>
          <a className={styles.button} href="#introduce" data-action="say-hi">
            Say hi
          </a>
        </div>

        <Introduce place={place} whatsapp={readCardNumbers().whatsapp} />

        <nav className={styles.links} aria-label="Profiles">
          {p.links.map((link) => (
            <a key={link.label} className={styles.linkRow} href={link.href} target="_blank" rel="noopener noreferrer">
              <span>
                <strong>{link.label}</strong>
                <small>{link.handle}</small>
              </span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          ))}
        </nav>
      </div>
    </main>
  );
}
