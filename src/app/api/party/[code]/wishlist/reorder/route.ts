import { NextRequest } from 'next/server';
import { jsonError, jsonNoStore } from '@/lib/http';
import { requirePartySession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import { isValidUuid, normalizePartyCode } from '@/lib/validation';

export async function POST(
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

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonError('Invalid JSON request body.', 400);
  }

  if (!Array.isArray(body.orderedIds)) {
    return jsonError('orderedIds array is required.', 400);
  }

  const orderedIds = body.orderedIds;
  if (!orderedIds.every((id) => isValidUuid(id))) {
    return jsonError('orderedIds must contain valid UUIDs.', 400);
  }

  const supabase = getSupabaseAdmin();

  const { data: ownedItems, error: fetchError } = await supabase
    .from('wishlist_items')
    .select('id')
    .eq('participant_id', auth.participant.id);

  if (fetchError || !ownedItems) {
    return jsonError('Failed to verify wishlist items.', 500);
  }

  const ownedSet = new Set(ownedItems.map((item) => item.id));
  const filteredOrder = orderedIds.filter((id) => ownedSet.has(id));

  await Promise.all(
    filteredOrder.map((id, idx) =>
      supabase
        .from('wishlist_items')
        .update({ sort_order: idx })
        .eq('id', id)
        .eq('participant_id', auth.participant.id)
    )
  );

  return jsonNoStore({ ok: true });
}
