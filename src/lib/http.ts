import { NextResponse } from 'next/server';

export function jsonNoStore<T>(data: T, status = 200): NextResponse<T> {
  return NextResponse.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      Pragma: 'no-cache',
    },
  });
}

export function jsonError(message: string, status = 400): NextResponse<{ error: string }> {
  return jsonNoStore({ error: message }, status);
}
