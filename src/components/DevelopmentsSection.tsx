import { ArrowUpRight } from 'lucide-react';
import type { BrokerConfig, DevelopmentItem } from '../types';
import { formatArea, formatBRL, getBrokerWhatsAppUrl } from '../lib/format';

interface DevelopmentsSectionProps {
  config: BrokerConfig;
  developments: DevelopmentItem[];
  onSelectDevelopment: (dev: DevelopmentItem, el: HTMLElement | null) => void;
}

export function DevelopmentsSection({
  config,
  developments,
  onSelectDevelopment,
}: DevelopmentsSectionProps) {
  return (
    <section
      id="empreendimentos"
      className="py-24 sm:py-36 px-5 sm:px-8 lg:px-12 bg-[#FFFDF9] border-y border-[#EFE7DA]"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 sm:pb-14 border-b border-[#EFE7DA]">
          <div className="lg:col-span-7">
            <p className="label-editorial text-[#B08D4C]">Lançamentos e Obras</p>
            <h2 className="mt-3 font-serif-editorial font-normal text-[#14161A] leading-[0.95] text-[clamp(2.5rem,5vw,4.75rem)]">
              Empreendimentos <span className="italic text-[#B08D4C]">selecionados</span>
            </h2>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <p className="text-sm text-[#8A8378]">
              {developments.length === 0
                ? 'Novos empreendimentos em preparação.'
                : `${developments.length} ${
                    developments.length === 1 ? 'empreendimento publicado' : 'empreendimentos publicados'
                  }`}
            </p>
          </div>
        </div>

        {developments.length === 0 ? (
          <div className="mt-10 py-14 px-6 sm:px-12 bg-[#FAF7F1] border border-[#EFE7DA] rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="label-editorial text-[#8A8378]">Acervo de Incorporações</p>
              <h3 className="mt-2 font-serif-editorial text-2xl sm:text-4xl text-[#14161A]">
                Empreendimentos em seleção
              </h3>
              <p className="mt-2 text-sm text-[#8A8378] max-w-xl">
                Consulte {config.nome} para apresentações reservadas de lançamentos e unidades prontas frente mar em {config.cidadeAtuacao}.
              </p>
            </div>
            <a
              href={getBrokerWhatsAppUrl(
                config,
                `Olá ${config.nome}, gostaria de consultar lançamentos e empreendimentos em ${config.cidadeAtuacao}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3.5 border border-[#14161A] text-xs uppercase tracking-[0.18em] text-[#14161A] hover:bg-[#14161A] hover:text-[#FAF7F1] transition-colors rounded-full whitespace-nowrap self-start md:self-center"
            >
              Consultar no WhatsApp
            </a>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
            {developments.map((dev, idx) => {
              const cover = dev.capaUrl || dev.fotos[0] || '';
              const minPrice = dev.tipologias
                .map((t) => t.precoAPartir)
                .filter((p): p is number => typeof p === 'number' && p > 0);
              const priceText =
                minPrice.length > 0
                  ? `A partir de ${formatBRL(Math.min(...minPrice))}`
                  : 'Valores sob consulta';
              const areas = dev.tipologias.map((t) => t.areaM2).filter((a) => a > 0);
              const areaRange =
                areas.length > 0
                  ? areas.length === 1 || Math.min(...areas) === Math.max(...areas)
                    ? formatArea(areas[0])
                    : `${Math.min(...areas)} a ${Math.max(...areas)} m²`
                  : null;

              return (
                <article
                  key={dev.id}
                  onClick={(e) => {
                    const mediaEl = e.currentTarget.querySelector('.dev-media') as HTMLElement | null;
                    onSelectDevelopment(dev, mediaEl);
                  }}
                  className="group cursor-pointer bg-[#FAF7F1] border border-[#EFE7DA] rounded-2xl p-5 sm:p-7 transition-colors hover:border-[#B08D4C]"
                >
                  <div
                    data-cursor="Ver empreendimento"
                    className="dev-media relative aspect-[16/10] w-full overflow-hidden bg-[#EFE7DA] rounded-xl"
                  >
                    {cover ? (
                      <img
                        src={cover}
                        alt={dev.nome}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                        <span className="font-serif-editorial text-4xl text-[#B08D4C]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="mt-2 label-editorial text-[#8A8378]">{dev.bairro}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8A8378]">
                      <span className="label-editorial">
                        {dev.bairro || dev.cidade} · {dev.statusObra}
                      </span>
                      {dev.entregaPrevista && (
                        <span className="tabular-nums">Entrega: {dev.entregaPrevista}</span>
                      )}
                    </div>

                    <div className="mt-3 flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-serif-editorial text-3xl text-[#14161A] group-hover:text-[#B08D4C] transition-colors">
                          {dev.nome}
                        </h3>
                        {dev.construtora && (
                          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#8A8378]">
                            {dev.construtora}
                          </p>
                        )}
                      </div>
                      <ArrowUpRight className="w-5 h-5 text-[#B08D4C] shrink-0 mt-1" />
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#EFE7DA] flex flex-wrap items-baseline justify-between gap-3">
                      <span className="font-serif-editorial text-xl text-[#B08D4C] tabular-nums">
                        {priceText}
                      </span>
                      <span className="text-xs text-[#8A8378] tabular-nums">
                        {dev.tipologias.length}{' '}
                        {dev.tipologias.length === 1 ? 'tipologia' : 'tipologias'}
                        {areaRange ? ` · ${areaRange}` : ''}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
