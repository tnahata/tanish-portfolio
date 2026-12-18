import { type NextRequest } from 'next/server';
import { buildVCard, EVENT_PARAM, sanitizeEvent } from '@/lib/card';

/** Serves the contact as a .vcf file so phones offer "Add to Contacts". */
export function GET(request: NextRequest): Response {
  const event = sanitizeEvent(request.nextUrl.searchParams.get(EVENT_PARAM) ?? undefined);
  return new Response(buildVCard(event), {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'attachment; filename="Tanish-Nahata.vcf"',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
