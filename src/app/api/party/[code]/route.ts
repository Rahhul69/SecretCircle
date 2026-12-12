import { NextRequest } from 'next/server';
import { connection } from 'next/server';
import { jsonError, jsonNoStore } from '@/lib/http';
import { getSessionPayload } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import { normalizePartyCode } from '@/lib/validation';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  await connection();
  const { code: rawCode } = await context.params;
  const code = normalizePartyCode(rawCode);

  if (!code) {
    return jsonError('Invalid party code.', 400);
  }

  const supabase = getSupabaseAdmin();

  const { data: party, error: partyError } = await supabase
    .from('parties')
    .select(
      'id, code, name, max_participants, budget_text, exchange_date, status, created_at'
    )
    .eq('code', code)
    .maybeSingle();

  if (partyError) {
    return jsonError('Failed to load party.', 500);
  }

  if (!party) {
    return jsonError('Party not found. Double-check your invite code.', 404);
  }

  const { data: participants, error: partError } = await supabase
    .from('participants')
    .select('id, name, is_host, has_revealed, created_at')
    .eq('party_id', party.id)
    .order('created_at', { ascending: true });

  if (partError) {
    return jsonError('Failed to load participants.', 500);
  }

  const participantIds = (participants ?? []).map((p) => p.id);
  const countsMap = new Map<string, number>();

  if (participantIds.length > 0) {
    const { data: wishRows, error: wishError } = await supabase
      .from('wishlist_items')
      .select('participant_id')
      .in('participant_id', participantIds);

    if (wishError) {
      return jsonError('Failed to load wishlist counts.', 500);
    }

    for (const row of wishRows ?? []) {
      countsMap.set(
        row.participant_id,
        (countsMap.get(row.participant_id) ?? 0) + 1
      );
    }
  }

  const enrichedParticipants = (participants ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    is_host: p.is_host,
    has_revealed: p.has_revealed,
    wishlist_count: countsMap.get(p.id) ?? 0,
    created_at: p.created_at,
  }));

  const session = await getSessionPayload();
  let me: {
    id: string;
    name: string;
    is_host: boolean;
    has_revealed: boolean;
  } | null = null;

  if (session && session.partyCode === party.code) {
    const found = enrichedParticipants.find((p) => p.id === session.participantId);
    if (found) {
      me = {
        id: found.id,
        name: found.name,
        is_host: found.is_host,
        has_revealed: found.has_revealed,
      };
    }
  }

  return jsonNoStore({
    party,
    participants: enrichedParticipants,
    joined_count: enrichedParticipants.length,
    me,
  });
}
