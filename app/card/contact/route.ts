import { type NextRequest } from 'next/server';
import { buildVCard, readMeetingPlace } from '@/lib/card';

/** Serves the contact as a .vcf file so phones offer "Add to Contacts". */
export function GET(request: NextRequest): Response {
  return new Response(buildVCard(readMeetingPlace(request.nextUrl.searchParams)), {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'attachment; filename="Tanish-Nahata.vcf"',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
