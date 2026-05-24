'use client';

import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { getMediaUrl } from '@/lib/utils';
import MomentManager from '@/components/admin/MomentManager';
import CommentManager from '@/components/admin/CommentManager';
import AlbumManager from '@/components/admin/AlbumManager';
import AboutEditor from '@/components/admin/AboutEditor';
import AlbumImageForm from '@/components/admin/AlbumImageForm';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003/api';

const MOODS = ['开心', '平静', '感恩', '兴奋', '疲惫', 'emo', '期待', '怀旧'];
const WEATHERS = ['晴天', '多云', '雨天', '雪天', '大风', '阴天', '雾霾'];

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

type Moment = {
  id: string; content: string; mood?: string; weather?: string; location?: string;
  tags?: { tag: { name: string } }[]; media?: { type: string; url: string }[]; createdAt: string;
};

type Tab = 'publish' | 'manage' | 'about';
type PublishTab = 'moment' | 'album-image';
type ManageTab = 'moments' | 'comments' | 'albums';

function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [pwd, setPwd] = useState('');
  const [tab, setTab] = useState<Tab>('publish');
  const [publishTab, setPublishTab] = useState<PublishTab>('moment');
  const [manageTab, setManageTab] = useState<ManageTab>('moments');
  const queryClient = useQueryClient();

  const handleLogin = async () => {
    try {
      const res = await axios.post(`${API}/auth/login`, { username: 'suyu', password: pwd });
      if (res.data?.success) {
        sessionStorage.setItem('admin_auth', '1');
        setAuthed(true);
      } else {
        alert('密码错误');
        setPwd('');
      }
    } catch {
      alert('密码错误');
      setPwd('');
    }
  };

  // Auth restore
  if (typeof window !== 'undefined' && !authed) {
    if (sessionStorage.getItem('admin_auth') === '1') setAuthed(true);
  }

  if (!authed) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <motion.div
          className="velvet-card w-full max-w-sm p-7 space-y-5"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="text-center">
            <p className="eyebrow">Private — Admin</p>
            <h1 className="font-serif italic text-cream-50 text-3xl mt-1.5 leading-none">
              Suyu&apos;s <em>desk.</em>
            </h1>
          </div>
          <input
            type="password"
            className="velvet-input text-center"
            placeholder="管理密码"
            value={pwd}
            onChange={e => setPwd(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleLogin(); }}
          />
          <button
            className="velvet-btn w-full"
            onClick={handleLogin}
          >
            进入
          </button>
        </motion.div>
      </div>
    );
  }

  const tabHeaders: Record<Tab, { en: string; cn: string; em: string }> = {
    publish: { en: 'Compose', cn: 'New moment.', em: 'publish' },
    manage: { en: 'Manage', cn: 'Desk control.', em: 'manage' },
    about: { en: 'Profile', cn: 'About page.', em: 'about' },
  };

  return (
    <div className="space-y-5">
      <header className="flex items-end justify-between pt-2">
        <div>
          <p className="eyebrow">{tabHeaders[tab].en} —</p>
          <h1 className="font-serif italic text-cream-50 text-3xl mt-1.5 leading-none">
            {tab === 'publish' && <><em>New</em> moment.</>}
            {tab === 'manage' && <>Desk <em>control.</em></>}
            {tab === 'about' && <><em>About</em> page.</>}
          </h1>
        </div>
        <button
          className="text-cream-50/45 hover:text-cream-50 text-sm font-serif italic transition-colors"
          onClick={() => { sessionStorage.removeItem('admin_auth'); setAuthed(false); }}
        >
          退出
        </button>
      </header>

      {/* Main tabs */}
      <div className="flex gap-1 p-1 velvet-card max-w-fit">
        {([
          { key: 'publish' as Tab, label: '发布' },
          { key: 'manage' as Tab, label: '管理' },
          { key: 'about' as Tab, label: '关于' },
        ]).map(t => (
          <button
            key={t.key}
            className={`px-4 py-1.5 rounded-xl text-sm transition-all font-serif italic ${
              tab === t.key ? 'velvet-btn !py-1.5' : 'text-cream-50/40 hover:text-cream-50/70'
            }`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="hairline" />

      <AnimatePresence mode="wait">
        {/* ===== PUBLISH ===== */}
        {tab === 'publish' && (
          <motion.div key="publish" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-5">
            {/* Publish sub-tabs */}
            <div className="flex gap-1 p-1 velvet-card max-w-fit">
              {([
                { key: 'moment' as PublishTab, label: '发动态' },
                { key: 'album-image' as PublishTab, label: '发图到相册' },
              ]).map(item => (
                <button
                  key={item.key}
                  className={`px-3 py-1 rounded-xl text-xs transition-all ${
                    publishTab === item.key
                      ? 'bg-cream-50/12 text-cream-50'
                      : 'text-cream-50/35 hover:text-cream-50/60'
                  }`}
                  onClick={() => setPublishTab(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {publishTab === 'moment' ? (
                <motion.div key="moment" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                  <MomentFormWithTime onSuccess={() => queryClient.invalidateQueries({ queryKey: ['admin-moments'] })} />
                  <div className="mt-7">
                    <RecentMoments />
                  </div>
                </motion.div>
              ) : (
                <motion.div key="album-image" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                  <AlbumImageForm />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ===== MANAGE ===== */}
        {tab === 'manage' && (
          <motion.div key="manage" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-5">
            {/* Sub-tabs */}
            <div className="flex gap-1 p-1 velvet-card max-w-fit">
              {([
                { key: 'moments' as ManageTab, label: '动态管理' },
                { key: 'comments' as ManageTab, label: '评论管理' },
                { key: 'albums' as ManageTab, label: '相册管理' },
              ]).map(item => (
                <button
                  key={item.key}
                  className={`px-3 py-1 rounded-xl text-xs transition-all ${
                    manageTab === item.key
                      ? 'bg-cream-50/12 text-cream-50'
                      : 'text-cream-50/35 hover:text-cream-50/60'
                  }`}
                  onClick={() => setManageTab(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={manageTab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                {manageTab === 'moments' && <MomentManager />}
                {manageTab === 'comments' && <CommentManager />}
                {manageTab === 'albums' && <AlbumManager />}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}

        {/* ===== ABOUT ===== */}
        {tab === 'about' && (
          <motion.div key="about" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <AboutEditor />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Publish form with custom date/time picker */
function MomentFormWithTime({ onSuccess }: { onSuccess: () => void }) {
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('');
  const [weather, setWeather] = useState('');
  const [location, setLocation] = useState('');
  const [tags, setTags] = useState('');
  const [createdAt, setCreatedAt] = useState('');
  const [images, setImages] = useState<{ file: File; preview: string; uploading: boolean }[]>([]);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'posting' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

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
    if (!content.trim()) { alert('写点什么吧'); return; }
    setStatus('uploading'); setMsg('');
    const uploadedUrls: { type: string; url: string }[] = [];
    for (let i = 0; i < images.length; i++) {
      setImages(prev => prev.map((img, idx) => idx === i ? { ...img, uploading: true } : img));
      try {
        const compressed = await compressImage(images[i].file);
        const res = await uploadImage(compressed);
        uploadedUrls.push({ type: 'image', url: res.data.url });
      } catch {
        setStatus('error'); setMsg(`第 ${i + 1} 张图片上传失败`); return;
      }
    }
    setStatus('posting');
    try {
      const tagList = tags.split(/[,，]/).map(t => t.trim()).filter(Boolean);
      const body: any = {
        content: content.trim(), mood: mood || undefined, weather: weather || undefined,
        location: location || undefined, media: uploadedUrls.length ? uploadedUrls : undefined,
        tags: tagList.length ? tagList : undefined,
      };
      if (createdAt) {
        body.createdAt = new Date(createdAt).toISOString();
      }
      await axios.post(`${API}/moments`, body);
      setStatus('done'); setMsg('已发布');
      setContent(''); setMood(''); setWeather(''); setLocation(''); setTags('');
      setCreatedAt('');
      images.forEach(i => URL.revokeObjectURL(i.preview)); setImages([]);
      onSuccess();
      setTimeout(() => { setStatus('idle'); setMsg(''); }, 2000);
    } catch { setStatus('error'); setMsg('发布失败，请重试'); }
  };

  return (
    <div className="velvet-card p-5 space-y-4">
      <div>
        <label className="eyebrow mb-2 block">Content *</label>
        <textarea
          className="velvet-input min-h-[140px] resize-y"
          placeholder="今天发生了什么..."
          value={content} onChange={e => setContent(e.target.value)}
        />
      </div>

      {/* Custom time */}
      <div>
        <label className="eyebrow mb-2 block">发布时间（不选则为当前时间）</label>
        <input
          type="datetime-local"
          className="velvet-input w-full max-w-full"
          value={createdAt}
          onChange={e => setCreatedAt(e.target.value)}
        />
        <p className="text-cream-50/20 text-xs mt-1">如选择昨天 9:00，动态会显示为昨天发布</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="eyebrow mb-2 block">Mood</label>
          <div className="flex flex-wrap gap-1.5">
            {MOODS.map(m => (
              <button key={m} type="button"
                className={`velvet-tag ${mood === m ? 'velvet-tag-mood !text-rose-200' : ''}`}
                onClick={() => setMood(mood === m ? '' : m)}>{m}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="eyebrow mb-2 block">Weather</label>
          <div className="flex flex-wrap gap-1.5">
            {WEATHERS.map(w => (
              <button key={w} type="button"
                className={`velvet-tag ${weather === w ? 'velvet-tag-gold' : ''}`}
                onClick={() => setWeather(weather === w ? '' : w)}>{w}</button>
            ))}
          </div>
        </div>
      </div>
      <div>
        <label className="eyebrow mb-2 block">Location</label>
        <input className="velvet-input" placeholder="如：杭州西湖" value={location} onChange={e => setLocation(e.target.value)} />
      </div>
      <div>
        <label className="eyebrow mb-2 block">Tags（逗号分隔）</label>
        <input className="velvet-input" placeholder="如：日常, 美食, 旅行" value={tags} onChange={e => setTags(e.target.value)} />
      </div>
      <div>
        <label className="eyebrow mb-2 block">Images</label>
        <div className="flex flex-wrap gap-2.5 mb-3">
          {images.map((img, idx) => (
            <div key={idx} className="relative w-20 h-20 rounded-2xl overflow-hidden border border-cream-50/12">
              <img src={img.preview} alt="" className="w-full h-full object-cover" />
              {img.uploading && (
                <div className="absolute inset-0 bg-ink-950/55 flex items-center justify-center">
                  <div className="velvet-spinner !w-5 !h-5" />
                </div>
              )}
              <button className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-cream-50 text-ink-900 rounded-full text-xs flex items-center justify-center" onClick={() => removeImage(idx)}>×</button>
            </div>
          ))}
          <button
            className="w-20 h-20 rounded-2xl border border-dashed border-cream-50/20 flex items-center justify-center text-cream-50/40 hover:text-cream-50/80 hover:border-cream-50/40 transition-colors"
            onClick={() => fileRef.current?.click()}
          ><span className="text-2xl font-serif">+</span></button>
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handlePickImages} />
      </div>
      <button className="velvet-btn w-full" disabled={status === 'uploading' || status === 'posting'} onClick={handleSubmit}>
        {status === 'uploading' ? '上传图片中...' : status === 'posting' ? '发布中...' : '发布动态'}
      </button>
      {msg && <p className={`text-center text-sm font-serif italic ${status === 'error' ? 'text-rose-300' : 'text-aurora-mint'}`}>{msg}</p>}
    </div>
  );
}

function RecentMoments() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-moments'],
    queryFn: () => axios.get(`${API}/moments?pageSize=20`).then(r => r.data),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => axios.delete(`${API}/moments/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-moments'] }),
  });
  if (isLoading) return <div className="velvet-card text-center text-cream-50/40 p-5">加载中...</div>;
  const moments: Moment[] = data?.list || data?.data?.list || [];
  return (
    <div>
      <p className="eyebrow mb-3">Recent —</p>
      {moments.length === 0 ? (
        <div className="velvet-card text-center text-cream-50/40 py-10">还没有动态</div>
      ) : (
        <div className="space-y-2.5">
          {moments.map((m: Moment) => (
            <div key={m.id} className="velvet-card flex items-start justify-between gap-3 p-4">
              <div className="flex-1 min-w-0">
                <p className="text-cream-50/85 line-clamp-2 text-sm leading-relaxed">{m.content}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {m.mood && <span className="velvet-tag velvet-tag-mood text-[10px] py-0">{m.mood}</span>}
                  {m.weather && <span className="velvet-tag text-[10px] py-0">{m.weather}</span>}
                  {m.location && <span className="velvet-tag text-[10px] py-0">📍 {m.location}</span>}
                  {m.tags?.map(t => <span key={t.tag.name} className="velvet-tag text-[10px] py-0">#{t.tag.name}</span>)}
                </div>
                <p className="text-[11px] text-cream-50/30 mt-1.5 font-serif italic">
                  {new Date(m.createdAt).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              {m.media?.[0] && <img src={getMediaUrl(m.media[0].url)} alt="" className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />}
              <button
                className="text-rose-300/70 hover:text-rose-300 text-xs flex-shrink-0 transition-colors font-serif italic"
                onClick={() => { if (confirm('删除这条动态？')) deleteMutation.mutate(m.id); }}
                disabled={deleteMutation.isPending}
              >{deleteMutation.isPending ? '删除中' : '删除'}</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminPage;
