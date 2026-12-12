import { NextRequest } from 'next/server';
import { jsonError, jsonNoStore } from '@/lib/http';
import { requirePartySession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import {
  isValidUuid,
  normalizePartyCode,
  validateCategory,
  validateOptionalText,
  validateText,
  validateWishlistUrl,
} from '@/lib/validation';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ code: string; itemId: string }> }
) {
  const { code: rawCode, itemId } = await context.params;
  const code = normalizePartyCode(rawCode);
  if (!code || !isValidUuid(itemId)) {
    return jsonError('Invalid party code or item ID.', 400);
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

  const updates: Record<string, unknown> = {};

  if (body.title !== undefined) {
    const title = validateText(body.title, 1, 120);
    if (!title) {
      return jsonError('Gift title must be between 1 and 120 characters.', 400);
    }
    updates.title = title;
  }

  if (body.category !== undefined) {
    updates.category = validateCategory(body.category);
  }

  if (body.url !== undefined) {
    const urlCheck = validateWishlistUrl(body.url);
    if (!urlCheck.valid) {
      return jsonError('Product link must be a valid http(s) URL.', 400);
    }
    updates.url = urlCheck.value;
  }

  if (body.note !== undefined) {
    const note = validateOptionalText(body.note, 240);
    if (body.note !== null && body.note !== '' && note === null) {
      return jsonError('Note must be 240 characters or fewer.', 400);
    }
    updates.note = note;
  }

  if (Object.keys(updates).length === 0) {
    return jsonError('No valid fields provided to update.', 400);
  }

  const supabase = getSupabaseAdmin();

  const { data: updated, error } = await supabase
    .from('wishlist_items')
    .update(updates)
    .eq('id', itemId)
    .eq('participant_id', auth.participant.id)
    .select('id, participant_id, title, category, url, note, sort_order, created_at')
    .maybeSingle();

  if (error) {
    return jsonError('Failed to update wishlist item.', 500);
  }

  if (!updated) {
    return jsonError('Wishlist item not found.', 404);
  }

  return jsonNoStore({ item: updated });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ code: string; itemId: string }> }
) {
  const { code: rawCode, itemId } = await context.params;
  const code = normalizePartyCode(rawCode);
  if (!code || !isValidUuid(itemId)) {
    return jsonError('Invalid party code or item ID.', 400);
  }

  const auth = await requirePartySession(code);
  if (!auth) {
    return jsonError('Please log in with your PIN first.', 401);
  }

  const supabase = getSupabaseAdmin();

  const { data: deleted, error } = await supabase
    .from('wishlist_items')
    .delete()
    .eq('id', itemId)
    .eq('participant_id', auth.participant.id)
    .select('id')
    .maybeSingle();

  if (error) {
    return jsonError('Failed to delete wishlist item.', 500);
  }

  if (!deleted) {
    return jsonError('Wishlist item not found.', 404);
  }

  return jsonNoStore({ ok: true, id: deleted.id });
}
