'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

const CONFETTI_COLORS = [
  '#10B981', // emerald
  '#0D9488', // teal
  '#F59E0B', // amber
  '#3B82F6', // blue
  '#EC4899', // pink
  '#8B5CF6', // violet
  '#F97316', // orange
];

interface ConfettiPiece {
  id: number;
  startXPercent: number;
  startYPercent: number;
  endXOffset: number;
  endYOffset: number;
  rotate: number;
  size: number;
  color: string;
  shape: 'circle' | 'rect' | 'square';
  delay: number;
  duration: number;
}

interface CorrectAnswerConfettiProps {
  burstKey: number;
}

export function CorrectAnswerConfetti({ burstKey }: CorrectAnswerConfettiProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (burstKey <= 0 || prefersReducedMotion) return;
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
    }, 1850);
    return () => clearTimeout(timer);
  }, [burstKey, prefersReducedMotion]);

  const pieces = useMemo<ConfettiPiece[]>(() => {
    if (burstKey <= 0) return [];
    return Array.from({ length: 40 }, (_, idx) => {
      const side = idx % 2 === 0 ? -1 : 1;
      const spreadFactor = ((idx * 17 + burstKey * 13) % 100) / 100;
      const heightFactor = ((idx * 29 + burstKey * 7) % 100) / 100;

      return {
        id: idx,
        startXPercent: 25 + ((idx * 19 + burstKey * 11) % 50),
        startYPercent: 58 + ((idx * 7) % 14),
        endXOffset: side * (60 + spreadFactor * 220),
        endYOffset: -(140 + heightFactor * 220),
        rotate: side * (180 + (idx % 6) * 90),
        size: 8 + (idx % 4) * 3,
        color: CONFETTI_COLORS[(idx + burstKey) % CONFETTI_COLORS.length],
        shape: idx % 3 === 0 ? 'circle' : idx % 3 === 1 ? 'rect' : 'square',
        delay: (idx % 5) * 0.03,
        duration: 1.15 + (idx % 4) * 0.14,
      };
    });
  }, [burstKey]);

  if (!visible || burstKey <= 0 || prefersReducedMotion) {
    return null;
  }

  return (
    <div
      key={burstKey}
      className="pointer-events-none fixed inset-0 overflow-hidden z-50"
      aria-hidden="true"
    >
      {pieces.map((piece) => (
        <motion.span
          key={`${burstKey}-${piece.id}`}
          initial={{
            x: 0,
            y: 0,
            scale: 0.4,
            opacity: 1,
            rotate: 0,
          }}
          animate={{
            x: piece.endXOffset,
            y: [0, piece.endYOffset, piece.endYOffset + 260],
            scale: [0.5, 1.15, 0.85],
            opacity: [1, 1, 0],
            rotate: piece.rotate,
          }}
          transition={{
            duration: piece.duration,
            delay: piece.delay,
            ease: 'easeOut',
            times: [0, 0.42, 1],
          }}
          style={{
            position: 'absolute',
            left: `${piece.startXPercent}%`,
            top: `${piece.startYPercent}%`,
            width: piece.size,
            height:
              piece.shape === 'rect'
                ? piece.size * 0.55
                : piece.size,
            backgroundColor: piece.color,
            borderRadius: piece.shape === 'circle' ? '9999px' : '2px',
          }}
        />
      ))}
    </div>
  );
}
