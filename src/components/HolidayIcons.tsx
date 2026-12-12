import type { WishlistCategory } from '@/lib/types';

export const FESTIVE_CATEGORY_DARK: Record<WishlistCategory, string> = {
  Tech: 'bg-emerald-400/15 text-emerald-200 border-emerald-400/30',
  Wearables: 'bg-[#C81E2B]/25 text-[#FDF6E7] border-[#E5B85B]/35',
  'Snacks/Food': 'bg-[#E5B85B]/20 text-[#F6D78E] border-[#E5B85B]/40',
  'Room Decor': 'bg-teal-400/15 text-teal-200 border-teal-400/30',
  'Books/Games': 'bg-amber-500/20 text-amber-200 border-amber-400/35',
  Hobby: 'bg-rose-500/20 text-rose-200 border-rose-400/35',
  'Surprise Me': 'bg-[#FDF6E7]/10 text-[#D9CCB4] border-[#E5B85B]/25',
};

export const FESTIVE_CATEGORY_PARCHMENT: Record<WishlistCategory, string> = {
  Tech: 'bg-[#0B261D]/10 text-[#0A241B] border-[#0B261D]/25',
  Wearables: 'bg-[#C81E2B]/12 text-[#7F111A] border-[#C81E2B]/30',
  'Snacks/Food': 'bg-[#B7791F]/15 text-[#6D4408] border-[#B7791F]/35',
  'Room Decor': 'bg-[#14533D]/12 text-[#0A241B] border-[#14533D]/25',
  'Books/Games': 'bg-[#8F1D2C]/10 text-[#6F101B] border-[#8F1D2C]/25',
  Hobby: 'bg-[#9C4221]/12 text-[#6B2810] border-[#9C4221]/30',
  'Surprise Me': 'bg-[#0A241B]/10 text-[#0A241B] border-[#0A241B]/25',
};

export function SantaHatSvg({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Hat body */}
      <path
        d="M10 31 C10 17, 21 8, 35 12 C37 13, 39 16, 37 19 C33 17, 29 19, 31 28 L10 31 Z"
        fill="#C81E2B"
        stroke="#7F111A"
        strokeWidth="1.5"
      />
      {/* Highlight fold */}
      <path
        d="M14 27 C15 19, 22 13, 30 14"
        stroke="#F6D78E"
        strokeOpacity="0.45"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Fluffy cream cuff */}
      <rect
        x="6"
        y="28"
        width="29"
        height="9"
        rx="4.5"
        fill="#FDF6E7"
        stroke="#E5B85B"
        strokeWidth="1.5"
      />
      {/* Pom-pom */}
      <circle
        cx="38"
        cy="18"
        r="4.8"
        fill="#FDF6E7"
        stroke="#E5B85B"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function HolidayBellSvg({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3a1.5 1.5 0 0 1 1.5 1.5v.6A6 6 0 0 1 18 11v3.8l1.6 2.1a.8.8 0 0 1-.64 1.28H5.04a.8.8 0 0 1-.64-1.28L6 14.8V11a6 6 0 0 1 4.5-5.9v-.6A1.5 1.5 0 0 1 12 3Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 18.5a2.5 2.5 0 0 0 5 0"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HolidayTicketSvg({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M9 6.5v11M14.5 10l.6 1.2 1.3.2-1 .9.3 1.3-1.2-.6-1.2.6.3-1.3-1-.9 1.3-.2.6-1.2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HollySprigSvg({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 12 C8 11, 5 7, 5 4 C8 4, 11 7, 12 12 Z"
        fill="#1E6B4C"
        stroke="#E5B85B"
        strokeWidth="0.9"
      />
      <path
        d="M12 12 C16 11, 19 7, 19 4 C16 4, 13 7, 12 12 Z"
        fill="#15533A"
        stroke="#E5B85B"
        strokeWidth="0.9"
      />
      <circle cx="10.5" cy="13.5" r="2" fill="#C81E2B" />
      <circle cx="13.5" cy="13.5" r="2" fill="#E02433" />
      <circle cx="12" cy="11.2" r="2" fill="#C81E2B" />
    </svg>
  );
}

type HolidayAvatarKind =
  | 'santa'
  | 'reindeer'
  | 'snowman'
  | 'gingerbread'
  | 'ornament'
  | 'wreath';

function pickAvatarKind(seed: string, isHost: boolean): HolidayAvatarKind {
  if (isHost) return 'santa';
  const kinds: HolidayAvatarKind[] = [
    'reindeer',
    'snowman',
    'gingerbread',
    'ornament',
    'wreath',
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return kinds[hash % kinds.length];
}

export function SlotHolidayAvatar({
  seed,
  isHost,
  size = 'md',
}: {
  seed: string;
  isHost: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const kind = pickAvatarKind(seed, isHost);
  const dims =
    size === 'sm'
      ? 'h-8 w-8 rounded-xl'
      : size === 'lg'
        ? 'h-14 w-14 rounded-2xl'
        : 'h-11 w-11 rounded-2xl';
  const svgDims =
    size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-9 w-9' : 'h-7 w-7';

  return (
    <div
      className={`${dims} shrink-0 flex items-center justify-center border border-[#E5B85B]/45 bg-gradient-to-br from-[#164232] via-[#0B261D] to-[#061812] shadow-md`}
    >
      {kind === 'santa' && <SantaHatSvg className={svgDims} />}

      {kind === 'reindeer' && (
        <svg viewBox="0 0 36 36" fill="none" className={svgDims} aria-hidden="true">
          {/* Antlers */}
          <path
            d="M11 12 L8 6 M10 9 L6 9 M25 12 L28 6 M26 9 L30 9"
            stroke="#E5B85B"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Face */}
          <circle cx="18" cy="20" r="8.5" fill="#9C6644" stroke="#E5B85B" strokeOpacity="0.4" />
          <circle cx="15" cy="18" r="1.2" fill="#061812" />
          <circle cx="21" cy="18" r="1.2" fill="#061812" />
          {/* Red nose */}
          <circle cx="18" cy="22" r="2.6" fill="#E02433" />
          <circle cx="17.2" cy="21.2" r="0.8" fill="#FDF6E7" opacity="0.7" />
        </svg>
      )}

      {kind === 'snowman' && (
        <svg viewBox="0 0 36 36" fill="none" className={svgDims} aria-hidden="true">
          {/* Hat */}
          <rect x="12" y="6" width="12" height="5" rx="1.5" fill="#0A241B" stroke="#E5B85B" strokeWidth="1" />
          <path d="M10 11 H26" stroke="#C81E2B" strokeWidth="2.2" strokeLinecap="round" />
          {/* Head & body */}
          <circle cx="18" cy="17" r="5.5" fill="#FDF6E7" />
          <circle cx="18" cy="26.5" r="7" fill="#FDF6E7" />
          {/* Scarf */}
          <path d="M13 21.5 H23" stroke="#C81E2B" strokeWidth="2.5" strokeLinecap="round" />
          {/* Eyes & carrot nose */}
          <circle cx="16" cy="16" r="0.9" fill="#0A241B" />
          <circle cx="20" cy="16" r="0.9" fill="#0A241B" />
          <path d="M18 17.5 L22 18.3 L18 19 Z" fill="#F59E0B" />
        </svg>
      )}

      {kind === 'gingerbread' && (
        <svg viewBox="0 0 36 36" fill="none" className={svgDims} aria-hidden="true">
          <circle cx="18" cy="12" r="5.5" fill="#B87333" stroke="#F6D78E" strokeOpacity="0.4" />
          <path
            d="M11 19.5 C11 17.5, 25 17.5, 25 19.5 L27 25 L23 26 L22 30 H14 L13 26 L9 25 Z"
            fill="#B87333"
            stroke="#F6D78E"
            strokeOpacity="0.4"
          />
          <circle cx="16" cy="11" r="0.9" fill="#FDF6E7" />
          <circle cx="20" cy="11" r="0.9" fill="#FDF6E7" />
          <path d="M16 14 Q18 15.6 20 14" stroke="#FDF6E7" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="18" cy="21" r="1.3" fill="#E02433" />
          <circle cx="18" cy="25" r="1.3" fill="#34D399" />
        </svg>
      )}

      {kind === 'ornament' && (
        <svg viewBox="0 0 36 36" fill="none" className={svgDims} aria-hidden="true">
          <circle cx="18" cy="7.5" r="2" stroke="#E5B85B" strokeWidth="1.4" />
          <rect x="15" y="9.5" width="6" height="3" rx="1" fill="#E5B85B" />
          <circle cx="18" cy="21" r="9.5" fill="#C81E2B" stroke="#F6D78E" strokeWidth="1.2" />
          <path
            d="M10 19 Q18 23 26 19 M11 24 Q18 27 25 24"
            stroke="#F6D78E"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="14.5" cy="16" r="1.5" fill="#FDF6E7" opacity="0.45" />
        </svg>
      )}

      {kind === 'wreath' && (
        <svg viewBox="0 0 36 36" fill="none" className={svgDims} aria-hidden="true">
          <circle cx="18" cy="19" r="9" stroke="#1E7A55" strokeWidth="5.5" />
          <circle cx="18" cy="19" r="9" stroke="#E5B85B" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 3" />
          <path d="M14 11 L18 13 L22 11 L20 15 L16 15 Z" fill="#C81E2B" />
          <circle cx="12" cy="22" r="1.4" fill="#E02433" />
          <circle cx="24" cy="21" r="1.4" fill="#E02433" />
          <circle cx="18" cy="27" r="1.4" fill="#F6D78E" />
        </svg>
      )}
    </div>
  );
}
