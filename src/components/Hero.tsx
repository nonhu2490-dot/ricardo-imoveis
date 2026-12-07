import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Instagram, Phone, Play } from 'lucide-react';
import type { BrokerConfig } from '../types';
import { getBrokerWhatsAppUrl, isReducedMotion } from '../lib/format';
import { BrandLogoMark } from './BrandLogo';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  config: BrokerConfig;
  ready: boolean;
  onExplore: () => void;
  onRequestVisit: () => void;
}

export function Hero({ config, ready, onExplore, onRequestVisit }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hairlineRef = useRef<HTMLDivElement>(null);
  const logoFloatRef = useRef<HTMLDivElement>(null);
  const firstWordRef = useRef<HTMLSpanElement>(null);
  const secondWordRef = useRef<HTMLSpanElement>(null);
  const horizonWaveRef = useRef<SVGSVGElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const activeVideoUrl = isMobile
    ? config.videoEntradaMobileUrl || config.videoEntradaDesktopUrl
    : config.videoEntradaDesktopUrl || config.videoEntradaMobileUrl;

  const hasVideo = Boolean(activeVideoUrl);

  useEffect(() => {
    if (!hasVideo || !videoRef.current) return;
    const el = videoRef.current;
    el.muted = true;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => setAutoplayBlocked(true));
    }
  }, [hasVideo, activeVideoUrl]);

  useEffect(() => {
    if (!ready || isReducedMotion()) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const lines = section.querySelectorAll('.hero-reveal-line');
      if (lines.length > 0) {
        gsap.fromTo(
          lines,
          { yPercent: 112, opacity: 0, letterSpacing: '0.04em' },
          {
            yPercent: 0,
            opacity: 1,
            letterSpacing: '-0.03em',
            duration: 1.15,
            stagger: 0.12,
            ease: 'power4.out',
          }
        );
      }

      if (hairlineRef.current) {
        gsap.fromTo(
          hairlineRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 1.25, delay: 0.2, ease: 'expo.out' }
        );
      }

      if (logoFloatRef.current) {
        const strokes = logoFloatRef.current.querySelectorAll('.logo-stroke') as NodeListOf<SVGGeometryElement>;
        strokes.forEach((el) => {
          const len = typeof el.getTotalLength === 'function' ? el.getTotalLength() : 280;
          gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
        });
        gsap.to(strokes, {
          strokeDashoffset: 0,
          duration: 1.75,
          stagger: 0.14,
          ease: 'power3.out',
        });

        gsap.fromTo(
          logoFloatRef.current,
          { scale: 0.88, opacity: 0 },
          { scale: 1, opacity: 1, duration: 1.3, ease: 'power3.out' }
        );

        // Gentle continuous breath & float
        gsap.to(logoFloatRef.current, {
          y: -12,
          scale: 1.025,
          duration: 3.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });

        // Scroll depth parallax on the logo
        gsap.to(logoFloatRef.current, {
          yPercent: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }

      // Opposing subtle horizontal kinetic drift on scroll for the monumental name
      if (firstWordRef.current && secondWordRef.current) {
        gsap.to(firstWordRef.current, {
          xPercent: -4,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.1,
          },
        });
        gsap.to(secondWordRef.current, {
          xPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.1,
          },
        });
      }

      if (horizonWaveRef.current) {
        gsap.to(horizonWaveRef.current, {
          yPercent: 20,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.1,
          },
        });
      }

      if (videoRef.current) {
        gsap.fromTo(
          videoRef.current,
          { scale: 1.12 },
          { scale: 1, duration: 2.4, ease: 'power3.out' }
        );
      }
    }, sectionRef);

    // Interactive fine-pointer 3D tilt & parallax on the monumental free-standing logo
    let cleanupMouse: (() => void) | undefined;
    if (window.matchMedia('(pointer: fine)').matches && logoFloatRef.current) {
      const target = logoFloatRef.current;
      const xTo = gsap.quickTo(target, 'x', { duration: 0.7, ease: 'power3.out' });
      const rotYTo = gsap.quickTo(target, 'rotationY', { duration: 0.85, ease: 'power3.out' });
      const rotXTo = gsap.quickTo(target, 'rotationX', { duration: 0.85, ease: 'power3.out' });

      const onMove = (e: MouseEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        xTo(nx * 30);
        rotYTo(nx * 14);
        rotXTo(-ny * 10);
      };
      window.addEventListener('mousemove', onMove, { passive: true });
      cleanupMouse = () => window.removeEventListener('mousemove', onMove);
    }

    return () => {
      cleanupMouse?.();
      ctx.revert();
    };
  }, [ready, hasVideo]);

  const handleManualPlay = () => {
    if (videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().then(() => setAutoplayBlocked(false)).catch(() => {});
    }
  };

  const parts = config.nome.trim().split(' ');
  const firstName = parts[0] || 'Ricardo';
  const restName = parts.slice(1).join(' ') || 'Kretli';

  return (
    <section
      id="entrada"
      ref={sectionRef}
      className="relative min-h-[100svh] w-full flex flex-col justify-between pt-28 sm:pt-32 pb-10 sm:pb-14 px-5 sm:px-8 lg:px-12 overflow-hidden bg-[#FAF7F1]"
    >
      {hasVideo ? (
        <div className="absolute inset-0 z-0 overflow-hidden">
          <video
            ref={videoRef}
            src={activeVideoUrl}
            poster={config.capaEntradaUrl || undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FAF7F1] via-[#FAF7F1]/55 to-[#FAF7F1]/35" />
          <div className="absolute inset-0 film-grain" />
          {autoplayBlocked && (
            <button
              type="button"
              onClick={handleManualPlay}
              aria-label="Reproduzir vídeo de entrada"
              className="absolute bottom-24 right-6 z-20 inline-flex items-center gap-2 px-5 py-2.5 bg-[#FFFDF9]/85 backdrop-blur-md border border-[#B08D4C] text-xs uppercase tracking-[0.16em] text-[#14161A] rounded-full"
            >
              <Play className="w-3.5 h-3.5 text-[#B08D4C]" />
              Reproduzir
            </button>
          )}
        </div>
      ) : (
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(176,141,76,0.14),transparent_60%),linear-gradient(to_bottom,#FAF7F1,#FFFDF9,#FAF7F1)]" />
          <svg
            ref={horizonWaveRef}
            aria-hidden="true"
            viewBox="0 0 1440 420"
            fill="none"
            className="absolute bottom-14 inset-x-0 w-full h-auto opacity-60"
          >
            <path
              d="M-60 220 C260 150 540 290 860 215 C1150 145 1320 250 1500 190"
              stroke="#B08D4C"
              strokeOpacity="0.34"
              strokeWidth="1.1"
            />
            <path
              d="M-60 265 C290 210 610 330 920 255 C1180 192 1340 285 1500 235"
              stroke="#B08D4C"
              strokeOpacity="0.2"
              strokeWidth="1"
            />
          </svg>
          <div className="absolute inset-0 film-grain" />
        </div>
      )}

      <div className="relative z-10 max-w-[1440px] w-full mx-auto flex-1 flex flex-col justify-center py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          <div className="lg:col-span-8">
            <div className="overflow-hidden mb-5 sm:mb-7">
              <p className="hero-reveal-line label-editorial text-[#8A8378]">
                Imóveis de Alto Padrão · Frente Mar · {config.cidadeAtuacao}
              </p>
            </div>

            <h1 className="font-serif-editorial font-normal text-[#14161A] leading-[0.84] tracking-[-0.03em] text-[clamp(4.2rem,12.5vw,11rem)] [text-wrap:balance]">
              <span className="line-mask">
                <span ref={firstWordRef} className="hero-reveal-line inline-block will-change-transform">
                  {firstName}
                </span>
              </span>
              <span className="line-mask">
                <span
                  ref={secondWordRef}
                  className="hero-reveal-line inline-block italic text-[#B08D4C] will-change-transform"
                >
                  {restName}
                </span>
              </span>
            </h1>

            <div
              ref={hairlineRef}
              className="mt-8 sm:mt-11 h-[1px] w-full max-w-2xl bg-[#B08D4C]/65 origin-left"
            />

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#8A8378]">
              <span>Gestão exclusiva na venda de imóveis</span>
              <span aria-hidden="true" className="text-[#B08D4C]">·</span>
              <span>{config.creci}</span>
              <span aria-hidden="true" className="text-[#B08D4C]">·</span>
              <span>Praia da Costa &amp; Praia de Itaparica</span>
            </div>
          </div>

          {/* Monumental free-standing transparent logo with 3D mouse tilt, float, and scroll parallax */}
          <div
            className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center"
            style={{ perspective: '900px' }}
          >
            <div ref={logoFloatRef} className="will-change-transform select-none">
              <BrandLogoMark
                size={isMobile ? 200 : 320}
                animateStrokes
                className="drop-shadow-[0_18px_40px_rgba(176,141,76,0.12)]"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-[1440px] w-full mx-auto pt-8 border-t border-[#EFE7DA]/80 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onRequestVisit}
            data-magnetic="true"
            className="inline-flex items-center justify-center px-8 py-4 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] hover:bg-[#B08D4C] hover:text-[#FFFDF9] transition-colors duration-400 rounded-full whitespace-nowrap"
          >
            Agendar visita privada
          </button>
          <button
            type="button"
            onClick={onExplore}
            className="inline-flex items-center gap-2.5 px-7 py-4 border border-[#14161A]/25 bg-[#FFFDF9]/80 backdrop-blur-sm text-xs uppercase tracking-[0.18em] text-[#14161A] hover:border-[#B08D4C] transition-colors duration-300 rounded-full whitespace-nowrap"
          >
            Explorar acervo
          </button>
          <a
            href={getBrokerWhatsAppUrl(
              config,
              `Olá ${config.nome}, vim pelo site e gostaria de atendimento.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-4 border border-[#EFE7DA] bg-[#FFFDF9]/80 text-xs uppercase tracking-[0.16em] text-[#14161A] hover:border-[#B08D4C] transition-colors rounded-full whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5 text-[#B08D4C]" />
            WhatsApp {config.telefone}
          </a>
          <a
            href={config.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-4 border border-[#EFE7DA] bg-[#FFFDF9]/80 text-xs uppercase tracking-[0.16em] text-[#14161A] hover:border-[#B08D4C] transition-colors rounded-full whitespace-nowrap"
          >
            <Instagram className="w-3.5 h-3.5 text-[#B08D4C]" />
            {config.instagram}
          </a>
        </div>

        <button
          type="button"
          onClick={onExplore}
          className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full border border-[#EFE7DA] bg-[#FFFDF9]/65 text-xs uppercase tracking-[0.18em] text-[#8A8378] hover:text-[#14161A] hover:border-[#B08D4C] transition-colors self-start md:self-center shrink-0"
        >
          <span>Role para descobrir</span>
          <ArrowDown className="w-3.5 h-3.5 text-[#B08D4C]" />
        </button>
      </div>
    </section>
  );
}
