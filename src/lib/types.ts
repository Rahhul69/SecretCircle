export const WISHLIST_CATEGORIES = [
  'Tech',
  'Wearables',
  'Snacks/Food',
  'Room Decor',
  'Books/Games',
  'Hobby',
  'Surprise Me',
] as const;

export type WishlistCategory = (typeof WISHLIST_CATEGORIES)[number];

export const MAX_WISHLIST_ITEMS = 20;
export const DEFAULT_PARTY_SIZE = 4;
export const MIN_PARTY_SIZE = 3;
export const MAX_PARTY_SIZE = 200;

export type PartyStatus = 'lobby' | 'drawn';

export interface PublicParty {
  id: string;
  code: string;
  name: string;
  max_participants: number;
  budget_text: string | null;
  exchange_date: string | null;
  status: PartyStatus;
  created_at: string;
}

export interface PublicParticipant {
  id: string;
  name: string;
  is_host: boolean;
  has_revealed: boolean;
  wishlist_count: number;
  created_at: string;
}

export interface WishlistItem {
  id: string;
  participant_id: string;
  title: string;
  category: WishlistCategory;
  url: string | null;
  note: string | null;
  sort_order: number;
  created_at: string;
}

export interface PublicWishlistItem {
  id: string;
  title: string;
  category: WishlistCategory;
  url: string | null;
  note: string | null;
  sort_order: number;
  created_at: string;
}

export interface MatchPayload {
  party_status: PartyStatus;
  has_revealed: boolean;
  recipient: {
    id: string;
    name: string;
    wishlist_items: PublicWishlistItem[];
  } | null;
  shortlisted_item_ids: string[];
}
