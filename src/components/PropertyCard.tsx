import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { PropertyItem } from '../types';
import { formatArea, formatBRL, isReducedMotion } from '../lib/format';

gsap.registerPlugin(ScrollTrigger);

interface PropertyCardProps {
  property: PropertyItem;
  index: number;
  onSelect: (property: PropertyItem, el: HTMLElement | null) => void;
}

export function PropertyCard({ property, index, onSelect }: PropertyCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const mediaWrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [displayPrice, setDisplayPrice] = useState<number | null>(
    property.sobConsulta ? null : property.preco
  );

  const coverUrl = property.capaUrl || property.fotos[0] || '';

  useEffect(() => {
    if (isReducedMotion()) {
      setDisplayPrice(property.sobConsulta ? null : property.preco);
      return;
    }

    const ctx = gsap.context(() => {
      if (mediaWrapRef.current && imgRef.current) {
        gsap.fromTo(
          mediaWrapRef.current,
          { clipPath: 'inset(14% 0% 0% 0%)', opacity: 0.4 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: cardRef.current,
              start: 'top 86%',
              once: true,
            },
          }
        );

        gsap.fromTo(
          imgRef.current,
          { scale: 1.22 },
          {
            scale: 1,
            duration: 1.05,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: cardRef.current,
              start: 'top 86%',
              once: true,
            },
          }
        );
      }

      if (!property.sobConsulta && property.preco && property.preco > 0) {
        const target = property.preco;
        const counter = { val: target * 0.72 };
        ScrollTrigger.create({
          trigger: cardRef.current,
          start: 'top 85%',
          once: true,
          onEnter: () => {
            gsap.to(counter, {
              val: target,
              duration: 0.85,
              ease: 'power3.out',
              onUpdate: () => setDisplayPrice(Math.round(counter.val)),
            });
          },
        });
      }
    }, cardRef);

    return () => ctx.revert();
  }, [property.preco, property.sobConsulta]);

  const handleMouseEnter = () => {
    setHovered(true);
    if (videoRef.current && property.videoUrl) {
      videoRef.current.currentTime = 0;
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const specs = [
    property.areaM2 > 0 ? formatArea(property.areaM2) : null,
    property.quartos > 0 ? `${property.quartos} ${property.quartos === 1 ? 'quarto' : 'quartos'}` : null,
    property.suites > 0 ? `${property.suites} ${property.suites === 1 ? 'suíte' : 'suítes'}` : null,
    property.vagas > 0 ? `${property.vagas} ${property.vagas === 1 ? 'vaga' : 'vagas'}` : null,
  ].filter(Boolean);

  return (
    <article
      ref={cardRef}
      className="group cursor-pointer flex flex-col"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(property, mediaWrapRef.current)}
    >
      <div
        ref={mediaWrapRef}
        data-cursor="Ver imóvel"
        className="relative aspect-[4/5] w-full overflow-hidden bg-[#EFE7DA] rounded-2xl transition-transform duration-500 ease-out group-hover:-translate-y-1"
      >
        {coverUrl && !imgError ? (
          <img
            ref={imgRef}
            src={coverUrl}
            alt={property.titulo}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
              hovered ? 'scale-[1.04]' : 'scale-100'
            }`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EFE7DA] to-[#FAF7F1]">
            <span className="font-serif-editorial text-4xl text-[#B08D4C]">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="mt-3 label-editorial text-[#8A8378]">
              {property.bairro || property.cidade}
            </span>
          </div>
        )}

        {property.videoUrl && (
          <video
            ref={videoRef}
            src={property.videoUrl}
            muted
            loop
            playsInline
            preload="none"
            className={`hidden md:block absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              hovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
        )}

        <div className="absolute inset-0 film-grain opacity-60 pointer-events-none" />
      </div>

      <div className="pt-5 flex flex-col gap-2 transition-transform duration-500 ease-out group-hover:-translate-y-1">
        <div className="flex items-center justify-between gap-4">
          <span className="label-editorial text-[#8A8378] truncate">
            {property.bairro || property.cidade} · {property.tipo}
          </span>
          {property.codigo && (
            <span className="text-[11px] tracking-[0.14em] text-[#8A8378] tabular-nums shrink-0">
              {property.codigo}
            </span>
          )}
        </div>

        <h3 className="font-serif-editorial text-2xl sm:text-[1.75rem] leading-[1.15] text-[#14161A] group-hover:text-[#B08D4C] transition-colors duration-300">
          {property.titulo}
        </h3>

        <div className="mt-1 pt-3 border-t border-[#EFE7DA] flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-serif-editorial text-xl sm:text-2xl text-[#B08D4C] tabular-nums">
            {formatBRL(displayPrice, property.sobConsulta)}
          </span>
          {specs.length > 0 && (
            <span className="text-xs text-[#8A8378] tabular-nums">
              {specs.join(' · ')}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
