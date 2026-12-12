const SNOWFLAKES = [
  { left: '3%', size: 3, opacity: 0.45, duration: '12s', delay: '-2s', sway: '14px' },
  { left: '7%', size: 5, opacity: 0.35, duration: '16s', delay: '-8s', sway: '-18px' },
  { left: '11%', size: 2, opacity: 0.6, duration: '10s', delay: '-4s', sway: '10px' },
  { left: '15%', size: 4, opacity: 0.5, duration: '14s', delay: '-11s', sway: '-12px' },
  { left: '19%', size: 6, opacity: 0.28, duration: '18s', delay: '-5s', sway: '20px' },
  { left: '23%', size: 3, opacity: 0.65, duration: '11s', delay: '-9s', sway: '-14px' },
  { left: '28%', size: 4, opacity: 0.4, duration: '15s', delay: '-1s', sway: '16px' },
  { left: '32%', size: 2, opacity: 0.7, duration: '9.5s', delay: '-6s', sway: '-10px' },
  { left: '36%', size: 5, opacity: 0.32, duration: '17s', delay: '-13s', sway: '18px' },
  { left: '41%', size: 3, opacity: 0.55, duration: '12.5s', delay: '-3s', sway: '-16px' },
  { left: '45%', size: 4, opacity: 0.42, duration: '14.5s', delay: '-10s', sway: '12px' },
  { left: '49%', size: 6, opacity: 0.26, duration: '19s', delay: '-7s', sway: '-22px' },
  { left: '53%', size: 2, opacity: 0.72, duration: '10.5s', delay: '-14s', sway: '14px' },
  { left: '57%', size: 4, opacity: 0.48, duration: '13.5s', delay: '-2.5s', sway: '-12px' },
  { left: '61%', size: 3, opacity: 0.6, duration: '11.5s', delay: '-8.5s', sway: '16px' },
  { left: '65%', size: 5, opacity: 0.34, duration: '16.5s', delay: '-4.5s', sway: '-18px' },
  { left: '69%', size: 2, opacity: 0.68, duration: '9.8s', delay: '-12s', sway: '10px' },
  { left: '73%', size: 4, opacity: 0.44, duration: '15.2s', delay: '-6.5s', sway: '-14px' },
  { left: '77%', size: 5, opacity: 0.3, duration: '17.8s', delay: '-1.5s', sway: '20px' },
  { left: '81%', size: 3, opacity: 0.58, duration: '12.2s', delay: '-9.5s', sway: '-16px' },
  { left: '85%', size: 4, opacity: 0.4, duration: '14.8s', delay: '-5.5s', sway: '12px' },
  { left: '89%', size: 6, opacity: 0.25, duration: '18.4s', delay: '-11.5s', sway: '-20px' },
  { left: '93%', size: 3, opacity: 0.62, duration: '11.8s', delay: '-3.5s', sway: '14px' },
  { left: '97%', size: 4, opacity: 0.46, duration: '13.8s', delay: '-7.5s', sway: '-12px' },
  { left: '25%', size: 3, opacity: 0.5, duration: '13s', delay: '-15s', sway: '15px' },
  { left: '55%', size: 3, opacity: 0.52, duration: '14s', delay: '-16s', sway: '-15px' },
  { left: '75%', size: 2, opacity: 0.65, duration: '10.8s', delay: '-13.5s', sway: '11px' },
  { left: '14%', size: 3, opacity: 0.48, duration: '13.2s', delay: '-14.5s', sway: '-13px' },
];

const FAIRY_BULBS = [
  { x: 52, y: 20, color: '#F6D78E', glow: 'rgba(246, 215, 142, 0.75)', delay: '0s' },
  { x: 165, y: 27, color: '#E02433', glow: 'rgba(224, 36, 51, 0.75)', delay: '0.5s' },
  { x: 280, y: 22, color: '#34D399', glow: 'rgba(52, 211, 153, 0.65)', delay: '1.1s' },
  { x: 395, y: 26, color: '#F59E0B', glow: 'rgba(245, 158, 11, 0.75)', delay: '0.3s' },
  { x: 510, y: 19, color: '#F6D78E', glow: 'rgba(246, 215, 142, 0.75)', delay: '1.4s' },
  { x: 625, y: 27, color: '#E02433', glow: 'rgba(224, 36, 51, 0.75)', delay: '0.8s' },
  { x: 740, y: 21, color: '#34D399', glow: 'rgba(52, 211, 153, 0.65)', delay: '1.7s' },
  { x: 855, y: 27, color: '#F59E0B', glow: 'rgba(245, 158, 11, 0.75)', delay: '0.6s' },
  { x: 970, y: 21, color: '#F6D78E', glow: 'rgba(246, 215, 142, 0.75)', delay: '1.2s' },
  { x: 1085, y: 27, color: '#E02433', glow: 'rgba(224, 36, 51, 0.75)', delay: '0.2s' },
  { x: 1160, y: 20, color: '#F59E0B', glow: 'rgba(245, 158, 11, 0.75)', delay: '0.9s' },
];

export default function FestiveBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Warm Candlelight Glow at Top */}
      <div className="absolute -top-28 left-1/2 h-64 w-[120%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(229,184,91,0.12),transparent_65%)]" />

      {/* Top String of Christmas Fairy Lights */}
      <div className="absolute inset-x-0 top-0 h-12 overflow-hidden">
        <svg
          viewBox="0 0 1200 48"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <filter id="bulb-glow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Pine garland wire */}
          <path
            d="M 0 10 Q 110 28 225 14 T 450 14 T 675 14 T 900 14 T 1125 14 L 1200 10"
            fill="none"
            stroke="#154734"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M 0 11 Q 110 29 225 15 T 450 15 T 675 15 T 900 15 T 1125 15 L 1200 11"
            fill="none"
            stroke="#E5B85B"
            strokeOpacity="0.32"
            strokeWidth="1"
          />

          {/* Glowing Fairy Bulbs */}
          {FAIRY_BULBS.map((bulb, idx) => (
            <g
              key={idx}
              className="fairy-bulb"
              style={{ animationDelay: bulb.delay }}
            >
              {/* Socket */}
              <rect
                x={bulb.x - 2.2}
                y={bulb.y - 7}
                width="4.4"
                height="4.5"
                rx="1"
                fill="#1D3B2F"
                stroke="#E5B85B"
                strokeOpacity="0.4"
                strokeWidth="0.6"
              />
              {/* Halo */}
              <circle cx={bulb.x} cy={bulb.y + 1} r="10" fill={bulb.glow} opacity="0.28" />
              {/* Bulb */}
              <ellipse
                cx={bulb.x}
                cy={bulb.y + 1}
                rx="4.2"
                ry="5.8"
                fill={bulb.color}
                filter="url(#bulb-glow)"
              />
              <ellipse
                cx={bulb.x - 1.2}
                cy={bulb.y - 0.8}
                rx="1.2"
                ry="2"
                fill="#FFFFFF"
                opacity="0.65"
              />
            </g>
          ))}
        </svg>
      </div>

      {/* Drifting Snowfall */}
      {SNOWFLAKES.map((flake, i) => (
        <span
          key={i}
          className="snowflake-dot absolute top-0 rounded-full bg-[#F8FAFC]"
          style={
            {
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
              '--snow-sway': flake.sway,
              boxShadow:
                flake.size >= 5 ? '0 0 6px rgba(248, 250, 252, 0.45)' : 'none',
            } as React.CSSProperties
          }
        />
      ))}

      {/* Subtle Layered Winter Pine Horizon Silhouette */}
      <div className="absolute inset-x-0 bottom-0 h-28 sm:h-36 opacity-[0.22]">
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          {/* Back snowy ridge */}
          <path
            d="M0 160 L0 112 Q180 82 360 110 T720 105 T1080 115 T1440 96 L1440 160 Z"
            fill="#0F3527"
          />
          {/* Pine tree silhouettes */}
          <path
            d="
              M0 160 L0 128
              L28 95 L56 128 L72 86 L102 128
              L140 120 L166 78 L192 120
              L245 126 L274 72 L303 126
              L355 128 L385 88 L415 128
              L490 125 L520 75 L550 125
              L620 128 L645 92 L670 128
              L745 122 L775 74 L805 122
              L885 126 L915 84 L945 126
              L1020 122 L1052 70 L1084 122
              L1155 128 L1182 88 L1209 128
              L1285 122 L1318 76 L1351 122
              L1400 126 L1422 92 L1440 118 L1440 160 Z
            "
            fill="#04110C"
          />
          {/* Soft frost rim along ground */}
          <path
            d="M0 155 Q360 138 720 152 T1440 146 L1440 160 L0 160 Z"
            fill="#F8FAFC"
            opacity="0.12"
          />
        </svg>
      </div>
    </div>
  );
}
