import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { AnalyticsData, BrokerConfig, DevelopmentItem, LeadItem, PropertyItem } from '../types';
import { INITIAL_ANALYTICS } from '../types';
import { adminLogin, fetchAdminAll, uploadMediaFile } from '../lib/api';
import { formatArea, formatBRL } from '../lib/format';
import { AdminPropertyForm } from './AdminPropertyForm';
import { AdminDevelopmentForm } from './AdminDevelopmentForm';
import { AdminLeadsTab } from './AdminLeadsTab';
import { AdminReportsTab } from './AdminReportsTab';
import { BrandLogoMark } from './BrandLogo';

interface AdminPanelProps {
  onClose: () => void;
  onDataChanged: () => Promise<void>;
}

type AdminTab = 'imoveis' | 'empreendimentos' | 'leads' | 'relatorios' | 'configuracoes';

export function AdminPanel({ onClose, onDataChanged }: AdminPanelProps) {
  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<AdminTab>('imoveis');
  const [imoveis, setImoveis] = useState<PropertyItem[]>([]);
  const [empreendimentos, setEmpreendimentos] = useState<DevelopmentItem[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData>(INITIAL_ANALYTICS);
  const [config, setConfig] = useState<BrokerConfig | null>(null);
  const [storageMode, setStorageMode] = useState('');

  // Filters & active form state
  const [propSearch, setPropSearch] = useState('');
  const [propStatusFilter, setPropStatusFilter] = useState<'todos' | 'publicado' | 'oculto'>('todos');
  const [editingProperty, setEditingProperty] = useState<PropertyItem | null | 'new'>(null);

  const [devSearch, setDevSearch] = useState('');
  const [devStatusFilter, setDevStatusFilter] = useState<'todos' | 'publicado' | 'oculto'>('todos');
  const [editingDev, setEditingDev] = useState<DevelopmentItem | null | 'new'>(null);

  const [cfgSaving, setCfgSaving] = useState(false);
  const [cfgSavedMsg, setCfgSavedMsg] = useState('');
  const [uploadingField, setUploadingField] = useState('');
  const [actionError, setActionError] = useState('');

  const refreshAdmin = async (activeToken: string) => {
    const data = await fetchAdminAll(activeToken);
    setImoveis(data.imoveis);
    setEmpreendimentos(data.empreendimentos);
    setLeads(data.leads);
    setAnalytics(data.analytics);
    setConfig(data.config);
    setStorageMode(data.storageMode);
  };

  useEffect(() => {
    try {
      const savedToken = window.sessionStorage.getItem('rk_admin_token');
      if (savedToken) {
        setAuthLoading(true);
        refreshAdmin(savedToken)
          .then(() => setToken(savedToken))
          .catch(() => {
            window.sessionStorage.removeItem('rk_admin_token');
          })
          .finally(() => setAuthLoading(false));
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await adminLogin(email, password);
      if (!res.ok || !res.token) {
        setAuthError(res.error || 'E-mail ou senha inválidos.');
        return;
      }
      await refreshAdmin(res.token);
      try {
        window.sessionStorage.setItem('rk_admin_token', res.token);
      } catch {
        // Ignore storage write errors
      }
      setToken(res.token);
      setPassword('');
    } catch (err: any) {
      setAuthError(err?.message || 'Não foi possível acessar o painel.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem('rk_admin_token');
    } catch {
      // Ignore storage errors
    }
    setToken('');
    setEditingProperty(null);
    setEditingDev(null);
  };

  // Property Actions
  const handleTogglePropertyStatus = async (item: PropertyItem) => {
    setActionError('');
    const nextStatus = item.status === 'publicado' ? 'oculto' : 'publicado';
    const res = await fetch('/api/imoveis', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...item, status: nextStatus }),
    });
    if (!res.ok) {
      setActionError('Erro ao atualizar status.');
      return;
    }
    await refreshAdmin(token);
    await onDataChanged();
  };

  const handleDuplicateProperty = async (item: PropertyItem) => {
    setActionError('');
    const copy = {
      ...item,
      id: undefined,
      titulo: `${item.titulo} (Cópia)`,
      status: 'oculto' as const,
      ordem: imoveis.length,
    };
    const res = await fetch('/api/imoveis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(copy),
    });
    if (!res.ok) {
      setActionError('Erro ao duplicar imóvel.');
      return;
    }
    await refreshAdmin(token);
    await onDataChanged();
  };

  const handleDeleteProperty = async (item: PropertyItem) => {
    if (!window.confirm(`Remover definitivamente "${item.titulo}" e suas mídias?`)) return;
    setActionError('');
    const res = await fetch(`/api/imoveis?id=${encodeURIComponent(item.id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setActionError('Erro ao remover imóvel.');
      return;
    }
    await refreshAdmin(token);
    await onDataChanged();
  };

  const handleReorderProperty = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= imoveis.length) return;
    const next = [...imoveis];
    [next[idx], next[target]] = [next[target], next[idx]];
    const reorderIds = next.map((i) => i.id);
    await fetch('/api/imoveis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ reorderIds }),
    });
    await refreshAdmin(token);
    await onDataChanged();
  };

  // Development Actions
  const handleToggleDevStatus = async (item: DevelopmentItem) => {
    const nextStatus = item.status === 'publicado' ? 'oculto' : 'publicado';
    await fetch('/api/empreendimentos', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...item, status: nextStatus }),
    });
    await refreshAdmin(token);
    await onDataChanged();
  };

  const handleDuplicateDev = async (item: DevelopmentItem) => {
    await fetch('/api/empreendimentos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        ...item,
        id: undefined,
        nome: `${item.nome} (Cópia)`,
        status: 'oculto',
        ordem: empreendimentos.length,
      }),
    });
    await refreshAdmin(token);
    await onDataChanged();
  };

  const handleDeleteDev = async (item: DevelopmentItem) => {
    if (!window.confirm(`Remover definitivamente "${item.nome}"?`)) return;
    await fetch(`/api/empreendimentos?id=${encodeURIComponent(item.id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await refreshAdmin(token);
    await onDataChanged();
  };

  const handleReorderDev = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= empreendimentos.length) return;
    const next = [...empreendimentos];
    [next[idx], next[target]] = [next[target], next[idx]];
    await fetch('/api/empreendimentos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ reorderIds: next.map((i) => i.id) }),
    });
    await refreshAdmin(token);
    await onDataChanged();
  };

  // Config Actions
  const handleConfigMediaUpload = async (
    field: 'fotoCorretorUrl' | 'videoEntradaDesktopUrl' | 'videoEntradaMobileUrl' | 'capaEntradaUrl',
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !config) return;
    setUploadingField(field);
    setActionError('');
    try {
      const url = await uploadMediaFile(file, token);
      setConfig({ ...config, [field]: url });
    } catch (err: any) {
      setActionError(err?.message || 'Erro no envio de mídia');
    } finally {
      setUploadingField('');
      e.target.value = '';
    }
  };

  const handleSaveConfig = async (e: FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setCfgSaving(true);
    setCfgSavedMsg('');
    setActionError('');
    try {
      const res = await fetch('/api/configuracao', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(config),
      });
      if (!res.ok) throw new Error('Erro ao salvar configurações');
      const saved = await res.json();
      setConfig(saved);
      setCfgSavedMsg('Configurações salvas e refletidas no site.');
      await onDataChanged();
    } catch (err: any) {
      setActionError(err?.message || 'Erro ao salvar');
    } finally {
      setCfgSaving(false);
    }
  };

  const filteredProps = imoveis.filter((p) => {
    if (propStatusFilter !== 'todos' && p.status !== propStatusFilter) return false;
    if (!propSearch.trim()) return true;
    const t = propSearch.toLowerCase();
    return `${p.titulo} ${p.bairro} ${p.codigo}`.toLowerCase().includes(t);
  });

  const filteredDevs = empreendimentos.filter((d) => {
    if (devStatusFilter !== 'todos' && d.status !== devStatusFilter) return false;
    if (!devSearch.trim()) return true;
    const t = devSearch.toLowerCase();
    return `${d.nome} ${d.bairro} ${d.construtora}`.toLowerCase().includes(t);
  });

  const inputClass =
    'w-full px-3.5 py-2.5 bg-[#FFFDF9] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-sm text-[#14161A] rounded-xl';
  const labelClass = 'block text-xs uppercase tracking-[0.14em] text-[#8A8378] mb-1.5';

  if (!token) {
    return (
      <div className="fixed inset-0 z-[85] bg-[#FAF7F1] overflow-y-auto flex flex-col">
        <div className="px-5 sm:px-8 h-20 flex items-center justify-between border-b border-[#EFE7DA]">
          <div className="inline-flex items-center gap-3">
            <BrandLogoMark size={34} />
            <span className="font-serif-editorial text-2xl text-[#14161A]">
              Ricardo Kretli · Gestão
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-5 py-2 border border-[#EFE7DA] text-xs uppercase tracking-[0.16em] text-[#14161A] hover:border-[#B08D4C] rounded-full"
          >
            <X className="w-4 h-4" />
            Voltar ao site
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center p-5">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-md bg-[#FFFDF9] border border-[#EFE7DA] rounded-2xl p-8 sm:p-10 space-y-6"
          >
            <div className="flex items-center gap-4">
              <BrandLogoMark size={48} />
              <div>
                <p className="label-editorial text-[#B08D4C]">Acesso Restrito</p>
                <h1 className="mt-1 font-serif-editorial text-4xl text-[#14161A]">
                  Painel Admin
                </h1>
              </div>
            </div>

            {authError && (
              <div className="p-3.5 border border-[#B08D4C] bg-[#FAF7F1] text-xs text-[#14161A]">
                {authError}
              </div>
            )}

            <div>
              <label className={labelClass} htmlFor="admin-email">
                E-mail
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@x.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-pass">
                Senha
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] hover:bg-[#B08D4C] transition-colors disabled:opacity-50 rounded-full"
            >
              {authLoading ? 'Verificando...' : 'Entrar no painel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[85] bg-[#FAF7F1] overflow-y-auto">
      <header className="sticky top-0 z-20 bg-[#FAF7F1]/95 backdrop-blur-md border-b border-[#EFE7DA] px-5 sm:px-8 lg:px-12 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <BrandLogoMark size={38} />
          <div>
            <p className="label-editorial text-[#B08D4C]">
              Painel Administrativo ·{' '}
              {storageMode === 'vercel-blob'
                ? 'Vercel Blob'
                : storageMode === 'vercel-temp'
                  ? 'Vercel (Conecte BLOB_READ_WRITE_TOKEN)'
                  : 'Banco Local JSON'}
            </p>
            <h1 className="font-serif-editorial text-2xl sm:text-3xl text-[#14161A]">
              {config?.nome || 'Ricardo Kretli'}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#EFE7DA] bg-[#FFFDF9] text-xs uppercase tracking-[0.16em] text-[#8A8378] hover:text-[#14161A] rounded-full"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.16em] hover:bg-[#B08D4C] transition-colors rounded-full"
          >
            <X className="w-4 h-4" />
            Ver site
          </button>
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-8 sm:py-12 space-y-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#EFE7DA] pb-4">
          {[
            { id: 'imoveis', label: `Imóveis (${imoveis.length})` },
            { id: 'empreendimentos', label: `Empreendimentos (${empreendimentos.length})` },
            { id: 'leads', label: `Captação Google & Leads (${leads.length})` },
            { id: 'relatorios', label: 'Relatórios' },
            { id: 'configuracoes', label: 'Configurações do Site' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id as AdminTab);
                setEditingProperty(null);
                setEditingDev(null);
                setActionError('');
              }}
              className={`px-5 py-2.5 text-xs uppercase tracking-[0.16em] rounded-full transition-colors ${
                tab === item.id
                  ? 'bg-[#14161A] text-[#FAF7F1]'
                  : 'bg-[#FFFDF9] border border-[#EFE7DA] text-[#8A8378] hover:text-[#14161A]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {actionError && (
          <div className="p-4 border border-[#B08D4C] bg-[#FFFDF9] text-sm text-[#14161A]">
            {actionError}
          </div>
        )}

        {/* TAB 1: IMÓVEIS */}
        {tab === 'imoveis' && (
          <>
            {editingProperty !== null ? (
              <AdminPropertyForm
                initial={editingProperty === 'new' ? null : editingProperty}
                defaultOrder={imoveis.length}
                token={token}
                onCancel={() => setEditingProperty(null)}
                onSaved={async () => {
                  setEditingProperty(null);
                  await refreshAdmin(token);
                  await onDataChanged();
                }}
              />
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="w-4 h-4 text-[#8A8378] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={propSearch}
                        onChange={(e) => setPropSearch(e.target.value)}
                        placeholder="Buscar imóvel..."
                        className="w-full pl-10 pr-4 py-2.5 bg-[#FFFDF9] border border-[#EFE7DA] text-sm text-[#14161A] rounded-xl"
                      />
                    </div>
                    <select
                      value={propStatusFilter}
                      onChange={(e) => setPropStatusFilter(e.target.value as any)}
                      className="px-3.5 py-2.5 bg-[#FFFDF9] border border-[#EFE7DA] text-xs uppercase tracking-[0.14em] text-[#14161A] rounded-xl"
                    >
                      <option value="todos">Todos</option>
                      <option value="publicado">Publicados</option>
                      <option value="oculto">Ocultos</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEditingProperty('new')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] hover:bg-[#B08D4C] transition-colors rounded-full"
                  >
                    <Plus className="w-4 h-4" />
                    Novo imóvel
                  </button>
                </div>

                {filteredProps.length === 0 ? (
                  <div className="py-16 px-6 bg-[#FFFDF9] border border-[#EFE7DA] text-center space-y-4">
                    <p className="font-serif-editorial text-3xl text-[#14161A]">
                      Nenhum imóvel cadastrado
                    </p>
                    <p className="text-sm text-[#8A8378]">
                      O catálogo nasce vazio. Clique em "Novo imóvel" para publicar o primeiro registro com fotos e vídeo.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredProps.map((item, idx) => (
                      <div
                        key={item.id}
                        className="bg-[#FFFDF9] border border-[#EFE7DA] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-20 h-20 shrink-0 bg-[#EFE7DA] overflow-hidden rounded-xl">
                            {(item.capaUrl || item.fotos[0]) && (
                              <img
                                src={item.capaUrl || item.fotos[0]}
                                alt={item.titulo}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
                              {item.status === 'publicado' ? 'Publicado' : 'Oculto'}
                              {item.destaque ? ' · Destaque' : ''}
                              {item.bairro ? ` · ${item.bairro}` : ''}
                              {item.codigo ? ` · ${item.codigo}` : ''}
                            </p>
                            <h3 className="font-serif-editorial text-2xl text-[#14161A] truncate">
                              {item.titulo}
                            </h3>
                            <p className="text-sm text-[#B08D4C] tabular-nums">
                              {formatBRL(item.preco, item.sobConsulta)}
                              {item.areaM2 > 0 ? ` · ${formatArea(item.areaM2)}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleReorderProperty(idx, -1)}
                            disabled={idx === 0}
                            title="Subir na ordem"
                            className="p-2 border border-[#EFE7DA] text-[#8A8378] hover:text-[#14161A] disabled:opacity-30"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReorderProperty(idx, 1)}
                            disabled={idx === filteredProps.length - 1}
                            title="Descer na ordem"
                            className="p-2 border border-[#EFE7DA] text-[#8A8378] hover:text-[#14161A] disabled:opacity-30"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTogglePropertyStatus(item)}
                            title={item.status === 'publicado' ? 'Ocultar do site' : 'Publicar no site'}
                            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#EFE7DA] text-xs uppercase tracking-[0.12em] text-[#14161A] hover:border-[#B08D4C]"
                          >
                            {item.status === 'publicado' ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                Ocultar
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                Publicar
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicateProperty(item)}
                            title="Duplicar"
                            className="p-2 border border-[#EFE7DA] text-[#8A8378] hover:text-[#14161A]"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingProperty(item)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#14161A] text-xs uppercase tracking-[0.12em] text-[#14161A] hover:bg-[#14161A] hover:text-[#FAF7F1]"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProperty(item)}
                            title="Remover"
                            className="p-2 border border-[#EFE7DA] text-[#8A8378] hover:text-[#14161A] hover:border-[#14161A]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* TAB 2: EMPREENDIMENTOS */}
        {tab === 'empreendimentos' && (
          <>
            {editingDev !== null ? (
              <AdminDevelopmentForm
                initial={editingDev === 'new' ? null : editingDev}
                defaultOrder={empreendimentos.length}
                token={token}
                onCancel={() => setEditingDev(null)}
                onSaved={async () => {
                  setEditingDev(null);
                  await refreshAdmin(token);
                  await onDataChanged();
                }}
              />
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="w-4 h-4 text-[#8A8378] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={devSearch}
                        onChange={(e) => setDevSearch(e.target.value)}
                        placeholder="Buscar empreendimento..."
                        className="w-full pl-10 pr-4 py-2.5 bg-[#FFFDF9] border border-[#EFE7DA] text-sm text-[#14161A] rounded-xl"
                      />
                    </div>
                    <select
                      value={devStatusFilter}
                      onChange={(e) => setDevStatusFilter(e.target.value as any)}
                      className="px-3.5 py-2.5 bg-[#FFFDF9] border border-[#EFE7DA] text-xs uppercase tracking-[0.14em] text-[#14161A] rounded-xl"
                    >
                      <option value="todos">Todos</option>
                      <option value="publicado">Publicados</option>
                      <option value="oculto">Ocultos</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEditingDev('new')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] hover:bg-[#B08D4C] transition-colors rounded-full"
                  >
                    <Plus className="w-4 h-4" />
                    Novo empreendimento
                  </button>
                </div>

                {filteredDevs.length === 0 ? (
                  <div className="py-16 px-6 bg-[#FFFDF9] border border-[#EFE7DA] text-center space-y-4">
                    <p className="font-serif-editorial text-3xl text-[#14161A]">
                      Nenhum empreendimento cadastrado
                    </p>
                    <p className="text-sm text-[#8A8378]">
                      Adicione empreendimentos com tipologias repetíveis, fotos e vídeo pelo botão acima.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredDevs.map((item, idx) => (
                      <div
                        key={item.id}
                        className="bg-[#FFFDF9] border border-[#EFE7DA] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-20 h-20 shrink-0 bg-[#EFE7DA] overflow-hidden rounded-xl">
                            {(item.capaUrl || item.fotos[0]) && (
                              <img
                                src={item.capaUrl || item.fotos[0]}
                                alt={item.nome}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
                              {item.status === 'publicado' ? 'Publicado' : 'Oculto'} · {item.statusObra}
                              {item.bairro ? ` · ${item.bairro}` : ''}
                            </p>
                            <h3 className="font-serif-editorial text-2xl text-[#14161A] truncate">
                              {item.nome}
                            </h3>
                            <p className="text-xs text-[#8A8378]">
                              {item.tipologias.length} tipologias
                              {item.entregaPrevista ? ` · Entrega ${item.entregaPrevista}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button type="button" onClick={() => handleReorderDev(idx, -1)} disabled={idx === 0} className="p-2 border border-[#EFE7DA] text-[#8A8378] disabled:opacity-30">
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={() => handleReorderDev(idx, 1)} disabled={idx === filteredDevs.length - 1} className="p-2 border border-[#EFE7DA] text-[#8A8378] disabled:opacity-30">
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleDevStatus(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#EFE7DA] text-xs uppercase tracking-[0.12em] text-[#14161A]"
                          >
                            {item.status === 'publicado' ? 'Ocultar' : 'Publicar'}
                          </button>
                          <button type="button" onClick={() => handleDuplicateDev(item)} className="p-2 border border-[#EFE7DA] text-[#8A8378]">
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingDev(item)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#14161A] text-xs uppercase tracking-[0.12em] text-[#14161A] hover:bg-[#14161A] hover:text-[#FAF7F1]"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Editar
                          </button>
                          <button type="button" onClick={() => handleDeleteDev(item)} className="p-2 border border-[#EFE7DA] text-[#8A8378] hover:text-[#14161A]">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* TAB 3: CAPTAÇÃO GOOGLE & LEADS */}
        {tab === 'leads' && config && (
          <AdminLeadsTab
            leads={leads}
            config={config}
            token={token}
            onRefresh={() => refreshAdmin(token)}
            onConfigUpdated={(updated) => {
              setConfig(updated);
              onDataChanged();
            }}
          />
        )}

        {/* TAB 4: RELATÓRIOS COMPLETOS */}
        {tab === 'relatorios' && (
          <AdminReportsTab
            imoveis={imoveis}
            empreendimentos={empreendimentos}
            leads={leads}
            analytics={analytics}
          />
        )}

        {/* TAB 5: CONFIGURAÇÕES */}
        {tab === 'configuracoes' && config && (
          <form onSubmit={handleSaveConfig} className="bg-[#FFFDF9] border border-[#EFE7DA] p-5 sm:p-8 space-y-8">
            <div className="border-b border-[#EFE7DA] pb-5">
              <h2 className="font-serif-editorial text-3xl text-[#14161A]">
                Configurações do corretor e entrada do site
              </h2>
              <p className="mt-1 text-xs text-[#8A8378]">
                Ao enviar os vídeos de entrada, a primeira tela passa automaticamente para o modo cinematográfico.
              </p>
            </div>

            {cfgSavedMsg && (
              <div className="p-4 border border-[#B08D4C] bg-[#FAF7F1] text-sm text-[#14161A]">
                {cfgSavedMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="md:col-span-4">
                <label className={labelClass}>Nome</label>
                <input
                  type="text"
                  value={config.nome}
                  onChange={(e) => setConfig({ ...config, nome: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="md:col-span-8">
                <label className={labelClass}>Nome de exibição</label>
                <input
                  type="text"
                  value={config.nomeExibicao}
                  onChange={(e) => setConfig({ ...config, nomeExibicao: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-4">
                <label className={labelClass}>CRECI</label>
                <input
                  type="text"
                  value={config.creci}
                  onChange={(e) => setConfig({ ...config, creci: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="md:col-span-4">
                <label className={labelClass}>Cidade de atuação</label>
                <input
                  type="text"
                  value={config.cidadeAtuacao}
                  onChange={(e) => setConfig({ ...config, cidadeAtuacao: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="md:col-span-4">
                <label className={labelClass}>Telefone público</label>
                <input
                  type="text"
                  value={config.telefone}
                  onChange={(e) => {
                    const tel = e.target.value;
                    const digits = tel.replace(/\D/g, '');
                    const normalized =
                      digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;
                    setConfig({
                      ...config,
                      telefone: tel,
                      whatsappNumero: normalized || config.whatsappNumero,
                      telefoneLink: normalized ? `https://wa.me/${normalized}` : config.telefoneLink,
                    });
                  }}
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-4">
                <label className={labelClass}>Instagram (@)</label>
                <input
                  type="text"
                  value={config.instagram}
                  onChange={(e) => setConfig({ ...config, instagram: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="md:col-span-8">
                <label className={labelClass}>URL do Instagram</label>
                <input
                  type="url"
                  value={config.instagramUrl}
                  onChange={(e) => setConfig({ ...config, instagramUrl: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-6">
                <label className={labelClass}>Número WhatsApp (somente dígitos com 55)</label>
                <input
                  type="text"
                  value={config.whatsappNumero}
                  onChange={(e) => setConfig({ ...config, whatsappNumero: e.target.value.replace(/\D/g, '') })}
                  className={inputClass}
                />
              </div>
              <div className="md:col-span-6 flex items-end pb-2">
                <label className="inline-flex items-center gap-2.5 text-sm text-[#14161A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.whatsappConfirmado}
                    onChange={(e) => setConfig({ ...config, whatsappConfirmado: e.target.checked })}
                    className="w-4 h-4 accent-[#B08D4C]"
                  />
                  Habilitar botões de WhatsApp no site (WhatsApp confirmado)
                </label>
              </div>

              <div className="md:col-span-12">
                <label className={labelClass}>Biografia</label>
                <textarea
                  rows={4}
                  value={config.biografia}
                  onChange={(e) => setConfig({ ...config, biografia: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Mídias de Configuração */}
            <div className="pt-6 border-t border-[#EFE7DA] grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Foto do corretor */}
              <div className="space-y-3">
                <p className={labelClass}>Foto do corretor (Seção Sobre)</p>
                {config.fotoCorretorUrl && (
                  <div className="w-44 aspect-[4/5] bg-[#EFE7DA] overflow-hidden border border-[#EFE7DA]">
                    <img src={config.fotoCorretorUrl} alt="Corretor" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#14161A] text-xs uppercase tracking-[0.14em] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingField === 'fotoCorretorUrl' ? 'Enviando...' : 'Enviar foto'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleConfigMediaUpload('fotoCorretorUrl', e)}
                      className="sr-only"
                    />
                  </label>
                  {config.fotoCorretorUrl && (
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, fotoCorretorUrl: '' })}
                      className="px-3 py-2 border border-[#EFE7DA] text-xs uppercase text-[#8A8378]"
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>

              {/* Capa da entrada */}
              <div className="space-y-3">
                <p className={labelClass}>Capa / Poster da entrada (e Open Graph)</p>
                {config.capaEntradaUrl && (
                  <div className="w-64 aspect-video bg-[#EFE7DA] overflow-hidden border border-[#EFE7DA]">
                    <img src={config.capaEntradaUrl} alt="Capa entrada" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#14161A] text-xs uppercase tracking-[0.14em] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingField === 'capaEntradaUrl' ? 'Enviando...' : 'Enviar capa'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleConfigMediaUpload('capaEntradaUrl', e)}
                      className="sr-only"
                    />
                  </label>
                  {config.capaEntradaUrl && (
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, capaEntradaUrl: '' })}
                      className="px-3 py-2 border border-[#EFE7DA] text-xs uppercase text-[#8A8378]"
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>

              {/* Vídeo Desktop */}
              <div className="space-y-3">
                <p className={labelClass}>Vídeo de entrada — Computador (horizontal)</p>
                {config.videoEntradaDesktopUrl && (
                  <video src={config.videoEntradaDesktopUrl} controls preload="metadata" className="w-full max-w-sm aspect-video bg-[#EFE7DA]" />
                )}
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#14161A] text-xs uppercase tracking-[0.14em] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingField === 'videoEntradaDesktopUrl' ? 'Enviando...' : 'Enviar vídeo computador'}
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      onChange={(e) => handleConfigMediaUpload('videoEntradaDesktopUrl', e)}
                      className="sr-only"
                    />
                  </label>
                  {config.videoEntradaDesktopUrl && (
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, videoEntradaDesktopUrl: '' })}
                      className="px-3 py-2 border border-[#EFE7DA] text-xs uppercase text-[#8A8378]"
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>

              {/* Vídeo Mobile */}
              <div className="space-y-3">
                <p className={labelClass}>Vídeo de entrada — Celular (vertical)</p>
                {config.videoEntradaMobileUrl && (
                  <video src={config.videoEntradaMobileUrl} controls preload="metadata" className="w-40 aspect-[9/16] bg-[#EFE7DA]" />
                )}
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#14161A] text-xs uppercase tracking-[0.14em] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingField === 'videoEntradaMobileUrl' ? 'Enviando...' : 'Enviar vídeo celular'}
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      onChange={(e) => handleConfigMediaUpload('videoEntradaMobileUrl', e)}
                      className="sr-only"
                    />
                  </label>
                  {config.videoEntradaMobileUrl && (
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, videoEntradaMobileUrl: '' })}
                      className="px-3 py-2 border border-[#EFE7DA] text-xs uppercase text-[#8A8378]"
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#EFE7DA] flex justify-end">
              <button
                type="submit"
                disabled={cfgSaving || uploadingField !== ''}
                className="px-8 py-3.5 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] hover:bg-[#B08D4C] transition-colors disabled:opacity-50 rounded-full"
              >
                {cfgSaving ? 'Salvando...' : 'Salvar configurações'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
