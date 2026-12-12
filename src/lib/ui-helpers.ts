import type { WishlistCategory } from './types';

const AVATAR_GRADIENTS = [
  'from-rose-500 to-amber-500',
  'from-amber-500 to-orange-500',
  'from-sky-500 to-indigo-500',
  'from-emerald-500 to-teal-500',
  'from-fuchsia-500 to-rose-500',
  'from-violet-500 to-purple-500',
];

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getAvatarGradient(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

export function formatExchangeDate(dateStr: string | null): string | null {
  if (!dateStr) return null;
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const CATEGORY_STYLES: Record<WishlistCategory, string> = {
  Tech: 'bg-sky-500/15 text-sky-300 border-sky-400/25',
  Wearables: 'bg-violet-500/15 text-violet-300 border-violet-400/25',
  'Snacks/Food': 'bg-amber-500/15 text-amber-300 border-amber-400/25',
  'Room Decor': 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25',
  'Books/Games': 'bg-indigo-500/15 text-indigo-300 border-indigo-400/25',
  Hobby: 'bg-rose-500/15 text-rose-300 border-rose-400/25',
  'Surprise Me': 'bg-slate-400/15 text-slate-300 border-slate-400/25',
};

export interface QuickIdeaChip {
  label: string;
  template: string;
  category: WishlistCategory;
  noteHint: string;
}

export const QUICK_IDEA_CHIPS: QuickIdeaChip[] = [
  {
    label: 'Favorite snack',
    template: 'My favorite sweet or salty snack box',
    category: 'Snacks/Food',
    noteHint: 'Add flavors or allergies',
  },
  {
    label: 'Desk upgrade',
    template: 'Cozy desk mat, warm lamp, or cable organizer',
    category: 'Tech',
    noteHint: 'Color or setup vibe',
  },
  {
    label: 'Hoodie/T-shirt + size',
    template: 'Oversized hoodie or graphic tee',
    category: 'Wearables',
    noteHint: 'Size: M / L, preferred colors',
  },
  {
    label: 'Book I want',
    template: 'Paperback novel or non-fiction pick',
    category: 'Books/Games',
    noteHint: 'Author or genre you love',
  },
  {
    label: 'Everyday carry item',
    template: 'Insulated coffee tumbler or sleek keychain',
    category: 'Hobby',
    noteHint: 'Daily commute / gym / travel',
  },
  {
    label: 'Ambient room vibe',
    template: 'Scented candle or fairy lights for my room',
    category: 'Room Decor',
    noteHint: 'Favorite scents (vanilla, cedar...)',
  },
  {
    label: 'Surprise me!',
    template: 'A thoughtful surprise picked by my Santa',
    category: 'Surprise Me',
    noteHint: 'Things you always enjoy getting',
  },
];
