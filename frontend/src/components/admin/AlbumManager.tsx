'use client';

import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { getMediaUrl } from '@/lib/utils';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003/api';

type Album = {
  id: string; name: string; description?: string; coverUrl?: string;
  isPublic: boolean; sortOrder: number; createdAt: string;
  _count?: { media: number };
  media?: { id: string; url: string; thumbnailUrl?: string }[];
};

/* ── 主容器 ── */
export default function AlbumManager() {
  const queryClient = useQueryClient();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-albums'],
    queryFn: () => axios.get(`${API}/albums`).then(r => r.data),
  });

  const { data: expandedAlbum } = useQuery({
    queryKey: ['admin-album-detail', expandedId],
    queryFn: () => axios.get(`${API}/albums/${expandedId}`).then(r => r.data),
    enabled: !!expandedId,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => axios.delete(`${API}/albums/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-albums'] });
      if (expandedId) setExpandedId(null);
    },
  });

  const removeMediaMutation = useMutation({
    mutationFn: ({ albumId, mediaId }: { albumId: string; mediaId: string }) =>
      axios.delete(`${API}/albums/${albumId}/media/${mediaId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-album-detail', expandedId] });
    },
  });

  const albums: Album[] = data?.list || data?.data?.list || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-cream-50/40 text-xs">{albums.length} 个相册</span>
        <button className="velvet-btn text-sm py-1.5 px-4" onClick={() => setShowCreate(true)}>
          + 新建相册
        </button>
      </div>

      <AnimatePresence>
        {showCreate && (
          <CreateAlbumForm
            onCreated={() => {
              queryClient.invalidateQueries({ queryKey: ['admin-albums'] });
              setShowCreate(false);
            }}
            onCancel={() => setShowCreate(false)}
          />
        )}
      </AnimatePresence>

      {isLoading ? (
        <div className="velvet-card text-center text-cream-50/40 p-6">加载中...</div>
      ) : albums.length === 0 ? (
        <div className="velvet-card text-center text-cream-50/40 py-10">暂无相册</div>
      ) : (
        <div className="space-y-2">
          {albums.map(album => (
            <div key={album.id}>
              <div className="velvet-card p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {album.coverUrl && (
                    <img src={getMediaUrl(album.coverUrl)} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-cream-50/85 text-sm font-medium">{album.name}</p>
                    <p className="text-cream-50/30 text-[10px]">
                      {album._count?.media || 0} 张 · {album.isPublic ? '公开' : '私密'} · {new Date(album.createdAt).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    className="text-cream-50/40 hover:text-aurora-mint text-xs transition-colors"
                    onClick={() => setExpandedId(expandedId === album.id ? null : album.id)}
                  >
                    {expandedId === album.id ? '收起' : '管理图片'}
                  </button>
                  <EditAlbumBtn album={album} onSaved={() => queryClient.invalidateQueries({ queryKey: ['admin-albums'] })} />
                  <button
                    className="text-rose-300/60 hover:text-rose-300 text-xs transition-colors"
                    onClick={() => { if (confirm(`删除相册「${album.name}」？`)) deleteMutation.mutate(album.id); }}
                  >删除</button>
                </div>
              </div>

              <AnimatePresence>
                {expandedId === album.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="velvet-card mx-2 mt-0.5 rounded-t-none p-3 pt-2 border-t-0">
                      <AlbumMediaSection
                        albumId={album.id}
                        album={expandedAlbum?.data || expandedAlbum}
                        onRemove={(mediaId) => removeMediaMutation.mutate({ albumId: album.id, mediaId })}
                        onUploaded={() => queryClient.invalidateQueries({ queryKey: ['admin-album-detail', album.id] })}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── 新建相册表单（内联） ── */
function CreateAlbumForm({ onCreated, onCancel }: { onCreated: () => void; onCancel: () => void }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await axios.post(`${API}/albums`, { name: name.trim(), description: description.trim() || undefined, isPublic });
      onCreated();
    } catch { alert('创建失败'); }
    setSaving(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
      className="velvet-card p-4 space-y-3"
    >
      <input className="velvet-input text-sm" placeholder="相册名称" value={name} onChange={e => setName(e.target.value)} />
      <textarea className="velvet-input text-sm min-h-[60px] resize-y" placeholder="描述（可选）" value={description} onChange={e => setDescription(e.target.value)} />
      <label className="flex items-center gap-2 text-sm text-cream-50/70 cursor-pointer">
        <input type="checkbox" checked={isPublic} onChange={e => setIsPublic(e.target.checked)} />
        公开
      </label>
      <div className="flex gap-2">
        <button className="velvet-btn flex-1 text-sm py-1.5" onClick={handleSubmit} disabled={saving}>
          {saving ? '创建中...' : '创建'}
        </button>
        <button className="velvet-btn-outline flex-1 text-sm py-1.5" onClick={onCancel}>取消</button>
      </div>
    </motion.div>
  );
}

/* ── 编辑按钮 + Portal 弹窗（渲染到 body，突破 stacking context） ── */
function EditAlbumBtn({ album, onSaved }: { album: Album; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // 等待 client-side mount 后再用 portal，避免 hydration 报错
  useEffect(() => { setMounted(true); }, []);

  return (
    <>
      <button
        className="text-cream-50/40 hover:text-aurora-mint text-xs transition-colors"
        onClick={() => setOpen(true)}
      >
        编辑
      </button>

      {mounted && createPortal(
        <AnimatePresence>
          {open && <EditAlbumModal album={album} onSaved={onSaved} onClose={() => setOpen(false)} />}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}

function EditAlbumModal({ album, onSaved, onClose }: { album: Album; onSaved: () => void; onClose: () => void }) {
  const [name, setName] = useState(album.name);
  const [description, setDescription] = useState(album.description || '');
  const [isPublic, setIsPublic] = useState(album.isPublic);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    setSaving(true);
    try {
      await axios.patch(`${API}/albums/${album.id}`, {
        name: name.trim(), description: description.trim() || undefined, isPublic,
      });
      onSaved();
      onClose();
    } catch { alert('保存失败'); }
    setSaving(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-[999] flex items-center justify-center p-4"
      style={{ background: 'var(--color-overlay)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 8 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 8 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-sm p-5 space-y-3"
        style={{
          borderRadius: 28,
          background: 'var(--color-modal-bg)',
          backdropFilter: 'blur(40px) saturate(1.2)',
          WebkitBackdropFilter: 'blur(40px) saturate(1.2)',
          border: '1px solid var(--color-modal-border)',
          boxShadow: '0 1px 0 0 rgba(255,255,255,0.06) inset, 0 30px 80px -30px var(--color-modal-shadow)',
        }}
        onClick={e => e.stopPropagation()}
      >
        <p className="eyebrow">编辑相册</p>
        <input className="velvet-input text-sm" value={name} onChange={e => setName(e.target.value)} placeholder="相册名称" />
        <textarea className="velvet-input text-sm min-h-[60px] resize-y" value={description} onChange={e => setDescription(e.target.value)} placeholder="描述" />
        <label className="flex items-center gap-2 text-sm text-cream-50/70 cursor-pointer">
          <input type="checkbox" checked={isPublic} onChange={e => setIsPublic(e.target.checked)} />
          公开
        </label>
        <div className="flex gap-2">
          <button className="velvet-btn flex-1 text-sm py-1.5" onClick={handleSubmit} disabled={saving}>
            {saving ? '保存中...' : '保存'}
          </button>
          <button className="velvet-btn-outline flex-1 text-sm py-1.5" onClick={onClose}>取消</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── 图片管理区 ── */
function AlbumMediaSection({
  albumId, album, onRemove, onUploaded,
}: {
  albumId: string; album?: Album; onRemove: (mediaId: string) => void; onUploaded: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const media = album?.media || [];

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    const urls: { url: string; thumbnailUrl?: string; microUrl?: string }[] = [];
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      try {
        const form = new FormData();
        form.append('image', file);
        const res = await axios.post(`${API}/upload/image`, form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        }).then(r => r.data);
        urls.push({ url: res.data.url, thumbnailUrl: res.data.thumbnailUrl, microUrl: res.data.microUrl });
      } catch { /* skip */ }
    }
    if (urls.length > 0) {
      await axios.post(`${API}/albums/${albumId}/media`, { urls });
      onUploaded();
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-cream-50/35 text-[10px]">{media.length} 张图片</span>
        <button
          className="text-aurora-mint/70 hover:text-aurora-mint text-xs transition-colors"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? '上传中...' : '+ 添加图片'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {media.map(m => (
          <div key={m.id} className="relative group w-16 h-16 rounded-lg overflow-hidden border border-cream-50/10">
            <img src={getMediaUrl(m.thumbnailUrl || m.url)} alt="" className="w-full h-full object-cover" />
            <button
              className="absolute inset-0 bg-ink-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-rose-300 text-xs transition-opacity"
              onClick={() => { if (confirm('移除这张图片？')) onRemove(m.id); }}
            >×</button>
          </div>
        ))}
        {media.length === 0 && (
          <span className="text-cream-50/20 text-xs py-2">还没有图片，点上方按钮添加</span>
        )}
      </div>
    </div>
  );
}
