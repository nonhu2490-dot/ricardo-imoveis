import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, MapPin, Phone, SendHorizontal, X } from 'lucide-react';
import type { BrokerConfig } from '../types';
import { buildWhatsAppLink } from '../lib/format';

const ASSISTANT_AVATAR = '/src/assets/images/virtual_assistant_portrait_1796650191355.jpg';
const ASSISTANT_NAME = 'Clara';

interface FloatingConciergeProps {
  config: BrokerConfig;
  imoveisCount: number;
  empreendimentosCount: number;
  onNavigateSection: (sectionId: string) => void;
}

interface ActionLink {
  label: string;
  href?: string;
  sectionId?: string;
  variant: 'instagram' | 'whatsapp' | 'neutral';
}

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  actions?: ActionLink[];
}

function OfficialInstagramIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect
        x="2.25"
        y="2.25"
        width="19.5"
        height="19.5"
        rx="5.5"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <circle cx="12" cy="12" r="4.35" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="17.35" cy="6.65" r="1.25" fill="currentColor" />
    </svg>
  );
}

function OfficialWhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16.01 3.2C8.94 3.2 3.2 8.93 3.2 16c0 2.26.6 4.46 1.72 6.4L3.1 28.8l6.58-1.72A12.75 12.75 0 0 0 16.01 28.8C23.07 28.8 28.8 23.07 28.8 16S23.07 3.2 16.01 3.2Zm0 23.42c-2.06 0-4.08-.56-5.84-1.62l-.42-.25-3.9 1.02 1.04-3.8-.27-.44a10.56 10.56 0 0 1-1.62-5.53c0-5.86 4.77-10.63 10.64-10.63 5.86 0 10.63 4.77 10.63 10.63 0 5.86-4.77 10.62-10.63 10.62Zm5.83-7.96c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.89-1.78-2.21-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.1-1.12 2.67s1.15 3.1 1.31 3.31c.16.21 2.26 3.45 5.47 4.83.76.33 1.36.53 1.82.68.77.24 1.47.21 2.02.13.62-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z" />
    </svg>
  );
}

const QUICK_PROMPTS = [
  'Regiões atendidas',
  'Imóveis disponíveis',
  'Agendar visita',
  'Redes sociais',
];

export const FloatingConcierge: React.FC<FloatingConciergeProps> = ({
  config,
  imoveisCount,
  empreendimentosCount,
  onNavigateSection,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Olá! Sou a ${ASSISTANT_NAME}, assistente de atendimento de ${config.nome}. Como posso ajudar? Posso responder dúvidas rápidas ou levar você diretamente às nossas redes sociais.`,
      actions: [
        {
          label: 'Instagram',
          href: config.instagramUrl,
          variant: 'instagram',
        },
        {
          label: 'WhatsApp',
          href: buildWhatsAppLink(
            config.whatsappNumero || '5527999884000',
            'Olá Ricardo Kretli, vim pelo site e gostaria de atendimento.'
          ),
          variant: 'whatsapp',
        },
      ],
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const whatsappHref = buildWhatsAppLink(
    config.whatsappNumero || '5527999884000',
    'Olá Ricardo Kretli, vim pelo site e gostaria de mais informações.'
  );

  const buildReply = (rawText: string): Omit<ChatMessage, 'id' | 'sender'> => {
    const q = rawText
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    if (q.includes('instagram') || q.includes('rede') || q.includes('social') || q.includes('seguir')) {
      return {
        text: `Acompanhe as novidades e bastidores no Instagram oficial ${config.instagram} ou fale direto pelo WhatsApp com ${config.nome}.`,
        actions: [
          { label: `Abrir ${config.instagram}`, href: config.instagramUrl, variant: 'instagram' },
          { label: 'Chamar no WhatsApp', href: whatsappHref, variant: 'whatsapp' },
        ],
      };
    }

    if (q.includes('whatsapp') || q.includes('zap') || q.includes('telefone') || q.includes('ligar') || q.includes('contato') || q.includes('falar')) {
      return {
        text: `Você pode falar diretamente com ${config.nome} (${config.creci}) pelo WhatsApp ${config.telefone} ou mensagem no Instagram.`,
        actions: [
          { label: `WhatsApp ${config.telefone}`, href: whatsappHref, variant: 'whatsapp' },
          { label: 'Instagram', href: config.instagramUrl, variant: 'instagram' },
        ],
      };
    }

    if (q.includes('regi') || q.includes('bairro') || q.includes('onde') || q.includes('costa') || q.includes('itaparica') || q.includes('vila velha') || q.includes('frente mar')) {
      return {
        text: `${config.nome} atua em ${config.cidadeAtuacao} com foco em imóveis de alto padrão, frente mar e casas em condomínio, especialmente na Praia da Costa e Praia de Itaparica.`,
        actions: [
          { label: 'Chamar no WhatsApp', href: whatsappHref, variant: 'whatsapp' },
          { label: 'Instagram', href: config.instagramUrl, variant: 'instagram' },
          { label: 'Ver bairros no site', sectionId: 'bairros', variant: 'neutral' },
        ],
      };
    }

    if (q.includes('imovel') || q.includes('imoveis') || q.includes('apartamento') || q.includes('casa') || q.includes('preco') || q.includes('valor') || q.includes('catalogo') || q.includes('disponivel') || q.includes('disponiveis')) {
      const total = imoveisCount + empreendimentosCount;
      const statusText =
        total > 0
          ? `No momento temos ${imoveisCount} ${imoveisCount === 1 ? 'imóvel' : 'imóveis'} e ${empreendimentosCount} ${empreendimentosCount === 1 ? 'empreendimento' : 'empreendimentos'} publicados aqui no portfólio.`
          : 'Nosso portfólio digital está em atualização no momento, mas você pode consultar oportunidades exclusivas diretamente pelo WhatsApp ou Instagram.';

      return {
        text: statusText,
        actions: [
          ...(total > 0 ? [{ label: 'Ver portfólio', sectionId: 'portfolio', variant: 'neutral' as const }] : []),
          { label: 'Consultar no WhatsApp', href: whatsappHref, variant: 'whatsapp' },
          { label: 'Instagram', href: config.instagramUrl, variant: 'instagram' },
        ],
      };
    }

    if (q.includes('visita') || q.includes('agend') || q.includes('vender') || q.includes('anunciar') || q.includes('exclusiv')) {
      return {
        text: `${config.nome} oferece gestão exclusiva na venda de imóveis e atendimento privativo para visitas. Escolha abaixo como prefere prosseguir:`,
        actions: [
          { label: 'Agendar pelo site', sectionId: 'visita', variant: 'neutral' },
          { label: 'WhatsApp direto', href: whatsappHref, variant: 'whatsapp' },
          { label: 'Instagram', href: config.instagramUrl, variant: 'instagram' },
        ],
      };
    }

    if (q.includes('creci') || q.includes('quem') || q.includes('ricardo')) {
      return {
        text: `${config.nome} é corretor de imóveis de alto padrão em ${config.cidadeAtuacao}, registrado sob o ${config.creci}.`,
        actions: [
          { label: 'Instagram', href: config.instagramUrl, variant: 'instagram' },
          { label: 'WhatsApp', href: whatsappHref, variant: 'whatsapp' },
        ],
      };
    }

    if (q.includes('oi') || q.includes('ola') || q.includes('bom dia') || q.includes('boa tarde') || q.includes('boa noite') || q.includes('tudo bem')) {
      return {
        text: `Olá! Tudo ótimo por aqui. Posso ajudar com informações sobre Praia da Costa, Praia de Itaparica, frente mar, visitas ou conectar você ao Instagram e WhatsApp do ${config.nome}.`,
        actions: [
          { label: 'WhatsApp', href: whatsappHref, variant: 'whatsapp' },
          { label: 'Instagram', href: config.instagramUrl, variant: 'instagram' },
        ],
      };
    }

    return {
      text: `Para atender você com precisão sobre imóveis em ${config.cidadeAtuacao}, valores e agenda privativa, fale direto pelos nossos canais oficiais abaixo:`,
      actions: [
        { label: 'WhatsApp', href: whatsappHref, variant: 'whatsapp' },
        { label: `Instagram ${config.instagram}`, href: config.instagramUrl, variant: 'instagram' },
        { label: 'Solicitar visita', sectionId: 'visita', variant: 'neutral' },
      ],
    };
  };

  const sendQuestion = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const reply = buildReply(trimmed);
    const assistantMsg: ChatMessage = {
      id: `a_${Date.now() + 1}`,
      sender: 'assistant',
      ...reply,
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const handleActionClick = (action: ActionLink) => {
    if (action.sectionId) {
      setOpen(false);
      onNavigateSection(action.sectionId);
    }
  };

  return (
    <>
      {/* Bottom-Left: Unobtrusive Humanized Virtual Assistant */}
      <div className="fixed left-4 sm:left-6 bottom-4 sm:bottom-6 z-40 flex flex-col items-start gap-2.5">
        {open && (
          <div
            role="dialog"
            aria-label={`Assistente virtual ${ASSISTANT_NAME}`}
            className="w-[calc(100vw-2rem)] max-w-[360px] bg-[#FFFDF9] border border-[#EFE7DA] rounded-3xl shadow-[0_24px_60px_rgba(20,22,26,0.16)] overflow-hidden"
          >
            {/* Assistant Header */}
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 bg-[#FAF7F1] border-b border-[#EFE7DA]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#B08D4C]/45 shrink-0 bg-[#EFE7DA]">
                  <img
                    src={ASSISTANT_AVATAR}
                    alt={`${ASSISTANT_NAME} — Assistente Virtual`}
                    className="w-full h-full object-cover object-top"
                    referrerPolicy="no-referrer"
                  />
                  <span
                    className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#FAF7F1]"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-base text-[#14161A] leading-tight truncate">
                    {ASSISTANT_NAME} · Atendimento
                  </p>
                  <p className="text-[11px] text-[#8A8378] truncate">
                    {config.nome} · {config.creci}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fechar assistente"
                className="w-8 h-8 rounded-full border border-[#EFE7DA] bg-[#FFFDF9] flex items-center justify-center text-[#52565E] hover:text-[#14161A] hover:border-[#B08D4C] transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Thread */}
            <div
              ref={scrollRef}
              className="max-h-[250px] overflow-y-auto px-4 py-3.5 space-y-3 bg-[#FAF7F1]/55"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#14161A] text-[#FAF7F1] rounded-br-sm'
                        : 'bg-[#FFFDF9] border border-[#EFE7DA] text-[#14161A] rounded-bl-sm shadow-xs'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.sender === 'assistant' && msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {msg.actions.map((action, idx) =>
                        action.href ? (
                          <a
                            key={`${msg.id}_act_${idx}`}
                            href={action.href}
                            target={action.href.startsWith('http') ? '_blank' : undefined}
                            rel={action.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium transition-transform hover:scale-[1.02] ${
                              action.variant === 'whatsapp'
                                ? 'bg-[#25D366] text-white'
                                : action.variant === 'instagram'
                                ? 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white'
                                : 'bg-[#FFFDF9] border border-[#EFE7DA] text-[#14161A] hover:border-[#B08D4C]'
                            }`}
                          >
                            {action.variant === 'whatsapp' && <OfficialWhatsAppIcon className="w-3.5 h-3.5" />}
                            {action.variant === 'instagram' && <OfficialInstagramIcon className="w-3.5 h-3.5" />}
                            {action.variant === 'neutral' && <Phone className="w-3 h-3 text-[#B08D4C]" />}
                            <span>{action.label}</span>
                            <ArrowUpRight className="w-3 h-3 opacity-80" />
                          </a>
                        ) : (
                          <button
                            key={`${msg.id}_act_${idx}`}
                            type="button"
                            onClick={() => handleActionClick(action)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium bg-[#FFFDF9] border border-[#EFE7DA] text-[#14161A] hover:border-[#B08D4C] transition-colors"
                          >
                            <MapPin className="w-3 h-3 text-[#B08D4C]" />
                            <span>{action.label}</span>
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Quick Suggestion Chips */}
            <div className="px-3.5 pt-2.5 pb-1.5 border-t border-[#EFE7DA] bg-[#FFFDF9] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendQuestion(prompt)}
                  className="shrink-0 px-3 py-1 rounded-full bg-[#FAF7F1] border border-[#EFE7DA] text-[11px] text-[#52565E] hover:text-[#14161A] hover:border-[#B08D4C] transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-[#FFFDF9]"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Pergunte algo simples..."
                aria-label="Escreva sua dúvida"
                className="flex-1 min-w-0 px-3.5 py-2 rounded-full bg-[#FAF7F1] border border-[#EFE7DA] text-xs text-[#14161A] placeholder:text-[#8A8378] focus:outline-none focus:border-[#B08D4C]"
              />
              <button
                type="submit"
                aria-label="Enviar mensagem"
                className="w-9 h-9 rounded-full bg-[#14161A] text-[#FAF7F1] flex items-center justify-center hover:bg-[#B08D4C] transition-colors shrink-0"
              >
                <SendHorizontal className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Compact Rounded Launcher Button */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? `Fechar assistente ${ASSISTANT_NAME}` : `Conversar com ${ASSISTANT_NAME}`}
          className="group inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full bg-[#FFFDF9]/95 backdrop-blur-md border border-[#EFE7DA] shadow-[0_10px_28px_rgba(20,22,26,0.12)] hover:border-[#B08D4C] transition-all duration-300"
        >
          <span className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-[#B08D4C]/45 shrink-0 bg-[#EFE7DA]">
            <img
              src={ASSISTANT_AVATAR}
              alt={ASSISTANT_NAME}
              className="w-full h-full object-cover object-top"
              referrerPolicy="no-referrer"
            />
            <span
              className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#FFFDF9]"
              aria-hidden="true"
            />
          </span>
          <span className="text-left leading-tight">
            <span className="block text-xs font-semibold text-[#14161A]">{ASSISTANT_NAME}</span>
            <span className="block text-[10px] text-[#8A8378]">Assistente</span>
          </span>
        </button>
      </div>

      {/* Bottom-Right: Official Instagram & WhatsApp Floating Buttons */}
      <div
        aria-label="Redes sociais e atendimento direto"
        className="fixed right-4 sm:right-6 bottom-4 sm:bottom-6 z-40 flex flex-col items-end gap-2.5 sm:gap-3"
      >
        <a
          href={config.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram oficial Ricardo Kretli"
          title={`Instagram ${config.instagram}`}
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shadow-[0_10px_26px_rgba(221,42,123,0.32)] hover:scale-105 active:scale-95 transition-transform duration-300"
        >
          <OfficialInstagramIcon className="w-5 h-5 sm:w-5.5 sm:h-5.5" />
        </a>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp oficial Ricardo Kretli"
          title={`WhatsApp ${config.telefone}`}
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-[0_10px_26px_rgba(37,211,102,0.34)] hover:scale-105 active:scale-95 transition-transform duration-300"
        >
          <OfficialWhatsAppIcon className="w-6 h-6 sm:w-6.5 sm:h-6.5" />
        </a>
      </div>
    </>
  );
};
