import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { BrokerConfig } from '../types';
import { getBrokerWhatsAppUrl } from '../lib/format';
import { BrandLogoMark } from './BrandLogo';

interface NavbarProps {
  config: BrokerConfig;
  hasFeatured: boolean;
  hasDevelopments: boolean;
  onNavigateSection: (id: string) => void;
}

export function Navbar({ config, hasFeatured, hasDevelopments, onNavigateSection }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);
      setScrolled(y > 48);
      if (y > 160 && y > lastY + 6) {
        setHidden(true);
      } else if (y < lastY - 6 || y < 120) {
        setHidden(false);
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    ...(hasFeatured ? [{ id: 'colecao', label: 'Destaques' }] : []),
    { id: 'portfolio', label: 'Portfólio' },
    ...(hasDevelopments ? [{ id: 'empreendimentos', label: 'Empreendimentos' }] : []),
    { id: 'sobre', label: 'Sobre' },
    { id: 'visita', label: 'Visita Privada' },
  ].slice(0, 5);

  const handleLink = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled
            ? 'bg-[#FAF7F1]/90 backdrop-blur-md border-b border-[#EFE7DA]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 h-18 sm:h-20 flex items-center justify-between gap-8">
          <a
            href="#entrada"
            onClick={(e) => {
              e.preventDefault();
              handleLink('entrada');
            }}
            className="inline-flex items-center gap-3 font-serif-editorial text-2xl sm:text-[1.75rem] tracking-tight text-[#14161A] whitespace-nowrap shrink-0"
          >
            <BrandLogoMark size={36} className="shrink-0" />
            <span>{config.nome}</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 lg:gap-9" aria-label="Navegação principal">
            {links.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.id);
                }}
                className="rolling-link gold-underline text-xs uppercase tracking-[0.16em] text-[#14161A]/85 hover:text-[#14161A] whitespace-nowrap shrink-0 py-1"
              >
                <span className="rolling-link-inner">
                  <span>{item.label}</span>
                  <span className="rolling-link-clone" aria-hidden="true">
                    {item.label}
                  </span>
                </span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={getBrokerWhatsAppUrl(
                config,
                `Olá ${config.nome}, vim pelo site e gostaria de atendimento privado.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center justify-center px-6 py-2.5 text-xs uppercase tracking-[0.16em] border border-[#14161A] text-[#14161A] hover:bg-[#14161A] hover:text-[#FAF7F1] transition-colors duration-300 rounded-full whitespace-nowrap shrink-0"
            >
              Atendimento Privado
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
              className="md:hidden p-2.5 text-[#14161A] border border-[#EFE7DA] bg-[#FFFDF9]/85 rounded-full"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {scrolled && (
          <div className="h-[1px] w-full bg-[#EFE7DA] overflow-hidden">
            <div
              className="h-full bg-[#B08D4C] origin-left transition-transform duration-150"
              style={{ transform: `scaleX(${scrollProgress})` }}
            />
          </div>
        )}
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-[#FAF7F1] pt-24 px-6 pb-8 flex flex-col justify-between md:hidden">
          <nav className="flex flex-col gap-5">
            {links.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLink(item.id)}
                className="flex items-baseline justify-between py-3 border-b border-[#EFE7DA] text-left"
              >
                <span className="font-serif-editorial text-3xl text-[#14161A]">{item.label}</span>
                <span className="font-serif-editorial text-xl text-[#B08D4C]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </button>
            ))}
          </nav>
          <div className="space-y-4">
            <a
              href={getBrokerWhatsAppUrl(
                config,
                `Olá ${config.nome}, vim pelo site e gostaria de atendimento.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-6 flex items-center justify-center bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] rounded-full"
            >
              WhatsApp {config.telefone}
            </a>
            <p className="text-xs text-[#8A8378] text-center tracking-[0.14em] uppercase">
              {config.creci} · {config.cidadeAtuacao}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
