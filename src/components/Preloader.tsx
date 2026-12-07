import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { isReducedMotion } from '../lib/format';
import { BrandLogoMark } from './BrandLogo';

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [done, setDone] = useState(false);
  const [percent, setPercent] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const lettersRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const finishIntro = () => {
    setDone(true);
    onComplete();
  };

  useEffect(() => {
    if (isReducedMotion()) {
      finishIntro();
      return;
    }

    const counter = { val: 0 };
    const ctx = gsap.context(() => {
      const strokes = containerRef.current?.querySelectorAll('.logo-stroke') as NodeListOf<SVGGeometryElement> | undefined;
      if (strokes && strokes.length > 0) {
        strokes.forEach((el) => {
          const len = typeof el.getTotalLength === 'function' ? el.getTotalLength() : 220;
          gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
        });
      }

      const letters = lettersRef.current?.querySelectorAll('.preloader-char');
      const tl = gsap.timeline({
        onComplete: () => {
          finishIntro();
        },
      });
      timelineRef.current = tl;

      // 0.0s - 1.9s: Draw transparent architectural logo
      if (strokes && strokes.length > 0) {
        tl.to(
          strokes,
          {
            strokeDashoffset: 0,
            duration: 1.75,
            stagger: 0.14,
            ease: 'power3.out',
          },
          0
        );
      }

      if (logoWrapRef.current) {
        tl.fromTo(
          logoWrapRef.current,
          { scale: 0.78, opacity: 0, y: 18 },
          { scale: 1, opacity: 1, y: 0, duration: 1.5, ease: 'power3.out' },
          0
        );
      }

      // 1.1s - 3.1s: Letter-by-letter monumental serif brand reveal with tracking settle
      if (letters && letters.length > 0) {
        tl.fromTo(
          letters,
          { yPercent: 115, opacity: 0, scale: 0.94 },
          {
            yPercent: 0,
            opacity: 1,
            scale: 1,
            duration: 1.25,
            stagger: 0.048,
            ease: 'power4.out',
          },
          1.1
        );
        tl.fromTo(
          lettersRef.current,
          { letterSpacing: '0.08em' },
          { letterSpacing: '-0.025em', duration: 2.0, ease: 'power3.out' },
          1.1
        );
      }

      // 2.4s - 3.6s: Niche descriptor fade in
      if (subtitleRef.current) {
        tl.fromTo(
          subtitleRef.current,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' },
          2.4
        );
      }

      // 0.1s - 4.9s: 000 -> 100 numeric counter & gold hairline
      tl.to(
        counter,
        {
          val: 100,
          duration: 4.8,
          ease: 'power1.inOut',
          onUpdate: () => setPercent(Math.round(counter.val)),
        },
        0.1
      );

      if (progressRef.current) {
        tl.fromTo(
          progressRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 4.8, ease: 'power1.inOut' },
          0.1
        );
      }

      // 4.95s - 5.3s: Settle & lift typography
      tl.to(
        [logoWrapRef.current, lettersRef.current, subtitleRef.current, '.preloader-meta'],
        { opacity: 0, y: -16, duration: 0.45, ease: 'power3.in' },
        4.95
      );

      // 5.25s - 6.0s: Split ivory curtain reveal at exactly 6 seconds
      tl.to(
        topCurtainRef.current,
        { yPercent: -100, duration: 0.75, ease: 'power4.out' },
        5.25
      );
      tl.to(
        bottomCurtainRef.current,
        { yPercent: 100, duration: 0.75, ease: 'power4.out' },
        5.25
      );
    }, containerRef);

    const guard = window.setTimeout(() => {
      finishIntro();
    }, 6200);

    return () => {
      window.clearTimeout(guard);
      ctx.revert();
    };
  }, []);

  if (done) return null;

  const title = 'Ricardo Kretli';

  return (
    <div
      ref={containerRef}
      aria-label="Introdução Ricardo Kretli"
      className="fixed inset-0 z-[90] select-none overflow-hidden"
    >
      <div ref={topCurtainRef} className="absolute inset-x-0 top-0 h-1/2 bg-[#FAF7F1]" />
      <div ref={bottomCurtainRef} className="absolute inset-x-0 bottom-0 h-1/2 bg-[#FAF7F1]" />
      <div className="absolute inset-0 film-grain opacity-70 pointer-events-none" />

      <div className="relative z-10 h-full w-full flex flex-col items-center justify-center px-6">
        <div ref={logoWrapRef} className="mb-8 will-change-transform">
          <BrandLogoMark
            size={240}
            animateStrokes
            className="w-48 sm:w-64 md:w-72 h-auto drop-shadow-[0_14px_34px_rgba(176,141,76,0.12)]"
          />
        </div>

        <div
          ref={lettersRef}
          className="font-serif-editorial text-5xl sm:text-7xl md:text-8xl lg:text-[7.25rem] leading-[0.95] text-[#14161A] overflow-hidden flex flex-wrap justify-center"
        >
          {title.split('').map((ch, idx) => (
            <span
              key={idx}
              className={`preloader-char inline-block ${ch === ' ' ? 'w-3 sm:w-4' : ''} ${
                idx >= 8 ? 'italic text-[#B08D4C]' : ''
              }`}
            >
              {ch}
            </span>
          ))}
        </div>

        <p
          ref={subtitleRef}
          className="mt-3 label-editorial text-[#8A8378] text-center"
        >
          Imóveis de Alto Padrão · Frente Mar · Vila Velha/ES
        </p>

        <div className="preloader-meta mt-9 w-60 sm:w-80">
          <div className="h-[1px] w-full bg-[#EFE7DA] overflow-hidden">
            <div
              ref={progressRef}
              className="h-full w-full bg-[#B08D4C] origin-left"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#8A8378] tabular-nums">
            <span>CRECI-ES 14.038</span>
            <span>{String(percent).padStart(3, '0')}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            timelineRef.current?.kill();
            finishIntro();
          }}
          className="preloader-meta mt-10 px-5 py-2 rounded-full border border-[#EFE7DA] bg-[#FFFDF9]/80 text-[11px] uppercase tracking-[0.16em] text-[#8A8378] hover:text-[#14161A] hover:border-[#B08D4C] transition-colors"
        >
          Pular introdução
        </button>
      </div>
    </div>
  );
}
