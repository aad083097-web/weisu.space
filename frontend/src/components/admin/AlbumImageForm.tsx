'use client';

import { useState, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { motion } from 'framer-motion';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003/api';

function uploadImage(file: File) {
  const form = new FormData();
  form.append('image', file);
  return axios.post(`${API}/upload/image`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data);
}

function compressImage(file: File): Promise<File> {
  return new Promise((resolve, reject) => {
    if (file.size < 500 * 1024 || file.type === 'image/gif') return resolve(file);
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const MAX_SIDE = 2560;
      let { width, height } = img;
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
          if (!blob) return reject(new Error('图片压缩失败'));
          resolve(new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' }));
        },
        'image/jpeg',
        0.82,
      );
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

interface Album {
  id: string;
  name: string;
  coverUrl: string | null;
  media?: { id: string; url: string }[];
}

export default function AlbumImageForm() {
  const queryClient = useQueryClient();
  const [selectedAlbumId, setSelectedAlbumId] = useState('');
  const [images, setImages] = useState<{ file: File; preview: string; uploading: boolean }[]>([]);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-albums-for-upload'],
    queryFn: () => axios.get(`${API}/albums?pageSize=100`).then(r => r.data),
  });

  const albums: Album[] = data?.list || data?.data?.list || [];

  const handlePickImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    Array.from(e.target.files || []).forEach(file => {
      if (!file.type.startsWith('image/')) return;
      setImages(prev => [...prev, { file, preview: URL.createObjectURL(file), uploading: false }]);
    });
    if (fileRef.current) fileRef.current.value = '';
  };

  const removeImage = (idx: number) => {
    setImages(prev => { URL.revokeObjectURL(prev[idx].preview); return prev.filter((_, i) => i !== idx); });
  };

  const handleSubmit = async () => {
    if (!selectedAlbumId) { setMsg('请先选择一个相册'); return; }
    if (images.length === 0) { setMsg('请至少选一张图片'); return; }

    setStatus('uploading');
    const uploadedUrls: { url: string }[] = [];

    for (let i = 0; i < images.length; i++) {
      setImages(prev => prev.map((img, idx) => idx === i ? { ...img, uploading: true } : img));
      try {
        const compressed = await compressImage(images[i].file);
        const res = await uploadImage(compressed);
        uploadedUrls.push({ url: res.data.url });
      } catch {
        setStatus('error'); setMsg(`第 ${i + 1} 张图片上传失败`);
        return;
      }
    }

    // Add to album — batch send all URLs
    try {
      const result = await axios.post(`${API}/albums/${selectedAlbumId}/media`, {
        urls: uploadedUrls,
      });
      setStatus('done'); setMsg(`已向相册添加 ${uploadedUrls.length} 张图片`);
      images.forEach(i => URL.revokeObjectURL(i.preview));
      setImages([]);
      queryClient.invalidateQueries({ queryKey: ['admin-albums'] });
      queryClient.invalidateQueries({ queryKey: ['admin-albums-for-upload'] });
      setTimeout(() => { setStatus('idle'); setMsg(''); }, 2000);
    } catch {
      setStatus('error'); setMsg('添加到相册失败');
    }
  };

  return (
    <div className="velvet-card p-5 space-y-4">
      <div>
        <label className="eyebrow mb-2 block">选择相册 *</label>
        {isLoading ? (
          <div className="text-cream-50/30 text-sm">加载相册列表...</div>
        ) : albums.length === 0 ? (
          <div className="text-cream-50/30 text-sm">还没有相册，请先在管理页创建</div>
        ) : (
          <select
            className="velvet-input"
            value={selectedAlbumId}
            onChange={e => setSelectedAlbumId(e.target.value)}
          >
            <option value="">-- 选择相册 --</option>
            {albums.map((a: Album) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        )}
      </div>

      <div>
        <label className="eyebrow mb-2 block">图片</label>
        <div className="flex flex-wrap gap-2.5 mb-3">
          {images.map((img, idx) => (
            <div key={idx} className="relative w-20 h-20 rounded-2xl overflow-hidden border border-cream-50/12">
              <img src={img.preview} alt="" className="w-full h-full object-cover" />
              {img.uploading && (
                <div className="absolute inset-0 bg-ink-950/55 flex items-center justify-center">
                  <div className="velvet-spinner !w-5 !h-5" />
                </div>
              )}
              <button
                className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-cream-50 text-ink-900 rounded-full text-xs flex items-center justify-center"
                onClick={() => removeImage(idx)}
              >×</button>
            </div>
          ))}
          <button
            className="w-20 h-20 rounded-2xl border border-dashed border-cream-50/20 flex items-center justify-center text-cream-50/40 hover:text-cream-50/80 hover:border-cream-50/40 transition-colors"
            onClick={() => fileRef.current?.click()}
          ><span className="text-2xl font-serif">+</span></button>
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handlePickImages} />
      </div>

      <button
        className="velvet-btn w-full"
        disabled={status === 'uploading' || !selectedAlbumId || images.length === 0}
        onClick={handleSubmit}
      >
        {status === 'uploading' ? '上传中...' : `发图到相册（${images.length} 张）`}
      </button>

      {msg && (
        <motion.p
          key={msg}
          initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
          className={`text-center text-sm font-serif italic ${status === 'error' ? 'text-rose-300' : 'text-aurora-mint'}`}
        >
          {msg}
        </motion.p>
      )}
    </div>
  );
}
