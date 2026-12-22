'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';

const Confetti = dynamic(() => import('react-confetti'), { ssr: false });

const CONFETTI_STYLE = {
  position: 'fixed',
  inset: 0,
  pointerEvents: 'none',
  zIndex: 50,
};

export default function ConfettiBurst() {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    if (isCompleted) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsCompleted(true);
      return;
    }

    let rafId = null;

    function updateDimensions() {
      const width = window.innerWidth;
      const height = window.innerHeight;

      setDimensions((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height }
      );
    }

    function handleResize() {
      if (rafId !== null) {
        return;
      }

      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateDimensions();
      });
    }

    updateDimensions();

    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isCompleted]);

  const handleComplete = useCallback(() => {
    setIsCompleted(true);
  }, []);

  if (isCompleted || dimensions.width === 0 || dimensions.height === 0) {
    return null;
  }

  return (
    <Confetti
      width={dimensions.width}
      height={dimensions.height}
      recycle={false}
      numberOfPieces={200}
      onConfettiComplete={handleComplete}
      style={CONFETTI_STYLE}
    />
  );
}
