import { NextRequest } from 'next/server';
import { jsonError, jsonNoStore } from '@/lib/http';
import { requirePartySession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import { isValidUuid, normalizePartyCode } from '@/lib/validation';

export async function PATCH(
  request: NextRequest,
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
    return jsonError('Draw has not completed yet.', 409);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonError('Invalid JSON request body.', 400);
  }

  const itemId = body.itemId;
  if (!isValidUuid(itemId)) {
    return jsonError('Valid itemId is required.', 400);
  }

  const supabase = getSupabaseAdmin();

  const { data: assignment, error: assignError } = await supabase
    .from('assignments')
    .select('id, receiver_id, shortlisted_item_ids')
    .eq('party_id', auth.party.id)
    .eq('giver_id', auth.participant.id)
    .maybeSingle();

  if (assignError || !assignment) {
    return jsonError('Assignment not found.', 404);
  }

  // Ensure the item actually belongs to the assigned recipient
  const { data: targetItem, error: itemError } = await supabase
    .from('wishlist_items')
    .select('id')
    .eq('id', itemId)
    .eq('participant_id', assignment.receiver_id)
    .maybeSingle();

  if (itemError || !targetItem) {
    return jsonError('Wishlist item does not belong to your recipient.', 404);
  }

  const current = Array.isArray(assignment.shortlisted_item_ids)
    ? assignment.shortlisted_item_ids.filter((id): id is string => typeof id === 'string')
    : [];

  const exists = current.includes(itemId);
  const updated = exists
    ? current.filter((id) => id !== itemId)
    : [...current, itemId];

  const { error: updateError } = await supabase
    .from('assignments')
    .update({ shortlisted_item_ids: updated })
    .eq('id', assignment.id)
    .eq('giver_id', auth.participant.id);

  if (updateError) {
    return jsonError('Could not update your private shortlist.', 500);
  }

  return jsonNoStore({ shortlisted_item_ids: updated });
}
