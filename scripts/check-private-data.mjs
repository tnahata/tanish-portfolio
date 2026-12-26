/**
 * Fails when a tracked file contains something that looks like a phone number.
 * This repo is public: phone numbers belong in environment variables.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const PATTERNS = [
  /\+\d[\d ().-]{8,}\d/, // +<country code> <number>
  /\(\d{3}\)[ .-]?\d{3}[ .-]\d{4}/, // bracketed area code
  /(?<![\w.-])\d{3}[-.]\d{3}[-.]\d{4}(?![\w.-])/, // dashed or dotted, no area brackets
  /(?:wa\.me\/|tel:|phone=)\+?\d{7,}/i, // messaging and call links
  /['"`]\d{10,15}['"`]/, // a bare number in quotes
];
const SKIPPED = /(^|\/)package-lock\.json$|\.(png|jpe?g|gif|webp|avif|ico|pdf|woff2?|ttf|otf|mp4)$/i;

const trackedFiles = () =>
  execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
    .split('\0')
    .filter((file) => file && !SKIPPED.test(file));

const findLeaks = (file) =>
  readFileSync(file, 'utf8')
    .split('\n')
    .flatMap((line, index) => (PATTERNS.some((pattern) => pattern.test(line)) ? [`${file}:${index + 1}`] : []));

const leaks = trackedFiles().flatMap(findLeaks);
if (leaks.length > 0) {
  // Only the location is printed: CI logs on a public repo are public too.
  console.error(`Possible phone number in:\n${leaks.join('\n')}\nMove it to an environment variable.`);
  process.exit(1);
}
console.log('No phone numbers found.');
