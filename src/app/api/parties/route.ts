import { NextRequest } from 'next/server';
import { generatePartyCode, hashPin } from '@/lib/crypto';
import { jsonError, jsonNoStore } from '@/lib/http';
import { attachSessionCookie } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import { DEFAULT_PARTY_SIZE } from '@/lib/types';
import {
  validateExchangeDate,
  validateMaxParticipants,
  validateOptionalText,
  validatePin,
  validateText,
} from '@/lib/validation';

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonError('Invalid JSON request body.', 400);
  }

  const partyName = validateText(body.partyName, 2, 80);
  if (!partyName) {
    return jsonError('Party name must be between 2 and 80 characters.', 400);
  }

  const maxParticipants =
    body.maxParticipants === undefined || body.maxParticipants === null
      ? DEFAULT_PARTY_SIZE
      : validateMaxParticipants(body.maxParticipants);
  if (!maxParticipants) {
    return jsonError('Group size must be an integer between 3 and 200.', 400);
  }

  const budgetText = validateOptionalText(body.budgetText, 60);
  if (
    body.budgetText !== undefined &&
    body.budgetText !== null &&
    body.budgetText !== '' &&
    budgetText === null
  ) {
    return jsonError('Gift budget must be 60 characters or fewer.', 400);
  }

  const dateCheck = validateExchangeDate(body.exchangeDate);
  if (!dateCheck.valid) {
    return jsonError('Exchange date must be a valid YYYY-MM-DD date.', 400);
  }

  const hostName = validateText(body.hostName, 1, 40);
  if (!hostName) {
    return jsonError('Your display name must be between 1 and 40 characters.', 400);
  }

  const hostPin = validatePin(body.hostPin);
  if (!hostPin) {
    return jsonError('Your PIN must be 4 to 6 digits.', 400);
  }

  const supabase = getSupabaseAdmin();

  let createdParty: {
    id: string;
    code: string;
    name: string;
    max_participants: number;
    budget_text: string | null;
    exchange_date: string | null;
    status: 'lobby' | 'drawn';
    created_at: string;
  } | null = null;

  // Retry party code generation on rare unique collision
  for (let attempt = 0; attempt < 6; attempt++) {
    const code = generatePartyCode(6);
    const { data, error } = await supabase
      .from('parties')
      .insert({
        code,
        name: partyName,
        max_participants: maxParticipants,
        budget_text: budgetText,
        exchange_date: dateCheck.value,
        status: 'lobby',
      })
      .select(
        'id, code, name, max_participants, budget_text, exchange_date, status, created_at'
      )
      .single();

    if (!error && data) {
      createdParty = data;
      break;
    }

    if (error && error.code !== '23505') {
      console.error('[POST /api/parties] Supabase insert error:', error);
      return jsonError('Could not create party. Please check your database setup.', 500);
    }
  }

  if (!createdParty) {
    return jsonError('Could not allocate a unique party code. Please try again.', 500);
  }

  const { salt, hash } = hashPin(hostPin);

  const { data: hostParticipant, error: hostError } = await supabase
    .from('participants')
    .insert({
      party_id: createdParty.id,
      name: hostName,
      pin_hash: hash,
      pin_salt: salt,
      is_host: true,
      has_revealed: false,
    })
    .select('id, name, is_host, has_revealed, created_at')
    .single();

  if (hostError || !hostParticipant) {
    await supabase.from('parties').delete().eq('id', createdParty.id);
    return jsonError('Could not register host participant.', 500);
  }

  const { error: updateHostError } = await supabase
    .from('parties')
    .update({ host_participant_id: hostParticipant.id })
    .eq('id', createdParty.id);

  if (updateHostError) {
    await supabase.from('parties').delete().eq('id', createdParty.id);
    return jsonError('Could not finalize party host.', 500);
  }

  const response = jsonNoStore(
    {
      party: createdParty,
      participant: hostParticipant,
    },
    201
  );
  attachSessionCookie(response, createdParty.code, hostParticipant.id);
  return response;
}
