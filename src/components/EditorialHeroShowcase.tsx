import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Menu, X } from 'lucide-react';

interface EditorialHeroShowcaseProps {
  onGetStarted: () => void;
  onSignIn: () => void;
}

interface HeroSlide {
  id: 'studio' | 'campaigns' | 'offers' | 'analytics';
  titleLine1: string;
  titleLine2: string;
  description: string;
  rightHeading: string;
  rightSubtext: string;
  shortLabel: string;
  ctaLabel: string;
  bgBase: string;
  spotlightColor: string;
  rimGlow: string;
  accentColor: string;
  particleColorA: string;
  particleColorB: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'studio',
    titleLine1: 'AI Content Studio',
    titleLine2: '& Social Copy',
    description:
      'Turn any product photo or note into publish-ready Instagram captions, Facebook updates, and WhatsApp broadcasts crafted in your shop’s voice.',
    rightHeading: 'Smart Copy, Served Fresh',
    rightSubtext:
      'Small-business messaging tailored to your neighborhood. Crisp, authentic and ready to post.',
    shortLabel: 'Studio',
    ctaLabel: 'Start Growing Free',
    bgBase: '#0B1D16',
    spotlightColor: 'rgba(34, 134, 96, 0.42)',
    rimGlow: '#C6E8A0',
    accentColor: '#C6E8A0',
    particleColorA: '#2D8C67',
    particleColorB: '#C6E8A0',
  },
  {
    id: 'campaigns',
    titleLine1: 'Campaign Planner',
    titleLine2: '& Weekly Rhythm',
    description:
      'Build focused weekend drives and seasonal launches with AI-crafted posting schedules, audience focus, and smart local budgets.',
    rightHeading: 'Small Budget, Big Reach',
    rightSubtext:
      'Structured weekly calendars built for cafés, boutiques and local storefronts without agency fees.',
    shortLabel: 'Campaigns',
    ctaLabel: 'Plan a Campaign',
    bgBase: '#18110C',
    spotlightColor: 'rgba(148, 86, 44, 0.44)',
    rimGlow: '#F2C18D',
    accentColor: '#F2C18D',
    particleColorA: '#8B522D',
    particleColorB: '#E7B37A',
  },
  {
    id: 'offers',
    titleLine1: 'Promotional Offers',
    titleLine2: '& Margin-Safe Deals',
    description:
      'Generate BOGO pairings, weekday slow-hour specials, bundles, and festival discounts complete with ready-to-send customer messages.',
    rightHeading: 'Crafted Offers, Fast Sales',
    rightSubtext:
      'Six profitable promotion formats designed to fill quieter hours and lift average order value.',
    shortLabel: 'Offers',
    ctaLabel: 'Generate Offers',
    bgBase: '#1B140A',
    spotlightColor: 'rgba(182, 120, 28, 0.44)',
    rimGlow: '#FFD57A',
    accentColor: '#FFD57A',
    particleColorA: '#C7821B',
    particleColorB: '#FFE08E',
  },
  {
    id: 'analytics',
    titleLine1: 'Customer Insights',
    titleLine2: '& Local Growth',
    description:
      'Understand five key local customer segments, compare channel performance, and get plain-English weekly advice from your AI advisor.',
    rightHeading: 'Clear Signals, Real Growth',
    rightSubtext:
      'No confusing ad-manager jargon. Know who buys, when they visit, and what to post next.',
    shortLabel: 'Growth',
    ctaLabel: 'Explore Workspace',
    bgBase: '#0A191C',
    spotlightColor: 'rgba(28, 118, 128, 0.42)',
    rimGlow: '#A4ECE6',
    accentColor: '#A4ECE6',
    particleColorA: '#227982',
    particleColorB: '#A4ECE6',
  },
];

/**
 * Large studio-lit 3D sculpted centerpiece object rendered inside the hero pedestal
 * and in miniature inside the 4-card thumbnail switcher.
 */
function HeroSculpture3D({
  slideId,
  mini = false,
}: {
  slideId: HeroSlide['id'];
  mini?: boolean;
}) {
  const sizeClass = mini
    ? 'w-14 h-16 sm:w-16 sm:h-20'
    : 'w-[270px] h-[330px] sm:w-[320px] sm:h-[385px] lg:w-[350px] lg:h-[420px]';

  if (slideId === 'studio') {
    return (
      <svg
        viewBox="0 0 320 380"
        className={`${sizeClass} drop-shadow-[0_28px_46px_rgba(0,0,0,0.58)] select-none`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="stBase" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2A946E" />
            <stop offset="50%" stopColor="#145C45" />
            <stop offset="100%" stopColor="#0A3326" />
          </linearGradient>
          <linearGradient id="stGlass" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#DCEBE2" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id="stLime" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E9FCD1" />
            <stop offset="100%" stopColor="#9ED46E" />
          </linearGradient>
          <radialGradient id="stFloor" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#040D0A" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#040D0A" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="160" cy="352" rx="108" ry="18" fill="url(#stFloor)" />

        {/* Tilted back glass showcase frame */}
        <g transform="rotate(-9 160 195)">
          <rect x="74" y="64" width="174" height="248" rx="34" fill="#0B3527" />
          <rect
            x="70"
            y="58"
            width="174"
            height="248"
            rx="34"
            fill="#1A6E52"
            stroke="#82D4B4"
            strokeOpacity="0.38"
            strokeWidth="2"
          />
        </g>

        {/* Primary 3D extruded frosted studio card */}
        <rect x="76" y="72" width="176" height="260" rx="36" fill="#07251B" />
        <rect
          x="72"
          y="64"
          width="176"
          height="260"
          rx="36"
          fill="url(#stBase)"
          stroke="#A8E8C8"
          strokeOpacity="0.45"
          strokeWidth="2"
        />

        {/* Glossy top specular edge */}
        <path
          d="M108 68 H212"
          stroke="#FFFFFF"
          strokeOpacity="0.6"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Sculpted inner frosted photo window */}
        <rect x="92" y="92" width="136" height="126" rx="24" fill="url(#stGlass)" />
        {/* 3D Camera lens crest inside photo window */}
        <circle cx="160" cy="155" r="38" fill="#145C45" fillOpacity="0.14" />
        <circle cx="160" cy="153" r="30" fill="url(#stBase)" />
        <circle cx="160" cy="153" r="19" fill="url(#stLime)" />
        <circle cx="160" cy="153" r="8.5" fill="#0E3E2E" />
        <circle cx="152" cy="145" r="4.5" fill="#FFFFFF" fillOpacity="0.88" />
        <circle cx="204" cy="112" r="6" fill="#C6E8A0" />

        {/* Raised caption lines + 3D heart & CTA bar */}
        <rect x="96" y="236" width="96" height="10" rx="5" fill="#FFFFFF" fillOpacity="0.92" />
        <rect x="96" y="255" width="126" height="8" rx="4" fill="#C6E8A0" fillOpacity="0.72" />
        <rect x="96" y="272" width="76" height="8" rx="4" fill="#DDEBE3" fillOpacity="0.45" />

        {/* Floating 3D Spark Emblem at top right */}
        <g transform="translate(212, 34)">
          <circle cx="26" cy="30" r="26" fill="#061D15" fillOpacity="0.6" />
          <circle cx="26" cy="26" r="24" fill="url(#stLime)" stroke="#FFFFFF" strokeWidth="2" />
          <path
            d="M26 12 L29.5 22.5 L40 26 L29.5 29.5 L26 40 L22.5 29.5 L12 26 L22.5 22.5 Z"
            fill="#145C45"
          />
        </g>

        {/* Floating 3D Hashtag Token at bottom left */}
        <g transform="translate(32, 232) rotate(-10)">
          <rect x="4" y="6" width="66" height="42" rx="14" fill="#061D15" fillOpacity="0.65" />
          <rect
            x="0"
            y="0"
            width="66"
            height="42"
            rx="14"
            fill="#FFFFFF"
            stroke="#C6E8A0"
            strokeWidth="2"
          />
          <text
            x="33"
            y="27"
            textAnchor="middle"
            fontSize="18"
            fontWeight="800"
            fill="#145C45"
          >
            #AI
          </text>
        </g>
      </svg>
    );
  }

  if (slideId === 'campaigns') {
    return (
      <svg
        viewBox="0 0 320 380"
        className={`${sizeClass} drop-shadow-[0_28px_46px_rgba(0,0,0,0.62)] select-none`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cpWarmBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF7EE" />
            <stop offset="100%" stopColor="#EAD7C3" />
          </linearGradient>
          <linearGradient id="cpEspresso" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6D3F22" />
            <stop offset="55%" stopColor="#462614" />
            <stop offset="100%" stopColor="#261309" />
          </linearGradient>
          <linearGradient id="cpCaramel" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8D2A4" />
            <stop offset="100%" stopColor="#CA8548" />
          </linearGradient>
        </defs>

        <ellipse cx="160" cy="352" rx="112" ry="18" fill="#080402" fillOpacity="0.68" />

        {/* Back angled campaign deck */}
        <g transform="rotate(8 164 195)">
          <rect x="66" y="76" width="194" height="232" rx="34" fill="#2A160B" />
          <rect
            x="62"
            y="68"
            width="194"
            height="232"
            rx="34"
            fill="url(#cpEspresso)"
            stroke="#E7B37A"
            strokeOpacity="0.38"
            strokeWidth="2"
          />
        </g>

        {/* Primary 3D Sculpted Calendar Block */}
        <rect x="62" y="92" width="202" height="232" rx="36" fill="#A98A6C" />
        <rect
          x="58"
          y="82"
          width="202"
          height="232"
          rx="36"
          fill="url(#cpWarmBody)"
          stroke="#FFFFFF"
          strokeWidth="2.2"
        />
        {/* Espresso Top Bar */}
        <path
          d="M58 118 C58 98, 74 82, 94 82 H224 C244 82, 260 98, 260 118 V142 H58 Z"
          fill="url(#cpEspresso)"
        />
        {/* 3D Binder Rings */}
        <rect x="102" y="56" width="18" height="46" rx="9" fill="#1E1008" />
        <rect x="106" y="60" width="5" height="32" rx="2.5" fill="#F2C18D" fillOpacity="0.65" />
        <rect x="198" y="56" width="18" height="46" rx="9" fill="#1E1008" />
        <rect x="202" y="60" width="5" height="32" rx="2.5" fill="#F2C18D" fillOpacity="0.65" />

        {/* Tactile 3D Calendar Day Tiles */}
        <rect x="82" y="166" width="38" height="32" rx="10" fill="#E3CEBA" />
        <rect x="132" y="166" width="38" height="32" rx="10" fill="url(#cpCaramel)" />
        <rect x="182" y="166" width="54" height="32" rx="10" fill="#E3CEBA" />

        <rect x="82" y="212" width="38" height="32" rx="10" fill="#E3CEBA" />
        <rect x="132" y="212" width="104" height="32" rx="10" fill="url(#cpEspresso)" />
        <rect x="148" y="224" width="66" height="8" rx="4" fill="#F8D2A4" />

        <rect x="82" y="258" width="154" height="28" rx="10" fill="#F1E2D2" />
        <rect x="94" y="268" width="84" height="8" rx="4" fill="#6D3F22" fillOpacity="0.7" />

        {/* Floating 3D Check Badge */}
        <g transform="translate(216, 232)">
          <circle cx="28" cy="32" r="26" fill="#1E1008" fillOpacity="0.6" />
          <circle cx="28" cy="28" r="25" fill="url(#cpCaramel)" stroke="#FFFFFF" strokeWidth="2" />
          <path
            d="M18 28 L25 35 L39 20"
            stroke="#261309"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      </svg>
    );
  }

  if (slideId === 'offers') {
    return (
      <svg
        viewBox="0 0 320 380"
        className={`${sizeClass} drop-shadow-[0_28px_46px_rgba(0,0,0,0.62)] select-none`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ofGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE48F" />
            <stop offset="50%" stopColor="#F2A93B" />
            <stop offset="100%" stopColor="#B86B0D" />
          </linearGradient>
          <linearGradient id="ofDarkCard" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#265A46" />
            <stop offset="100%" stopColor="#0D281E" />
          </linearGradient>
        </defs>

        <ellipse cx="160" cy="352" rx="112" ry="18" fill="#080502" fillOpacity="0.72" />

        {/* Back forest VIP pass */}
        <g transform="rotate(13 175 185)">
          <rect x="78" y="88" width="180" height="218" rx="34" fill="#081C14" />
          <rect
            x="72"
            y="80"
            width="180"
            height="218"
            rx="34"
            fill="url(#ofDarkCard)"
            stroke="#C6E8A0"
            strokeOpacity="0.45"
            strokeWidth="2"
          />
          <rect x="98" y="114" width="74" height="10" rx="5" fill="#C6E8A0" />
          <rect x="98" y="136" width="114" height="8" rx="4" fill="#FFFFFF" fillOpacity="0.55" />
        </g>

        {/* Front 3D Sculpted Golden Price Tag */}
        <g transform="rotate(-11 154 202)">
          <path
            d="M52 198 L128 100 H242 C258 100, 270 112, 270 128 V264 C270 280, 258 292, 242 292 H128 L52 198 Z"
            fill="#8D4D05"
          />
          <path
            d="M52 186 L128 88 H242 C258 88, 270 100, 270 116 V252 C270 268, 258 280, 242 280 H128 L52 186 Z"
            fill="url(#ofGold)"
            stroke="#FFF2C2"
            strokeWidth="2.4"
          />
          {/* Tag Ring Hole */}
          <circle cx="102" cy="184" r="16" fill="#2A1B0A" />
          <circle cx="102" cy="184" r="12" fill="#FFF8E4" />
          {/* Crisp 50% Emblem */}
          <text
            x="192"
            y="204"
            textAnchor="middle"
            fontSize="68"
            fontWeight="800"
            fill="#1D150A"
          >
            %
          </text>
          <rect x="148" y="226" width="88" height="10" rx="5" fill="#1D150A" fillOpacity="0.22" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 320 380"
      className={`${sizeClass} drop-shadow-[0_28px_46px_rgba(0,0,0,0.62)] select-none`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="anPlate" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1B565E" />
          <stop offset="100%" stopColor="#0A2529" />
        </linearGradient>
        <linearGradient id="anMint" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#C8FBF5" />
          <stop offset="100%" stopColor="#58BEB6" />
        </linearGradient>
        <linearGradient id="anLime" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#EBFCD4" />
          <stop offset="100%" stopColor="#8ED064" />
        </linearGradient>
      </defs>

      <ellipse cx="160" cy="352" rx="112" ry="18" fill="#030A0B" fillOpacity="0.72" />

      {/* Sculpted 3D Dark Glass Analytics Board */}
      <rect x="52" y="78" width="222" height="246" rx="36" fill="#061619" />
      <rect
        x="48"
        y="70"
        width="222"
        height="246"
        rx="36"
        fill="url(#anPlate)"
        stroke="#8EECE3"
        strokeOpacity="0.4"
        strokeWidth="2"
      />
      <path
        d="M90 74 H228"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* 3D Extruded Rising Growth Columns */}
      <rect x="78" y="216" width="32" height="72" rx="11" fill="#0A2D31" />
      <rect x="74" y="210" width="32" height="72" rx="11" fill="#46939B" />

      <rect x="122" y="182" width="32" height="106" rx="11" fill="#0A2D31" />
      <rect x="118" y="176" width="32" height="106" rx="11" fill="#7AC8C4" />

      <rect x="166" y="148" width="32" height="140" rx="11" fill="#0A2D31" />
      <rect x="162" y="142" width="32" height="140" rx="11" fill="url(#anMint)" />

      <rect x="210" y="112" width="32" height="176" rx="11" fill="#2A5828" />
      <rect x="206" y="106" width="32" height="176" rx="11" fill="url(#anLime)" />

      {/* Luminous Floating Trend Curve */}
      <path
        d="M84 186 L132 152 L176 124 L222 86"
        stroke="#FFFFFF"
        strokeWidth="4.5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="222" cy="86" r="10" fill="#C6E8A0" stroke="#0A2529" strokeWidth="3.5" />
    </svg>
  );
}

/**
 * Floating 3D atmospheric depth motifs orbiting the centerpiece (echoing the floating
 * coffee beans / matcha leaves / lemon slices in the user's reference format).
 */
function AmbientDepthMotifs({ slide }: { slide: HeroSlide }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Subtle architectural concentric studio light rings */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] sm:w-[640px] sm:h-[640px] rounded-full border border-white/[0.05]" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] rounded-full border border-white/[0.06]" />

      {/* Orbiting 3D Floating Motifs */}
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.08 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          {/* Top-left depth botanical / geometric prism */}
          <svg
            viewBox="0 0 64 64"
            className="w-12 h-12 absolute left-[12%] top-[24%] opacity-80 animate-float-slow blur-[0.4px]"
          >
            <ellipse
              cx="32"
              cy="32"
              rx="18"
              ry="11"
              transform="rotate(-28 32 32)"
              fill={slide.particleColorA}
            />
            <ellipse
              cx="29"
              cy="29"
              rx="14"
              ry="7"
              transform="rotate(-28 29 29)"
              fill={slide.particleColorB}
              fillOpacity="0.45"
            />
          </svg>

          {/* Upper center-right glossy floating shard */}
          <svg
            viewBox="0 0 64 64"
            className="w-10 h-10 absolute right-[24%] top-[20%] opacity-85 animate-float-slow-reverse"
          >
            <rect
              x="16"
              y="16"
              width="30"
              height="30"
              rx="10"
              transform="rotate(24 31 31)"
              fill={slide.particleColorA}
            />
            <rect
              x="16"
              y="13"
              width="30"
              height="30"
              rx="10"
              transform="rotate(24 31 28)"
              fill={slide.particleColorB}
              fillOpacity="0.7"
            />
          </svg>

          {/* Mid-left warm blurred bokeh element */}
          <svg
            viewBox="0 0 48 48"
            className="w-9 h-9 absolute left-[34%] top-[32%] opacity-75 animate-float-slow-reverse"
          >
            <circle cx="24" cy="24" r="14" fill={slide.particleColorB} fillOpacity="0.35" />
            <circle cx="24" cy="24" r="7" fill={slide.particleColorB} />
          </svg>

          {/* Lower-right floating depth shard */}
          <svg
            viewBox="0 0 64 64"
            className="w-11 h-11 absolute right-[12%] top-[36%] opacity-70 animate-float-slow"
          >
            <ellipse
              cx="32"
              cy="32"
              rx="17"
              ry="10"
              transform="rotate(32 32 32)"
              fill={slide.particleColorB}
              fillOpacity="0.65"
            />
          </svg>

          {/* Bottom-left soft bokeh */}
          <svg
            viewBox="0 0 56 56"
            className="w-10 h-10 absolute left-[28%] bottom-[16%] opacity-65 animate-float-slow"
          >
            <rect
              x="14"
              y="14"
              width="26"
              height="26"
              rx="9"
              transform="rotate(-18 27 27)"
              fill={slide.particleColorA}
            />
            <rect
              x="14"
              y="11"
              width="26"
              height="26"
              rx="9"
              transform="rotate(-18 27 24)"
              fill={slide.particleColorB}
              fillOpacity="0.55"
            />
          </svg>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function EditorialHeroShowcase({
  onGetStarted,
  onSignIn,
}: EditorialHeroShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const tiltX = useSpring(rawTiltX, { stiffness: 160, damping: 20 });
  const tiltY = useSpring(rawTiltY, { stiffness: 160, damping: 20 });

  const activeSlide = HERO_SLIDES[activeIndex];

  // Auto-cycle slides smoothly like the reference showcase; pauses on pointer hover or reduced motion
  useEffect(() => {
    if (isPaused || prefersReduced) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isPaused, prefersReduced]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawTiltY.set(px * 14);
    rawTiltX.set(-py * 10);
  };

  const handlePointerLeave = () => {
    setIsPaused(false);
    rawTiltX.set(0);
    rawTiltY.set(0);
  };

  const stepSlide = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  return (
    <section
      ref={stageRef}
      onPointerEnter={() => setIsPaused(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ backgroundColor: activeSlide.bgBase }}
      className="relative min-h-[88vh] lg:min-h-[92vh] text-white overflow-hidden transition-colors duration-700 ease-out flex flex-col justify-between"
    >
      {/* Dynamic Atmospheric Studio Spotlight */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${activeSlide.spotlightColor} 0%, transparent 62%)`,
        }}
        className="pointer-events-none absolute inset-0 transition-all duration-700"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/45 to-transparent"
      />

      {/* Orbiting 3D Atmospheric Depth Particles */}
      <AmbientDepthMotifs slide={activeSlide} />

      {/* Strict 3-Zone Floating Transparent Top Bar */}
      <header className="relative z-30 w-full">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Editorial Wordmark */}
          <a
            href="#top"
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            MarketMate
          </a>

          {/* Zone 2: Clean Single-Line Text Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-white/75">
            <a
              href="#features"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#for-businesses"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              For Businesses
            </a>
            <button
              type="button"
              onClick={onSignIn}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onGetStarted}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/25 bg-white/10 hover:bg-white hover:text-[#14221B] text-white text-xs font-semibold tracking-wide backdrop-blur-md transition-all whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-white hover:bg-white/10 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="md:hidden mx-4 mb-2 rounded-2xl bg-[#111D18]/95 backdrop-blur-xl border border-white/15 px-5 py-4 space-y-3"
            >
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-medium text-white/90"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-medium text-white/90"
              >
                How It Works
              </a>
              <a
                href="#for-businesses"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-medium text-white/90"
              >
                For Businesses
              </a>
              <div className="pt-3 border-t border-white/15 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignIn();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-white/25 text-sm font-semibold text-white"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onGetStarted();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#C6E8A0] text-[#143D2F] text-sm font-bold"
                >
                  Get Started
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main 3-Column Editorial Hero Stage */}
      <div className="relative z-20 flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-8 lg:py-4 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* LEFT COLUMN: Editorial Display Title, Description & Primary CTA */}
          <div className="lg:col-span-4 order-2 lg:order-1 text-center lg:text-left">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              >
                <h1
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-4xl sm:text-5xl lg:text-[3.45rem] font-semibold text-white leading-[1.05] tracking-tight mb-5"
                >
                  {activeSlide.titleLine1}
                  <br />
                  <span style={{ color: activeSlide.accentColor }}>{activeSlide.titleLine2}</span>
                </h1>
                <p className="text-sm sm:text-[15px] text-white/75 leading-relaxed max-w-sm mx-auto lg:mx-0 mb-7">
                  {activeSlide.description}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/35 bg-white/10 hover:bg-white hover:text-[#122019] text-white text-sm font-semibold backdrop-blur-md transition-all whitespace-nowrap"
              >
                {activeSlide.ctaLabel}
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#features"
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full text-white/75 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Explore features
              </a>
            </div>
          </div>

          {/* CENTER COLUMN: Dramatic 3D Sculpted Centerpiece Pedestal */}
          <div
            className="lg:col-span-4 order-1 lg:order-2 flex items-center justify-center relative"
            style={{ perspective: '1200px' }}
          >
            <motion.button
              type="button"
              onClick={() => stepSlide(1)}
              aria-label={`Next showcase slide: currently ${activeSlide.titleLine1}`}
              style={
                prefersReduced
                  ? undefined
                  : {
                      rotateX: tiltX,
                      rotateY: tiltY,
                      transformStyle: 'preserve-3d',
                    }
              }
              className="relative flex items-center justify-center focus-visible:outline-none group"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: 38, scale: 0.86, rotate: -6 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: -32, scale: 0.88, rotate: 6 }
                  }
                  transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                  className="animate-float-slow"
                >
                  <HeroSculpture3D slideId={activeSlide.id} />
                </motion.div>
              </AnimatePresence>
            </motion.button>
          </div>

          {/* RIGHT COLUMN: Editorial Subheadline + Signature 4-Card Thumbnail Switcher */}
          <div className="lg:col-span-4 order-3 flex flex-col items-center lg:items-start text-center lg:text-left">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="mb-6"
              >
                <h2
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-2xl sm:text-3xl font-medium text-white tracking-tight mb-2"
                >
                  {activeSlide.rightHeading}
                </h2>
                <p className="text-xs sm:text-sm text-white/70 leading-relaxed max-w-xs mx-auto lg:mx-0">
                  {activeSlide.rightSubtext}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Signature 4-Thumbnail Interactive Selector Row */}
            <div
              className="grid grid-cols-4 gap-2.5 w-full max-w-[340px]"
              role="tablist"
              aria-label="Choose MarketMate feature showcase"
            >
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={`relative rounded-2xl p-2 pt-2.5 flex flex-col items-center justify-between gap-1.5 transition-all backdrop-blur-md ${
                      isActive
                        ? 'bg-white/[0.14] shadow-[0_12px_28px_rgba(0,0,0,0.35)] -translate-y-1'
                        : 'bg-white/[0.05] hover:bg-white/[0.1] opacity-80 hover:opacity-100'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="heroThumbFrame"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        style={{ borderColor: slide.rimGlow }}
                        className="absolute inset-0 rounded-2xl border-2 pointer-events-none"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex items-center justify-center">
                      <HeroSculpture3D slideId={slide.id} mini />
                    </div>
                    <span className="text-[10px] font-semibold text-white/85 whitespace-nowrap">
                      {slide.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Quiet Editorial Bottom Bar: Slide Controls & Minimal Progress */}
      <div className="relative z-20 max-w-7xl w-full mx-auto px-5 sm:px-8 pb-6 pt-2 flex items-center justify-between gap-4 text-xs text-white/60">
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span className="text-white font-semibold">0{activeIndex + 1}</span>
          <span>/</span>
          <span>0{HERO_SLIDES.length}</span>
          <span aria-hidden="true" className="mx-1.5 opacity-40">
            ·
          </span>
          <span className="hidden sm:inline text-white/70">
            Click any card on the right to switch mood &amp; tool
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => stepSlide(-1)}
            aria-label="Previous feature"
            className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => stepSlide(1)}
            aria-label="Next feature"
            className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
