import * as React from 'react';

export function InvitationMotif({
  motif,
  color,
  className = 'w-28 h-10',
}: {
  motif: string;
  color: string;
  className?: string;
}) {
  switch (motif) {
    case 'alpona':
      return (
        <svg viewBox="0 0 180 48" fill="none" className={className} aria-hidden="true">
          <path d="M12 24 H64 M116 24 H168" stroke={color} strokeWidth="1" opacity="0.7" />
          <circle cx="90" cy="24" r="14" stroke={color} strokeWidth="1.2" />
          <circle cx="90" cy="24" r="5" fill={color} opacity="0.85" />
          <path
            d="M90 4 C96 14 96 14 106 18 C96 22 96 22 90 34 C84 22 84 22 74 18 C84 14 84 14 90 4Z"
            stroke={color}
            strokeWidth="1"
            fill="none"
            opacity="0.75"
          />
          <circle cx="66" cy="24" r="2.2" fill={color} />
          <circle cx="114" cy="24" r="2.2" fill={color} />
        </svg>
      );

    case 'botanical':
      return (
        <svg viewBox="0 0 180 48" fill="none" className={className} aria-hidden="true">
          <path d="M18 26 Q55 18 90 26 Q125 18 162 26" stroke={color} strokeWidth="1.1" />
          <path d="M62 22 C66 10 76 10 78 22" stroke={color} strokeWidth="1" fill="none" />
          <path d="M118 22 C114 10 104 10 102 22" stroke={color} strokeWidth="1" fill="none" />
          <path d="M84 24 C86 12 94 12 96 24" stroke={color} strokeWidth="1" fill={color} fillOpacity="0.18" />
          <circle cx="90" cy="26" r="2.6" fill={color} />
          <path d="M46 24 C42 15 35 16 33 23" stroke={color} strokeWidth="0.9" />
          <path d="M134 24 C138 15 145 16 147 23" stroke={color} strokeWidth="0.9" />
        </svg>
      );

    case 'mughal-arch':
      return (
        <svg viewBox="0 0 180 56" fill="none" className={className} aria-hidden="true">
          <path
            d="M16 46 C44 46 56 32 70 24 C80 18 85 11 90 5 C95 11 100 18 110 24 C124 32 136 46 164 46"
            stroke={color}
            strokeWidth="1.3"
          />
          <path
            d="M36 46 C58 46 68 35 79 29 C85 25 88 20 90 15 C92 20 95 25 101 29 C112 35 122 46 144 46"
            stroke={color}
            strokeWidth="0.8"
            opacity="0.7"
          />
          <circle cx="90" cy="34" r="3" fill={color} />
        </svg>
      );

    case 'marigold':
      return (
        <svg viewBox="0 0 180 48" fill="none" className={className} aria-hidden="true">
          <path d="M12 10 Q90 36 168 10" stroke={color} strokeWidth="1.1" strokeDasharray="3 3" />
          {[32, 56, 80, 90, 100, 124, 148].map((cx, i) => (
            <circle
              key={cx}
              cx={cx}
              cy={i === 3 ? 25 : i === 2 || i === 4 ? 23 : i === 1 || i === 5 ? 19 : 14}
              r={i === 3 ? 6 : 4.2}
              fill={color}
              fillOpacity={i === 3 ? 0.9 : 0.65}
            />
          ))}
        </svg>
      );

    case 'rings':
      return (
        <svg viewBox="0 0 160 44" fill="none" className={className} aria-hidden="true">
          <path d="M10 22 H52 M108 22 H150" stroke={color} strokeWidth="0.9" opacity="0.65" />
          <circle cx="72" cy="22" r="11" stroke={color} strokeWidth="1.4" />
          <circle cx="88" cy="22" r="11" stroke={color} strokeWidth="1.4" />
        </svg>
      );

    case 'starry':
      return (
        <svg viewBox="0 0 160 44" fill="none" className={className} aria-hidden="true">
          <path d="M16 22 H60 M100 22 H144" stroke={color} strokeWidth="0.9" opacity="0.6" />
          <path d="M80 8 L83 19 L94 22 L83 25 L80 36 L77 25 L66 22 L77 19 Z" fill={color} />
          <circle cx="62" cy="14" r="1.6" fill={color} opacity="0.7" />
          <circle cx="98" cy="30" r="1.6" fill={color} opacity="0.7" />
        </svg>
      );

    case 'geometric':
      return (
        <svg viewBox="0 0 160 32" fill="none" className={className} aria-hidden="true">
          <path d="M10 16 H68 M92 16 H150" stroke={color} strokeWidth="1" opacity="0.7" />
          <rect x="74" y="10" width="12" height="12" transform="rotate(45 80 16)" stroke={color} strokeWidth="1.2" />
          <circle cx="80" cy="16" r="2" fill={color} />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 160 20" fill="none" className={className} aria-hidden="true">
          <path d="M12 10 H72 M88 10 H148" stroke={color} strokeWidth="1" opacity="0.75" />
          <circle cx="80" cy="10" r="2.2" fill={color} />
        </svg>
      );
  }
}

export function CornerOrnament({
  color,
  className = 'w-10 h-10',
}: {
  color: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path d="M2 46 V10 Q2 2 10 2 H46" stroke={color} strokeWidth="1.2" opacity="0.7" />
      <path d="M8 42 V14 Q8 8 14 8 H42" stroke={color} strokeWidth="0.7" opacity="0.45" />
      <circle cx="10" cy="10" r="2" fill={color} opacity="0.8" />
    </svg>
  );
}
