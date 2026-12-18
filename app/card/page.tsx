import type { Metadata } from 'next';
import { CARD_PROFILE, CARD_VCARD_PATH, EVENT_PARAM, sanitizeEvent } from '@/lib/card';
import WhatsAppIntro from './WhatsAppIntro';
import styles from './card.module.css';

export const metadata: Metadata = {
  title: 'Tanish Nahata — Contact card',
  description: 'Save my contact, say hi on WhatsApp, or find me on LinkedIn and GitHub.',
  robots: { index: false },
};

type CardPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** The page a scanned QR code opens: who I am and every way to stay in touch. */
export default async function CardPage({ searchParams }: CardPageProps) {
  const event = sanitizeEvent((await searchParams)[EVENT_PARAM]);
  const vcardHref = event ? `${CARD_VCARD_PATH}?${EVENT_PARAM}=${encodeURIComponent(event)}` : CARD_VCARD_PATH;
  const p = CARD_PROFILE;

  return (
    <main className={styles.page}>
      <div className={styles.column}>
        <section className={styles.card} aria-label="Business card">
          <div className={styles.cardTop}>
            <span className={styles.wordmark}>tanishnahata.com</span>
            {event && <span className={styles.eventTag}>{event}</span>}
          </div>
          <p className={styles.eyebrow}>{p.title}</p>
          <h1 className={styles.name}>
            {p.firstName}
            <br />
            {p.lastName}
          </h1>
          <p className={styles.focus}>{p.focus}</p>
          <div className={styles.cardFoot}>
            <span>{p.email}</span>
            <span>{p.phoneDisplay}</span>
          </div>
        </section>

        <div className={styles.actions}>
          <a className={`${styles.button} ${styles.primary}`} href={vcardHref} data-action="save-contact">
            Save contact
          </a>
          <a className={styles.button} href={`mailto:${p.email}`} data-action="email">
            Email me
          </a>
        </div>

        <WhatsAppIntro event={event} />

        <nav className={styles.links} aria-label="Profiles">
          {p.links.map((link) => (
            <a key={link.label} className={styles.linkRow} href={link.href} target="_blank" rel="noopener noreferrer">
              <span>
                <strong>{link.label}</strong>
                <small>{link.handle}</small>
              </span>
              <span aria-hidden="true">↗</span>
            </a>
          ))}
          <a className={styles.linkRow} href={p.website}>
            <span>
              <strong>Portfolio</strong>
              <small>Projects, writing and stack</small>
            </span>
            <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </div>
    </main>
  );
}
