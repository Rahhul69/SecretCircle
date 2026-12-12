import {
  MAX_PARTY_SIZE,
  MIN_PARTY_SIZE,
  WISHLIST_CATEGORIES,
  type WishlistCategory,
} from './types';

export function normalizePartyCode(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const cleaned = input.trim().toUpperCase();
  if (!/^[A-Z0-9]{4,10}$/.test(cleaned)) return null;
  return cleaned;
}

export function validatePin(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (!/^\d{4,6}$/.test(trimmed)) return null;
  return trimmed;
}

export function validateText(
  input: unknown,
  minLen: number,
  maxLen: number
): string | null {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim().replace(/\s+/g, ' ');
  if (trimmed.length < minLen || trimmed.length > maxLen) return null;
  return trimmed;
}

export function validateOptionalText(
  input: unknown,
  maxLen: number
): string | null {
  if (input === null || input === undefined) return null;
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (trimmed.length === 0) return null;
  if (trimmed.length > maxLen) return null;
  return trimmed;
}

export function validateMaxParticipants(input: unknown): number | null {
  const num = typeof input === 'number' ? input : Number(input);
  if (!Number.isInteger(num)) return null;
  if (num < MIN_PARTY_SIZE || num > MAX_PARTY_SIZE) return null;
  return num;
}

export function validateExchangeDate(input: unknown): {
  valid: boolean;
  value: string | null;
} {
  if (input === null || input === undefined || input === '') {
    return { valid: true, value: null };
  }
  if (typeof input !== 'string') return { valid: false, value: null };
  const trimmed = input.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return { valid: false, value: null };
  }
  const date = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    return { valid: false, value: null };
  }
  return { valid: true, value: trimmed };
}

export function validateCategory(input: unknown): WishlistCategory {
  if (
    typeof input === 'string' &&
    (WISHLIST_CATEGORIES as readonly string[]).includes(input)
  ) {
    return input as WishlistCategory;
  }
  return 'Surprise Me';
}

export function validateWishlistUrl(input: unknown): {
  valid: boolean;
  value: string | null;
} {
  if (input === null || input === undefined || input === '') {
    return { valid: true, value: null };
  }
  if (typeof input !== 'string') return { valid: false, value: null };
  let trimmed = input.trim();
  if (trimmed.length === 0) return { valid: true, value: null };
  if (trimmed.length > 500) return { valid: false, value: null };

  // Convenience: allow users to paste "amazon.in/..." without protocol
  if (!/^https?:\/\//i.test(trimmed)) {
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
      // Reject non-http(s) schemes like javascript:, data:, etc.
      return { valid: false, value: null };
    }
    trimmed = `https://${trimmed}`;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, value: null };
    }
    return { valid: true, value: parsed.toString() };
  } catch {
    return { valid: false, value: null };
  }
}

export function isValidUuid(input: unknown): input is string {
  return (
    typeof input === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      input
    )
  );
}
