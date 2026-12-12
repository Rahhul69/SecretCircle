import { jsonNoStore } from '@/lib/http';
import { clearSessionCookie } from '@/lib/session';

export async function POST() {
  const response = jsonNoStore({ ok: true });
  clearSessionCookie(response);
  return response;
}
