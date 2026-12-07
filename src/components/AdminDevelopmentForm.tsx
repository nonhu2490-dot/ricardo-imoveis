import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Plus, Star, Trash2, Upload } from 'lucide-react';
import type { DevelopmentItem, TypologyItem } from '../types';
import { uploadMediaFile } from '../lib/api';

interface AdminDevelopmentFormProps {
  initial?: DevelopmentItem | null;
  defaultOrder: number;
  token: string;
  onCancel: () => void;
  onSaved: (item: DevelopmentItem, isEdit: boolean) => void;
}

export function AdminDevelopmentForm({
  initial,
  defaultOrder,
  token,
  onCancel,
  onSaved,
}: AdminDevelopmentFormProps) {
  const isEdit = Boolean(initial?.id);
  const [nome, setNome] = useState(initial?.nome || '');
  const [construtora, setConstrutora] = useState(initial?.construtora || '');
  const [bairro, setBairro] = useState(initial?.bairro || '');
  const [cidade, setCidade] = useState(initial?.cidade || 'Vila Velha - ES');
  const [statusObra, setStatusObra] = useState<'lançamento' | 'em obras' | 'pronto'>(
    initial?.statusObra || 'lançamento'
  );
  const [entregaPrevista, setEntregaPrevista] = useState(initial?.entregaPrevista || '');
  const [descricao, setDescricao] = useState(initial?.descricao || '');
  const [diferenciaisText, setDiferenciaisText] = useState((initial?.diferenciais || []).join('\n'));
  const [destaque, setDestaque] = useState(initial?.destaque ?? false);
  const [status, setStatus] = useState<'publicado' | 'oculto'>(initial?.status || 'publicado');
  const [ordem, setOrdem] = useState(String(initial?.ordem ?? defaultOrder));
  const [fotos, setFotos] = useState<string[]>(initial?.fotos || []);
  const [capaUrl, setCapaUrl] = useState(initial?.capaUrl || initial?.fotos?.[0] || '');
  const [videoUrl, setVideoUrl] = useState(initial?.videoUrl || '');
  const [tipologias, setTipologias] = useState<TypologyItem[]>(initial?.tipologias || []);

  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const addTipologia = () => {
    setTipologias((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        nome: '',
        quartos: 3,
        suites: 1,
        areaM2: 0,
        precoAPartir: null,
        sobConsulta: false,
      },
    ]);
  };

  const updateTipologia = (id: string, patch: Partial<TypologyItem>) => {
    setTipologias((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const removeTipologia = (id: string) => {
    setTipologias((prev) => prev.filter((t) => t.id !== id));
  };

  const handlePhotosUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setError('');
    setUploadingPhotos(true);
    try {
      const urls: string[] = [];
      for (const f of files) {
        urls.push(await uploadMediaFile(f, token));
      }
      setFotos((prev) => {
        const next = [...prev, ...urls];
        if (!capaUrl && next.length > 0) setCapaUrl(next[0]);
        return next;
      });
    } catch (err: any) {
      setError(err?.message || 'Erro ao enviar fotos');
    } finally {
      setUploadingPhotos(false);
      e.target.value = '';
    }
  };

  const handleVideoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingVideo(true);
    try {
      setVideoUrl(await uploadMediaFile(file, token));
    } catch (err: any) {
      setError(err?.message || 'Erro ao enviar vídeo');
    } finally {
      setUploadingVideo(false);
      e.target.value = '';
    }
  };

  const movePhoto = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= fotos.length) return;
    const next = [...fotos];
    [next[idx], next[target]] = [next[target], next[idx]];
    setFotos(next);
  };

  const removePhoto = (url: string) => {
    setFotos((prev) => {
      const next = prev.filter((u) => u !== url);
      if (capaUrl === url) setCapaUrl(next[0] || '');
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) {
      setError('Informe o nome do empreendimento.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const payload = {
        id: initial?.id,
        nome: nome.trim(),
        construtora: construtora.trim(),
        bairro: bairro.trim(),
        cidade: cidade.trim(),
        statusObra,
        entregaPrevista: entregaPrevista.trim(),
        descricao: descricao.trim(),
        diferenciais: diferenciaisText
          .split('\n')
          .map((d) => d.trim())
          .filter(Boolean),
        destaque,
        status,
        ordem: Number(ordem) || 0,
        fotos,
        capaUrl: capaUrl && fotos.includes(capaUrl) ? capaUrl : fotos[0] || '',
        videoUrl,
        tipologias,
      };

      const res = await fetch('/api/empreendimentos', {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Erro ao salvar empreendimento');
      }
      onSaved(data as DevelopmentItem, isEdit);
    } catch (err: any) {
      setError(err?.message || 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 bg-[#FFFDF9] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-sm text-[#14161A] rounded-xl';
  const labelClass = 'block text-xs uppercase tracking-[0.14em] text-[#8A8378] mb-1.5';

  return (
    <form onSubmit={handleSubmit} className="bg-[#FFFDF9] border border-[#EFE7DA] p-5 sm:p-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EFE7DA]">
        <h3 className="font-serif-editorial text-3xl text-[#14161A]">
          {isEdit ? 'Editar empreendimento' : 'Novo empreendimento'}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-[#EFE7DA] text-xs uppercase tracking-[0.16em] text-[#8A8378] hover:text-[#14161A] rounded-full"
        >
          Voltar à lista
        </button>
      </div>

      {error && (
        <div className="p-4 border border-[#B08D4C] bg-[#FAF7F1] text-sm text-[#14161A]">{error}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="md:col-span-6">
          <label className={labelClass}>Nome do empreendimento *</label>
          <input type="text" required value={nome} onChange={(e) => setNome(e.target.value)} className={inputClass} />
        </div>
        <div className="md:col-span-6">
          <label className={labelClass}>Construtora ou Incorporadora</label>
          <input type="text" value={construtora} onChange={(e) => setConstrutora(e.target.value)} className={inputClass} />
        </div>

        <div className="md:col-span-4">
          <label className={labelClass}>Bairro</label>
          <input type="text" value={bairro} onChange={(e) => setBairro(e.target.value)} className={inputClass} />
        </div>
        <div className="md:col-span-4">
          <label className={labelClass}>Cidade</label>
          <input type="text" value={cidade} onChange={(e) => setCidade(e.target.value)} className={inputClass} />
        </div>
        <div className="md:col-span-4">
          <label className={labelClass}>Status da obra</label>
          <select
            value={statusObra}
            onChange={(e) => setStatusObra(e.target.value as 'lançamento' | 'em obras' | 'pronto')}
            className={inputClass}
          >
            <option value="lançamento">Lançamento</option>
            <option value="em obras">Em obras</option>
            <option value="pronto">Pronto</option>
          </select>
        </div>

        <div className="md:col-span-4">
          <label className={labelClass}>Entrega prevista</label>
          <input
            type="text"
            value={entregaPrevista}
            onChange={(e) => setEntregaPrevista(e.target.value)}
            placeholder="Ex: Dezembro de 2027"
            className={inputClass}
          />
        </div>
        <div className="md:col-span-4">
          <label className={labelClass}>Status no site</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as 'publicado' | 'oculto')}
            className={inputClass}
          >
            <option value="publicado">Publicado</option>
            <option value="oculto">Oculto</option>
          </select>
        </div>
        <div className="md:col-span-4">
          <label className={labelClass}>Ordem de exibição</label>
          <input type="number" min="0" value={ordem} onChange={(e) => setOrdem(e.target.value)} className={inputClass} />
        </div>

        <div className="md:col-span-12">
          <label className="inline-flex items-center gap-2.5 text-sm text-[#14161A] cursor-pointer">
            <input
              type="checkbox"
              checked={destaque}
              onChange={(e) => setDestaque(e.target.checked)}
              className="w-4 h-4 accent-[#B08D4C]"
            />
            Exibir na coleção em destaque
          </label>
        </div>

        <div className="md:col-span-12">
          <label className={labelClass}>Descrição completa</label>
          <textarea rows={4} value={descricao} onChange={(e) => setDescricao(e.target.value)} className={inputClass} />
        </div>

        <div className="md:col-span-12">
          <label className={labelClass}>Diferenciais (um por linha)</label>
          <textarea rows={3} value={diferenciaisText} onChange={(e) => setDiferenciaisText(e.target.value)} className={inputClass} />
        </div>
      </div>

      {/* Tipologias repetíveis */}
      <div className="pt-6 border-t border-[#EFE7DA] space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className={labelClass}>Tipologias e plantas</p>
            <p className="text-xs text-[#8A8378]">Adicione cada variação de planta do empreendimento.</p>
          </div>
          <button
            type="button"
            onClick={addTipologia}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#14161A] text-xs uppercase tracking-[0.16em] text-[#14161A] hover:bg-[#14161A] hover:text-[#FAF7F1] transition-colors rounded-full"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar tipologia
          </button>
        </div>

        {tipologias.map((t, index) => (
          <div key={t.id} className="p-4 bg-[#FAF7F1] border border-[#EFE7DA] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4">
              <label className={labelClass}>Nome da planta #{index + 1}</label>
              <input
                type="text"
                value={t.nome}
                onChange={(e) => updateTipologia(t.id, { nome: e.target.value })}
                placeholder="Ex: Tipo A — Frente Mar"
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-1 col-span-4">
              <label className={labelClass}>Quartos</label>
              <input
                type="number"
                min="0"
                value={t.quartos}
                onChange={(e) => updateTipologia(t.id, { quartos: Number(e.target.value) || 0 })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-1 col-span-4">
              <label className={labelClass}>Suítes</label>
              <input
                type="number"
                min="0"
                value={t.suites}
                onChange={(e) => updateTipologia(t.id, { suites: Number(e.target.value) || 0 })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2 col-span-4">
              <label className={labelClass}>Área (m²)</label>
              <input
                type="number"
                min="0"
                value={t.areaM2}
                onChange={(e) => updateTipologia(t.id, { areaM2: Number(e.target.value) || 0 })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-3">
              <label className={labelClass}>Preço a partir de (R$)</label>
              <input
                type="number"
                min="0"
                disabled={t.sobConsulta}
                value={t.sobConsulta ? '' : t.precoAPartir ?? ''}
                onChange={(e) =>
                  updateTipologia(t.id, {
                    precoAPartir: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder={t.sobConsulta ? 'Sob consulta' : '2900000'}
                className={`${inputClass} disabled:opacity-50`}
              />
              <label className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-[#8A8378]">
                <input
                  type="checkbox"
                  checked={t.sobConsulta}
                  onChange={(e) => updateTipologia(t.id, { sobConsulta: e.target.checked })}
                  className="accent-[#B08D4C]"
                />
                Sob consulta
              </label>
            </div>
            <div className="sm:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={() => removeTipologia(t.id)}
                aria-label="Remover tipologia"
                className="p-2.5 text-[#8A8378] hover:text-[#14161A]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Photos & Video */}
      <div className="pt-6 border-t border-[#EFE7DA] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className={labelClass}>Fotos do empreendimento</p>
          <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FAF7F1] border border-[#14161A] text-xs uppercase tracking-[0.16em] text-[#14161A] hover:bg-[#14161A] hover:text-[#FAF7F1] transition-colors cursor-pointer rounded-full">
            <Upload className="w-3.5 h-3.5" />
            {uploadingPhotos ? 'Enviando fotos...' : 'Enviar fotos'}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handlePhotosUpload}
              disabled={uploadingPhotos}
              className="sr-only"
            />
          </label>
        </div>

        {fotos.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {fotos.map((url, idx) => {
              const isCover = capaUrl === url || (!capaUrl && idx === 0);
              return (
                <div key={`${url}-${idx}`} className={`border p-2 bg-[#FAF7F1] space-y-2 ${isCover ? 'border-[#B08D4C]' : 'border-[#EFE7DA]'}`}>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE7DA]">
                    <img src={url} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setCapaUrl(url)}
                      className={`inline-flex items-center gap-1 text-[11px] uppercase ${isCover ? 'text-[#B08D4C] font-semibold' : 'text-[#8A8378]'}`}
                    >
                      <Star className="w-3 h-3" />
                      {isCover ? 'Capa' : 'Usar capa'}
                    </button>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => movePhoto(idx, -1)} disabled={idx === 0} className="p-1 text-[#8A8378] disabled:opacity-30">
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => movePhoto(idx, 1)} disabled={idx === fotos.length - 1} className="p-1 text-[#8A8378] disabled:opacity-30">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => removePhoto(url)} className="p-1 text-[#8A8378] hover:text-[#14161A]">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="pt-6 border-t border-[#EFE7DA] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className={labelClass}>Vídeo do empreendimento</p>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FAF7F1] border border-[#14161A] text-xs uppercase tracking-[0.16em] text-[#14161A] hover:bg-[#14161A] hover:text-[#FAF7F1] transition-colors cursor-pointer rounded-full">
              <Upload className="w-3.5 h-3.5" />
              {uploadingVideo ? 'Enviando vídeo...' : 'Enviar vídeo'}
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={handleVideoUpload}
                disabled={uploadingVideo}
                className="sr-only"
              />
            </label>
            {videoUrl && (
              <button
                type="button"
                onClick={() => setVideoUrl('')}
                className="px-3.5 py-2.5 border border-[#EFE7DA] text-xs uppercase tracking-[0.14em] text-[#8A8378]"
              >
                Remover vídeo
              </button>
            )}
          </div>
        </div>
        {videoUrl && (
          <div className="max-w-xl border border-[#EFE7DA] bg-[#FAF7F1] p-2">
            <video src={videoUrl} controls preload="metadata" className="w-full aspect-video object-contain" />
          </div>
        )}
      </div>

      <div className="pt-6 border-t border-[#EFE7DA] flex justify-end gap-4">
        <button type="button" onClick={onCancel} className="px-6 py-3 border border-[#EFE7DA] text-xs uppercase tracking-[0.18em] text-[#8A8378] rounded-full">
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving || uploadingPhotos || uploadingVideo}
          className="px-8 py-3.5 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] hover:bg-[#B08D4C] transition-colors disabled:opacity-50 rounded-full"
        >
          {saving ? 'Salvando...' : isEdit ? 'Salvar alterações' : 'Publicar empreendimento'}
        </button>
      </div>
    </form>
  );
}
