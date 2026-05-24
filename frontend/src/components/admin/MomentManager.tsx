'use client';

import { useState, useRef, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { getMediaUrl } from '@/lib/utils';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003/api';

function uploadImage(file: File) {
  const form = new FormData();
  form.append('image', file);
  return axios.post(`${API}/upload/image`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data);
}

async function compressImage(file: File): Promise<File> {
  if (file.size < 500 * 1024 || file.type === 'image/gif') return file;
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      const MAX_SIDE = 2560;
      if (width > MAX_SIDE || height > MAX_SIDE) {
        const ratio = Math.min(MAX_SIDE / width, MAX_SIDE / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error('compress failed'));
          resolve(new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' }));
        },
        'image/jpeg', 0.82,
      );
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

type Moment = {
  id: string; content: string; mood?: string; weather?: string; location?: string;
  tags?: { tag: { name: string } }[]; media?: { type: string; url: string }[];
  createdAt: string; isPinned: boolean; isFeatured: boolean;
};

export default function MomentManager() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-moments-all'],
    queryFn: () => axios.get(`${API}/moments?pageSize=50`).then(r => r.data),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: any }) =>
      axios.patch(`${API}/moments/${id}`, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-moments-all'] });
      setEditingId(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => axios.delete(`${API}/moments/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-moments-all'] }),
  });

  const moments: Moment[] = data?.list || data?.data?.list || [];
  const filtered = search
    ? moments.filter(m => m.content.toLowerCase().includes(search.toLowerCase()))
    : moments;

  if (isLoading) return <div className="velvet-card text-center text-cream-50/40 p-6">加载中...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <input
          className="velvet-input flex-1"
          placeholder="搜索动态..."
          value={search} onChange={e => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="velvet-card text-center text-cream-50/40 py-10">暂无动态</div>
      ) : (
        <div className="space-y-2">
          {filtered.map(m => (
            <div key={m.id} className="velvet-card p-3">
              {editingId === m.id ? (
                <EditForm
                  moment={m}
                  onSave={(body) => updateMutation.mutate({ id: m.id, body })}
                  onCancel={() => setEditingId(null)}
                  saving={updateMutation.isPending}
                />
              ) : (
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-cream-50/85 text-sm leading-relaxed line-clamp-2">{m.content}</p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {m.mood && <span className="velvet-tag velvet-tag-mood text-[10px] py-0">{m.mood}</span>}
                      {m.weather && <span className="velvet-tag text-[10px] py-0">{m.weather}</span>}
                      {m.location && <span className="velvet-tag text-[10px] py-0">📍{m.location}</span>}
                      {m.tags?.map(t => <span key={t.tag.name} className="velvet-tag text-[10px] py-0">#{t.tag.name}</span>)}
                    </div>
                    <p className="text-[11px] text-cream-50/30 mt-1.5">
                      {new Date(m.createdAt).toLocaleDateString('zh-CN', {
                        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
                      })}
                      {m.isPinned && <span className="ml-2 text-aurora-mint/70">📌 置顶</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {m.media?.[0] && (
                      <img src={getMediaUrl(m.media[0].url)} alt="" className="w-10 h-10 rounded-lg object-cover" />
                    )}
                    <button
                      className="text-cream-50/50 hover:text-aurora-mint text-xs transition-colors"
                      onClick={() => setEditingId(m.id)}
                    >编辑</button>
                    <button
                      className="text-rose-300/60 hover:text-rose-300 text-xs transition-colors"
                      onClick={() => { if (confirm('删除这条动态？')) deleteMutation.mutate(m.id); }}
                    >删除</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EditForm({
  moment, onSave, onCancel, saving,
}: {
  moment: Moment; onSave: (body: any) => void; onCancel: () => void; saving: boolean;
}) {
  const [content, setContent] = useState(moment.content);
  const [mood, setMood] = useState(moment.mood || '');
  const [weather, setWeather] = useState(moment.weather || '');
  const [location, setLocation] = useState(moment.location || '');
  const [tags, setTags] = useState(moment.tags?.map(t => t.tag.name).join(', ') || '');
  const [isPinned, setIsPinned] = useState(moment.isPinned);
  // date-time: format to local datetime input
  const d = new Date(moment.createdAt);
  const localISO = d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0') + 'T' +
    String(d.getHours()).padStart(2, '0') + ':' +
    String(d.getMinutes()).padStart(2, '0');
  const [dateTime, setDateTime] = useState(localISO);
  const [images, setImages] = useState<{ file?: File; url: string; preview: string; uploading: boolean }[]>(
    (moment.media || []).map(m => ({ url: m.url, preview: getMediaUrl(m.url), uploading: false })),
  );
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handlePickImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    Array.from(e.target.files || []).forEach(file => {
      if (!file.type.startsWith('image/')) return;
      setImages(prev => [...prev, { file, url: '', preview: URL.createObjectURL(file), uploading: false }]);
    });
    if (fileRef.current) fileRef.current.value = '';
  };

  const removeImage = (idx: number) => {
    setImages(prev => {
      if (prev[idx].preview.startsWith('blob:')) URL.revokeObjectURL(prev[idx].preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSave = async () => {
    setUploading(true);
    const mediaList: { type: string; url: string; thumbnailUrl?: string; microUrl?: string }[] = [];
    // Upload new files
    for (const img of images) {
      if (img.file) {
        try {
          const compressed = await compressImage(img.file);
          const res = await uploadImage(compressed);
          mediaList.push({
            type: 'image',
            url: res.data.url,
            thumbnailUrl: res.data.thumbnailUrl,
            microUrl: res.data.microUrl,
          });
        } catch { /* skip failed */ }
      } else {
        mediaList.push({ type: 'image', url: img.url });
      }
    }
    setUploading(false);

    const tagList = tags.split(/[,，]/).map(t => t.trim()).filter(Boolean);
    onSave({
      content: content.trim(),
      mood: mood || undefined,
      weather: weather || undefined,
      location: location || undefined,
      tags: tagList.length ? tagList : undefined,
      isPinned,
      createdAt: new Date(dateTime).toISOString(),
      media: mediaList.length ? mediaList : [],
    });
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="eyebrow mb-1 block text-[10px]">内容</label>
        <textarea className="velvet-input min-h-[80px] resize-y text-sm" value={content} onChange={e => setContent(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="eyebrow mb-1 block text-[10px]">Mood</label>
          <input className="velvet-input text-sm" value={mood} onChange={e => setMood(e.target.value)} placeholder="如：开心" />
        </div>
        <div>
          <label className="eyebrow mb-1 block text-[10px]">Weather</label>
          <input className="velvet-input text-sm" value={weather} onChange={e => setWeather(e.target.value)} placeholder="如：晴天" />
        </div>
      </div>
      <div>
        <label className="eyebrow mb-1 block text-[10px]">发布时间</label>
        <input type="datetime-local" className="velvet-input text-sm" value={dateTime} onChange={e => setDateTime(e.target.value)} />
      </div>
      <div>
        <label className="eyebrow mb-1 block text-[10px]">位置</label>
        <input className="velvet-input text-sm" value={location} onChange={e => setLocation(e.target.value)} placeholder="如：杭州西湖" />
      </div>
      <div>
        <label className="eyebrow mb-1 block text-[10px]">Tags（逗号分隔）</label>
        <input className="velvet-input text-sm" value={tags} onChange={e => setTags(e.target.value)} />
      </div>
      <label className="flex items-center gap-2 text-sm text-cream-50/70 cursor-pointer">
        <input type="checkbox" checked={isPinned} onChange={e => setIsPinned(e.target.checked)} className="rounded" />
        置顶
      </label>
      <div>
        <label className="eyebrow mb-1 block text-[10px]">图片</label>
        <div className="flex flex-wrap gap-2 mb-2">
          {images.map((img, idx) => (
            <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border border-cream-50/12">
              <img src={img.preview} alt="" className="w-full h-full object-cover" />
              <button
                className="absolute -top-1 -right-1 w-4 h-4 bg-cream-50 text-ink-900 rounded-full text-[10px] flex items-center justify-center leading-none"
                onClick={() => removeImage(idx)}
              >×</button>
            </div>
          ))}
          <button
            className="w-16 h-16 rounded-xl border border-dashed border-cream-50/20 flex items-center justify-center text-cream-50/40 hover:text-cream-50/80 transition-colors"
            onClick={() => fileRef.current?.click()}
          ><span className="text-xl">+</span></button>
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handlePickImages} />
      </div>
      <div className="flex gap-2">
        <button className="velvet-btn flex-1 text-sm py-2" onClick={handleSave} disabled={saving || uploading}>
          {uploading ? '上传中...' : saving ? '保存中...' : '保存'}
        </button>
        <button className="velvet-btn-outline flex-1 text-sm py-2" onClick={onCancel}>取消</button>
      </div>
    </div>
  );
}
