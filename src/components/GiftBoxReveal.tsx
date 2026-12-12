'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface GiftBoxRevealProps {
  unwrapping: boolean;
  onUnwrap: () => void;
}

const BURST_PARTICLES = [
  { x: -115, y: -95, rotate: -35, size: 12, color: '#F6D78E' },
  { x: -75, y: -125, rotate: 20, size: 10, color: '#FDF6E7' },
  { x: -20, y: -135, rotate: -15, size: 14, color: '#E5B85B' },
  { x: 35, y: -130, rotate: 45, size: 11, color: '#FDF6E7' },
  { x: 90, y: -115, rotate: 30, size: 13, color: '#F6D78E' },
  { x: 120, y: -75, rotate: -40, size: 10, color: '#E02433' },
  { x: -130, y: -35, rotate: 50, size: 10, color: '#F6D78E' },
  { x: 130, y: -25, rotate: -25, size: 11, color: '#FDF6E7' },
  { x: -95, y: 25, rotate: 15, size: 9, color: '#E5B85B' },
  { x: 100, y: 30, rotate: -30, size: 9, color: '#F6D78E' },
];

export default function GiftBoxReveal({
  unwrapping,
  onUnwrap,
}: GiftBoxRevealProps) {
  return (
    <section className="flex flex-col items-center justify-center py-4 sm:py-6">
      <motion.button
        type="button"
        onClick={onUnwrap}
        disabled={unwrapping}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        animate={
          unwrapping
            ? { scale: [1, 1.04, 1] }
            : { rotate: [0, -1.2, 1.2, -0.8, 0] }
        }
        transition={
          unwrapping
            ? { duration: 0.55 }
            : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
        }
        className="relative w-full max-w-md pine-card rounded-[2rem] px-6 py-9 sm:p-10 text-center overflow-hidden cursor-pointer group"
      >
        {/* Ambient golden halo behind the box */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(229,184,91,0.22),transparent_68%)] group-hover:scale-110 transition-transform duration-500" />

        {/* Gold-stitched inner frame */}
        <div className="pointer-events-none absolute inset-3 rounded-[1.5rem] gold-stitched opacity-70" />

        {/* Twinkling ambient stars around box */}
        <span className="pointer-events-none absolute left-8 top-10 text-[#F6D78E] animate-pulse">
          ✦
        </span>
        <span
          className="pointer-events-none absolute right-10 top-14 text-[#E5B85B] text-xs animate-pulse"
          style={{ animationDelay: '0.6s' }}
        >
          ✦
        </span>
        <span
          className="pointer-events-none absolute left-12 bottom-28 text-[#FDF6E7]/70 text-sm animate-pulse"
          style={{ animationDelay: '1.1s' }}
        >
          ❄
        </span>
        <span
          className="pointer-events-none absolute right-12 bottom-28 text-[#F6D78E] text-sm animate-pulse"
          style={{ animationDelay: '0.3s' }}
        >
          ✦
        </span>

        {/* Burst particles when unwrapping */}
        {unwrapping && (
          <div className="pointer-events-none absolute left-1/2 top-32 z-20">
            {BURST_PARTICLES.map((p, i) => (
              <motion.span
                key={i}
                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                animate={{
                  x: p.x,
                  y: p.y,
                  scale: [0.4, 1.3, 0.7],
                  rotate: p.rotate,
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 0.65, ease: 'easeOut' }}
                className="absolute block font-bold"
                style={{ fontSize: `${p.size}px`, color: p.color }}
              >
                {i % 3 === 0 ? '❄' : '✦'}
              </motion.span>
            ))}
          </div>
        )}

        {/* Layered Custom SVG Gift Box */}
        <div className="relative z-10 mx-auto mb-6 w-40 h-40 flex items-center justify-center">
          <svg
            viewBox="0 0 180 180"
            className="w-full h-full drop-shadow-[0_18px_28px_rgba(0,0,0,0.6)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="boxBodyGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#DF2534" />
                <stop offset="60%" stopColor="#C81E2B" />
                <stop offset="100%" stopColor="#7F111A" />
              </linearGradient>
              <linearGradient id="goldRibbonGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#C9963B" />
                <stop offset="50%" stopColor="#F6D78E" />
                <stop offset="100%" stopColor="#C9963B" />
              </linearGradient>
            </defs>

            {/* Box shadow ellipse */}
            <ellipse cx="90" cy="162" rx="58" ry="9" fill="#030D09" opacity="0.55" />

            {/* Box Base */}
            <rect
              x="34"
              y="74"
              width="112"
              height="84"
              rx="10"
              fill="url(#boxBodyGrad)"
              stroke="#7F111A"
              strokeWidth="2"
            />
            {/* Horizontal Gold Ribbon on Base */}
            <rect
              x="34"
              y="107"
              width="112"
              height="18"
              fill="url(#goldRibbonGrad)"
              opacity="0.95"
            />
            {/* Vertical Gold Ribbon on Base */}
            <rect
              x="80"
              y="74"
              width="20"
              height="84"
              fill="url(#goldRibbonGrad)"
            />
            {/* Subtle highlight line on base */}
            <rect
              x="35"
              y="74"
              width="110"
              height="6"
              fill="#000000"
              opacity="0.22"
            />

            {/* Animated Gift Lid + Sculpted Bow */}
            <motion.g
              animate={
                unwrapping
                  ? { y: -48, x: 14, rotate: 16, opacity: 0 }
                  : { y: [0, -3, 0] }
              }
              transition={
                unwrapping
                  ? { duration: 0.45, ease: 'easeOut' }
                  : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
              }
              style={{ transformOrigin: '90px 66px' }}
            >
              {/* Lid */}
              <rect
                x="26"
                y="54"
                width="128"
                height="24"
                rx="7"
                fill="url(#boxBodyGrad)"
                stroke="#F6D78E"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />
              {/* Lid vertical ribbon */}
              <rect
                x="80"
                y="54"
                width="20"
                height="24"
                fill="url(#goldRibbonGrad)"
              />

              {/* Sculpted Gold Bow Left Loop */}
              <path
                d="M88 54 C62 54, 48 34, 62 24 C74 16, 86 38, 89 52 Z"
                fill="url(#goldRibbonGrad)"
                stroke="#9C6F21"
                strokeWidth="1.2"
              />
              {/* Sculpted Gold Bow Right Loop */}
              <path
                d="M92 54 C118 54, 132 34, 118 24 C106 16, 94 38, 91 52 Z"
                fill="url(#goldRibbonGrad)"
                stroke="#9C6F21"
                strokeWidth="1.2"
              />
              {/* Bow Tails */}
              <path
                d="M84 54 L68 68 L77 67 L88 56 Z"
                fill="#D9A84E"
              />
              <path
                d="M96 54 L112 68 L103 67 L92 56 Z"
                fill="#D9A84E"
              />
              {/* Bow Center Knot */}
              <rect
                x="81"
                y="45"
                width="18"
                height="12"
                rx="5"
                fill="#F6D78E"
                stroke="#9C6F21"
                strokeWidth="1.2"
              />
            </motion.g>
          </svg>
        </div>

        {/* Copy & Prompt */}
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B85B]/40 bg-[#061812]/80 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F6D78E]">
            <Sparkles className="h-3.5 w-3.5 text-[#E5B85B]" />
            <span>North Pole Special Delivery</span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FDF6E7]">
            {unwrapping ? 'Unwrapping...' : 'Tap to Unwrap Your Secret Match'}
          </h2>

          <p className="text-xs sm:text-sm text-[#D9CCB4] max-w-xs mx-auto leading-relaxed">
            Make sure no one is peeking over your shoulder before you break the
            ribbon!
          </p>

          <div className="pt-2">
            <span className="santa-btn santa-shimmer relative overflow-hidden inline-flex items-center justify-center rounded-2xl px-6 py-3 text-sm font-bold text-[#FDF6E7]">
              {unwrapping ? 'Opening Gift...' : 'Unwrap Gift'}
            </span>
          </div>
        </div>
      </motion.button>
    </section>
  );
}
