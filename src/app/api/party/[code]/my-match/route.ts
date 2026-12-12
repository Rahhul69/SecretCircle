import { NextRequest, connection } from 'next/server';
import { jsonError, jsonNoStore } from '@/lib/http';
import { requirePartySession } from '@/lib/session';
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

  const auth = await requirePartySession(code);
  if (!auth) {
    return jsonError('Please log in with your PIN first.', 401);
  }

  if (auth.party.status !== 'drawn') {
    return jsonNoStore({
      party_status: 'lobby' as const,
      has_revealed: auth.participant.has_revealed,
      recipient: null,
      shortlisted_item_ids: [],
    });
  }

  const supabase = getSupabaseAdmin();

  // Strictly scope query to the authenticated giver_id ONLY
  const { data: assignment, error: assignError } = await supabase
    .from('assignments')
    .select('receiver_id, shortlisted_item_ids')
    .eq('party_id', auth.party.id)
    .eq('giver_id', auth.participant.id)
    .maybeSingle();

  if (assignError || !assignment) {
    return jsonError('Could not retrieve your Secret Santa match.', 500);
  }

  const { data: recipient, error: recError } = await supabase
    .from('participants')
    .select('id, name')
    .eq('id', assignment.receiver_id)
    .eq('party_id', auth.party.id)
    .maybeSingle();

  if (recError || !recipient) {
    return jsonError('Assigned recipient could not be found.', 500);
  }

  const { data: wishlistItems, error: wishError } = await supabase
    .from('wishlist_items')
    .select('id, title, category, url, note, sort_order, created_at')
    .eq('participant_id', recipient.id)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (wishError) {
    return jsonError('Could not load recipient wishlist.', 500);
  }

  const validItemIds = new Set((wishlistItems ?? []).map((item) => item.id));
  const rawShortlist = Array.isArray(assignment.shortlisted_item_ids)
    ? assignment.shortlisted_item_ids
    : [];
  const shortlistedIds = rawShortlist.filter(
    (id): id is string => typeof id === 'string' && validItemIds.has(id)
  );

  return jsonNoStore({
    party_status: 'drawn' as const,
    has_revealed: auth.participant.has_revealed,
    recipient: {
      id: recipient.id,
      name: recipient.name,
      wishlist_items: wishlistItems ?? [],
    },
    shortlisted_item_ids: shortlistedIds,
  });
}
