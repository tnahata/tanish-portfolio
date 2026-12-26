import { type NextRequest } from 'next/server';
import { buildVCard, readMeetingPlace } from '@/lib/card';
import { readCardNumbers } from '@/lib/cardNumbers';

/** Serves the contact as a .vcf file so phones offer "Add to Contacts". */
export function GET(request: NextRequest): Response {
  return new Response(buildVCard(readMeetingPlace(request.nextUrl.searchParams), readCardNumbers()), {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'attachment; filename="Tanish-Nahata.vcf"',
      // Holds phone numbers: keep it out of shared caches and search results.
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}
