/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { INITIAL_CONFIG } from './types';
import type { BrokerConfig, DevelopmentItem, PropertyItem } from './types';
import { fetchPublicData } from './lib/api';
import { isReducedMotion } from './lib/format';
import { captureAttribution, injectGoogleTags, trackAnalyticsEvent } from './lib/tracking';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ManifestoAndMarquee } from './components/ManifestoAndMarquee';
import { FeaturedCollection, type FeaturedEntry } from './components/FeaturedCollection';
import { PortfolioSection } from './components/PortfolioSection';
import { DevelopmentsSection } from './components/DevelopmentsSection';
import { SignatureAndNeighborhoods } from './components/SignatureAndNeighborhoods';
import { AboutAndFooter } from './components/AboutAndFooter';
import { DetailOverlay } from './components/DetailOverlay';
import { AdminPanel } from './components/AdminPanel';
import { FloatingConcierge } from './components/FloatingConcierge';

gsap.registerPlugin(ScrollTrigger);

type SelectedDetail =
  | { kind: 'imovel'; item: PropertyItem }
  | { kind: 'empreendimento'; item: DevelopmentItem }
  | null;

export default function App() {
  const [config, setConfig] = useState<BrokerConfig>(INITIAL_CONFIG);
  const [imoveis, setImoveis] = useState<PropertyItem[]>([]);
  const [empreendimentos, setEmpreendimentos] = useState<DevelopmentItem[]>([]);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<SelectedDetail>(null);
  const [selectedBairro, setSelectedBairro] = useState<string>('todos');
  const [adminOpen, setAdminOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash === '#admin' || new URLSearchParams(window.location.search).get('admin') === '1';
  });

  const lenisRef = useRef<Lenis | null>(null);

  const loadData = useCallback(async () => {
    const data = await fetchPublicData();
    setConfig(data.config);
    setImoveis(data.imoveis);
    setEmpreendimentos(data.empreendimentos);
  }, []);

  useEffect(() => {
    captureAttribution();
    loadData();
    trackAnalyticsEvent('pageview');
  }, [loadData]);

  useEffect(() => {
    injectGoogleTags(config);
  }, [config.googleAnalyticsId, config.googleAdsId, config.googleTagManagerId]);

  // Lenis synced to GSAP ticker
  useEffect(() => {
    if (isReducedMotion()) return;
    if (selectedDetail || adminOpen) {
      lenisRef.current?.stop();
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [selectedDetail, adminOpen]);

  // Dynamic Open Graph image & RealEstateListing structured data from real saved items only
  useEffect(() => {
    if (config.capaEntradaUrl) {
      let ogImg = document.querySelector('meta[property="og:image"]');
      if (!ogImg) {
        ogImg = document.createElement('meta');
        ogImg.setAttribute('property', 'og:image');
        document.head.appendChild(ogImg);
      }
      ogImg.setAttribute('content', config.capaEntradaUrl);
    }

    const existingScript = document.getElementById('dynamic-listings-jsonld');
    if (existingScript) existingScript.remove();

    if (imoveis.length > 0) {
      const script = document.createElement('script');
      script.id = 'dynamic-listings-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: imoveis.map((p, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'RealEstateListing',
            name: p.titulo,
            description: p.descricao,
            image: p.capaUrl || p.fotos[0] || undefined,
            offers:
              !p.sobConsulta && p.preco
                ? {
                    '@type': 'Offer',
                    price: p.preco,
                    priceCurrency: 'BRL',
                  }
                : undefined,
          },
        })),
      });
      document.head.appendChild(script);
    }
  }, [config.capaEntradaUrl, imoveis]);

  // Magnetic buttons on fine pointers
  useEffect(() => {
    if (isReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    const buttons = Array.from(document.querySelectorAll('[data-magnetic="true"]')) as HTMLElement[];
    const cleanups: (() => void)[] = [];

    buttons.forEach((btn) => {
      const onMove = (e: MouseEvent) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
        gsap.to(btn, { x, y, duration: 0.35, ease: 'power3.out' });
      };
      const onLeave = () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: 'power3.out' });
      };
      btn.addEventListener('mousemove', onMove);
      btn.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        btn.removeEventListener('mousemove', onMove);
        btn.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, [preloaderDone, imoveis.length]);

  const featuredEntries: FeaturedEntry[] = useMemo(() => {
    const props: FeaturedEntry[] = imoveis
      .filter((p) => p.destaque)
      .map((item) => ({ kind: 'imovel', item }));
    const devs: FeaturedEntry[] = empreendimentos
      .filter((d) => d.destaque)
      .map((item) => ({ kind: 'empreendimento', item }));
    return [...props, ...devs];
  }, [imoveis, empreendimentos]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current && !isReducedMotion()) {
      lenisRef.current.scrollTo(el, { offset: -64 });
    } else {
      el.scrollIntoView({ behavior: isReducedMotion() ? 'auto' : 'smooth' });
    }
  };

  const handleSelectBairro = (bairro: string) => {
    setSelectedBairro(bairro);
    scrollToSection('portfolio');
  };

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
    window.setTimeout(() => ScrollTrigger.refresh(), 100);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF7F1] text-[#14161A]">
      <Preloader onComplete={handlePreloaderComplete} />
      <CustomCursor />

      <Navbar
        config={config}
        hasFeatured={featuredEntries.length > 0}
        hasDevelopments={empreendimentos.length > 0}
        onNavigateSection={scrollToSection}
      />

      <main>
        <Hero
          config={config}
          ready={preloaderDone}
          onExplore={() => scrollToSection('portfolio')}
          onRequestVisit={() => scrollToSection('visita')}
        />

        <ManifestoAndMarquee config={config} />

        <FeaturedCollection
          items={featuredEntries}
          onSelectProperty={(item) => {
            trackAnalyticsEvent('imovel', item.id);
            setSelectedDetail({ kind: 'imovel', item });
          }}
          onSelectDevelopment={(item) => {
            trackAnalyticsEvent('empreendimento', item.id);
            setSelectedDetail({ kind: 'empreendimento', item });
          }}
        />

        <PortfolioSection
          config={config}
          properties={imoveis}
          selectedBairro={selectedBairro}
          onChangeBairro={setSelectedBairro}
          onSelectProperty={(item) => {
            trackAnalyticsEvent('imovel', item.id);
            setSelectedDetail({ kind: 'imovel', item });
          }}
        />

        <DevelopmentsSection
          config={config}
          developments={empreendimentos}
          onSelectDevelopment={(item) => {
            trackAnalyticsEvent('empreendimento', item.id);
            setSelectedDetail({ kind: 'empreendimento', item });
          }}
        />

        <SignatureAndNeighborhoods
          properties={imoveis}
          onSelectProperty={(item) => {
            trackAnalyticsEvent('imovel', item.id);
            setSelectedDetail({ kind: 'imovel', item });
          }}
          onSelectBairro={handleSelectBairro}
        />

        <AboutAndFooter
          config={config}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      </main>

      <DetailOverlay
        target={selectedDetail}
        config={config}
        allProperties={imoveis}
        onClose={() => setSelectedDetail(null)}
        onSelectSimilar={(property) => setSelectedDetail({ kind: 'imovel', item: property })}
      />

      {adminOpen && (
        <AdminPanel
          onClose={() => setAdminOpen(false)}
          onDataChanged={loadData}
        />
      )}

      {preloaderDone && !adminOpen && !selectedDetail && (
        <FloatingConcierge
          config={config}
          imoveisCount={imoveis.length}
          empreendimentosCount={empreendimentos.length}
          onNavigateSection={scrollToSection}
        />
      )}
    </div>
  );
}
