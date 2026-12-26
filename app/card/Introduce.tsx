'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  CARD_PROFILE,
  composeIntro,
  formatMetDate,
  gmailComposeLink,
  introSubject,
  mailtoLink,
  type MeetingPlace,
  type Visitor,
  VISITOR_FIELD_MAX_LENGTH,
  whatsappLink,
} from '@/lib/card';
import styles from './card.module.css';

const COPY_RESET_MS = 2000;
const EMPTY_VISITOR: Visitor = { name: '', company: '', topic: '' };

// The meeting date is the visitor's local day, which the server cannot know: the server
// renders without it and the client fills it in on hydration.
const noSubscription = () => () => {};
const localMetDate = (): string | null => formatMetDate(new Date());
const serverMetDate = (): string | null => null;

const FIELDS: { key: keyof Visitor; label: string; placeholder: string; autoComplete: string }[] = [
  { key: 'name', label: 'Your name', placeholder: 'Your name', autoComplete: 'name' },
  { key: 'company', label: 'Company or role (optional)', placeholder: 'Company or role (optional)', autoComplete: 'organization' },
  { key: 'topic', label: 'What we talked about (optional)', placeholder: 'What we talked about (optional)', autoComplete: 'off' },
];

/**
 * The visitor fills in who they are; the same introduction (where and when we met,
 * their name, company and topic) is then sent on WhatsApp or by email.
 */
export default function Introduce({ place, whatsapp }: { place: MeetingPlace; whatsapp: string | null }) {
  const [visitor, setVisitor] = useState<Visitor>(EMPTY_VISITOR);
  const metDate = useSyncExternalStore(noSubscription, localMetDate, serverMetDate);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), COPY_RESET_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const intro = composeIntro(place, visitor, metDate);
  const subject = introSubject(place, visitor);
  const ready = visitor.name.trim().length > 0;

  const copyEmail = () => {
    navigator.clipboard.writeText(CARD_PROFILE.email).then(() => setCopied(true), () => setCopied(false));
  };

  return (
    <section id="introduce" className={styles.panel} aria-labelledby="intro-heading">
      <p className={styles.eyebrow}>Introduce yourself</p>
      <h2 id="intro-heading" className={styles.panelTitle}>
        Say hi in one tap.
      </h2>
      <p className={styles.panelText}>Fill this in and I&apos;ll know exactly where we met.</p>

      <div className={styles.fields}>
        {FIELDS.map((field) => (
          <input
            key={field.key}
            className={styles.field}
            value={visitor[field.key]}
            onChange={(e) => setVisitor((v) => ({ ...v, [field.key]: e.target.value }))}
            placeholder={field.placeholder}
            aria-label={field.label}
            autoComplete={field.autoComplete}
            maxLength={VISITOR_FIELD_MAX_LENGTH}
            data-field={field.key}
          />
        ))}
      </div>

      <div className={styles.chat}>
        <div className={styles.chatHeader}>
          <span className={styles.avatar} aria-hidden="true">
            TN
          </span>
          <span>
            <strong>{CARD_PROFILE.fullName}</strong>
            {whatsapp && <small>WhatsApp</small>}
          </span>
        </div>
        <div className={styles.bubble} data-part="intro-preview" aria-live="polite">
          {intro}
          <small className={styles.bubbleMeta}>now ✓✓</small>
        </div>
      </div>

      {whatsapp && (
        <a
          className={`${styles.button} ${styles.whatsapp}`}
          href={whatsappLink(whatsapp, intro)}
          target="_blank"
          rel="noopener noreferrer"
          data-action="whatsapp"
          data-ready={ready}
        >
          {ready ? 'Send on WhatsApp' : 'Open WhatsApp'}
        </a>
      )}

      <p className={styles.orLabel}>
        {whatsapp ? 'or email' : 'Email'} {CARD_PROFILE.email}
      </p>
      <div className={styles.emailRow}>
        <a className={styles.button} href={gmailComposeLink(subject, intro)} target="_blank" rel="noopener noreferrer" data-action="email-gmail">
          Gmail
        </a>
        <a className={styles.button} href={mailtoLink(subject, intro)} data-action="email-app">
          Mail app
        </a>
        <button type="button" className={styles.button} onClick={copyEmail} data-action="email-copy" data-state={copied ? 'copied' : 'idle'}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </section>
  );
}
