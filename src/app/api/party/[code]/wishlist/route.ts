import { NextRequest, connection } from 'next/server';
import { jsonError, jsonNoStore } from '@/lib/http';
import { requirePartySession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import { MAX_WISHLIST_ITEMS } from '@/lib/types';
import {
  normalizePartyCode,
  validateCategory,
  validateOptionalText,
  validateText,
  validateWishlistUrl,
} from '@/lib/validation';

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

  const supabase = getSupabaseAdmin();

  const { data: items, error } = await supabase
    .from('wishlist_items')
    .select('id, participant_id, title, category, url, note, sort_order, created_at')
    .eq('participant_id', auth.participant.id)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    return jsonError('Failed to load your wishlist.', 500);
  }

  return jsonNoStore({ items: items ?? [] });
}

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

  const title = validateText(body.title, 1, 120);
  if (!title) {
    return jsonError('Gift title must be between 1 and 120 characters.', 400);
  }

  const category = validateCategory(body.category);

  const urlCheck = validateWishlistUrl(body.url);
  if (!urlCheck.valid) {
    return jsonError('Product link must be a valid http(s) URL.', 400);
  }

  const note = validateOptionalText(body.note, 240);
  if (
    body.note !== undefined &&
    body.note !== null &&
    body.note !== '' &&
    note === null
  ) {
    return jsonError('Note must be 240 characters or fewer.', 400);
  }

  const supabase = getSupabaseAdmin();

  const { data: existing, error: countError } = await supabase
    .from('wishlist_items')
    .select('id, sort_order')
    .eq('participant_id', auth.participant.id);

  if (countError) {
    return jsonError('Failed to check wishlist limit.', 500);
  }

  if ((existing?.length ?? 0) >= MAX_WISHLIST_ITEMS) {
    return jsonError(
      `You reached the maximum of ${MAX_WISHLIST_ITEMS} wishes. Delete one to add another.`,
      400
    );
  }

  const maxSortOrder = (existing ?? []).reduce(
    (max, item) => Math.max(max, item.sort_order ?? 0),
    -1
  );

  const { data: created, error: insertError } = await supabase
    .from('wishlist_items')
    .insert({
      participant_id: auth.participant.id,
      title,
      category,
      url: urlCheck.value,
      note,
      sort_order: maxSortOrder + 1,
    })
    .select('id, participant_id, title, category, url, note, sort_order, created_at')
    .single();

  if (insertError || !created) {
    if (insertError?.code === '23514') {
      return jsonError(
        `You reached the maximum of ${MAX_WISHLIST_ITEMS} wishes.`,
        400
      );
    }
    return jsonError('Could not add wishlist item.', 500);
  }

  return jsonNoStore({ item: created }, 201);
}
