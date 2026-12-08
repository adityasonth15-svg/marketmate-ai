import { useRef, type ReactNode } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glareOpacity?: number;
  lift?: number;
  onClick?: () => void;
  role?: string;
  tabIndex?: number;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
}

/**
 * Interactive Figma-style 3D perspective card with spring-damped pointer tilt
 * and a subtle moving top-surface specular highlight. Uses compositor-only transforms.
 */
export function TiltCard3D({
  children,
  className = '',
  maxTilt = 7,
  glareOpacity = 0.18,
  lift = -4,
  onClick,
  role,
  tabIndex,
  onKeyDown,
}: TiltCard3DProps) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(25);
  const glareVisible = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 280, damping: 24, mass: 0.5 });
  const rotateY = useSpring(rawRotateY, { stiffness: 280, damping: 24, mass: 0.5 });
  const smoothGlare = useSpring(glareVisible, { stiffness: 240, damping: 26 });

  const glareBg = useMotionTemplate`radial-gradient(360px circle at ${glareX}% ${glareY}%, rgba(255,255,255,${glareOpacity}), transparent 65%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRotateY.set((px - 0.5) * maxTilt * 2);
    rawRotateX.set((0.5 - py) * maxTilt * 2);
    glareX.set(px * 100);
    glareY.set(py * 100);
    glareVisible.set(1);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    glareVisible.set(0);
  };

  return (
    <div style={{ perspective: '1100px' }} className="h-full">
      <motion.div
        ref={cardRef}
        role={role}
        tabIndex={tabIndex}
        onClick={onClick}
        onKeyDown={onKeyDown}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        whileHover={prefersReduced ? undefined : { y: lift }}
        whileTap={onClick && !prefersReduced ? { scale: 0.98 } : undefined}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className={`relative overflow-hidden ${className}`}
      >
        {children}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            style={{
              background: glareBg,
              opacity: smoothGlare,
            }}
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
          />
        )}
      </motion.div>
    </div>
  );
}

interface ScrollReveal3DProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Crisp below-the-fold 3D entrance animation inspired by Figma product showcases.
 */
export function ScrollReveal3D({
  children,
  className = '',
  delay = 0,
}: ScrollReveal3DProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 22, rotateX: 6, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{ transformPerspective: 1000 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
