export interface BrokerConfig {
  nome: string;
  nomeExibicao: string;
  instagram: string;
  instagramUrl: string;
  cidadeAtuacao: string;
  creci: string;
  telefone: string;
  telefoneLink: string;
  whatsappConfirmado: boolean;
  whatsappNumero: string;
  biografia: string;
  categoriasDestaque: string[];
  fotoCorretorUrl: string;
  videoEntradaDesktopUrl: string;
  videoEntradaMobileUrl: string;
  capaEntradaUrl: string;
  googleAnalyticsId?: string;
  googleAdsId?: string;
  googleAdsConversionLabel?: string;
  googleTagManagerId?: string;
}

export interface PropertyItem {
  id: string;
  titulo: string;
  descricao: string;
  preco: number | null;
  sobConsulta: boolean;
  finalidade: 'venda' | 'aluguel';
  tipo: string;
  bairro: string;
  cidade: string;
  quartos: number;
  suites: number;
  banheiros: number;
  vagas: number;
  areaM2: number;
  codigo: string;
  diferenciais: string[];
  destaque: boolean;
  status: 'publicado' | 'oculto';
  ordem: number;
  fotos: string[];
  capaUrl: string;
  videoUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface TypologyItem {
  id: string;
  nome: string;
  quartos: number;
  suites: number;
  areaM2: number;
  precoAPartir: number | null;
  sobConsulta: boolean;
}

export interface DevelopmentItem {
  id: string;
  nome: string;
  construtora: string;
  bairro: string;
  cidade: string;
  statusObra: 'lançamento' | 'em obras' | 'pronto';
  entregaPrevista: string;
  descricao: string;
  diferenciais: string[];
  destaque: boolean;
  status: 'publicado' | 'oculto';
  ordem: number;
  fotos: string[];
  capaUrl: string;
  videoUrl: string;
  tipologias: TypologyItem[];
  createdAt: string;
  updatedAt: string;
}

export type LeadStatus =
  | 'novo'
  | 'em_atendimento'
  | 'visita_agendada'
  | 'convertido'
  | 'arquivado';

export type LeadOrigin =
  | 'Google Ads'
  | 'Google Orgânico'
  | 'Site Direto'
  | 'Instagram'
  | 'Outro';

export interface LeadItem {
  id: string;
  nome: string;
  telefone: string;
  email: string;
  interesse: string;
  bairro: string;
  imovelId?: string;
  imovelTitulo?: string;
  mensagem: string;
  origem: LeadOrigin;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  gclid: string;
  referrer: string;
  landingPage: string;
  status: LeadStatus;
  notas: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsData {
  totalViews: number;
  propertyViews: Record<string, number>;
  developmentViews: Record<string, number>;
  dailyViews: Record<string, number>;
  sourceViews: Record<string, number>;
}

export const INITIAL_ANALYTICS: AnalyticsData = {
  totalViews: 0,
  propertyViews: {},
  developmentViews: {},
  dailyViews: {},
  sourceViews: {},
};

export const INITIAL_CONFIG: BrokerConfig = {
  nome: 'Ricardo Kretli',
  nomeExibicao: 'Ricardo Kretli | Corretor de Imóveis Vila Velha - ES',
  instagram: '@ricardokretliimoveis',
  instagramUrl: 'https://www.instagram.com/ricardokretliimoveis/',
  cidadeAtuacao: 'Vila Velha - ES',
  creci: 'CRECI-ES 14.038',
  telefone: '(27) 99988-4000',
  telefoneLink: 'https://wa.me/5527999884000',
  whatsappConfirmado: true,
  whatsappNumero: '5527999884000',
  biografia:
    'Imóveis de Alto Padrão | Frente Mar | ES\nGestão exclusiva na venda de imóveis⭐\nCRECI-ES 14.038\n(27)99988-4000',
  categoriasDestaque: [
    'Casa condomínio',
    'Frente mar',
    'PRAIA DA COSTA',
    'P. DE ITAPARICA',
  ],
  fotoCorretorUrl: '/images/ricardo-kretli.png',
  videoEntradaDesktopUrl: '',
  videoEntradaMobileUrl: '',
  capaEntradaUrl: '',
  googleAnalyticsId: '',
  googleAdsId: '',
  googleAdsConversionLabel: '',
  googleTagManagerId: '',
};
