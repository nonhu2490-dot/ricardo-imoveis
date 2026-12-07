import { useState, type FormEvent } from 'react';
import { ArrowUp, Check, Instagram, Phone, Send } from 'lucide-react';
import type { BrokerConfig } from '../types';
import { getBrokerWhatsAppUrl } from '../lib/format';
import { submitSiteLead } from '../lib/api';
import { fireGoogleLeadConversion } from '../lib/tracking';
import { BrandLogoMark } from './BrandLogo';

interface AboutAndFooterProps {
  config: BrokerConfig;
  onOpenAdmin: () => void;
}

export function AboutAndFooter({ config, onOpenAdmin }: AboutAndFooterProps) {
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [objective, setObjective] = useState('Aquisição de imóvel frente mar');
  const [region, setRegion] = useState('Praia da Costa');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const bioLines = config.biografia
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const handleLeadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmittedOk(false);

    if (!clientName.trim() || (!clientPhone.trim() && !clientEmail.trim())) {
      setSubmitError('Informe seu nome e pelo menos telefone ou e-mail.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitSiteLead({
        nome: clientName.trim(),
        telefone: clientPhone.trim(),
        email: clientEmail.trim(),
        interesse: objective,
        bairro: region,
        mensagem: notes.trim(),
      });
      if (!res.ok) {
        setSubmitError(res.error || 'Não foi possível enviar.');
        return;
      }

      fireGoogleLeadConversion(config, objective);
      setSubmittedOk(true);
      setClientName('');
      setClientPhone('');
      setClientEmail('');
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section
        id="sobre"
        className="py-24 sm:py-36 lg:py-44 px-5 sm:px-8 lg:px-12 bg-[#FAF7F1] border-t border-[#EFE7DA]"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5">
            <div className="relative w-full bg-[#FFFDF9] border border-[#EFE7DA] overflow-hidden rounded-2xl">
              <img
                src={config.fotoCorretorUrl || '/images/ricardo-kretli.png'}
                alt={config.nome}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallbackTried) {
                    img.dataset.fallbackTried = '1';
                    img.src = 'https://i.postimg.cc/633CMZN1/Retrato-profissional-com-blazer-azul.png';
                  }
                }}
                className="w-full h-auto block object-cover object-top"
              />
              <div className="absolute inset-0 film-grain opacity-30 pointer-events-none" />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="label-editorial text-[#B08D4C]">Corretor Responsável</p>
              <h2 className="mt-3 font-serif-editorial text-4xl sm:text-6xl text-[#14161A] leading-[0.98]">
                {config.nomeExibicao || config.nome}
              </h2>
            </div>

            <div className="py-6 border-y border-[#EFE7DA] space-y-2.5">
              {bioLines.map((line, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? 'font-serif-editorial text-2xl sm:text-3xl text-[#14161A]'
                      : 'text-sm sm:text-base text-[#8A8378]'
                  }
                >
                  {line}
                </p>
              ))}
            </div>

            {config.categoriasDestaque.length > 0 && (
              <div>
                <p className="label-editorial text-[#8A8378] mb-3">Frentes de Atuação</p>
                <p className="text-sm sm:text-base text-[#14161A] leading-relaxed">
                  {config.categoriasDestaque.join(' · ')}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href={getBrokerWhatsAppUrl(
                  config,
                  `Olá ${config.nome}, gostaria de conversar sobre imóveis em ${config.cidadeAtuacao}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] hover:bg-[#B08D4C] transition-colors rounded-full"
              >
                <Phone className="w-3.5 h-3.5" />
                WhatsApp {config.telefone}
              </a>
              <a
                href={config.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-8 py-3.5 border border-[#EFE7DA] bg-[#FFFDF9] text-xs uppercase tracking-[0.18em] text-[#14161A] hover:border-[#B08D4C] transition-colors rounded-full"
              >
                <Instagram className="w-3.5 h-3.5 text-[#B08D4C]" />
                {config.instagram}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section
        id="visita"
        className="py-24 sm:py-36 px-5 sm:px-8 lg:px-12 bg-[#FFFDF9] border-t border-[#EFE7DA]"
      >
        <div className="max-w-[1440px] mx-auto space-y-16">
          <div className="max-w-2xl">
            <p className="label-editorial text-[#B08D4C]">Atendimento Personalizado</p>
            <h2 className="mt-3 font-serif-editorial text-4xl sm:text-6xl text-[#14161A] leading-none">
              Visita <span className="italic text-[#B08D4C]">privada</span> em três passos
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12 border-t border-[#EFE7DA] pt-10">
            {[
              {
                num: '01',
                title: 'Escolha o imóvel',
                desc: 'Explore o portfólio publicado ou solicite apresentações reservadas alinhadas ao seu perfil.',
              },
              {
                num: '02',
                title: 'Fale com Ricardo',
                desc: `Contato direto pelo WhatsApp ${config.telefone} ou enviando seus dados no formulário abaixo.`,
              },
              {
                num: '03',
                title: 'Visita agendada com discrição',
                desc: 'Apresentação presencial acompanhada com total reserva e atenção aos detalhes do imóvel.',
              },
            ].map((step) => (
              <div key={step.num} className="space-y-4">
                <span className="font-serif-editorial text-5xl sm:text-6xl text-[#B08D4C] block tabular-nums">
                  {step.num}
                </span>
                <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[#14161A]">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-base text-[#8A8378] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          {/* Real Site Lead Capture Form (persists to /api/leads with Google attribution) */}
          <form
            onSubmit={handleLeadSubmit}
            className="bg-[#FAF7F1] border border-[#EFE7DA] rounded-2xl p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-5 items-end"
          >
            <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="label-editorial text-[#B08D4C]">Atendimento Direto</p>
                <h3 className="mt-2 font-serif-editorial text-3xl sm:text-4xl text-[#14161A]">
                  Solicite uma visita privada ou consultoria
                </h3>
              </div>
            </div>

            {submitError && (
              <div className="md:col-span-12 p-4 border border-[#B08D4C] bg-[#FFFDF9] rounded-xl text-sm text-[#14161A]">
                {submitError}
              </div>
            )}

            {submittedOk && (
              <div className="md:col-span-12 p-4 border border-[#B08D4C] bg-[#FFFDF9] rounded-xl text-sm text-[#14161A] flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#B08D4C] shrink-0" />
                Solicitação registrada com sucesso. {config.nome} entrará em contato em breve.
              </div>
            )}

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#8A8378] mb-1.5">
                Seu nome *
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Nome completo"
                className="w-full px-4 py-3 bg-[#FFFDF9] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-sm text-[#14161A] rounded-xl"
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#8A8378] mb-1.5">
                Telefone / WhatsApp *
              </label>
              <input
                type="tel"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="(27) 99999-9999"
                className="w-full px-4 py-3 bg-[#FFFDF9] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-sm text-[#14161A] rounded-xl"
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#8A8378] mb-1.5">
                E-mail
              </label>
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full px-4 py-3 bg-[#FFFDF9] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-sm text-[#14161A] rounded-xl"
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#8A8378] mb-1.5">
                Finalidade
              </label>
              <select
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full px-4 py-3 bg-[#FFFDF9] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-sm text-[#14161A] rounded-xl"
              >
                <option value="Aquisição de imóvel frente mar">Aquisição frente mar</option>
                <option value="Casa em condomínio de alto padrão">Casa em condomínio</option>
                <option value="Venda com gestão exclusiva">Venda com gestão exclusiva</option>
                <option value="Lançamento selecionado">Lançamento selecionado</option>
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#8A8378] mb-1.5">
                Região preferida
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-4 py-3 bg-[#FFFDF9] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-sm text-[#14161A] rounded-xl"
              >
                <option value="Praia da Costa">Praia da Costa</option>
                <option value="Praia de Itaparica">Praia de Itaparica</option>
                <option value="Orla de Vila Velha">Orla de Vila Velha</option>
                <option value="Outra região em Vila Velha">Outra região</option>
              </select>
            </div>

            <div className="md:col-span-4">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] hover:bg-[#B08D4C] transition-colors disabled:opacity-50 rounded-full inline-flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Enviando...' : 'Enviar solicitação'}
              </button>
            </div>

            <div className="md:col-span-12">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferência de metragem, número de suítes ou melhor horário para contato..."
                className="w-full px-4 py-3 bg-[#FFFDF9] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-sm text-[#14161A] rounded-xl"
              />
            </div>
          </form>
        </div>
      </section>

      <section className="py-24 sm:py-36 px-5 sm:px-8 lg:px-12 bg-gradient-to-b from-[#FAF7F1] to-[#EFE7DA]/70 border-t border-[#EFE7DA] text-center">
        <div className="max-w-3xl mx-auto">
          <p className="label-editorial text-[#B08D4C]">Atendimento Direto · {config.cidadeAtuacao}</p>
          <h2 className="mt-4 font-serif-editorial text-4xl sm:text-6xl lg:text-7xl text-[#14161A] leading-[0.98] [text-wrap:balance]">
            Agende uma conversa reservada com <span className="italic text-[#B08D4C]">{config.nome}</span>
          </h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href={getBrokerWhatsAppUrl(
                config,
                `Olá ${config.nome}, gostaria de agendar uma visita privada.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] hover:bg-[#B08D4C] transition-colors rounded-full"
            >
              WhatsApp {config.telefone}
            </a>
            <a
              href={config.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 border border-[#14161A]/25 bg-[#FFFDF9] text-xs uppercase tracking-[0.18em] text-[#14161A] hover:border-[#B08D4C] transition-colors rounded-full"
            >
              {config.instagram}
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-[#FAF7F1] border-t border-[#EFE7DA] py-12 px-5 sm:px-8 lg:px-12">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <BrandLogoMark size={48} className="shrink-0" />
            <div>
              <p className="font-serif-editorial text-2xl text-[#14161A]">{config.nome}</p>
              <p className="mt-0.5 text-xs uppercase tracking-[0.16em] text-[#8A8378]">
                {config.creci} · {config.cidadeAtuacao}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs uppercase tracking-[0.16em] text-[#8A8378]">
            <a
              href={getBrokerWhatsAppUrl(
                config,
                `Olá ${config.nome}, vim pelo site e gostaria de atendimento.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#14161A] transition-colors"
            >
              WhatsApp {config.telefone}
            </a>
            <a
              href={config.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#14161A] transition-colors"
            >
              {config.instagram}
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-4 py-2 rounded-full border border-[#EFE7DA] bg-[#FFFDF9] hover:border-[#B08D4C] hover:text-[#14161A] transition-colors"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Voltar ao topo"
              className="p-2.5 rounded-full border border-[#EFE7DA] bg-[#FFFDF9] hover:border-[#B08D4C] hover:text-[#14161A] transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
