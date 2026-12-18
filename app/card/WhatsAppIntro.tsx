'use client';

import { useState } from 'react';
import { CARD_PROFILE, whatsappIntro, whatsappLink } from '@/lib/card';
import styles from './card.module.css';

/**
 * The WhatsApp introduction: the visitor types their name into the green bubble,
 * then the button opens WhatsApp with the whole message already written.
 */
export default function WhatsAppIntro({ event }: { event: string | null }) {
  const [name, setName] = useState<string>('');
  const ready = name.trim().length > 0;

  return (
    <section className={styles.panel} aria-labelledby="wa-heading">
      <p className={styles.eyebrow}>WhatsApp</p>
      <h2 id="wa-heading" className={styles.panelTitle}>
        Say hi in one tap.
      </h2>
      <p className={styles.panelText}>Type your name in the message, then send it.</p>

      <div className={styles.chat}>
        <div className={styles.chatHeader}>
          <span className={styles.avatar} aria-hidden="true">
            TN
          </span>
          <span>
            <strong>{CARD_PROFILE.fullName}</strong>
            <small>WhatsApp · {CARD_PROFILE.phoneDisplay}</small>
          </span>
        </div>
        <div className={styles.bubble}>
          <span>{whatsappIntro(event)} </span>
          <input
            className={styles.bubbleInput}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="your name"
            aria-label="Your name for the WhatsApp introduction"
            autoComplete="name"
            maxLength={60}
          />
          <small className={styles.bubbleMeta}>now ✓✓</small>
        </div>
      </div>

      <a
        className={`${styles.button} ${styles.whatsapp}`}
        href={whatsappLink(event, name)}
        target="_blank"
        rel="noopener noreferrer"
        data-ready={ready}
      >
        {ready ? 'Send on WhatsApp' : 'Open WhatsApp'}
      </a>
    </section>
  );
}
