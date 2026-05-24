'use client';

import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { motion } from 'framer-motion';
import { getMediaUrl } from '@/lib/utils';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003/api';

interface AboutData {
  avatar: string;
  nickname: string;
  signature: string;
  bio: string;
  location: string;
  birthday: string;
  qq: string;
  wechat: string;
  email: string;
  github: string;
  twitter: string;
  weibo: string;
  website: string;
  tags: string[];
  quote: string;
  quoteAuthor: string;
  moodToday: string;
  moodKeyword: string;
  moodLastHeartbeat: string;
  siteStartedAt: string;
}

interface AboutMilestone {
  id: string;
  date: string;
  title: string;
  description?: string;
}

function uploadImage(file: File) {
  const form = new FormData();
  form.append('image', file);
  return axios.post(`${API}/upload/image`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data);
}

export default function AboutEditor() {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-about'],
    queryFn: () => axios.get(`${API}/site-settings/about`).then(r => r.data),
  });

  const about: AboutData = data?.data || {
    avatar: '', nickname: '酥鱼', signature: '写代码的，也写心情。',
    bio: '', location: '', birthday: '',
    qq: '', wechat: '', email: '', github: '', twitter: '', weibo: '', website: '',
    tags: [], quote: '', quoteAuthor: '',
    moodToday: '', moodKeyword: '', moodLastHeartbeat: '',
    siteStartedAt: '',
  };

  const [form, setForm] = useState<AboutData>(about);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (data?.data && !initialized) {
      const d = data.data;
      setForm({
        avatar: d.avatar || '',
        nickname: d.nickname || '酥鱼',
        signature: d.signature || '写代码的，也写心情。',
        bio: d.bio || '',
        location: d.location || '',
        birthday: d.birthday || '',
        qq: d.qq || '',
        wechat: d.wechat || '',
        email: d.email || '',
        github: d.github || '',
        twitter: d.twitter || '',
        weibo: d.weibo || '',
        website: d.website || '',
        tags: Array.isArray(d.tags) ? d.tags : [],
        quote: d.quote || '',
        quoteAuthor: d.quoteAuthor || '',
        moodToday: d.moodToday || '',
        moodKeyword: d.moodKeyword || '',
        moodLastHeartbeat: d.moodLastHeartbeat || '',
        siteStartedAt: d.siteStartedAt || '',
      });
      setInitialized(true);
    }
  }, [data, initialized]);

  const saveField = useCallback(async (key: string, value: any) => {
    setSaving(true);
    try {
      // Map frontend keys to backend db keys
      const keyMap: Record<string, string> = {
        avatar: 'about_avatar',
        nickname: 'about_nickname',
        signature: 'about_signature',
        bio: 'about_bio',
        location: 'about_location',
        birthday: 'about_birthday',
        qq: 'about_qq',
        wechat: 'about_wechat',
        email: 'about_email',
        github: 'about_github',
        twitter: 'about_twitter',
        weibo: 'about_weibo',
        website: 'about_website',
        tags: 'about_tags',
        quote: 'about_quote',
        quoteAuthor: 'about_quote_author',
        moodToday: 'mood_today',
        moodKeyword: 'mood_keyword',
        moodLastHeartbeat: 'mood_last_heartbeat',
        siteStartedAt: 'site_started_at',
      };
      const dbKey = keyMap[key] || key;
      const dbValue = Array.isArray(value) ? JSON.stringify(value) : String(value);
      await axios.patch(`${API}/site-settings/about`, { [dbKey]: dbValue });
      queryClient.invalidateQueries({ queryKey: ['admin-about'] });
      setMsg('已保存');
      setTimeout(() => setMsg(''), 1500);
    } catch { setMsg('保存失败'); }
    setSaving(false);
  }, [queryClient]);

  const saveMultiple = useCallback(async (fields: Record<string, any>) => {
    setSaving(true);
    try {
      const keyMap: Record<string, string> = {
        tags: 'about_tags',
        quote: 'about_quote',
        quoteAuthor: 'about_quote_author',
        moodToday: 'mood_today',
        moodKeyword: 'mood_keyword',
        moodLastHeartbeat: 'mood_last_heartbeat',
        siteStartedAt: 'site_started_at',
      };
      const payload: Record<string, string> = {};
      for (const [k, v] of Object.entries(fields)) {
        const dbKey = keyMap[k] || k;
        payload[dbKey] = Array.isArray(v) ? JSON.stringify(v) : String(v);
      }
      await axios.patch(`${API}/site-settings/about`, payload);
      queryClient.invalidateQueries({ queryKey: ['admin-about'] });
      setMsg('保存成功');
      setTimeout(() => setMsg(''), 1500);
    } catch { setMsg('保存失败'); }
    setSaving(false);
  }, [queryClient]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    try {
      const res = await uploadImage(file);
      const url = res.data.url;
      setForm(prev => ({ ...prev, avatar: url }));
      await saveField('avatar', url);
    } catch { setMsg('头像上传失败'); }
    setAvatarUploading(false);
  };

  const socialFields: { key: keyof AboutData; label: string; placeholder: string }[] = [
    { key: 'github', label: 'GitHub', placeholder: 'https://github.com/...' },
    { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/...' },
    { key: 'weibo', label: '微博', placeholder: 'https://weibo.com/...' },
    { key: 'website', label: '网站', placeholder: 'https://...' },
    { key: 'email', label: '邮箱', placeholder: 'your@email.com' },
    { key: 'qq', label: 'QQ', placeholder: 'QQ号' },
    { key: 'wechat', label: '微信', placeholder: '微信号' },
  ];

  if (isLoading) {
    return <div className="velvet-card text-center text-cream-50/40 p-10">加载中...</div>;
  }

  return (
    <div className="space-y-6">
      {/* ===== Password ===== */}
      <PasswordEditor />

      {/* Avatar */}
      <div className="velvet-card p-5 space-y-4">
        <p className="eyebrow">头像</p>
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full overflow-hidden bg-cream-50/5 flex items-center justify-center"
            style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.06)' }}>
            {form.avatar ? (
              <img src={getMediaUrl(form.avatar)} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-cream-50/30 text-3xl">👤</span>
            )}
          </div>
          <label className="velvet-btn-outline text-sm py-1.5 px-4 cursor-pointer">
            {avatarUploading ? '上传中...' : '更换头像'}
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </label>
        </div>
      </div>

      {/* Profile */}
      <div className="velvet-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <p className="eyebrow">个人信息</p>
          <button className="text-xs text-aurora-mint/70 hover:text-aurora-mint"
            onClick={() => saveMultiple({
              nickname: form.nickname, signature: form.signature,
              bio: form.bio, location: form.location, birthday: form.birthday,
            })}>保存</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-cream-50/50 text-xs mb-1.5 block">昵称</label>
            <input className="velvet-input" value={form.nickname} onChange={e => setForm(prev => ({ ...prev, nickname: e.target.value }))} />
          </div>
          <div>
            <label className="text-cream-50/50 text-xs mb-1.5 block">一句话签名</label>
            <input className="velvet-input" value={form.signature} onChange={e => setForm(prev => ({ ...prev, signature: e.target.value }))} placeholder="写代码的，也写心情。" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-cream-50/50 text-xs mb-1.5 block">个人简介</label>
            <textarea className="velvet-input min-h-[80px] resize-y" value={form.bio} onChange={e => setForm(prev => ({ ...prev, bio: e.target.value }))} placeholder="介绍一下自己..." />
          </div>
          <div>
            <label className="text-cream-50/50 text-xs mb-1.5 block">所在地</label>
            <input className="velvet-input" value={form.location} onChange={e => setForm(prev => ({ ...prev, location: e.target.value }))} placeholder="如：邯郸" />
          </div>
          <div>
            <label className="text-cream-50/50 text-xs mb-1.5 block">生日</label>
            <input className="velvet-input" type="date" value={form.birthday?.substring(0, 10) || ''} onChange={e => setForm(prev => ({ ...prev, birthday: e.target.value }))} />
          </div>
        </div>
      </div>

      {/* Tags */}
      <TagEditor tags={form.tags} onSave={(tags) => saveField('tags', tags)} />

      {/* Quote */}
      <div className="velvet-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <p className="eyebrow">引语 💬</p>
          <button className="text-xs text-aurora-mint/70 hover:text-aurora-mint"
            onClick={() => saveMultiple({ quote: form.quote, quoteAuthor: form.quoteAuthor })}>保存</button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-cream-50/50 text-xs mb-1.5 block">引语内容</label>
            <textarea className="velvet-input min-h-[60px] resize-y" value={form.quote} onChange={e => setForm(prev => ({ ...prev, quote: e.target.value }))} placeholder="一句打动人心的话..." />
          </div>
          <div>
            <label className="text-cream-50/50 text-xs mb-1.5 block">出处（可选）</label>
            <input className="velvet-input" value={form.quoteAuthor} onChange={e => setForm(prev => ({ ...prev, quoteAuthor: e.target.value }))} placeholder="如：某个安静的深夜" />
          </div>
        </div>
      </div>

      {/* Mood */}
      <div className="velvet-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <p className="eyebrow">心情记录 🌙</p>
          <button className="text-xs text-aurora-mint/70 hover:text-aurora-mint"
            onClick={() => saveMultiple({ moodToday: form.moodToday, moodKeyword: form.moodKeyword, moodLastHeartbeat: form.moodLastHeartbeat })}>保存</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-cream-50/50 text-xs mb-1.5 block">今日情绪</label>
            <input className="velvet-input" value={form.moodToday} onChange={e => setForm(prev => ({ ...prev, moodToday: e.target.value }))} placeholder="如：😊 平静" />
          </div>
          <div>
            <label className="text-cream-50/50 text-xs mb-1.5 block">关键词</label>
            <input className="velvet-input" value={form.moodKeyword} onChange={e => setForm(prev => ({ ...prev, moodKeyword: e.target.value }))} placeholder="如：温柔、安静" />
          </div>
          <div>
            <label className="text-cream-50/50 text-xs mb-1.5 block">最近一次心动</label>
            <input className="velvet-input" value={form.moodLastHeartbeat} onChange={e => setForm(prev => ({ ...prev, moodLastHeartbeat: e.target.value }))} placeholder="如：看到夕阳" />
          </div>
        </div>
      </div>

      {/* Site Config */}
      <div className="velvet-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <p className="eyebrow">站点设置</p>
          <button className="text-xs text-aurora-mint/70 hover:text-aurora-mint"
            onClick={() => saveField('siteStartedAt', form.siteStartedAt)}>保存</button>
        </div>
        <div>
          <label className="text-cream-50/50 text-xs mb-1.5 block">建站日期</label>
          <input className="velvet-input" type="date" value={form.siteStartedAt?.substring(0, 10) || ''} onChange={e => setForm(prev => ({ ...prev, siteStartedAt: e.target.value }))} />
          <p className="text-cream-50/20 text-xs mt-1">用于计算「已运行 XX 天」</p>
        </div>
      </div>

      {/* Social Links */}
      <div className="velvet-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <p className="eyebrow">社交链接</p>
          <button className="text-xs text-aurora-mint/70 hover:text-aurora-mint"
            onClick={() => saveMultiple(Object.fromEntries(socialFields.map(f => [f.key, form[f.key]])))}>保存</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {socialFields.map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="text-cream-50/50 text-xs mb-1.5 block">{label}</label>
              <input className="velvet-input" value={form[key] as string || ''} onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))} placeholder={placeholder} />
            </div>
          ))}
        </div>
      </div>

      {/* About Timeline */}
      <AboutTimelineEditor />

      {/* Music */}
      <MusicPlaylistEditor />

      {msg && (
        <motion.span
          key={msg}
          initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
          className="text-sm font-serif italic text-aurora-mint"
        >
          {msg}
        </motion.span>
      )}
    </div>
  );
}

/** Tag editor */
function TagEditor({ tags, onSave }: { tags: string[]; onSave: (tags: string[]) => void }) {
  const [input, setInput] = useState('');
  const [localTags, setLocalTags] = useState<string[]>(tags);

  useEffect(() => { setLocalTags(tags); }, [tags]);

  const addTag = () => {
    const trimmed = input.trim();
    if (trimmed && !localTags.includes(trimmed)) {
      const updated = [...localTags, trimmed];
      setLocalTags(updated);
      setInput('');
    }
  };

  const removeTag = (i: number) => {
    setLocalTags(prev => prev.filter((_, idx) => idx !== i));
  };

  return (
    <div className="velvet-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <p className="eyebrow">标签徽章 🏷️</p>
        <button className="text-xs text-aurora-mint/70 hover:text-aurora-mint"
          onClick={() => onSave(localTags)}>保存</button>
      </div>
      <p className="text-cream-50/25 text-xs">显示在头像下方，如：全栈开发、UI/UX、开源爱好者</p>
      <div className="flex items-center gap-2">
        <input className="velvet-input flex-1" value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
          placeholder="输入标签后回车..." />
        <button className="velvet-btn-outline text-xs py-2 px-4" onClick={addTag}>添加</button>
      </div>
      {localTags.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {localTags.map((tag, i) => (
            <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream-50/5 border border-cream-50/10 text-xs text-cream-50/70">
              {tag}
              <button className="text-cream-50/30 hover:text-rose-300" onClick={() => removeTag(i)}>×</button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** About Timeline Editor */
function AboutTimelineEditor() {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [dirty, setDirty] = useState(false);

  const { data: timelineData, isLoading } = useQuery({
    queryKey: ['admin-about-timeline'],
    queryFn: () => axios.get(`${API}/site-settings/about-timeline`).then(r => r.data),
  });

  const rawTimeline: AboutMilestone[] = timelineData?.data || [];
  const [milestones, setMilestones] = useState<AboutMilestone[]>([]);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!initialized) {
      setMilestones(rawTimeline.length ? rawTimeline : []);
      setInitialized(true);
    }
  }, [rawTimeline, initialized]);

  const addMilestone = () => {
    setMilestones(prev => [
      ...prev,
      { id: `ms_${Date.now()}`, date: '', title: '', description: '' },
    ]);
    setDirty(true);
  };

  const updateMilestone = (id: string, field: keyof AboutMilestone, value: string) => {
    setMilestones(prev => prev.map(m => m.id === id ? { ...m, [field]: value } : m));
    setDirty(true);
  };

  const removeMilestone = (id: string) => {
    setMilestones(prev => prev.filter(m => m.id !== id));
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const valid = milestones.filter(m => m.title && m.date);
      await axios.patch(`${API}/site-settings/about-timeline`, { timeline: valid });
      queryClient.invalidateQueries({ queryKey: ['admin-about-timeline'] });
      queryClient.invalidateQueries({ queryKey: ['about-timeline'] });
      setDirty(false);
      setMsg('时间轴已保存');
      setTimeout(() => setMsg(''), 1500);
    } catch { setMsg('保存失败'); }
    setSaving(false);
  };

  if (isLoading) return null;

  return (
    <div className="velvet-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <p className="eyebrow">成长轨迹 ⏳</p>
        <div className="flex items-center gap-2">
          <button className="velvet-btn-outline text-xs py-1 px-3" onClick={addMilestone}>+ 添加节点</button>
          <button className="text-xs text-aurora-mint/70 hover:text-aurora-mint disabled:opacity-30"
            disabled={saving || !dirty} onClick={handleSave}>
            {saving ? '保存中...' : '保存'}
          </button>
        </div>
      </div>
      <p className="text-cream-50/25 text-xs">显示在关于页的「成长轨迹」板块，按日期倒序排列。</p>

      {milestones.length === 0 ? (
        <p className="text-cream-50/25 text-xs py-3">暂无节点，点击上方按钮添加</p>
      ) : (
        <div className="space-y-3">
          {milestones.map((ms) => (
            <div key={ms.id} className="grid grid-cols-1 sm:grid-cols-8 gap-2 items-start p-3 rounded-2xl bg-cream-50/[0.02]">
              <div className="sm:col-span-2">
                <label className="text-cream-50/35 text-[10px] mb-1 block">日期</label>
                <input type="date" className="velvet-input text-sm py-2"
                  value={ms.date?.substring(0, 10) || ''}
                  onChange={e => updateMilestone(ms.id, 'date', e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className="text-cream-50/35 text-[10px] mb-1 block">标题 *</label>
                <input className="velvet-input text-sm py-2" placeholder="如：网站正式上线"
                  value={ms.title} onChange={e => updateMilestone(ms.id, 'title', e.target.value)} />
              </div>
              <div className="sm:col-span-3">
                <label className="text-cream-50/35 text-[10px] mb-1 block">描述（可选）</label>
                <input className="velvet-input text-sm py-2" placeholder="如：weisu.space 域名启用"
                  value={ms.description || ''} onChange={e => updateMilestone(ms.id, 'description', e.target.value)} />
              </div>
              <div className="sm:col-span-1 flex items-end justify-end h-full pt-5">
                <button className="text-rose-300/50 hover:text-rose-300 text-xs py-2 transition-colors"
                  onClick={() => removeMilestone(ms.id)}>删除</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {msg && <span className="text-sm font-serif italic text-aurora-mint">{msg}</span>}
    </div>
  );
}

/** Password Editor */
function PasswordEditor() {
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSave = async () => {
    if (!newPwd || newPwd.length < 4) { setMsg('新密码至少4位'); return; }
    setSaving(true);
    try {
      await axios.patch(`${API}/site-settings/password`, { oldPassword: oldPwd, newPassword: newPwd });
      setMsg('密码修改成功');
      setOldPwd(''); setNewPwd('');
    } catch (err: any) {
      setMsg(err.response?.data?.message || '修改失败');
    }
    setSaving(false);
  };

  return (
    <div className="velvet-card p-5 space-y-4">
      <p className="eyebrow">修改登录密码</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className="text-cream-50/50 text-xs mb-1.5 block">旧密码</label><input className="velvet-input" type="password" value={oldPwd} onChange={e => setOldPwd(e.target.value)} /></div>
        <div><label className="text-cream-50/50 text-xs mb-1.5 block">新密码（至少4位）</label><input className="velvet-input" type="password" value={newPwd} onChange={e => setNewPwd(e.target.value)} /></div>
      </div>
      <div className="flex items-center gap-3">
        <button className="velvet-btn" disabled={saving} onClick={handleSave}>{saving ? '修改中...' : '修改密码'}</button>
        {msg && <span className="text-sm font-serif italic text-aurora-mint">{msg}</span>}
      </div>
    </div>
  );
}

/** Music Playlist Editor */
function MusicPlaylistEditor() {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const { data: playlistData } = useQuery({
    queryKey: ['music-playlist'],
    queryFn: () => axios.get(`${API}/site-settings/music`).then(r => r.data),
  });

  const playlist: { title: string; artist: string; url: string }[] = playlistData?.data || [];
  const [songs, setSongs] = useState(playlist);
  const [dirty, setDirty] = useState(false);

  if (!dirty && playlist.length > 0 && songs.length === 0) setSongs(playlist);

  const addSong = () => { setSongs(prev => [...prev, { title: '', artist: '', url: '' }]); setDirty(true); };
  const updateSong = (i: number, field: string, value: string) => { setSongs(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: value } : s)); setDirty(true); };
  const removeSong = (i: number) => { setSongs(prev => prev.filter((_, idx) => idx !== i)); setDirty(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      const valid = songs.filter(s => s.title && s.url);
      await axios.patch(`${API}/site-settings/music`, { playlist: valid });
      queryClient.invalidateQueries({ queryKey: ['music-playlist'] });
      setDirty(false);
      setMsg('保存成功');
      setTimeout(() => setMsg(''), 1500);
    } catch { setMsg('保存失败'); }
    setSaving(false);
  };

  return (
    <div className="velvet-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <p className="eyebrow">背景音乐 🎵</p>
        <button className="velvet-btn-outline text-xs py-1 px-3" onClick={addSong}>+ 添加歌曲</button>
      </div>
      {songs.map((s, i) => (
        <div key={i} className="grid grid-cols-3 sm:grid-cols-5 gap-2 items-start">
          <input className="velvet-input text-sm sm:col-span-2" placeholder="歌名" value={s.title} onChange={e => updateSong(i, 'title', e.target.value)} />
          <input className="velvet-input text-sm" placeholder="歌手" value={s.artist} onChange={e => updateSong(i, 'artist', e.target.value)} />
          <input className="velvet-input text-sm sm:col-span-1" placeholder="音频链接" value={s.url} onChange={e => updateSong(i, 'url', e.target.value)} />
          <button className="text-rose-300/60 hover:text-rose-300 text-xs py-2" onClick={() => removeSong(i)}>✕</button>
        </div>
      ))}
      {songs.length === 0 && <p className="text-cream-50/25 text-xs">暂无歌曲</p>}
      <div className="flex items-center gap-3">
        <button className="velvet-btn" disabled={saving || !dirty} onClick={handleSave}>{saving ? '保存中...' : '保存歌单'}</button>
        {msg && <span className="text-sm font-serif italic text-aurora-mint">{msg}</span>}
      </div>
    </div>
  );
}
