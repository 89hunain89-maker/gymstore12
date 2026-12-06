import { useState } from 'react';
import { Dumbbell } from 'lucide-react';
import { safeImageSrc } from '../utils/format.ts';

interface ProductVisualProps {
  src?: string;
  alt: string;
  variant?: string;
  mode?: 'photo' | 'blueprint';
  className?: string;
}

export function BlueprintGraphic({ variant = 'custom', name }: { variant?: string; name: string }) {
  // Precision vector technical schematics in electric cyan (#27E0D0) & slate grid
  return (
    <div className="relative w-full h-full bg-[#121824] flex flex-col items-center justify-center p-6 overflow-hidden">
      <svg
        viewBox="0 0 320 220"
        className="w-full h-full max-w-[300px]"
        role="img"
        aria-label={`Technical schematic for ${name}`}
      >
        <defs>
          <pattern id="gridPattern" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(39,224,208,0.08)" strokeWidth="0.75" />
          </pattern>
        </defs>
        <rect width="320" height="220" fill="url(#gridPattern)" />

        {/* Baseline axis */}
        <line x1="24" y1="192" x2="296" y2="192" stroke="rgba(165,175,189,0.28)" strokeWidth="1" strokeDasharray="4 4" />

        {(variant === 'olympic-bar' || variant === 'ez-curl' || variant === 'plate-set') && (
          <g stroke="#27E0D0" strokeWidth="2" fill="none">
            <line x1="36" y1="110" x2="284" y2="110" stroke="#F4F6F8" strokeWidth="4" />
            <rect x="44" y="96" width="38" height="28" rx="2" fill="#1A2230" />
            <rect x="238" y="96" width="38" height="28" rx="2" fill="#1A2230" />
            <rect x="64" y="64" width="14" height="92" rx="2" fill="#1A2230" stroke="#D7FF3F" />
            <rect x="242" y="64" width="14" height="92" rx="2" fill="#1A2230" stroke="#D7FF3F" />
            <line x1="36" y1="168" x2="284" y2="168" stroke="rgba(39,224,208,0.45)" strokeWidth="1" />
            <text x="160" y="182" textAnchor="middle" fill="#A5AFBD" fontSize="9" fontFamily="JetBrains Mono">
              50MM OLYMPIC SPEC · KNURLED ALLOY
            </text>
          </g>
        )}

        {(variant === 'power-rack' || variant === 'cable-crossover' || variant === 'lat-pulldown' || variant === 'pec-deck') && (
          <g stroke="#27E0D0" strokeWidth="2" fill="none">
            <rect x="78" y="34" width="164" height="154" rx="2" stroke="#F4F6F8" strokeWidth="2.5" />
            <line x1="78" y1="54" x2="242" y2="54" stroke="#D7FF3F" strokeWidth="2" />
            <line x1="112" y1="34" x2="112" y2="188" stroke="rgba(39,224,208,0.65)" />
            <line x1="208" y1="34" x2="208" y2="188" stroke="rgba(39,224,208,0.65)" />
            <rect x="132" y="102" width="56" height="58" fill="#1A2230" />
            <circle cx="96" cy="68" r="7" fill="#10141C" stroke="#D7FF3F" />
            <circle cx="224" cy="68" r="7" fill="#10141C" stroke="#D7FF3F" />
            <text x="160" y="26" textAnchor="middle" fill="#A5AFBD" fontSize="9" fontFamily="JetBrains Mono">
              11-GAUGE STRUCTURAL STEEL RIG
            </text>
          </g>
        )}

        {(variant === 'flat-bench' || variant === 'incline-bench' || variant === 'leg-press' || variant === 'leg-combo') && (
          <g stroke="#27E0D0" strokeWidth="2" fill="none">
            <line x1="56" y1="166" x2="264" y2="166" stroke="#F4F6F8" strokeWidth="3" />
            <polygon points="84,166 102,126 206,126 226,166" fill="#1A2230" />
            <line x1="106" y1="122" x2="224" y2="74" stroke="#D7FF3F" strokeWidth="6" strokeLinecap="round" />
            <line x1="68" y1="122" x2="108" y2="122" stroke="#F4F6F8" strokeWidth="6" strokeLinecap="round" />
            <circle cx="72" cy="172" r="7" fill="#10141C" />
            <text x="160" y="184" textAnchor="middle" fill="#A5AFBD" fontSize="9" fontFamily="JetBrains Mono">
              REINFORCED CHASSIS · HIGH-DENSITY PAD
            </text>
          </g>
        )}

        {(variant === 'treadmill' || variant === 'spin-bike' || variant === 'skipping-rope') && (
          <g stroke="#27E0D0" strokeWidth="2" fill="none">
            <polygon points="62,162 248,144 256,166 56,174" fill="#1A2230" stroke="#F4F6F8" />
            <line x1="86" y1="158" x2="108" y2="58" stroke="#F4F6F8" strokeWidth="3" />
            <rect x="94" y="42" width="44" height="22" rx="3" fill="#1A2230" stroke="#D7FF3F" />
            <line x1="104" y1="88" x2="144" y2="96" stroke="#27E0D0" strokeWidth="2.5" />
            <text x="160" y="28" textAnchor="middle" fill="#A5AFBD" fontSize="9" fontFamily="JetBrains Mono">
              CARDIO DRIVETRAIN & CONSOLE GEOMETRY
            </text>
          </g>
        )}

        {(variant === 'hex-dumbbell' || variant === 'adjustable-db' || variant === 'kettlebell' || variant === 'resistance-bands' || variant === 'custom') && (
          <g stroke="#27E0D0" strokeWidth="2" fill="none">
            <polygon points="74,78 106,78 118,110 106,142 74,142 62,110" fill="#1A2230" stroke="#D7FF3F" />
            <rect x="118" y="102" width="84" height="16" rx="3" fill="#1A2230" stroke="#F4F6F8" />
            <polygon points="214,78 246,78 258,110 246,142 214,142 202,110" fill="#1A2230" stroke="#D7FF3F" />
            <text x="160" y="176" textAnchor="middle" fill="#A5AFBD" fontSize="9" fontFamily="JetBrains Mono">
              BALANCED RESISTANCE PROFILE
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

export function ProductVisual({
  src,
  alt,
  variant = 'custom',
  mode = 'photo',
  className = '',
}: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);
  const cleanSrc = safeImageSrc(src);

  if (mode === 'blueprint') {
    return (
      <div className={`relative overflow-hidden bg-[#121824] ${className}`}>
        <BlueprintGraphic variant={variant} name={alt} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#151B26] ${className}`}>
      {cleanSrc && !imgError ? (
        <img
          src={cleanSrc}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 bg-gradient-to-br from-[#1A2230] to-[#10141C] text-[#A5AFBD]">
          <Dumbbell className="w-10 h-10 text-[#27E0D0]" aria-hidden="true" />
          <span className="text-xs font-medium text-center text-[#F4F6F8] max-w-[180px] truncate">
            {alt}
          </span>
        </div>
      )}
    </div>
  );
}
