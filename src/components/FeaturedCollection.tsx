import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import type { DevelopmentItem, PropertyItem } from '../types';
import { formatArea, formatBRL, isReducedMotion } from '../lib/format';

gsap.registerPlugin(ScrollTrigger);

export type FeaturedEntry =
  | { kind: 'imovel'; item: PropertyItem }
  | { kind: 'empreendimento'; item: DevelopmentItem };

interface FeaturedCollectionProps {
  items: FeaturedEntry[];
  onSelectProperty: (item: PropertyItem, el: HTMLElement | null) => void;
  onSelectDevelopment: (item: DevelopmentItem, el: HTMLElement | null) => void;
}

export function FeaturedCollection({
  items,
  onSelectProperty,
  onSelectDevelopment,
}: FeaturedCollectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (items.length === 0 || isReducedMotion()) return;
    if (typeof window === 'undefined' || window.innerWidth < 768) return;

    const ctx = gsap.context(() => {
      const track = trackRef.current;
      const section = sectionRef.current;
      if (!track || !section) return;

      const getScrollWidth = () => Math.max(0, track.scrollWidth - window.innerWidth + 96);

      if (getScrollWidth() <= 40) return;

      gsap.to(track, {
        x: () => -getScrollWidth(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          pin: true,
          scrub: 1,
          end: () => `+=${getScrollWidth()}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <section
      id="colecao"
      ref={sectionRef}
      className="relative py-20 sm:py-28 bg-[#FFFDF9] border-b border-[#EFE7DA] overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 mb-10 sm:mb-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <p className="label-editorial text-[#B08D4C]">Seleção Exclusiva</p>
          <h2 className="mt-2 font-serif-editorial text-4xl sm:text-6xl text-[#14161A] leading-none">
            Coleção em <span className="italic text-[#B08D4C]">destaque</span>
          </h2>
        </div>
        <div className="hidden md:block w-56">
          <div className="h-[1px] w-full bg-[#EFE7DA] overflow-hidden">
            <div
              ref={progressRef}
              className="h-full w-full bg-[#B08D4C] origin-left"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
          <p className="mt-2 text-[11px] uppercase tracking-[0.18em] text-[#8A8378]">
            {items.length} {items.length === 1 ? 'seleção exclusiva' : 'seleções exclusivas'}
          </p>
        </div>
      </div>

      <div
        ref={trackRef}
        className="flex gap-6 sm:gap-10 px-5 sm:px-8 lg:px-12 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none pb-4 md:pb-0"
      >
        {items.map((entry, idx) => {
          const isProp = entry.kind === 'imovel';
          const title = isProp ? entry.item.titulo : entry.item.nome;
          const cover = entry.item.capaUrl || entry.item.fotos[0] || '';
          const neighborhood = entry.item.bairro || entry.item.cidade;
          const priceLabel = isProp
            ? formatBRL(entry.item.preco, entry.item.sobConsulta)
            : entry.item.tipologias.length > 0
              ? (() => {
                  const prices = entry.item.tipologias
                    .map((t) => t.precoAPartir)
                    .filter((p): p is number => typeof p === 'number' && p > 0);
                  return prices.length > 0
                    ? `A partir de ${formatBRL(Math.min(...prices))}`
                    : 'Sob consulta';
                })()
              : 'Sob consulta';

          return (
            <article
              key={`${entry.kind}-${entry.item.id}`}
              data-cursor="Ver imóvel"
              onClick={(e) => {
                const mediaEl = e.currentTarget.querySelector('.featured-media') as HTMLElement | null;
                if (isProp) {
                  onSelectProperty(entry.item, mediaEl);
                } else {
                  onSelectDevelopment(entry.item, mediaEl);
                }
              }}
              className="snap-start shrink-0 w-[84vw] sm:w-[62vw] md:w-[44vw] lg:w-[36vw] cursor-pointer group"
            >
              <div className="featured-media relative aspect-[4/5] w-full overflow-hidden bg-[#EFE7DA] rounded-2xl">
                {cover ? (
                  <img
                    src={cover}
                    alt={title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EFE7DA] to-[#FAF7F1]">
                    <span className="font-serif-editorial text-5xl text-[#B08D4C]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="mt-3 label-editorial text-[#8A8378]">{neighborhood}</span>
                  </div>
                )}
              </div>

              <div className="pt-5 flex items-start justify-between gap-4">
                <div>
                  <p className="label-editorial text-[#8A8378]">
                    {String(idx + 1).padStart(2, '0')} · {neighborhood}
                  </p>
                  <h3 className="mt-1.5 font-serif-editorial text-2xl sm:text-3xl text-[#14161A] group-hover:text-[#B08D4C] transition-colors">
                    {title}
                  </h3>
                  <p className="mt-2 font-serif-editorial text-xl text-[#B08D4C] tabular-nums">
                    {priceLabel}
                    {isProp && entry.item.areaM2 > 0 ? ` · ${formatArea(entry.item.areaM2)}` : ''}
                  </p>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[#B08D4C] shrink-0 mt-2 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
