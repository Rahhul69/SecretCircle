'use client';

import { useMemo, useState } from 'react';
import {
  Calendar,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  RefreshCw,
  ShieldCheck,
  Star,
  Wallet,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { MatchPayload, PublicParty, WishlistCategory } from '@/lib/types';
import { formatExchangeDate } from '@/lib/ui-helpers';
import {
  FESTIVE_CATEGORY_DARK,
  HollySprigSvg,
  SlotHolidayAvatar,
} from '@/components/HolidayIcons';
import GiftBoxReveal from '@/components/GiftBoxReveal';

interface MatchRevealViewProps {
  party: PublicParty;
  match: MatchPayload | null;
  loading: boolean;
  onRefresh: () => Promise<void>;
  onMatchUpdated: (updated: MatchPayload) => void;
}

export default function MatchRevealView({
  party,
  match,
  loading,
  onRefresh,
  onMatchUpdated,
}: MatchRevealViewProps) {
  const [unwrapping, setUnwrapping] = useState(false);
  const [screenHidden, setScreenHidden] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [showShortlistOnly, setShowShortlistOnly] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const wishlistItems = useMemo(
    () => match?.recipient?.wishlist_items ?? [],
    [match]
  );

  const availableCategories = useMemo(() => {
    const present = new Set<WishlistCategory>();
    for (const item of wishlistItems) {
      present.add(item.category);
    }
    return ['All', ...Array.from(present)];
  }, [wishlistItems]);

  const shortlistedSet = useMemo(
    () => new Set(match?.shortlisted_item_ids ?? []),
    [match]
  );

  const filteredItems = useMemo(() => {
    return wishlistItems.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false;
      }
      if (showShortlistOnly && !shortlistedSet.has(item.id)) {
        return false;
      }
      return true;
    });
  }, [wishlistItems, categoryFilter, showShortlistOnly, shortlistedSet]);

  async function handleUnwrap() {
    if (!match || unwrapping) return;
    setUnwrapping(true);
    try {
      const res = await fetch(`/api/party/${party.code}/my-match/reveal`, {
        method: 'POST',
      });
      if (res.ok) {
        setTimeout(() => {
          onMatchUpdated({
            ...match,
            has_revealed: true,
          });
          setUnwrapping(false);
        }, 550);
      } else {
        setUnwrapping(false);
      }
    } catch {
      setUnwrapping(false);
    }
  }

  async function handleToggleShortlist(itemId: string) {
    if (!match || togglingId) return;
    setTogglingId(itemId);

    const currentlyShortlisted = shortlistedSet.has(itemId);
    const optimisticIds = currentlyShortlisted
      ? match.shortlisted_item_ids.filter((id) => id !== itemId)
      : [...match.shortlisted_item_ids, itemId];

    onMatchUpdated({
      ...match,
      shortlisted_item_ids: optimisticIds,
    });

    try {
      const res = await fetch(`/api/party/${party.code}/my-match/shortlist`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId }),
      });
      if (res.ok) {
        const json = await res.json();
        onMatchUpdated({
          ...match,
          shortlisted_item_ids: json.shortlisted_item_ids,
        });
      }
    } finally {
      setTogglingId(null);
    }
  }

  async function handleManualRefresh() {
    setRefreshing(true);
    await onRefresh();
    setRefreshing(false);
  }

  if (loading && !match) {
    return (
      <div className="pine-card rounded-3xl p-8 animate-pulse space-y-4">
        <div className="h-8 w-48 rounded-xl bg-[#061812]/70 mx-auto" />
        <div className="h-44 rounded-2xl bg-[#061812]/60" />
      </div>
    );
  }

  if (!match || match.party_status !== 'drawn' || !match.recipient) {
    return (
      <section className="pine-card rounded-3xl p-6 sm:p-9 text-center space-y-4">
        <div className="wax-seal mx-auto flex h-14 w-14 items-center justify-center rounded-full text-[#F6D78E]">
          <Lock className="h-6 w-6" />
        </div>
        <div className="space-y-1.5 max-w-sm mx-auto">
          <span className="font-hand text-xl text-[#F6D78E] block">
            Sleigh is still loading...
          </span>
          <h2 className="font-display text-2xl font-bold text-[#FDF6E7]">
            Waiting for the Draw
          </h2>
          <p className="text-xs sm:text-sm text-[#D9CCB4] leading-relaxed">
            Once all {party.max_participants} friends claim their spots and the
            host triggers the draw, your wrapped Secret Santa gift will arrive right
            here!
          </p>
        </div>
      </section>
    );
  }

  // Pre-unwrap interactive Gift Box reveal
  if (!match.has_revealed) {
    return <GiftBoxReveal unwrapping={unwrapping} onUnwrap={handleUnwrap} />;
  }

  const formattedDate = formatExchangeDate(party.exchange_date);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="space-y-5"
    >
      {/* Privacy Seal Control Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
          <ShieldCheck className="h-4 w-4" />
          <span>North Pole Verified Match</span>
        </div>

        <button
          type="button"
          onClick={() => setScreenHidden((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all min-h-[42px] cursor-pointer ${
            screenHidden
              ? 'border-[#E5B85B] bg-[#E5B85B] text-[#0A241B]'
              : 'border-[#E5B85B]/45 bg-[#0B261D]/90 text-[#F6D78E] hover:border-[#F6D78E]'
          }`}
        >
          {screenHidden ? (
            <>
              <Eye className="h-4 w-4" />
              <span>Unseal Match</span>
            </>
          ) : (
            <>
              <EyeOff className="h-4 w-4" />
              <span>Hide Screen (Privacy Seal)</span>
            </>
          )}
        </button>
      </div>

      {/* Match Card with Top-Secret Wax-Sealed Envelope Cover */}
      <div className="relative">
        <AnimatePresence>
          {screenHidden && (
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setScreenHidden(false)}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 rounded-3xl border-2 border-[#E5B85B] bg-gradient-to-br from-[#9D1520] via-[#7F111A] to-[#560A10] p-6 text-center shadow-2xl cursor-pointer"
            >
              <div className="pointer-events-none absolute inset-3 rounded-2xl border-2 border-dashed border-[#F6D78E]/50" />
              <div className="wax-seal flex h-16 w-16 items-center justify-center rounded-full text-[#F6D78E]">
                <Lock className="h-7 w-7" />
              </div>
              <div className="space-y-1.5 relative z-10">
                <div className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-[#F6D78E]">
                  TOP SECRET — NORTH POLE EYES ONLY
                </div>
                <div className="font-display text-xl font-bold text-[#FDF6E7]">
                  Match Sealed for Privacy
                </div>
                <div className="text-xs text-[#FDF6E7]/80">
                  Tap anywhere when nobody is peeking at your phone
                </div>
              </div>
            </motion.button>
          )}
        </AnimatePresence>

        <div className={`space-y-5 ${screenHidden ? 'blur-md select-none' : ''}`}>
          {/* Warm-Cream Holiday Parchment Reveal Card */}
          <section className="parchment-card relative overflow-hidden rounded-3xl p-5 sm:p-7 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <span className="font-hand text-2xl sm:text-[26px] font-semibold text-[#C81E2B] leading-tight">
                Ho Ho Ho! You are Secret Santa for...
              </span>
              <HollySprigSvg className="h-6 w-6 shrink-0" />
            </div>

            <div className="flex items-center gap-4 pt-1">
              <SlotHolidayAvatar
                seed={match.recipient.id}
                isHost={false}
                size="lg"
              />
              <div className="min-w-0">
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0A241B] tracking-tight break-words">
                  {match.recipient.name}
                </h2>
                <p className="font-hand text-lg text-[#7F111A] mt-0.5">
                  From: Your Secret Santa ✦ North Pole Express
                </p>
              </div>
            </div>

            {(party.budget_text || formattedDate) && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E5B85B]/45 text-xs font-semibold text-[#0A241B]">
                {party.budget_text && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A241B]/10 border border-[#0A241B]/20 px-3 py-1.5">
                    <Wallet className="h-3.5 w-3.5 text-[#C81E2B]" />
                    Budget: {party.budget_text}
                  </span>
                )}
                {formattedDate && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A241B]/10 border border-[#0A241B]/20 px-3 py-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#C81E2B]" />
                    Exchange: {formattedDate}
                  </span>
                )}
              </div>
            )}
          </section>

          {/* Recipient Wishlist + Private Santa Sleigh Shortlist */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div>
                <h3 className="font-display text-base font-bold text-[#FDF6E7]">
                  {match.recipient.name}&apos;s Letter to Santa (
                  {wishlistItems.length}/20)
                </h3>
                <p className="text-[11px] text-[#D9CCB4]">
                  Tuck gifts into your sleigh below—{match.recipient.name} will
                  never see your shortlist.
                </p>
              </div>

              <button
                type="button"
                onClick={handleManualRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5B85B]/35 bg-[#0B261D] px-3 py-2 text-xs font-semibold text-[#F6D78E] hover:border-[#F6D78E] cursor-pointer min-h-[38px]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
                />
                <span>Sync</span>
              </button>
            </div>

            {/* Category + Sleigh Shortlist Filters */}
            {wishlistItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      categoryFilter === cat
                        ? 'border-[#E5B85B] bg-[#C81E2B] text-[#FDF6E7]'
                        : 'border-[#E5B85B]/25 bg-[#0B261D]/80 text-[#D9CCB4] hover:text-[#FDF6E7]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setShowShortlistOnly((v) => !v)}
                  className={`ml-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    showShortlistOnly
                      ? 'border-[#FDF6E7]/50 bg-[#E5B85B] text-[#0A241B]'
                      : 'border-[#E5B85B]/35 bg-[#0B261D]/80 text-[#F6D78E] hover:border-[#F6D78E]'
                  }`}
                >
                  <Star
                    className={`h-3.5 w-3.5 ${
                      showShortlistOnly
                        ? 'fill-[#0A241B] text-[#0A241B]'
                        : 'fill-[#E5B85B] text-[#E5B85B]'
                    }`}
                  />
                  <span>In Sleigh ({shortlistedSet.size})</span>
                </button>
              </div>
            )}

            {/* Wishes */}
            {wishlistItems.length === 0 ? (
              <div className="pine-card gold-stitched rounded-3xl p-7 text-center space-y-2">
                <p className="font-display text-base font-bold text-[#FDF6E7]">
                  {match.recipient.name} hasn&apos;t written their wishes yet.
                </p>
                <p className="text-xs text-[#D9CCB4]">
                  Check back later and tap Sync—their Letter to Santa updates live!
                </p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="pine-card rounded-2xl p-6 text-center text-xs text-[#D9CCB4]">
                No wishes match the selected filter.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredItems.map((item) => {
                  const isShortlisted = shortlistedSet.has(item.id);

                  return (
                    <div
                      key={item.id}
                      className={`pine-card rounded-2xl p-4 transition-all border-l-4 ${
                        isShortlisted
                          ? 'border-l-[#E5B85B] ring-1 ring-[#E5B85B]/55 bg-[#123B2D]/90'
                          : 'border-l-[#C81E2B]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm sm:text-base font-semibold text-[#FDF6E7] break-words">
                              {item.title}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${FESTIVE_CATEGORY_DARK[item.category]}`}
                            >
                              {item.category}
                            </span>
                          </div>

                          {item.note && (
                            <p className="text-xs text-[#D9CCB4] break-words">
                              {item.note}
                            </p>
                          )}

                          {item.url && (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5B85B]/40 bg-[#E5B85B]/15 px-3 py-1.5 text-xs font-semibold text-[#F6D78E] hover:bg-[#E5B85B]/25 transition-colors mt-1"
                            >
                              <span>Open Gift Link</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleShortlist(item.id)}
                          disabled={togglingId === item.id}
                          aria-label={
                            isShortlisted
                              ? 'Remove from Santa sleigh shortlist'
                              : 'Tuck in Santa sleigh shortlist'
                          }
                          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all shrink-0 min-h-[42px] cursor-pointer ${
                            isShortlisted
                              ? 'border-[#FDF6E7]/40 bg-gradient-to-r from-[#E5B85B] to-[#F6D78E] text-[#0A241B] shadow-md'
                              : 'border-[#E5B85B]/30 bg-[#061812]/75 text-[#F6D78E] hover:border-[#F6D78E]'
                          }`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              isShortlisted ? 'fill-[#0A241B] text-[#0A241B]' : ''
                            }`}
                          />
                          <span>
                            {isShortlisted
                              ? "Tucked in Santa's Sleigh"
                              : 'Shortlist'}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </motion.div>
  );
}
