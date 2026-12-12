'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Copy,
  Crown,
  Eye,
  EyeOff,
  Gift,
  Lock,
  LogOut,
  MessageCircle,
  RefreshCw,
  Shuffle,
  Sparkles,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { PublicParticipant, PublicParty } from '@/lib/types';
import { MAX_WISHLIST_ITEMS } from '@/lib/types';
import { formatExchangeDate } from '@/lib/ui-helpers';
import {
  HollySprigSvg,
  SantaHatSvg,
  SlotHolidayAvatar,
} from '@/components/HolidayIcons';

interface LobbyData {
  party: PublicParty;
  participants: PublicParticipant[];
  joined_count: number;
  me: {
    id: string;
    name: string;
    is_host: boolean;
    has_revealed: boolean;
  } | null;
}

export default function LobbyClient({ code }: { code: string }) {
  const router = useRouter();
  const normalizedCode = code.toUpperCase();

  const [data, setData] = useState<LobbyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Join modal state
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinName, setJoinName] = useState('');
  const [joinPin, setJoinPin] = useState('');
  const [showJoinPin, setShowJoinPin] = useState(false);
  const [joinSubmitting, setJoinSubmitting] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  // Login modal state (returning user)
  const [loginTarget, setLoginTarget] = useState<PublicParticipant | null>(null);
  const [loginPin, setLoginPin] = useState('');
  const [showLoginPin, setShowLoginPin] = useState(false);
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Draw confirmation modal
  const [drawModalOpen, setDrawModalOpen] = useState(false);
  const [drawSubmitting, setDrawSubmitting] = useState(false);
  const [drawError, setDrawError] = useState<string | null>(null);

  const fetchLobby = useCallback(async () => {
    try {
      const res = await fetch(`/api/party/${normalizedCode}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? 'Party not found.');
        setData(null);
      } else {
        setError(null);
        setData(json);
      }
    } catch {
      setError((prev) => prev ?? 'Could not load party lobby.');
    } finally {
      setLoading(false);
    }
  }, [normalizedCode]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/party/${normalizedCode}`, {
          cache: 'no-store',
        });
        const json = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(json.error ?? 'Party not found.');
          setData(null);
        } else {
          setError(null);
          setData(json);
        }
      } catch {
        if (active) setError('Could not load party lobby.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [normalizedCode]);

  // Poll gently while in lobby so friends joining appear live
  useEffect(() => {
    if (!data || data.party.status !== 'lobby') return;
    const interval = setInterval(() => {
      void fetchLobby();
    }, 7000);
    return () => clearInterval(interval);
  }, [data, fetchLobby]);

  const inviteUrl = useMemo(() => {
    if (typeof window === 'undefined') return `/party/${normalizedCode}`;
    return `${window.location.origin}/party/${normalizedCode}`;
  }, [normalizedCode]);

  const whatsappHref = useMemo(() => {
    if (!data) return '#';
    const budgetPart = data.party.budget_text
      ? ` (Budget: ${data.party.budget_text})`
      : '';
    const msg = `🎄 You're invited to "${data.party.name}" on SecretCircle!${budgetPart}\n\nClaim your spot, set a quick PIN, and add your 20 gift wishes:\n${inviteUrl}\n\nParty Code: ${data.party.code}`;
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }, [data, inviteUrl]);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback ignored
    }
  }

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(normalizedCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Fallback ignored
    }
  }

  async function handleClaimSpot(e: React.FormEvent) {
    e.preventDefault();
    setJoinError(null);

    if (!joinName.trim()) {
      setJoinError('Enter your name so friends recognize you.');
      return;
    }
    if (!/^\d{4,6}$/.test(joinPin.trim())) {
      setJoinError('Create a 4 to 6 digit secret PIN.');
      return;
    }

    setJoinSubmitting(true);
    try {
      const res = await fetch(`/api/party/${normalizedCode}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: joinName.trim(),
          pin: joinPin.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setJoinError(json.error ?? 'Could not join party.');
        setJoinSubmitting(false);
        return;
      }

      setJoinOpen(false);
      router.push(`/party/${normalizedCode}/dashboard`);
    } catch {
      setJoinError('Network error while joining.');
      setJoinSubmitting(false);
    }
  }

  async function handlePinLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!loginTarget) return;
    setLoginError(null);

    if (!/^\d{4,6}$/.test(loginPin.trim())) {
      setLoginError('Enter your 4 to 6 digit PIN.');
      return;
    }

    setLoginSubmitting(true);
    try {
      const res = await fetch(`/api/party/${normalizedCode}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          participantId: loginTarget.id,
          pin: loginPin.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error ?? 'Incorrect PIN.');
        setLoginSubmitting(false);
        return;
      }

      setLoginTarget(null);
      setLoginPin('');
      router.push(`/party/${normalizedCode}/dashboard`);
    } catch {
      setLoginError('Network error while verifying PIN.');
      setLoginSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch(`/api/party/${normalizedCode}/logout`, { method: 'POST' });
    await fetchLobby();
  }

  async function handleStartDraw() {
    setDrawError(null);
    setDrawSubmitting(true);
    try {
      const res = await fetch(`/api/party/${normalizedCode}/draw`, {
        method: 'POST',
      });
      const json = await res.json();
      if (!res.ok) {
        setDrawError(json.error ?? 'Failed to start draw.');
        setDrawSubmitting(false);
        return;
      }

      setDrawModalOpen(false);
      setDrawSubmitting(false);
      await fetchLobby();
      router.push(`/party/${normalizedCode}/dashboard?tab=match`);
    } catch {
      setDrawError('Network error during draw. Please try again.');
      setDrawSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl space-y-4 animate-pulse">
          <div className="h-36 rounded-3xl bg-[#0B261D]/70 border border-[#E5B85B]/20" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="h-28 rounded-2xl bg-[#0B261D]/60" />
            <div className="h-28 rounded-2xl bg-[#0B261D]/60" />
            <div className="h-28 rounded-2xl bg-[#0B261D]/60" />
            <div className="h-28 rounded-2xl bg-[#0B261D]/60" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="pine-card rounded-3xl p-6 sm:p-8 max-w-md w-full text-center space-y-4">
          <div className="wax-seal mx-auto flex h-12 w-12 items-center justify-center rounded-full text-[#FDF6E7]">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#FDF6E7]">
            Party Not Found
          </h1>
          <p className="text-sm text-[#D9CCB4]">
            {error ?? `No SecretCircle exists for code ${normalizedCode}.`}
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5B85B]/35 bg-[#061812] hover:bg-[#0F3326] px-5 py-3 text-sm font-semibold text-[#FDF6E7] transition-colors min-h-[44px]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </main>
    );
  }

  const { party, participants, joined_count, me } = data;
  const emptySlotsCount = Math.max(0, party.max_participants - joined_count);
  const allJoined = joined_count >= party.max_participants;
  const isDrawn = party.status === 'drawn';
  const emptyWishlistFolks = participants.filter((p) => p.wishlist_count === 0);
  const formattedDate = formatExchangeDate(party.exchange_date);

  return (
    <main className="flex-1 px-4 py-5 sm:py-9">
      <div className="mx-auto w-full max-w-2xl space-y-5">
        {/* Top Nav */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5B85B]/25 bg-[#0B261D]/80 px-3 py-2 text-xs font-medium text-[#D9CCB4] hover:text-[#FDF6E7] hover:border-[#E5B85B]/50 transition-colors min-h-[42px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-2 rounded-full border border-[#E5B85B]/45 bg-[#0B261D]/90 pl-1.5 pr-3 py-1.5 text-xs font-mono font-bold tracking-wider text-[#F6D78E] hover:border-[#F6D78E] transition-colors min-h-[42px] cursor-pointer shadow-md"
              title="Copy party code"
            >
              <span className="wax-seal inline-flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-display font-bold text-[#FDF6E7]">
                ★
              </span>
              <span>{party.code}</span>
              {copiedCode ? (
                <Check className="h-3.5 w-3.5 text-emerald-300" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[#E5B85B]" />
              )}
            </button>

            {me && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5B85B]/25 bg-[#0B261D]/80 px-3 py-2 text-xs font-medium text-[#D9CCB4] hover:text-[#FDF6E7] hover:border-[#E5B85B]/50 transition-colors min-h-[42px] cursor-pointer"
                title="Switch user on this device"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Switch User</span>
              </button>
            )}
          </div>
        </div>

        {/* Official Holiday Party Invitation Card */}
        <section className="pine-card relative overflow-hidden rounded-3xl p-5 sm:p-7 space-y-4">
          {/* Gold Corner Ornaments */}
          <span className="pointer-events-none absolute top-3 left-3 h-4 w-4 border-t-2 border-l-2 border-[#E5B85B]/50 rounded-tl-md" />
          <span className="pointer-events-none absolute top-3 right-3 h-4 w-4 border-t-2 border-r-2 border-[#E5B85B]/50 rounded-tr-md" />
          <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-[#E5B85B]/50 rounded-bl-md" />
          <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-[#E5B85B]/50 rounded-br-md" />

          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-hand text-lg text-[#F6D78E] leading-none">
                  Official Holiday Invitation
                </span>
                <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider border border-[#E5B85B]/35 bg-[#061812]/80 text-[#FDF6E7]">
                  {isDrawn ? (
                    <>
                      <Sparkles className="h-3 w-3 text-[#F6D78E]" />
                      <span className="text-[#F6D78E]">Matches Drawn</span>
                    </>
                  ) : allJoined ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-300" />
                      <span className="text-emerald-200">Ready to Draw</span>
                    </>
                  ) : (
                    <>
                      <HollySprigSvg className="h-3.5 w-3.5" />
                      <span>
                        {emptySlotsCount}{' '}
                        {emptySlotsCount === 1 ? 'spot' : 'spots'} left
                      </span>
                    </>
                  )}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#FDF6E7]">
                {party.name}
              </h1>
            </div>

            {me && (
              <Link
                href={`/party/${party.code}/dashboard`}
                className="santa-btn santa-shimmer relative overflow-hidden inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold text-[#FDF6E7] min-h-[44px]"
              >
                <Gift className="h-4 w-4 text-[#F6D78E]" />
                <span>
                  {isDrawn ? 'My Dashboard & Match' : 'My Letter to Santa'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>

          {/* Meta Chips */}
          <div className="flex flex-wrap gap-2 text-xs text-[#D9CCB4]">
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#061812]/75 border border-[#E5B85B]/25 px-3 py-1.5">
              <Users className="h-3.5 w-3.5 text-[#E5B85B]" />
              <span>
                <strong className="text-[#FDF6E7] font-mono">
                  {joined_count}/{party.max_participants}
                </strong>{' '}
                joined
              </span>
            </div>

            {party.budget_text && (
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#061812]/75 border border-[#E5B85B]/25 px-3 py-1.5">
                <Wallet className="h-3.5 w-3.5 text-emerald-300" />
                <span className="text-[#FDF6E7]">{party.budget_text}</span>
              </div>
            )}

            {formattedDate && (
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#061812]/75 border border-[#E5B85B]/25 px-3 py-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#E02433]" />
                <span className="text-[#FDF6E7]">Exchange: {formattedDate}</span>
              </div>
            )}
          </div>

          {/* Invite Share Bar */}
          <div className="pt-3 border-t border-[#E5B85B]/20 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-[#E5B85B]/35 bg-[#061812]/75 hover:bg-[#103326] px-4 py-3 text-sm font-semibold text-[#FDF6E7] transition-colors min-h-[46px] cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="h-4 w-4 text-emerald-300" />
                  <span className="text-emerald-200">Invite Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#E5B85B]" />
                  <span>Copy Invite Link</span>
                </>
              )}
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-emerald-300/35 bg-gradient-to-r from-emerald-700 to-emerald-600 hover:brightness-110 px-4 py-3 text-sm font-bold text-[#FDF6E7] shadow-lg shadow-emerald-950/50 transition-all min-h-[46px]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Share on WhatsApp</span>
            </a>
          </div>
        </section>

        {/* Action Banner for New Visitors */}
        {!me && !isDrawn && !allJoined && (
          <div className="pine-card rounded-2xl border-[#E5B85B]/45 bg-gradient-to-r from-[#C81E2B]/20 via-[#0B261D]/90 to-[#E5B85B]/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-display text-base font-bold text-[#FDF6E7]">
                New to this SecretCircle?
              </div>
              <div className="text-xs text-[#D9CCB4]">
                Hang your gift tag with your name &amp; a secret 4–6 digit PIN.
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setJoinError(null);
                setJoinOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E5B85B] to-[#F6D78E] px-5 py-3 text-sm font-bold text-[#0A241B] shadow-[0_4px_0_#9E7427] hover:brightness-105 active:translate-y-0.5 transition-all min-h-[44px] cursor-pointer"
            >
              <UserPlus className="h-4 w-4" />
              <span>Claim a Spot</span>
            </button>
          </div>
        )}

        {/* Host Draw Controls */}
        {me?.is_host && !isDrawn && (
          <section className="pine-card rounded-3xl p-4 sm:p-5 border-[#E5B85B]/45 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 font-display text-base font-bold text-[#FDF6E7]">
                  <Crown className="h-4 w-4 text-[#F6D78E]" />
                  <span>Host Sleigh Controls</span>
                </div>
                <p className="text-xs text-[#D9CCB4]">
                  {allJoined
                    ? 'Every stocking is hung! Launch the confidential single-cycle draw.'
                    : `Waiting for ${emptySlotsCount} more ${
                        emptySlotsCount === 1 ? 'friend' : 'friends'
                      } to claim a spot before drawing.`}
                </p>
              </div>

              <button
                type="button"
                disabled={!allJoined}
                onClick={() => {
                  setDrawError(null);
                  setDrawModalOpen(true);
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-all min-h-[46px] ${
                  allJoined
                    ? 'santa-btn santa-shimmer relative overflow-hidden text-[#FDF6E7] cursor-pointer'
                    : 'bg-[#061812]/60 text-[#D9CCB4]/45 border border-[#E5B85B]/15 cursor-not-allowed'
                }`}
              >
                <Shuffle className="h-4 w-4 text-[#F6D78E]" />
                <span>Start Confidential Draw</span>
              </button>
            </div>

            {allJoined && emptyWishlistFolks.length > 0 && (
              <div className="rounded-xl border border-[#E5B85B]/35 bg-[#E5B85B]/10 px-3.5 py-2.5 text-xs text-[#F6D78E] flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#E5B85B]" />
                <span>
                  Heads up:{' '}
                  <strong>
                    {emptyWishlistFolks.map((p) => p.name).join(', ')}
                  </strong>{' '}
                  still {emptyWishlistFolks.length === 1 ? 'has' : 'have'} 0 wishes.
                  You can still draw now—wishlists stay editable anytime!
                </span>
              </div>
            )}
          </section>
        )}

        {/* Participant Gift-Tag Slots Grid */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#F6D78E] flex items-center gap-2">
              <HollySprigSvg className="h-4 w-4" />
              <span>
                Circle Gift Tags ({joined_count}/{party.max_participants})
              </span>
            </h2>
            <button
              type="button"
              onClick={() => void fetchLobby()}
              className="inline-flex items-center gap-1 text-xs text-[#D9CCB4] hover:text-[#FDF6E7] transition-colors cursor-pointer min-h-[36px] px-2"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {participants.map((p) => {
              const isMe = me?.id === p.id;
              const progressPct = Math.min(
                100,
                Math.round((p.wishlist_count / MAX_WISHLIST_ITEMS) * 100)
              );

              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    if (isMe) {
                      router.push(`/party/${party.code}/dashboard`);
                    } else {
                      setLoginError(null);
                      setLoginPin('');
                      setLoginTarget(p);
                    }
                  }}
                  className={`relative text-left pine-card rounded-2xl pt-5 pb-4 px-4 transition-all hover:border-[#F6D78E]/60 hover:-translate-y-0.5 active:scale-[0.99] cursor-pointer ${
                    isMe ? 'ring-2 ring-[#E5B85B]/70 border-[#F6D78E]/60' : ''
                  }`}
                >
                  {/* Gift Tag Punch-Hole + Gold Twine */}
                  <div className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 flex flex-col items-center">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#061812] border border-[#E5B85B]/60 shadow-inner" />
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <SlotHolidayAvatar seed={p.id} isHost={p.is_host} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-display text-base font-bold text-[#FDF6E7] truncate">
                            {p.name}
                          </span>
                          {p.is_host && (
                            <span className="wax-seal inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold text-[#FDF6E7]">
                              <Crown className="h-2.5 w-2.5 text-[#F6D78E]" />
                              Host
                            </span>
                          )}
                          {isMe && (
                            <span className="rounded-full bg-[#E5B85B]/20 border border-[#E5B85B]/45 px-2 py-0.5 text-[10px] font-bold text-[#F6D78E]">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#D9CCB4]/80 mt-0.5">
                          {isMe ? 'Tap to open dashboard' : 'Tap & enter PIN'}
                        </div>
                      </div>
                    </div>

                    <Lock className="h-3.5 w-3.5 shrink-0 text-[#E5B85B]/55 mt-1" />
                  </div>

                  {/* Candy-Cane Wishlist Progress */}
                  <div className="mt-3.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#D9CCB4]">
                        <strong className="font-mono text-[#FDF6E7]">
                          {p.wishlist_count}
                        </strong>
                        /{MAX_WISHLIST_ITEMS} wishes
                      </span>
                      {isDrawn && (
                        <span
                          className={
                            p.has_revealed
                              ? 'text-emerald-300 font-medium'
                              : 'text-[#F6D78E] font-medium'
                          }
                        >
                          {p.has_revealed ? 'Unwrapped' : 'Ready to unwrap'}
                        </span>
                      )}
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#061812] border border-[#E5B85B]/20 overflow-hidden">
                      <div
                        className="candy-cane-fill h-full rounded-full transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Empty Gold-Stitched Waiting Gift Tags */}
            {Array.from({ length: emptySlotsCount }).map((_, index) => (
              <button
                key={`empty-slot-${index}`}
                type="button"
                disabled={isDrawn}
                onClick={() => {
                  if (!isDrawn) {
                    setJoinError(null);
                    setJoinOpen(true);
                  }
                }}
                className="relative flex items-center justify-between gap-3 rounded-2xl gold-stitched bg-[#0B261D]/35 pt-5 pb-4 px-4 text-left hover:border-[#F6D78E]/70 hover:bg-[#0B261D]/60 transition-all min-h-[112px] cursor-pointer disabled:cursor-default"
              >
                <div className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2">
                  <span className="block h-2.5 w-2.5 rounded-full bg-[#061812] border border-[#E5B85B]/35" />
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl gold-stitched bg-[#061812]/50 text-[#E5B85B]">
                    <UserPlus className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-semibold text-[#FDF6E7]">
                      Waiting for a friend...
                    </div>
                    <div className="text-xs text-[#D9CCB4]/75">
                      {isDrawn
                        ? 'Lobby locked'
                        : 'Tap to hang your stocking & claim spot'}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-mono text-[#E5B85B]/60">
                  #{joined_count + index + 1}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Claim a Spot Modal */}
      <AnimatePresence>
        {joinOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#030D09]/85 backdrop-blur-sm p-4"
          >
            <motion.form
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              onSubmit={handleClaimSpot}
              className="pine-card-strong w-full max-w-md rounded-3xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SantaHatSvg className="h-6 w-6" />
                  <h3 className="font-display text-xl font-bold text-[#FDF6E7]">
                    Claim a Spot
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setJoinOpen(false)}
                  className="p-2 rounded-lg text-[#D9CCB4] hover:text-[#FDF6E7] hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="text-xs text-[#D9CCB4]">
                Join <strong className="text-[#FDF6E7]">{party.name}</strong>. Your
                PIN keeps your Letter to Santa and Secret Match strictly private.
              </p>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#F6D78E]">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    autoFocus
                    value={joinName}
                    onChange={(e) => setJoinName(e.target.value)}
                    placeholder="e.g. Ananya"
                    className="w-full rounded-xl border border-[#E5B85B]/30 bg-[#061812]/90 px-4 py-3 text-base text-[#FDF6E7] placeholder:text-[#D9CCB4]/45 focus:border-[#E5B85B] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#F6D78E]">
                    Create Secret PIN (4–6 digits)
                  </label>
                  <div className="relative">
                    <input
                      type={showJoinPin ? 'text' : 'password'}
                      inputMode="numeric"
                      pattern="\d{4,6}"
                      maxLength={6}
                      required
                      value={joinPin}
                      onChange={(e) =>
                        setJoinPin(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="••••"
                      className="w-full rounded-xl border border-[#E5B85B]/30 bg-[#061812]/90 px-4 py-3 pr-11 font-mono text-base tracking-widest text-[#FDF6E7] placeholder:text-[#D9CCB4]/45 focus:border-[#E5B85B] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowJoinPin((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#D9CCB4] hover:text-[#FDF6E7] cursor-pointer"
                    >
                      {showJoinPin ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {joinError && (
                <div className="rounded-xl border border-[#E02433]/60 bg-[#C81E2B]/15 px-3.5 py-2.5 text-xs text-[#FDF6E7]">
                  {joinError}
                </div>
              )}

              <button
                type="submit"
                disabled={joinSubmitting}
                className="w-full rounded-xl bg-gradient-to-r from-[#E5B85B] to-[#F6D78E] py-3.5 text-sm font-bold text-[#0A241B] shadow-[0_4px_0_#9E7427] hover:brightness-105 transition-all disabled:opacity-60 min-h-[46px] cursor-pointer"
              >
                {joinSubmitting ? 'Joining...' : 'Join & Write My 20 Wishes'}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Returning User PIN Modal */}
      <AnimatePresence>
        {loginTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#030D09]/85 backdrop-blur-sm p-4"
          >
            <motion.form
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              onSubmit={handlePinLogin}
              className="pine-card-strong w-full max-w-sm rounded-3xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SlotHolidayAvatar
                    seed={loginTarget.id}
                    isHost={loginTarget.is_host}
                  />
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#FDF6E7]">
                      Hi, {loginTarget.name}
                    </h3>
                    <p className="text-xs text-[#D9CCB4]">
                      Enter your PIN to unlock your dashboard
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLoginTarget(null)}
                  className="p-2 rounded-lg text-[#D9CCB4] hover:text-[#FDF6E7] hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative">
                <input
                  type={showLoginPin ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="\d{4,6}"
                  maxLength={6}
                  required
                  autoFocus
                  value={loginPin}
                  onChange={(e) =>
                    setLoginPin(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="Enter 4–6 digit PIN"
                  className="w-full rounded-xl border border-[#E5B85B]/30 bg-[#061812]/90 px-4 py-3 pr-11 text-center font-mono text-lg tracking-[0.25em] text-[#FDF6E7] placeholder:text-[#D9CCB4]/45 placeholder:tracking-normal placeholder:text-sm focus:border-[#E5B85B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPin((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#D9CCB4] hover:text-[#FDF6E7] cursor-pointer"
                >
                  {showLoginPin ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {loginError && (
                <div className="rounded-xl border border-[#E02433]/60 bg-[#C81E2B]/15 px-3.5 py-2.5 text-xs text-[#FDF6E7]">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loginSubmitting}
                className="santa-btn w-full rounded-xl py-3.5 text-sm font-bold text-[#FDF6E7] disabled:opacity-60 min-h-[46px] cursor-pointer"
              >
                {loginSubmitting ? 'Verifying...' : 'Unlock Dashboard'}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Host Draw Confirmation Modal */}
      <AnimatePresence>
        {drawModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#030D09]/85 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              className="pine-card-strong w-full max-w-md rounded-3xl p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="wax-seal flex h-11 w-11 items-center justify-center rounded-full text-[#F6D78E]">
                    <Shuffle className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#FDF6E7]">
                      Start Confidential Draw?
                    </h3>
                    <p className="text-xs text-[#D9CCB4]">
                      Matches are permanent and sealed at the North Pole.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawModalOpen(false)}
                  className="p-2 rounded-lg text-[#D9CCB4] hover:text-[#FDF6E7] hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="rounded-2xl border border-[#E5B85B]/25 bg-[#061812]/80 p-4 space-y-2 text-xs text-[#D9CCB4]">
                <p>
                  • Everyone in <strong className="text-[#FDF6E7]">{party.name}</strong>{' '}
                  ({joined_count} friends) will be matched in one closed random
                  cycle (no mutual pairs, no self-draws).
                </p>
                <p>
                  • <strong className="text-[#F6D78E]">Zero-Peek Guarantee:</strong>{' '}
                  Even you as the host will only ever see your own match.
                </p>
                <p>
                  • Everyone can keep updating their 20 wishes after the draw.
                </p>
              </div>

              {emptyWishlistFolks.length > 0 && (
                <div className="rounded-xl border border-[#E5B85B]/35 bg-[#E5B85B]/10 px-3.5 py-2.5 text-xs text-[#F6D78E]">
                  <strong>{emptyWishlistFolks.map((p) => p.name).join(', ')}</strong>{' '}
                  currently {emptyWishlistFolks.length === 1 ? 'has' : 'have'} 0
                  wishes, so their Santa will start with an empty list until they
                  add ideas.
                </div>
              )}

              {drawError && (
                <div className="rounded-xl border border-[#E02433]/60 bg-[#C81E2B]/15 px-3.5 py-2.5 text-xs text-[#FDF6E7]">
                  {drawError}
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setDrawModalOpen(false)}
                  className="flex-1 rounded-xl border border-[#E5B85B]/30 bg-[#061812]/80 py-3 text-sm font-semibold text-[#D9CCB4] hover:text-[#FDF6E7] cursor-pointer min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={drawSubmitting}
                  onClick={handleStartDraw}
                  className="santa-btn flex-1 rounded-xl py-3 text-sm font-bold text-[#FDF6E7] disabled:opacity-60 cursor-pointer min-h-[44px]"
                >
                  {drawSubmitting ? 'Drawing...' : 'Confirm & Draw'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
