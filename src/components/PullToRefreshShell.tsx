import { useRef, useState } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'motion/react';
import { Check } from 'lucide-react';

interface PullToRefreshShellProps {
  onRefresh: () => Promise<void> | void;
  children: React.ReactNode;
  compact?: boolean;
  className?: string;
}

const TRIGGER_THRESHOLD = 78;
const MAX_PULL = 132;

/**
 * Tactile 3D-shaded plush paw/grabber inspired by spring-physics mobile pull-to-refresh.
 * Smoothly stretches as you pull down, curls closed once threshold is reached,
 * and snaps back with spring physics on release.
 */
function ElasticPullMascot({
  pullProgress,
  isArmed,
  isRefreshing,
}: {
  pullProgress: number;
  isArmed: boolean;
  isRefreshing: boolean;
}) {
  const stretchScaleY = 0.72 + Math.min(1, pullProgress) * 0.42;
  const rippleOpacity = Math.min(0.65, pullProgress * 0.7);

  return (
    <div className="relative flex flex-col items-center justify-start pointer-events-none select-none overflow-visible">
      {/* Subtle fabric/canvas tension creases radiating from the grab point */}
      <svg
        viewBox="0 0 260 110"
        className="w-64 h-28 overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="pawShadow" cx="50%" cy="35%" r="55%">
            <stop offset="0%" stopColor="#145C45" stopOpacity={0.14 * rippleOpacity} />
            <stop offset="65%" stopColor="#145C45" stopOpacity={0.05 * rippleOpacity} />
            <stop offset="100%" stopColor="#145C45" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="pawSkin" x1="20%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#F5D3C8" />
            <stop offset="55%" stopColor="#EBB7A8" />
            <stop offset="100%" stopColor="#D99888" />
          </linearGradient>
          <linearGradient id="pawPad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#DF8F80" />
            <stop offset="100%" stopColor="#C97365" />
          </linearGradient>
          <filter id="softDrop" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#202722" floodOpacity="0.16" />
          </filter>
        </defs>

        {/* Tension radial shadow & subtle fold creases when armed/pulled */}
        <ellipse cx="130" cy="72" rx={78 + pullProgress * 28} ry={28 + pullProgress * 12} fill="url(#pawShadow)" />
        {pullProgress > 0.35 && (
          <g
            stroke="#2E5E4B"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity={Math.min(0.7, (pullProgress - 0.35) * 1.1)}
            fill="none"
          >
            <path d="M102 72 Q78 82 54 96" />
            <path d="M158 72 Q182 82 206 96" />
            <path d="M114 78 Q104 94 94 106" />
            <path d="M146 78 Q156 94 166 106" />
          </g>
        )}

        {/* Sculpted plush arm & paw/hand descending from top */}
        <g
          filter="url(#softDrop)"
          transform={`translate(130, 0) scale(1, ${stretchScaleY}) translate(-130, 0)`}
        >
          {/* Wrist / arm sleeve */}
          <path
            d={
              isArmed || isRefreshing
                ? 'M110 -12 C108 16, 106 38, 108 54 C112 72, 148 72, 152 54 C154 38, 152 16, 150 -12 Z'
                : 'M108 -12 C108 18, 108 42, 114 62 C122 80, 146 80, 154 62 C158 44, 154 18, 150 -12 Z'
            }
            fill="url(#pawSkin)"
          />

          {/* Soft highlight along wrist */}
          <path
            d="M118 -8 C117 16, 118 36, 121 50"
            stroke="#FFF4F0"
            strokeOpacity="0.55"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />

          {isArmed || isRefreshing ? (
            /* Curled / clenched grabbing state (matches threshold pull frame) */
            <g>
              <ellipse cx="130" cy="60" rx="22" ry="17" fill="url(#pawSkin)" />
              <ellipse cx="117" cy="65" rx="6.5" ry="7.5" fill="url(#pawSkin)" stroke="#D49181" strokeWidth="0.9" />
              <ellipse cx="126" cy="68" rx="6.5" ry="7.5" fill="url(#pawSkin)" stroke="#D49181" strokeWidth="0.9" />
              <ellipse cx="135" cy="68" rx="6.5" ry="7.5" fill="url(#pawSkin)" stroke="#D49181" strokeWidth="0.9" />
              <ellipse cx="144" cy="64" rx="6" ry="7" fill="url(#pawSkin)" stroke="#D49181" strokeWidth="0.9" />
              <path
                d="M112 58 Q130 50 148 58"
                stroke="#CE8676"
                strokeWidth="1.4"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          ) : (
            /* Open stretched toes/fingers reaching down */
            <g>
              <ellipse cx="115" cy="66" rx="5.5" ry="9" transform="rotate(14 115 66)" fill="url(#pawSkin)" />
              <ellipse cx="124" cy="73" rx="5.5" ry="10.5" transform="rotate(5 124 73)" fill="url(#pawSkin)" />
              <ellipse cx="135" cy="74" rx="5.5" ry="10.5" transform="rotate(-4 135 74)" fill="url(#pawSkin)" />
              <ellipse cx="145" cy="69" rx="5.5" ry="9.5" transform="rotate(-13 145 69)" fill="url(#pawSkin)" />
              <ellipse cx="152" cy="59" rx="5" ry="8" transform="rotate(-24 152 59)" fill="url(#pawSkin)" />
              {/* Subtle soft pads */}
              <ellipse cx="131" cy="56" rx="11" ry="8" fill="url(#pawPad)" opacity="0.28" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}

export function PullToRefreshShell({
  onRefresh,
  children,
  compact = false,
  className = '',
}: PullToRefreshShellProps) {
  const pullY = useMotionValue(0);
  const [pullPx, setPullPx] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [justRefreshed, setJustRefreshed] = useState(false);

  const draggingRef = useRef(false);
  const startYRef = useRef(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const indicatorOpacity = useTransform(pullY, [0, 18, 70], [0, 0.7, 1]);
  const progress = Math.min(1, pullPx / TRIGGER_THRESHOLD);
  const isArmed = pullPx >= TRIGGER_THRESHOLD;

  const isScrollAtTop = () => {
    if (compact && containerRef.current) {
      return containerRef.current.scrollTop <= 2;
    }
    return window.scrollY <= 4;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (refreshing) return;
    // Do not hijack clicks on interactive form controls, buttons, or links
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, textarea, select, [data-no-pull="true"]')) {
      return;
    }
    if (!isScrollAtTop()) return;
    draggingRef.current = true;
    startYRef.current = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || refreshing) return;
    const rawDelta = e.clientY - startYRef.current;
    if (rawDelta <= 0) {
      if (pullPx > 0) {
        pullY.set(0);
        setPullPx(0);
      }
      return;
    }
    // Rubber-band resistance curve
    const damped = Math.min(MAX_PULL, Math.pow(rawDelta, 0.86) * 0.95);
    pullY.set(damped);
    setPullPx(damped);
  };

  const finishDrag = async () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;

    if (pullPx >= TRIGGER_THRESHOLD && !refreshing) {
      setRefreshing(true);
      animate(pullY, 72, { type: 'spring', stiffness: 320, damping: 28 });
      setPullPx(72);
      try {
        await onRefresh();
      } finally {
        await new Promise((r) => setTimeout(r, 420));
        setRefreshing(false);
        setJustRefreshed(true);
        animate(pullY, 0, { type: 'spring', stiffness: 300, damping: 26 });
        setPullPx(0);
        setTimeout(() => setJustRefreshed(false), 1800);
      }
    } else {
      animate(pullY, 0, { type: 'spring', stiffness: 360, damping: 28 });
      setPullPx(0);
    }
  };

  const triggerManualRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    animate(pullY, 82, { type: 'spring', stiffness: 280, damping: 24 });
    setPullPx(82);
    try {
      await onRefresh();
    } finally {
      await new Promise((r) => setTimeout(r, 520));
      setRefreshing(false);
      setJustRefreshed(true);
      animate(pullY, 0, { type: 'spring', stiffness: 300, damping: 26 });
      setPullPx(0);
      setTimeout(() => setJustRefreshed(false), 1800);
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={() => void finishDrag()}
      onPointerCancel={() => void finishDrag()}
      onPointerLeave={() => {
        if (draggingRef.current) void finishDrag();
      }}
      className={`relative select-none sm:select-auto ${className}`}
    >
      {/* Elastic Pull Mascot Reveal Area */}
      <motion.div
        style={{ opacity: indicatorOpacity }}
        className="pointer-events-none absolute top-0 left-0 right-0 z-20 flex flex-col items-center justify-start -mt-2"
      >
        <ElasticPullMascot
          pullProgress={progress}
          isArmed={isArmed}
          isRefreshing={refreshing}
        />
        <span className="-mt-4 text-[11px] font-semibold tracking-tight text-[#9EB3A7]">
          {refreshing
            ? 'Refreshing workspace...'
            : isArmed
              ? 'Release to refresh'
              : 'Pull down to refresh'}
        </span>
      </motion.div>

      {/* Brief Refreshed Confirmation Pill-free Toast */}
      {justRefreshed && (
        <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#145C45] border border-[#C6E8A0]/30 text-white px-4 py-2 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-[#C6E8A0]" />
          Workspace synced
        </div>
      )}

      {/* Draggable Content Surface */}
      <motion.div style={{ y: pullY }} className="relative z-10">
        {!compact && (
          <div className="flex items-center justify-center pb-2">
            <button
              type="button"
              onClick={() => void triggerManualRefresh()}
              className="group inline-flex items-center gap-2 text-[11px] font-medium text-[#7E978B] hover:text-[#C6E8A0] transition-colors py-1"
            >
              <span className="w-8 h-1 rounded-full bg-white/20 group-hover:bg-[#C6E8A0]/70 transition-colors" />
              <span>Pull down to sync</span>
            </button>
          </div>
        )}
        {children}
      </motion.div>
    </div>
  );
}
