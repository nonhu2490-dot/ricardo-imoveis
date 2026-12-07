import type { BrokerConfig } from '../types';

export function formatBRL(value: number | null | undefined, sobConsulta?: boolean): string {
  if (sobConsulta || value === null || value === undefined || value <= 0) {
    return 'Sob consulta';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatArea(m2: number | null | undefined): string {
  if (!m2 || m2 <= 0) return '—';
  return `${new Intl.NumberFormat('pt-BR').format(m2)} m²`;
}

export function normalizeWhatsAppDigits(phoneDigits: string): string {
  const digits = (phoneDigits || '').replace(/\D/g, '');
  if (!digits) return '5527999884000';
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

export function buildWhatsAppLink(phoneDigits: string, message?: string): string {
  const clean = normalizeWhatsAppDigits(phoneDigits);
  if (message && message.trim().length > 0) {
    return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
  }
  return `https://wa.me/${clean}`;
}

export function getBrokerWhatsAppUrl(config: BrokerConfig, message?: string): string {
  return buildWhatsAppLink(config.whatsappNumero || config.telefone || '5527999884000', message);
}

export function isReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
