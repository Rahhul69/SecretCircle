import { NextRequest } from 'next/server';
import { hashPin } from '@/lib/crypto';
import { jsonError, jsonNoStore } from '@/lib/http';
import { attachSessionCookie } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import { normalizePartyCode, validatePin, validateText } from '@/lib/validation';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code: rawCode } = await context.params;
  const code = normalizePartyCode(rawCode);
  if (!code) {
    return jsonError('Invalid party code.', 400);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonError('Invalid JSON request body.', 400);
  }

  const name = validateText(body.name, 1, 40);
  if (!name) {
    return jsonError('Display name must be between 1 and 40 characters.', 400);
  }

  const pin = validatePin(body.pin);
  if (!pin) {
    return jsonError('PIN must be 4 to 6 digits.', 400);
  }

  const supabase = getSupabaseAdmin();

  const { data: party, error: partyError } = await supabase
    .from('parties')
    .select('id, code, max_participants, status')
    .eq('code', code)
    .maybeSingle();

  if (partyError) {
    return jsonError('Failed to look up party.', 500);
  }

  if (!party) {
    return jsonError('Party not found.', 404);
  }

  if (party.status !== 'lobby') {
    return jsonError('This party has already started the draw. Joins are locked.', 409);
  }

  const { data: existingParticipants, error: listError } = await supabase
    .from('participants')
    .select('id, name')
    .eq('party_id', party.id);

  if (listError) {
    return jsonError('Failed to check party slots.', 500);
  }

  if ((existingParticipants?.length ?? 0) >= party.max_participants) {
    return jsonError('All spots in this party are already claimed.', 409);
  }

  const normalizedName = name.toLowerCase();
  const duplicate = (existingParticipants ?? []).some(
    (p) => p.name.trim().toLowerCase() === normalizedName
  );
  if (duplicate) {
    return jsonError(
      'Someone with that name is already in the party. Try adding a last initial!',
      409
    );
  }

  const { salt, hash } = hashPin(pin);

  const { data: created, error: insertError } = await supabase
    .from('participants')
    .insert({
      party_id: party.id,
      name,
      pin_hash: hash,
      pin_salt: salt,
      is_host: false,
      has_revealed: false,
    })
    .select('id, name, is_host, has_revealed, created_at')
    .single();

  if (insertError || !created) {
    if (insertError?.code === '23505') {
      return jsonError(
        'That name was just claimed. Try adding a last initial!',
        409
      );
    }
    if (insertError?.code === '23514') {
      return jsonError('Party is already full or locked.', 409);
    }
    return jsonError('Could not join party.', 500);
  }

  const response = jsonNoStore({ participant: created }, 201);
  attachSessionCookie(response, party.code, created.id);
  return response;
}
