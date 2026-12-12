import { NextRequest } from 'next/server';
import { jsonError, jsonNoStore } from '@/lib/http';
import {
  createSingleCycleDerangement,
  isValidSingleCycleDerangement,
} from '@/lib/matching';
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

  if (!auth.participant.is_host) {
    return jsonError('Only the party host can trigger the Secret Santa draw.', 403);
  }

  if (auth.party.status !== 'lobby') {
    return jsonError('The draw has already been completed for this party.', 409);
  }

  const supabase = getSupabaseAdmin();

  const { data: participants, error: partError } = await supabase
    .from('participants')
    .select('id')
    .eq('party_id', auth.party.id)
    .order('created_at', { ascending: true });

  if (partError || !participants) {
    return jsonError('Could not load participants for draw.', 500);
  }

  if (participants.length < 3) {
    return jsonError('At least 3 participants are required to draw.', 400);
  }

  if (participants.length < auth.party.max_participants) {
    return jsonError(
      `Waiting for all ${auth.party.max_participants} friends to join (${participants.length}/${auth.party.max_participants} joined).`,
      400
    );
  }

  const participantIds = participants.map((p) => p.id);
  const pairs = createSingleCycleDerangement(participantIds);

  if (!isValidSingleCycleDerangement(pairs, participantIds.length)) {
    return jsonError('Draw integrity check failed. Please try again.', 500);
  }

  // Atomically transition party status from lobby -> drawn to prevent double draws
  const { data: updatedParty, error: lockError } = await supabase
    .from('parties')
    .update({ status: 'drawn' })
    .eq('id', auth.party.id)
    .eq('status', 'lobby')
    .select('id, status')
    .maybeSingle();

  if (lockError) {
    return jsonError('Could not lock party for draw.', 500);
  }

  if (!updatedParty) {
    return jsonError('The draw has already been triggered.', 409);
  }

  const rows = pairs.map((pair) => ({
    party_id: auth.party.id,
    giver_id: pair.giver,
    receiver_id: pair.receiver,
    shortlisted_item_ids: [],
  }));

  const { error: insertError } = await supabase.from('assignments').insert(rows);

  if (insertError) {
    // Roll back party status so the host can retry cleanly
    await supabase
      .from('parties')
      .update({ status: 'lobby' })
      .eq('id', auth.party.id);
    return jsonError('Failed to save Secret Santa assignments.', 500);
  }

  // Zero-Peek: never return pairs or participant mappings
  return jsonNoStore({
    ok: true,
    status: 'drawn' as const,
    total_assigned: pairs.length,
  });
}
