import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitType from 'split-type';
import type { BrokerConfig } from '../types';
import { isReducedMotion } from '../lib/format';

gsap.registerPlugin(ScrollTrigger);

interface ManifestoAndMarqueeProps {
  config: BrokerConfig;
}

export function ManifestoAndMarquee({ config }: ManifestoAndMarqueeProps) {
  const manifestoRef = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLHeadingElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isReducedMotion()) return;

    let split: SplitType | null = null;
    const ctx = gsap.context(() => {
      if (quoteRef.current) {
        split = new SplitType(quoteRef.current, { types: 'words' });
        if (split.words && split.words.length > 0) {
          gsap.fromTo(
            split.words,
            { color: '#8A8378', opacity: 0.32 },
            {
              color: '#14161A',
              opacity: 1,
              stagger: 0.045,
              ease: 'none',
              scrollTrigger: {
                trigger: manifestoRef.current,
                start: 'top 72%',
                end: 'center 42%',
                scrub: 1,
              },
            }
          );
        }
      }

      if (marqueeTrackRef.current) {
        const track = marqueeTrackRef.current;
        const tween = gsap.to(track, {
          xPercent: -50,
          repeat: -1,
          duration: 32,
          ease: 'none',
        });

        ScrollTrigger.create({
          trigger: track,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            const vel = Math.abs(self.getVelocity());
            const boost = Math.min(3.2, 1 + vel / 750);
            const dir = self.direction === -1 ? -1 : 1;
            gsap.to(tween, { timeScale: boost * dir, duration: 0.35, overwrite: true });
          },
        });
      }
    }, manifestoRef);

    return () => {
      split?.revert();
      ctx.revert();
    };
  }, []);

  const marqueeItems = [
    'Frente Mar',
    'Alto Padrão',
    'Gestão Exclusiva',
    config.cidadeAtuacao || 'Vila Velha/ES',
  ];

  const pillars = [
    {
      num: '01',
      title: 'Frente Mar & Litoral',
      desc: 'Residências exclusivas na orla de Vila Velha, com foco em Praia da Costa e Praia de Itaparica.',
    },
    {
      num: '02',
      title: 'Gestão Exclusiva na Venda',
      desc: 'Apresentação sob medida, posicionamento editorial do imóvel e condução direta em cada etapa.',
    },
    {
      num: '03',
      title: 'Casas em Condomínio & Coberturas',
      desc: 'Seleção criteriosa de unidades de alto padrão com atendimento reservado e acompanhamento pessoal.',
    },
  ];

  return (
    <>
      <section
        ref={manifestoRef}
        className="relative py-24 sm:py-36 lg:py-44 px-5 sm:px-8 lg:px-12 bg-[#FAF7F1] border-t border-[#EFE7DA]"
      >
        <div className="max-w-[1440px] mx-auto space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-3">
              <p className="label-editorial text-[#8A8378]">Manifesto</p>
              <p className="mt-3 text-sm text-[#8A8378]">{config.creci}</p>
            </div>

            <div className="lg:col-span-9">
              <h2
                ref={quoteRef}
                className="font-serif-editorial font-normal text-[#14161A] leading-[1.06] tracking-[-0.02em] text-[clamp(2.25rem,5.4vw,5.25rem)] [text-wrap:balance]"
              >
                Gestão exclusiva na venda de imóveis de alto padrão frente mar em Vila Velha.
              </h2>

              <div className="mt-10 sm:mt-14 pt-8 border-t border-[#EFE7DA] flex flex-wrap items-center justify-between gap-6">
                <p className="text-sm sm:text-base text-[#8A8378] max-w-xl leading-relaxed">
                  Seleção exclusiva, atendimento direto e condução patrimonial personalizada para cada imóvel em {config.cidadeAtuacao}.
                </p>
                <span className="font-serif-editorial italic text-2xl text-[#B08D4C]">
                  {config.nome}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {pillars.map((pillar) => (
              <div
                key={pillar.num}
                className="bg-[#FFFDF9] border border-[#EFE7DA] rounded-2xl p-7 sm:p-8 space-y-4 hover:border-[#B08D4C]/60 transition-colors"
              >
                <span className="font-serif-editorial text-4xl text-[#B08D4C] tabular-nums block">
                  {pillar.num}
                </span>
                <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[#14161A]">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#8A8378] leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div
        aria-hidden="true"
        className="py-8 sm:py-12 border-y border-[#EFE7DA] bg-[#FFFDF9] overflow-hidden select-none"
      >
        <div ref={marqueeTrackRef} className="flex w-max items-center whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {marqueeItems.map((item, idx) => (
                <span key={`${dup}-${idx}`} className="flex items-center">
                  <span className="font-serif-editorial marquee-hollow text-[clamp(2.5rem,5.8vw,5rem)] leading-none px-6 sm:px-10 tracking-tight">
                    {item}
                  </span>
                  <span className="text-[#B08D4C] text-xl">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
