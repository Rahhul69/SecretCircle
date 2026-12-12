'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Gift,
  Lock,
  LogOut,
  ScrollText,
  Users,
} from 'lucide-react';
import type {
  MatchPayload,
  PublicParty,
  WishlistItem,
} from '@/lib/types';
import { MAX_WISHLIST_ITEMS } from '@/lib/types';
import { SlotHolidayAvatar } from '@/components/HolidayIcons';
import WishlistBuilder from './WishlistBuilder';
import MatchRevealView from './MatchRevealView';

type DashboardTab = 'wishes' | 'match';

interface DashboardProps {
  code: string;
  initialTab?: DashboardTab;
}

interface PartySessionResponse {
  party: PublicParty;
  joined_count: number;
  me: {
    id: string;
    name: string;
    is_host: boolean;
    has_revealed: boolean;
  } | null;
}

export default function DashboardClient({
  code,
  initialTab = 'wishes',
}: DashboardProps) {
  const router = useRouter();
  const normalizedCode = code.toUpperCase();

  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const [party, setParty] = useState<PublicParty | null>(null);
  const [me, setMe] = useState<PartySessionResponse['me']>(null);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [match, setMatch] = useState<MatchPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [matchLoading, setMatchLoading] = useState(false);

  const loadMatch = useCallback(async () => {
    setMatchLoading(true);
    try {
      const res = await fetch(`/api/party/${normalizedCode}/my-match`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const json = (await res.json()) as MatchPayload;
        setMatch(json);
      }
    } finally {
      setMatchLoading(false);
    }
  }, [normalizedCode]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const partyRes = await fetch(`/api/party/${normalizedCode}`, {
          cache: 'no-store',
        });
        if (!active) return;

        if (!partyRes.ok) {
          setParty(null);
          setMe(null);
          setLoading(false);
          return;
        }

        const partyData = (await partyRes.json()) as PartySessionResponse;
        if (!active) return;
        setParty(partyData.party);
        setMe(partyData.me);

        if (!partyData.me) {
          setLoading(false);
          return;
        }

        const [wishRes, matchRes] = await Promise.all([
          fetch(`/api/party/${normalizedCode}/wishlist`, { cache: 'no-store' }),
          fetch(`/api/party/${normalizedCode}/my-match`, { cache: 'no-store' }),
        ]);

        if (!active) return;

        if (wishRes.ok) {
          const wishJson = await wishRes.json();
          if (active) setWishlist(wishJson.items ?? []);
        }

        if (matchRes.ok) {
          const matchJson = (await matchRes.json()) as MatchPayload;
          if (active) setMatch(matchJson);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [normalizedCode]);

  function handleSelectTab(tab: DashboardTab) {
    setActiveTab(tab);
    if (tab === 'match' && me) {
      loadMatch();
    }
  }

  async function handleLogout() {
    await fetch(`/api/party/${normalizedCode}/logout`, { method: 'POST' });
    router.push(`/party/${normalizedCode}`);
  }

  if (loading) {
    return (
      <main className="flex-1 px-4 py-8">
        <div className="mx-auto max-w-2xl space-y-4 animate-pulse">
          <div className="h-20 rounded-3xl bg-[#0B261D]/70 border border-[#E5B85B]/20" />
          <div className="h-44 rounded-3xl bg-[#0B261D]/60" />
          <div className="h-32 rounded-3xl bg-[#0B261D]/60" />
        </div>
      </main>
    );
  }

  if (!party || !me) {
    return (
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="pine-card rounded-3xl p-6 sm:p-8 max-w-md w-full text-center space-y-4">
          <div className="wax-seal mx-auto flex h-12 w-12 items-center justify-center rounded-full text-[#F6D78E]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#FDF6E7]">
            Unlock Your Holiday Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[#D9CCB4]">
            Tap your gift tag in the party lobby and enter your 4–6 digit PIN to
            open your Letter to Santa and Secret Match.
          </p>
          <Link
            href={`/party/${normalizedCode}`}
            className="santa-btn inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-[#FDF6E7] min-h-[44px]"
          >
            <Users className="h-4 w-4" />
            <span>Go to Party Lobby</span>
          </Link>
        </div>
      </main>
    );
  }

  const unrevealedMatchReady =
    party.status === 'drawn' && !(match?.has_revealed ?? me.has_revealed);

  return (
    <div className="flex-1 flex flex-col pb-24 sm:pb-12">
      {/* Sticky Top Compact Header */}
      <header className="sticky top-0 z-30 border-b border-[#E5B85B]/30 bg-[#061812]/90 backdrop-blur-xl">
        <div className="mx-auto max-w-2xl px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href={`/party/${party.code}`}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5B85B]/30 bg-[#0B261D] text-[#F6D78E] hover:border-[#F6D78E] transition-colors"
              aria-label="Back to lobby"
              title="Back to Lobby"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="text-[11px] font-mono font-semibold text-[#F6D78E] tracking-wider">
                {party.code} • LOBBY
              </div>
              <h1 className="font-display text-base sm:text-lg font-bold text-[#FDF6E7] truncate">
                {party.name}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#E5B85B]/30 bg-[#0B261D]/90 pl-1.5 pr-2.5 py-1">
              <SlotHolidayAvatar seed={me.id} isHost={me.is_host} size="sm" />
              <span className="text-xs font-semibold text-[#FDF6E7] max-w-[90px] truncate">
                {me.name}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign out / Switch user"
              aria-label="Sign out"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5B85B]/30 bg-[#0B261D] text-[#D9CCB4] hover:text-[#FDF6E7] hover:border-[#F6D78E] transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Desktop / Tablet Segmented Tabs */}
        <div className="hidden sm:block mx-auto max-w-2xl px-4 pb-3">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#0B261D]/80 border border-[#E5B85B]/30 p-1.5">
            <button
              type="button"
              onClick={() => handleSelectTab('wishes')}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'wishes'
                  ? 'bg-gradient-to-r from-[#C81E2B] to-[#B01723] text-[#FDF6E7] border border-[#E5B85B]/45 shadow-md'
                  : 'text-[#D9CCB4] hover:text-[#FDF6E7] hover:bg-white/5'
              }`}
            >
              <ScrollText className="h-4 w-4 text-[#F6D78E]" />
              <span>My Letter to Santa</span>
              <span className="rounded-md bg-[#061812]/60 border border-[#E5B85B]/30 px-2 py-0.5 font-mono text-xs text-[#F6D78E]">
                {wishlist.length}/{MAX_WISHLIST_ITEMS}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('match')}
              className={`relative flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'match'
                  ? 'bg-gradient-to-r from-[#E5B85B] to-[#F6D78E] text-[#0A241B] shadow-md'
                  : 'text-[#D9CCB4] hover:text-[#FDF6E7] hover:bg-white/5'
              }`}
            >
              <Gift className="h-4 w-4" />
              <span>My Secret Match</span>
              {unrevealedMatchReady && activeTab !== 'match' && (
                <span className="h-2.5 w-2.5 rounded-full bg-[#F6D78E] ring-2 ring-[#E5B85B]/40 animate-pulse" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-2xl px-4 pt-5">
        {activeTab === 'wishes' ? (
          <WishlistBuilder
            partyCode={party.code}
            items={wishlist}
            onItemsChange={setWishlist}
          />
        ) : (
          <MatchRevealView
            party={party}
            match={match}
            loading={matchLoading}
            onRefresh={loadMatch}
            onMatchUpdated={(updated) => {
              setMatch(updated);
              if (updated.has_revealed) {
                setMe((prev) => (prev ? { ...prev, has_revealed: true } : prev));
              }
            }}
          />
        )}
      </main>

      {/* Sticky Mobile Bottom Tab Bar */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#E5B85B]/35 bg-[#061812]/95 backdrop-blur-xl px-3 py-2 shadow-[0_-12px_30px_rgba(0,0,0,0.65)]">
        <div className="mx-auto max-w-md grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleSelectTab('wishes')}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-xs font-bold transition-all min-h-[54px] cursor-pointer ${
              activeTab === 'wishes'
                ? 'bg-[#C81E2B]/30 text-[#FDF6E7] border border-[#E5B85B]/55 shadow-inner'
                : 'text-[#D9CCB4] hover:text-[#FDF6E7]'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <ScrollText className="h-4 w-4 text-[#F6D78E]" />
              <span>My Letter to Santa</span>
            </div>
            <span className="font-mono text-[10px] text-[#F6D78E]">
              {wishlist.length}/{MAX_WISHLIST_ITEMS} wishes
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('match')}
            className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-xs font-bold transition-all min-h-[54px] cursor-pointer ${
              activeTab === 'match'
                ? 'bg-gradient-to-r from-[#E5B85B]/25 to-[#F6D78E]/20 text-[#F6D78E] border border-[#E5B85B]/60'
                : 'text-[#D9CCB4] hover:text-[#FDF6E7]'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Gift className="h-4 w-4" />
              <span>My Secret Match</span>
              {unrevealedMatchReady && activeTab !== 'match' && (
                <span className="h-2.5 w-2.5 rounded-full bg-[#F6D78E] animate-ping" />
              )}
            </div>
            <span className="text-[10px] opacity-85">
              {party.status === 'drawn'
                ? match?.has_revealed
                  ? 'View recipient'
                  : 'Tap to unwrap!'
                : 'Waiting for draw'}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
