import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import type { PropertyItem } from '../types';
import { formatArea, formatBRL, isReducedMotion } from '../lib/format';

gsap.registerPlugin(ScrollTrigger);

interface SignatureAndNeighborhoodsProps {
  properties: PropertyItem[];
  onSelectProperty: (property: PropertyItem, el: HTMLElement | null) => void;
  onSelectBairro: (bairro: string) => void;
}

export function SignatureAndNeighborhoods({
  properties,
  onSelectProperty,
  onSelectBairro,
}: SignatureAndNeighborhoodsProps) {
  const sigRef = useRef<HTMLElement>(null);
  const sigMediaRef = useRef<HTMLImageElement>(null);

  const signatureProperty = useMemo(() => {
    return properties.find((p) => p.destaque && (p.capaUrl || p.fotos.length > 0)) || null;
  }, [properties]);

  const neighborhoods = useMemo(() => {
    const map = new Map<string, { name: string; count: number; cover: string }>();
    properties.forEach((p) => {
      const name = p.bairro.trim();
      if (!name) return;
      const existing = map.get(name.toLowerCase());
      const cover = p.capaUrl || p.fotos[0] || '';
      if (existing) {
        existing.count += 1;
        if (!existing.cover && cover) existing.cover = cover;
      } else {
        map.set(name.toLowerCase(), { name, count: 1, cover });
      }
    });
    return Array.from(map.values());
  }, [properties]);

  useEffect(() => {
    if (!signatureProperty || isReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (sigMediaRef.current && sigRef.current) {
        gsap.fromTo(
          sigMediaRef.current,
          { yPercent: -8, scale: 1.12 },
          {
            yPercent: 8,
            scale: 1.04,
            ease: 'none',
            scrollTrigger: {
              trigger: sigRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.1,
            },
          }
        );
      }
    }, sigRef);
    return () => ctx.revert();
  }, [signatureProperty]);

  return (
    <>
      {signatureProperty && (
        <section
          ref={sigRef}
          className="relative py-24 sm:py-36 px-5 sm:px-8 lg:px-12 bg-[#FAF7F1] overflow-hidden"
        >
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <div
                data-cursor="Ver imóvel"
                onClick={(e) => onSelectProperty(signatureProperty, e.currentTarget)}
                className="relative aspect-[16/11] w-full overflow-hidden bg-[#EFE7DA] cursor-pointer rounded-2xl"
              >
                <img
                  ref={sigMediaRef}
                  src={signatureProperty.capaUrl || signatureProperty.fotos[0]}
                  alt={signatureProperty.titulo}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover will-change-transform"
                />
                <div className="absolute inset-0 film-grain opacity-50 pointer-events-none" />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <p className="label-editorial text-[#B08D4C]">Imóvel Assinatura</p>
              <h2 className="font-serif-editorial text-4xl sm:text-6xl text-[#14161A] leading-[0.98]">
                {signatureProperty.titulo}
              </h2>
              <p className="text-sm uppercase tracking-[0.16em] text-[#8A8378]">
                {signatureProperty.bairro || signatureProperty.cidade}
                {signatureProperty.areaM2 > 0 ? ` · ${formatArea(signatureProperty.areaM2)}` : ''}
              </p>
              <p className="font-serif-editorial text-3xl text-[#B08D4C] tabular-nums">
                {formatBRL(signatureProperty.preco, signatureProperty.sobConsulta)}
              </p>
              {signatureProperty.descricao && (
                <p className="text-sm sm:text-base text-[#8A8378] leading-relaxed line-clamp-4">
                  {signatureProperty.descricao}
                </p>
              )}
              <div className="pt-2 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => onSelectProperty(signatureProperty, null)}
                  className="px-8 py-3.5 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] hover:bg-[#B08D4C] transition-colors rounded-full"
                >
                  Agendar visita privada
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {neighborhoods.length > 0 && (
        <section className="py-24 sm:py-36 px-5 sm:px-8 lg:px-12 bg-[#EFE7DA]/55 border-t border-[#EFE7DA]">
          <div className="max-w-[1440px] mx-auto">
            <div className="mb-12 sm:mb-16">
              <p className="label-editorial text-[#B08D4C]">Localizações Reais</p>
              <h2 className="mt-3 font-serif-editorial text-4xl sm:text-6xl text-[#14161A] leading-none">
                Bairros do <span className="italic text-[#B08D4C]">acervo</span>
              </h2>
            </div>

            <div className="space-y-6">
              {neighborhoods.map((nb, idx) => (
                <div
                  key={nb.name}
                  onClick={() => onSelectBairro(nb.name)}
                  style={!isReducedMotion() ? { top: `${88 + idx * 14}px` } : undefined}
                  className="md:sticky bg-[#FFFDF9] border border-[#EFE7DA] rounded-2xl p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center cursor-pointer transition-transform duration-300 hover:border-[#B08D4C] shadow-[0_1px_2px_rgba(20,22,26,0.04)]"
                >
                  <div className="md:col-span-2 font-serif-editorial text-4xl sm:text-5xl text-[#B08D4C] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="md:col-span-6">
                    <h3 className="font-serif-editorial text-3xl sm:text-4xl text-[#14161A]">
                      {nb.name}
                    </h3>
                    <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[#8A8378] tabular-nums">
                      {nb.count} {nb.count === 1 ? 'imóvel publicado' : 'imóveis publicados'}
                    </p>
                  </div>
                  <div className="md:col-span-3">
                    {nb.cover && (
                      <div className="aspect-[16/9] w-full overflow-hidden bg-[#EFE7DA] rounded-xl">
                        <img
                          src={nb.cover}
                          alt={nb.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                  <div className="md:col-span-1 flex md:justify-end">
                    <ArrowUpRight className="w-5 h-5 text-[#B08D4C]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
