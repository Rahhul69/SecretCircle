import { NextRequest } from 'next/server';
import { delay, verifyPin } from '@/lib/crypto';
import { jsonError, jsonNoStore } from '@/lib/http';
import { attachSessionCookie } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import { isValidUuid, normalizePartyCode, validatePin } from '@/lib/validation';

const FAILED_PIN_DELAY_MS = 500;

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

  const participantId = body.participantId;
  const pin = validatePin(body.pin);

  if (!isValidUuid(participantId) || !pin) {
    await delay(FAILED_PIN_DELAY_MS);
    return jsonError('Invalid participant or PIN format.', 401);
  }

  const supabase = getSupabaseAdmin();

  const { data: party, error: partyError } = await supabase
    .from('parties')
    .select('id, code')
    .eq('code', code)
    .maybeSingle();

  if (partyError || !party) {
    await delay(FAILED_PIN_DELAY_MS);
    return jsonError('Party not found.', 404);
  }

  const { data: participant, error: partError } = await supabase
    .from('participants')
    .select('id, name, pin_hash, pin_salt, is_host, has_revealed')
    .eq('id', participantId)
    .eq('party_id', party.id)
    .maybeSingle();

  if (partError || !participant) {
    await delay(FAILED_PIN_DELAY_MS);
    return jsonError('Participant not found in this party.', 404);
  }

  const isValid = verifyPin(pin, participant.pin_salt, participant.pin_hash);
  if (!isValid) {
    await delay(FAILED_PIN_DELAY_MS);
    return jsonError('Incorrect PIN. Please try again.', 401);
  }

  const response = jsonNoStore({
    participant: {
      id: participant.id,
      name: participant.name,
      is_host: participant.is_host,
      has_revealed: participant.has_revealed,
    },
  });
  attachSessionCookie(response, party.code, participant.id);
  return response;
}
