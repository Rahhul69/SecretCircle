'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Lock,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  HolidayBellSvg,
  HolidayTicketSvg,
  HollySprigSvg,
  SantaHatSvg,
} from '@/components/HolidayIcons';

type Mode = 'host' | 'join';

const GROUP_PRESETS = [4, 6, 8, 12, 20, 50];

export default function HomeClient() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('host');

  // Host form state
  const [partyName, setPartyName] = useState('');
  const [maxParticipants, setMaxParticipants] = useState(4);
  const [showScalePanel, setShowScalePanel] = useState(false);
  const [budgetText, setBudgetText] = useState('');
  const [exchangeDate, setExchangeDate] = useState('');
  const [hostName, setHostName] = useState('');
  const [hostPin, setHostPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [hostLoading, setHostLoading] = useState(false);
  const [hostError, setHostError] = useState<string | null>(null);

  // Join form state
  const [joinCode, setJoinCode] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  async function handleCreateParty(e: React.FormEvent) {
    e.preventDefault();
    setHostError(null);

    const trimmedName = partyName.trim();
    const trimmedHost = hostName.trim();
    const cleanPin = hostPin.trim();

    if (trimmedName.length < 2) {
      setHostError('Give your party a fun name (at least 2 characters).');
      return;
    }
    if (trimmedHost.length < 1) {
      setHostError('Enter your display name so friends recognize your slot.');
      return;
    }
    if (!/^\d{4,6}$/.test(cleanPin)) {
      setHostError('Choose a 4 to 6 digit numeric PIN to protect your account.');
      return;
    }

    setHostLoading(true);
    try {
      const res = await fetch('/api/parties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partyName: trimmedName,
          maxParticipants,
          budgetText: budgetText.trim() || null,
          exchangeDate: exchangeDate || null,
          hostName: trimmedHost,
          hostPin: cleanPin,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setHostError(data.error ?? 'Could not create party.');
        setHostLoading(false);
        return;
      }

      router.push(`/party/${data.party.code}`);
    } catch {
      setHostError('Network error while creating party. Please try again.');
      setHostLoading(false);
    }
  }

  async function handleJoinCode(e: React.FormEvent) {
    e.preventDefault();
    setJoinError(null);
    const cleaned = joinCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleaned.length < 4) {
      setJoinError('Enter your 6-character party invite code.');
      return;
    }

    setJoinLoading(true);
    try {
      const res = await fetch(`/api/party/${cleaned}`);
      const data = await res.json();
      if (!res.ok) {
        setJoinError(data.error ?? 'Party not found. Check the code and retry.');
        setJoinLoading(false);
        return;
      }
      router.push(`/party/${cleaned}`);
    } catch {
      setJoinError('Could not check party code. Please try again.');
      setJoinLoading(false);
    }
  }

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-6 sm:py-10">
      <div className="w-full max-w-lg space-y-6">
        {/* Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center space-y-3"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5B85B]/40 bg-[#0B261D]/90 px-3.5 py-1.5 text-xs font-semibold text-[#F6D78E] shadow-md">
            <span className="wax-seal inline-flex h-4 w-4 items-center justify-center rounded-full">
              <Lock className="h-2.5 w-2.5 text-[#FDF6E7]" />
            </span>
            <span>The Confidential North Pole Gift Exchange</span>
            <HollySprigSvg className="h-4 w-4" />
          </div>

          <div className="pt-2">
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#FDF6E7] drop-shadow-[0_4px_18px_rgba(0,0,0,0.5)] inline-flex items-baseline justify-center">
              <span className="relative inline-block">
                <SantaHatSvg className="pointer-events-none absolute -top-5 -left-4 h-9 w-9 -rotate-12 drop-shadow-md" />
                S
              </span>
              <span>ecret</span>
              <span className="text-[#F6D78E]">Circle</span>
            </h1>
          </div>

          <p className="text-sm sm:text-base text-[#D9CCB4] max-w-md mx-auto leading-relaxed">
            Gather your inner circle by the fire. No email signups—just a secret
            party code, a private PIN, and 20 holiday wishes your Santa sees live.
          </p>
        </motion.div>

        {/* Tactile Holiday Invitation Action Switcher */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setMode('host')}
            className={`relative overflow-hidden rounded-2xl p-3.5 text-left transition-all min-h-[74px] cursor-pointer ${
              mode === 'host'
                ? 'pine-card ring-2 ring-[#E5B85B]/75 bg-gradient-to-br from-[#C81E2B]/30 via-[#0B261D]/90 to-[#061812]'
                : 'pine-card opacity-80 hover:opacity-100'
            }`}
          >
            {/* Gold corner ornaments */}
            <span className="pointer-events-none absolute top-1.5 left-1.5 h-2.5 w-2.5 border-t border-l border-[#E5B85B]/55 rounded-tl" />
            <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-2.5 w-2.5 border-b border-r border-[#E5B85B]/55 rounded-br" />
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                  mode === 'host'
                    ? 'wax-seal text-[#FDF6E7]'
                    : 'border-[#E5B85B]/30 bg-[#061812]/80 text-[#E5B85B]'
                }`}
              >
                <HolidayBellSvg className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="font-display text-sm font-bold text-[#FDF6E7] leading-tight">
                  Host a Holiday Party
                </div>
                <div className="text-[11px] text-[#D9CCB4] mt-0.5 truncate">
                  Create invite lobby
                </div>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMode('join')}
            className={`relative overflow-hidden rounded-2xl p-3.5 text-left transition-all min-h-[74px] cursor-pointer ${
              mode === 'join'
                ? 'pine-card ring-2 ring-[#E5B85B]/75 bg-gradient-to-br from-[#E5B85B]/20 via-[#0B261D]/90 to-[#061812]'
                : 'pine-card opacity-80 hover:opacity-100'
            }`}
          >
            <span className="pointer-events-none absolute top-1.5 left-1.5 h-2.5 w-2.5 border-t border-l border-[#E5B85B]/55 rounded-tl" />
            <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-2.5 w-2.5 border-b border-r border-[#E5B85B]/55 rounded-br" />
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                  mode === 'join'
                    ? 'bg-gradient-to-br from-[#F6D78E] to-[#E5B85B] text-[#0A241B] border-[#FDF6E7]/50'
                    : 'border-[#E5B85B]/30 bg-[#061812]/80 text-[#E5B85B]'
                }`}
              >
                <HolidayTicketSvg className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="font-display text-sm font-bold text-[#FDF6E7] leading-tight">
                  Join with Party Code
                </div>
                <div className="text-[11px] text-[#D9CCB4] mt-0.5 truncate">
                  Enter 6-letter code
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* Main Card */}
        <AnimatePresence mode="wait">
          {mode === 'host' ? (
            <motion.form
              key="host-form"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleCreateParty}
              className="pine-card relative rounded-3xl p-5 sm:p-7 space-y-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#FDF6E7]">
                    Send Out North Pole Invites
                  </h2>
                  <p className="text-xs text-[#D9CCB4] mt-0.5">
                    You&apos;ll claim Spot 1 of {maxParticipants} and get a
                    WhatsApp-ready party link.
                  </p>
                </div>
                <HollySprigSvg className="h-6 w-6 shrink-0" />
              </div>

              <div className="space-y-4">
                {/* Party Name */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="partyName"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#F6D78E]"
                  >
                    Party Name
                  </label>
                  <input
                    id="partyName"
                    type="text"
                    required
                    maxLength={80}
                    value={partyName}
                    onChange={(e) => setPartyName(e.target.value)}
                    placeholder="e.g. Squad Secret Santa 2026"
                    className="w-full rounded-xl border border-[#E5B85B]/25 bg-[#061812]/80 px-4 py-3 text-base text-[#FDF6E7] placeholder:text-[#D9CCB4]/45 focus:border-[#E5B85B] focus:outline-none focus:ring-2 focus:ring-[#E5B85B]/25"
                  />
                </div>

                {/* Group Size */}
                <div className="rounded-2xl border border-[#E5B85B]/25 bg-[#061812]/65 p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E5B85B]/15 text-[#F6D78E] border border-[#E5B85B]/30">
                        <Users className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-[#FDF6E7]">
                          Circle Size:{' '}
                          <span className="font-mono text-[#F6D78E]">
                            {maxParticipants} people
                          </span>
                        </div>
                        <div className="text-[11px] text-[#D9CCB4]/80">
                          Default 4 • Single-cycle draw prevents mutual pairs
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowScalePanel((prev) => !prev)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5B85B]/30 bg-[#0B261D] px-2.5 py-1.5 text-xs font-medium text-[#F6D78E] hover:bg-[#12382B] transition-colors cursor-pointer min-h-[36px]"
                    >
                      <span>{showScalePanel ? 'Done' : 'Scale group'}</span>
                      {showScalePanel ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  {showScalePanel && (
                    <div className="pt-2.5 border-t border-[#E5B85B]/20 space-y-3">
                      <div className="flex flex-wrap gap-1.5">
                        {GROUP_PRESETS.map((size) => (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setMaxParticipants(size)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-mono font-bold transition-colors cursor-pointer ${
                              maxParticipants === size
                                ? 'bg-[#E5B85B] text-[#061812]'
                                : 'bg-[#0B261D] text-[#D9CCB4] border border-[#E5B85B]/20 hover:border-[#E5B85B]/50'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min={3}
                          max={50}
                          value={Math.min(maxParticipants, 50)}
                          onChange={(e) => setMaxParticipants(Number(e.target.value))}
                          aria-label="Group size slider"
                          className="flex-1 accent-[#E5B85B] cursor-pointer"
                        />
                        <input
                          type="number"
                          min={3}
                          max={200}
                          value={maxParticipants}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!Number.isNaN(val)) {
                              setMaxParticipants(Math.max(3, Math.min(200, val)));
                            }
                          }}
                          aria-label="Custom group size"
                          className="w-16 rounded-lg border border-[#E5B85B]/35 bg-[#061812] px-2 py-1.5 text-center font-mono text-sm text-[#FDF6E7] focus:border-[#E5B85B] focus:outline-none"
                        />
                      </div>
                      <p className="text-[11px] text-[#D9CCB4]/75">
                        Choose anywhere from 3 to 50+ guests (supports up to 200).
                      </p>
                    </div>
                  )}
                </div>

                {/* Optional Budget & Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="budgetText"
                      className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F6D78E]"
                    >
                      <Wallet className="h-3.5 w-3.5 text-[#E5B85B]" />
                      <span>Budget (Optional)</span>
                    </label>
                    <input
                      id="budgetText"
                      type="text"
                      maxLength={60}
                      value={budgetText}
                      onChange={(e) => setBudgetText(e.target.value)}
                      placeholder="e.g. ₹500 - ₹1000"
                      className="w-full rounded-xl border border-[#E5B85B]/25 bg-[#061812]/80 px-3.5 py-2.5 text-sm text-[#FDF6E7] placeholder:text-[#D9CCB4]/45 focus:border-[#E5B85B] focus:outline-none focus:ring-2 focus:ring-[#E5B85B]/25"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="exchangeDate"
                      className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F6D78E]"
                    >
                      <Calendar className="h-3.5 w-3.5 text-[#E02433]" />
                      <span>Exchange Date</span>
                    </label>
                    <input
                      id="exchangeDate"
                      type="date"
                      value={exchangeDate}
                      onChange={(e) => setExchangeDate(e.target.value)}
                      className="w-full rounded-xl border border-[#E5B85B]/25 bg-[#061812]/80 px-3.5 py-2.5 text-sm text-[#FDF6E7] focus:border-[#E5B85B] focus:outline-none focus:ring-2 focus:ring-[#E5B85B]/25"
                    />
                  </div>
                </div>

                {/* Host Name & Secret PIN */}
                <div className="pt-3 border-t border-[#E5B85B]/20 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="hostName"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#F6D78E]"
                    >
                      Your Name (Host)
                    </label>
                    <input
                      id="hostName"
                      type="text"
                      required
                      maxLength={40}
                      value={hostName}
                      onChange={(e) => setHostName(e.target.value)}
                      placeholder="e.g. Rahul"
                      className="w-full rounded-xl border border-[#E5B85B]/25 bg-[#061812]/80 px-3.5 py-3 text-base text-[#FDF6E7] placeholder:text-[#D9CCB4]/45 focus:border-[#E5B85B] focus:outline-none focus:ring-2 focus:ring-[#E5B85B]/25"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="hostPin"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#F6D78E]"
                    >
                      Secret PIN (4–6 digits)
                    </label>
                    <div className="relative">
                      <input
                        id="hostPin"
                        type={showPin ? 'text' : 'password'}
                        inputMode="numeric"
                        pattern="\d{4,6}"
                        maxLength={6}
                        required
                        value={hostPin}
                        onChange={(e) =>
                          setHostPin(e.target.value.replace(/\D/g, '').slice(0, 6))
                        }
                        placeholder="••••"
                        className="w-full rounded-xl border border-[#E5B85B]/25 bg-[#061812]/80 px-3.5 py-3 pr-11 font-mono text-base tracking-widest text-[#FDF6E7] placeholder:text-[#D9CCB4]/45 focus:border-[#E5B85B] focus:outline-none focus:ring-2 focus:ring-[#E5B85B]/25"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPin((v) => !v)}
                        aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#D9CCB4] hover:text-[#FDF6E7] cursor-pointer"
                      >
                        {showPin ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {hostError && (
                <div className="rounded-xl border border-[#E02433]/60 bg-[#C81E2B]/15 px-3.5 py-2.5 text-xs text-[#FDF6E7]">
                  {hostError}
                </div>
              )}

              <button
                type="submit"
                disabled={hostLoading}
                className="santa-btn santa-shimmer relative overflow-hidden w-full flex items-center justify-center gap-2 rounded-2xl py-3.5 px-5 text-base font-bold text-[#FDF6E7] disabled:opacity-60 min-h-[50px] cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#F6D78E]" />
                <span>{hostLoading ? 'Sealing Party Invite...' : 'Create Invite Lobby'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.form>
          ) : (
            <motion.form
              key="join-form"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleJoinCode}
              className="pine-card rounded-3xl p-5 sm:p-7 space-y-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#FDF6E7]">
                    Unseal Your Party Invitation
                  </h2>
                  <p className="text-xs text-[#D9CCB4] mt-0.5">
                    Got a 6-character code from a friend? Step inside the lobby.
                  </p>
                </div>
                <HollySprigSvg className="h-6 w-6 shrink-0" />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="joinCode"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#F6D78E]"
                >
                  Party Code
                </label>
                <input
                  id="joinCode"
                  type="text"
                  required
                  maxLength={10}
                  value={joinCode}
                  onChange={(e) =>
                    setJoinCode(
                      e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
                    )
                  }
                  placeholder="SANTA4"
                  className="w-full rounded-2xl border border-[#E5B85B]/35 bg-[#061812]/80 px-4 py-4 text-center font-mono text-2xl font-bold tracking-[0.28em] text-[#F6D78E] placeholder:text-[#D9CCB4]/30 focus:border-[#E5B85B] focus:outline-none focus:ring-2 focus:ring-[#E5B85B]/25"
                />
              </div>

              {joinError && (
                <div className="rounded-xl border border-[#E02433]/60 bg-[#C81E2B]/15 px-3.5 py-2.5 text-xs text-[#FDF6E7]">
                  {joinError}
                </div>
              )}

              <button
                type="submit"
                disabled={joinLoading}
                className="w-full flex items-center justify-center gap-2 rounded-2xl border border-[#FDF6E7]/30 bg-gradient-to-r from-[#E5B85B] to-[#F6D78E] py-3.5 px-5 text-base font-bold text-[#0A241B] shadow-[0_5px_0_#9E7427,0_12px_24px_-6px_rgba(0,0,0,0.6)] hover:brightness-105 active:translate-y-0.5 transition-all disabled:opacity-60 min-h-[50px] cursor-pointer"
              >
                <span>{joinLoading ? 'Checking North Pole...' : 'Open Party Lobby'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Cozy Holiday Guarantees */}
        <div className="grid grid-cols-3 gap-2 text-center text-[11px] text-[#D9CCB4]">
          <div className="pine-card rounded-2xl px-2.5 py-2.5">
            <span className="block font-display font-bold text-[#FDF6E7]">
              Zero-Peek
            </span>
            Host never peeks
          </div>
          <div className="pine-card rounded-2xl px-2.5 py-2.5">
            <span className="block font-display font-bold text-[#F6D78E]">
              20 Wishes
            </span>
            Letter to Santa
          </div>
          <div className="pine-card rounded-2xl px-2.5 py-2.5">
            <span className="block font-display font-bold text-[#FDF6E7]">
              PIN Sealed
            </span>
            Private on phone
          </div>
        </div>
      </div>
    </main>
  );
}
