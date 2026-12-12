import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
} from './crypto';
import { getSupabaseAdmin } from './supabase';

export const SESSION_COOKIE_NAME = 'secretcircle_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 90;

export function attachSessionCookie(
  response: NextResponse,
  partyCode: string,
  participantId: string
): void {
  const token = signSessionToken(partyCode, participantId);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export async function getSessionPayload(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export interface AuthenticatedContext {
  party: {
    id: string;
    code: string;
    name: string;
    max_participants: number;
    budget_text: string | null;
    exchange_date: string | null;
    status: 'lobby' | 'drawn';
    host_participant_id: string | null;
    created_at: string;
  };
  participant: {
    id: string;
    party_id: string;
    name: string;
    is_host: boolean;
    has_revealed: boolean;
    created_at: string;
  };
}

/**
 * Verifies the HttpOnly signed session cookie AND confirms the participant
 * actually belongs to the requested party code in Postgres.
 */
export async function requirePartySession(
  partyCode: string
): Promise<AuthenticatedContext | null> {
  const session = await getSessionPayload();
  if (!session) return null;

  if (session.partyCode !== partyCode.toUpperCase()) {
    return null;
  }

  const supabase = getSupabaseAdmin();

  const { data: party, error: partyError } = await supabase
    .from('parties')
    .select(
      'id, code, name, max_participants, budget_text, exchange_date, status, host_participant_id, created_at'
    )
    .eq('code', session.partyCode)
    .maybeSingle();

  if (partyError || !party) return null;

  const { data: participant, error: partError } = await supabase
    .from('participants')
    .select('id, party_id, name, is_host, has_revealed, created_at')
    .eq('id', session.participantId)
    .eq('party_id', party.id)
    .maybeSingle();

  if (partError || !participant) return null;

  return { party, participant };
}
