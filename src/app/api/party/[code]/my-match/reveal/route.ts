import { NextRequest } from 'next/server';
import { jsonError, jsonNoStore } from '@/lib/http';
import { requirePartySession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import { normalizePartyCode } from '@/lib/validation';

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code: rawCode } = await context.params;
  const code = normalizePartyCode(rawCode);
  if (!code) {
    return jsonError('Invalid party code.', 400);
  }

  const auth = await requirePartySession(code);
  if (!auth) {
    return jsonError('Please log in with your PIN first.', 401);
  }

  if (auth.party.status !== 'drawn') {
    return jsonError('The draw has not happened yet.', 409);
  }

  const supabase = getSupabaseAdmin();

  const { error } = await supabase
    .from('participants')
    .update({ has_revealed: true })
    .eq('id', auth.participant.id)
    .eq('party_id', auth.party.id);

  if (error) {
    return jsonError('Failed to record reveal.', 500);
  }

  return jsonNoStore({ ok: true, has_revealed: true });
}
