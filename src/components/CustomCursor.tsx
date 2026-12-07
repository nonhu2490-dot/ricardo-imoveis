import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { isReducedMotion } from '../lib/format';

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer || isReducedMotion()) return;

    const ring = ringRef.current;
    if (!ring) return;

    const xTo = gsap.quickTo(ring, 'x', { duration: 0.25, ease: 'power3.out' });
    const yTo = gsap.quickTo(ring, 'y', { duration: 0.25, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      setVisible(true);
      xTo(e.clientX);
      yTo(e.clientY);

      const target = e.target as HTMLElement | null;
      const cursorTarget = target?.closest('[data-cursor]') as HTMLElement | null;
      if (cursorTarget) {
        setLabel(cursorTarget.dataset.cursor || '');
      } else {
        setLabel('');
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className={`hidden md:flex fixed top-0 left-0 z-[80] pointer-events-none -translate-x-1/2 -translate-y-1/2 items-center justify-center transition-[width,height,background-color,opacity] duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      } ${
        label
          ? 'w-28 h-28 rounded-full bg-[#FAF7F1]/92 border border-[#B08D4C] backdrop-blur-sm'
          : 'w-8 h-8 rounded-full border border-[#B08D4C]/70'
      }`}
    >
      {label ? (
        <span className="text-[10px] uppercase tracking-[0.16em] text-[#14161A] font-medium text-center px-2">
          {label}
        </span>
      ) : null}
    </div>
  );
}
