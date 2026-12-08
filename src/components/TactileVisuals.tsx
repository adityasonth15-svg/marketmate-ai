/**
 * Figma-style 3D sculpted isometric & extruded vector studio illustrations for MarketMate AI.
 * Features realistic top bevel highlights, extruded 3D side walls, soft ambient contact shadows,
 * and subtle spring hover elevation when placed inside interactive cards.
 */

export type TactileCardArtType =
  | 'instagram'
  | 'whatsapp'
  | 'campaign'
  | 'offers'
  | 'insights'
  | 'analytics'
  | 'assistant'
  | 'facebook';

export function TactileCardVisual({ type }: { type: TactileCardArtType }) {
  return (
    <div
      className="w-full h-28 flex items-center justify-center select-none transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.05]"
      aria-hidden="true"
    >
      {type === 'instagram' && (
        <svg viewBox="0 0 150 110" className="w-36 h-26 drop-shadow-[0_10px_14px_rgba(20,92,69,0.16)]">
          <defs>
            <linearGradient id="ig3dTop" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#268766" />
              <stop offset="55%" stopColor="#145C45" />
              <stop offset="100%" stopColor="#0C3E2E" />
            </linearGradient>
            <linearGradient id="ig3dEdge" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0D4332" />
              <stop offset="100%" stopColor="#08281D" />
            </linearGradient>
            <linearGradient id="ig3dLens" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E1F7C6" />
              <stop offset="100%" stopColor="#9ED46E" />
            </linearGradient>
          </defs>
          {/* Ambient studio ground shadow */}
          <ellipse cx="76" cy="96" rx="46" ry="8.5" fill="#145C45" fillOpacity="0.16" />
          {/* Back floating tilted sage photo frame with 3D thickness */}
          <g transform="rotate(-11 76 52)">
            <rect x="40" y="21" width="58" height="62" rx="15" fill="#B8D4C5" />
            <rect x="40" y="16" width="58" height="62" rx="15" fill="#E3EFE8" stroke="#FFFFFF" strokeWidth="1.5" />
          </g>
          {/* Front 3D extruded camera tile */}
          <rect x="47" y="22" width="60" height="64" rx="16" fill="url(#ig3dEdge)" />
          <rect x="47" y="15" width="60" height="64" rx="16" fill="url(#ig3dTop)" stroke="#53A98A" strokeOpacity="0.45" strokeWidth="1.2" />
          {/* Specular top rim */}
          <path d="M58 17 H96" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
          {/* Sculpted 3D lens ring */}
          <circle cx="77" cy="46" r="16.5" fill="#0A3326" fillOpacity="0.55" />
          <circle cx="77" cy="44" r="14.5" fill="#FFFFFF" fillOpacity="0.14" />
          <circle cx="77" cy="44" r="10" fill="url(#ig3dLens)" />
          <circle cx="77" cy="44" r="4.5" fill="#145C45" />
          <circle cx="73.5" cy="40.5" r="2.1" fill="#FFFFFF" fillOpacity="0.85" />
          {/* Floating flash dot */}
          <circle cx="95" cy="27" r="3.4" fill="#C6E8A0" />
          {/* Caption pill bar */}
          <rect x="59" y="66" width="36" height="4.5" rx="2.25" fill="#DDEBE3" fillOpacity="0.85" />
        </svg>
      )}

      {type === 'whatsapp' && (
        <svg viewBox="0 0 150 110" className="w-36 h-26 drop-shadow-[0_10px_14px_rgba(20,92,69,0.16)]">
          <defs>
            <linearGradient id="wa3dFront" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2FA075" />
              <stop offset="60%" stopColor="#16694E" />
              <stop offset="100%" stopColor="#0E4734" />
            </linearGradient>
            <linearGradient id="wa3dBack" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EFF7F2" />
              <stop offset="100%" stopColor="#CBE0D4" />
            </linearGradient>
          </defs>
          <ellipse cx="76" cy="96" rx="45" ry="8" fill="#145C45" fillOpacity="0.15" />
          {/* Back sculpted bubble */}
          <rect x="58" y="18" width="58" height="37" rx="14" fill="#B5CFC1" />
          <rect x="58" y="13" width="58" height="37" rx="14" fill="url(#wa3dBack)" stroke="#FFFFFF" strokeWidth="1.4" />
          {/* Primary 3D extruded chat bubble */}
          <path
            d="M34 44 C34 34, 43 27, 55 27 H90 C102 27, 111 34, 111 44 V65 C111 75, 102 82, 90 82 H58 L39 91 L43 78 C36 74, 34 70, 34 65 Z"
            fill="#0A3A2A"
          />
          <path
            d="M34 38 C34 28, 43 21, 55 21 H90 C102 21, 111 28, 111 38 V59 C111 69, 102 76, 90 76 H58 L39 85 L43 72 C36 68, 34 64, 34 59 Z"
            fill="url(#wa3dFront)"
            stroke="#73CBA9"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <path d="M52 24 H92" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
          {/* Raised message bars */}
          <rect x="50" y="39" width="44" height="5.5" rx="2.75" fill="#FFFFFF" />
          <rect x="50" y="51" width="30" height="5.5" rx="2.75" fill="#C6E8A0" />
          <circle cx="94" cy="53.5" r="5" fill="#C6E8A0" />
          <path d="M91.8 53.5 L93.4 55.1 L96.4 52" stroke="#145C45" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      )}

      {type === 'campaign' && (
        <svg viewBox="0 0 150 110" className="w-36 h-26 drop-shadow-[0_10px_14px_rgba(20,92,69,0.14)]">
          <defs>
            <linearGradient id="calBody" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#EEF3EE" />
            </linearGradient>
            <linearGradient id="calTop" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#227F60" />
              <stop offset="100%" stopColor="#114C39" />
            </linearGradient>
          </defs>
          <ellipse cx="75" cy="96" rx="46" ry="8.5" fill="#145C45" fillOpacity="0.14" />
          {/* 3D Extruded calendar base */}
          <rect x="36" y="29" width="78" height="60" rx="16" fill="#C6D8CE" />
          <rect x="36" y="22" width="78" height="60" rx="16" fill="url(#calBody)" stroke="#FFFFFF" strokeWidth="1.6" />
          <path d="M36 37 C36 28, 43 22, 52 22 H98 C107 22, 114 28, 114 37 V42 H36 Z" fill="url(#calTop)" />
          {/* 3D metal binder pins */}
          <rect x="53" y="13" width="7" height="16" rx="3.5" fill="#202722" />
          <rect x="54.5" y="14.5" width="2" height="10" rx="1" fill="#FFFFFF" fillOpacity="0.35" />
          <rect x="90" y="13" width="7" height="16" rx="3.5" fill="#202722" />
          <rect x="91.5" y="14.5" width="2" height="10" rx="1" fill="#FFFFFF" fillOpacity="0.35" />
          {/* Raised calendar tiles */}
          <rect x="46" y="50" width="13" height="11" rx="3.5" fill="#DDEBE3" />
          <rect x="65" y="50" width="13" height="11" rx="3.5" fill="#C6E8A0" />
          <rect x="84" y="50" width="18" height="11" rx="3.5" fill="#DDEBE3" />
          <rect x="46" y="66" width="13" height="10" rx="3.5" fill="#DDEBE3" />
          <rect x="65" y="66" width="37" height="10" rx="3.5" fill="#145C45" />
        </svg>
      )}

      {type === 'offers' && (
        <svg viewBox="0 0 150 110" className="w-36 h-26 drop-shadow-[0_10px_14px_rgba(217,138,31,0.2)]">
          <defs>
            <linearGradient id="offer3dGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFD26A" />
              <stop offset="55%" stopColor="#F2A93B" />
              <stop offset="100%" stopColor="#C97B14" />
            </linearGradient>
            <linearGradient id="offer3dGreen" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#237D5E" />
              <stop offset="100%" stopColor="#0E4432" />
            </linearGradient>
          </defs>
          <ellipse cx="76" cy="96" rx="44" ry="8" fill="#D98A1F" fillOpacity="0.2" />
          {/* Back sculpted forest coupon */}
          <g transform="rotate(12 80 46)">
            <rect x="48" y="24" width="62" height="46" rx="13" fill="#0A3326" />
            <rect x="48" y="19" width="62" height="46" rx="13" fill="url(#offer3dGreen)" stroke="#62B698" strokeOpacity="0.4" strokeWidth="1.2" />
          </g>
          {/* Front 3D extruded amber price tag */}
          <g transform="rotate(-12 74 49)">
            <path
              d="M34 52 L65 24 H102 C108 24, 112 28, 112 34 V64 C112 70, 108 74, 102 74 H65 L34 52 Z"
              fill="#A8620B"
            />
            <path
              d="M34 46 L65 18 H102 C108 18, 112 22, 112 28 V58 C112 64, 108 68, 102 68 H65 L34 46 Z"
              fill="url(#offer3dGold)"
              stroke="#FFE7A8"
              strokeWidth="1.3"
            />
            <circle cx="53" cy="44" r="5.5" fill="#FFFFFF" />
            <text x="82" y="51" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1D241F">
              %
            </text>
          </g>
        </svg>
      )}

      {type === 'insights' && (
        <svg viewBox="0 0 150 110" className="w-36 h-26 drop-shadow-[0_10px_14px_rgba(20,92,69,0.16)]">
          <defs>
            <linearGradient id="insMain" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#268766" />
              <stop offset="100%" stopColor="#0E4432" />
            </linearGradient>
            <linearGradient id="insLime" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#DCF5BE" />
              <stop offset="100%" stopColor="#9ED46E" />
            </linearGradient>
          </defs>
          <ellipse cx="75" cy="96" rx="46" ry="8.5" fill="#145C45" fillOpacity="0.15" />
          {/* Left sculpted avatar */}
          <circle cx="48" cy="43" r="14" fill="#CBE0D4" />
          <path d="M27 80 C27 65, 38 59, 48 59 C58 59, 69 65, 69 80 Z" fill="#D7E8DE" />
          {/* Right sculpted lime avatar */}
          <circle cx="102" cy="44" r="13.5" fill="url(#insLime)" />
          <path d="M82 80 C82 66, 92 60, 102 60 C112 60, 122 66, 122 80 Z" fill="url(#insLime)" />
          {/* Center hero 3D avatar with rim highlight */}
          <circle cx="75" cy="39" r="17" fill="#0B3628" />
          <circle cx="75" cy="36" r="16.5" fill="url(#insMain)" stroke="#70C5A6" strokeOpacity="0.45" strokeWidth="1.2" />
          <path d="M47 86 C47 68, 60 60, 75 60 C90 60, 103 68, 103 86 Z" fill="#0B3628" />
          <path d="M47 82 C47 64, 60 56, 75 56 C90 56, 103 64, 103 82 Z" fill="url(#insMain)" stroke="#70C5A6" strokeOpacity="0.35" strokeWidth="1.2" />
        </svg>
      )}

      {type === 'analytics' && (
        <svg viewBox="0 0 150 110" className="w-36 h-26 drop-shadow-[0_10px_14px_rgba(20,92,69,0.16)]">
          <defs>
            <linearGradient id="barForest" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#268766" />
              <stop offset="100%" stopColor="#0E4432" />
            </linearGradient>
            <linearGradient id="barLime" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#DEF6C2" />
              <stop offset="100%" stopColor="#9ED46E" />
            </linearGradient>
          </defs>
          <ellipse cx="75" cy="96" rx="48" ry="8" fill="#145C45" fillOpacity="0.14" />
          {/* 3D Isometric-shaded bars */}
          <rect x="34" y="58" width="16" height="28" rx="6" fill="#C4D8CC" />
          <rect x="34" y="54" width="16" height="28" rx="6" fill="#E3EFE8" stroke="#FFFFFF" strokeWidth="1" />

          <rect x="56" y="46" width="16" height="40" rx="6" fill="#77AA91" />
          <rect x="56" y="42" width="16" height="40" rx="6" fill="#9BC9B2" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1" />

          <rect x="78" y="34" width="16" height="52" rx="6" fill="#0A3426" />
          <rect x="78" y="30" width="16" height="52" rx="6" fill="url(#barForest)" stroke="#68BF9F" strokeOpacity="0.45" strokeWidth="1" />

          <rect x="100" y="21" width="16" height="65" rx="6" fill="#7FB553" />
          <rect x="100" y="17" width="16" height="65" rx="6" fill="url(#barLime)" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1" />

          {/* Floating trend arc */}
          <path d="M40 44 L64 31 L86 21 L108 11" stroke="#FFFFFF" strokeOpacity="0.92" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <circle cx="108" cy="11" r="4.8" fill="#C6E8A0" stroke="#0B1D16" strokeWidth="2" />
        </svg>
      )}

      {type === 'assistant' && (
        <svg viewBox="0 0 150 110" className="w-36 h-26 drop-shadow-[0_10px_14px_rgba(20,92,69,0.2)]">
          <defs>
            <linearGradient id="ai3dCube" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#288B68" />
              <stop offset="55%" stopColor="#145C45" />
              <stop offset="100%" stopColor="#0C3D2D" />
            </linearGradient>
            <linearGradient id="ai3dStar" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ECFCDA" />
              <stop offset="100%" stopColor="#A6DC74" />
            </linearGradient>
          </defs>
          <ellipse cx="75" cy="96" rx="44" ry="8" fill="#145C45" fillOpacity="0.18" />
          {/* 3D Extruded rounded cube */}
          <rect x="38" y="24" width="74" height="60" rx="20" fill="#0A3325" />
          <rect x="38" y="17" width="74" height="60" rx="20" fill="url(#ai3dCube)" stroke="#70C5A6" strokeOpacity="0.5" strokeWidth="1.3" />
          <path d="M56 20 H94" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
          {/* Sculpted 4-point star */}
          <path d="M75 30 L79.5 42.5 L92 47 L79.5 51.5 L75 64 L70.5 51.5 L58 47 L70.5 42.5 Z" fill="url(#ai3dStar)" />
          <circle cx="98" cy="31" r="4" fill="#FFFFFF" fillOpacity="0.9" />
        </svg>
      )}

      {type === 'facebook' && (
        <svg viewBox="0 0 150 110" className="w-36 h-26 drop-shadow-[0_10px_14px_rgba(20,30,24,0.2)]">
          <defs>
            <linearGradient id="fb3dSlate" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#323D36" />
              <stop offset="100%" stopColor="#171E1A" />
            </linearGradient>
          </defs>
          <ellipse cx="75" cy="96" rx="44" ry="8" fill="#1E2420" fillOpacity="0.16" />
          <rect x="38" y="25" width="74" height="58" rx="18" fill="#0F1411" />
          <rect x="38" y="18" width="74" height="58" rx="18" fill="url(#fb3dSlate)" stroke="#5C6C62" strokeOpacity="0.45" strokeWidth="1.2" />
          <rect x="49" y="30" width="24" height="24" rx="7" fill="#C6E8A0" />
          <rect x="79" y="33" width="22" height="5.5" rx="2.75" fill="#FFFFFF" />
          <rect x="79" y="43" width="15" height="5.5" rx="2.75" fill="#9BC5AE" />
          <rect x="49" y="61" width="52" height="6" rx="3" fill="#DDEBE3" fillOpacity="0.28" />
        </svg>
      )}
    </div>
  );
}

/**
 * High-contrast dark featured banner 3D studio artwork with layered diagonal cards,
 * rim lighting, and floating checkmark token.
 */
export function FeaturedDarkBannerArt() {
  return (
    <svg
      viewBox="0 0 190 124"
      className="w-36 sm:w-44 h-24 sm:h-28 shrink-0 drop-shadow-[0_14px_24px_rgba(0,0,0,0.38)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bannerBoard3d" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#245342" />
          <stop offset="100%" stopColor="#0E231B" />
        </linearGradient>
        <linearGradient id="limeGlow3d" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DCF6BF" />
          <stop offset="100%" stopColor="#7AC56E" />
        </linearGradient>
        <linearGradient id="goldCard3d" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD36B" />
          <stop offset="100%" stopColor="#DC8E1E" />
        </linearGradient>
      </defs>
      {/* 3D extruded dark studio tray */}
      <rect
        x="16"
        y="30"
        width="154"
        height="72"
        rx="20"
        transform="rotate(-8 93 66)"
        fill="#08140F"
      />
      <rect
        x="16"
        y="24"
        width="154"
        height="72"
        rx="20"
        transform="rotate(-8 93 60)"
        fill="url(#bannerBoard3d)"
        stroke="#438169"
        strokeOpacity="0.55"
        strokeWidth="1.4"
      />
      {/* Sculpted 3D campaign cards arranged diagonally */}
      <g transform="rotate(-14 44 60)">
        <rect x="30" y="41" width="28" height="44" rx="9" fill="#6BA44E" />
        <rect x="30" y="37" width="28" height="44" rx="9" fill="url(#limeGlow3d)" />
      </g>
      <g transform="rotate(-5 82 54)">
        <rect x="67" y="33" width="30" height="48" rx="10" fill="#BFD0C6" />
        <rect x="67" y="29" width="30" height="48" rx="10" fill="#FFFFFF" />
        <rect x="74" y="41" width="16" height="4" rx="2" fill="#145C45" />
        <rect x="74" y="49" width="11" height="4" rx="2" fill="#9BC5AE" />
        <circle cx="82" cy="63" r="5.5" fill="#145C45" />
      </g>
      <g transform="rotate(7 121 59)">
        <rect x="106" y="39" width="30" height="46" rx="10" fill="#A6650D" />
        <rect x="106" y="35" width="30" height="46" rx="10" fill="url(#goldCard3d)" />
      </g>
      {/* Floating glossy lime stylus & 3D check token */}
      <line
        x1="20"
        y1="14"
        x2="60"
        y2="112"
        stroke="url(#limeGlow3d)"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <circle cx="40" cy="61" r="11.5" fill="#0B1813" stroke="#C6E8A0" strokeWidth="2" />
      <path d="M36.5 61 L39.2 63.7 L44 58.3" stroke="#C6E8A0" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </svg>
  );
}
