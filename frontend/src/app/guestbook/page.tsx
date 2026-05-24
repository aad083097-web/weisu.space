'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { api } from '@/services/api';
import { formatDate } from '@/lib/utils';
import { PageHeader, EmptyState } from '@/components/layout/PageHeader';

interface GuestbookEntry {
  id: string;
  nickname: string;
  content: string;
  avatar?: string;
  createdAt: string;
}

export default function GuestbookPage() {
  const queryClient = useQueryClient();
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [content, setContent] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['guestbook'],
    queryFn: async () => {
      const res: any = await api.get('/guestbook');
      return res.data;
    },
  });

  const postMutation = useMutation({
    mutationFn: (payload: { nickname: string; email?: string; content: string }) =>
      api.post('/guestbook', payload),
    onSuccess: () => {
      setNickname('');
      setEmail('');
      setContent('');
      queryClient.invalidateQueries({ queryKey: ['guestbook'] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim() || !content.trim()) return;
    postMutation.mutate({
      nickname: nickname.trim(),
      email: email.trim() || undefined,
      content: content.trim(),
    });
  };

  const list: GuestbookEntry[] = data?.list || [];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Chapter — Guestbook"
        title={<>Whispers <em>welcome.</em></>}
        sub="留下一句话，告诉酥鱼你来过"
        count={list.length}
      />

      {/* —— Form —— */}
      <motion.form
        onSubmit={handleSubmit}
        className="velvet-card p-5 space-y-3"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.6 }}
      >
        <div className="grid grid-cols-2 gap-3">
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="你的名字 *"
            className="velvet-input"
            maxLength={50}
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="邮箱（选填）"
            className="velvet-input"
            maxLength={255}
          />
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="写下你的留言..."
          className="velvet-input resize-none min-h-[120px]"
          maxLength={1000}
        />
        <div className="flex items-center justify-between gap-3">
          <span className="number-mark text-xs">{content.length} / 1000</span>
          <button
            type="submit"
            disabled={!nickname.trim() || !content.trim() || postMutation.isPending}
            className="velvet-btn"
          >
            {postMutation.isPending ? '发送中...' : '寄出留言'}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M5 12H19M19 12L13 6M19 12L13 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </motion.form>

      {/* —— List —— */}
      <div className="space-y-3">
        {isLoading ? (
          [0, 1, 2].map((i) => (
            <div key={i} className="velvet-card p-5 animate-pulse">
              <div className="h-3.5 w-1/4 rounded bg-cream-50/10 mb-3" />
              <div className="h-4 rounded bg-cream-50/8 w-full" />
            </div>
          ))
        ) : !list.length ? (
          <EmptyState text="还没有人留言" sub="Be the first whisper" />
        ) : (
          list.map((entry, i) => (
            <motion.article
              key={entry.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.04 }}
              className="velvet-card p-5"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-400/40 to-aurora-violet/30 flex items-center justify-center text-cream-50 font-serif italic text-sm">
                  {entry.nickname.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-serif italic text-cream-50 text-sm">{entry.nickname}</p>
                  <p className="text-[11px] text-cream-50/40 font-serif italic">
                    {formatDate(entry.createdAt)}
                  </p>
                </div>
                <span className="number-mark text-xs">
                  №{String(list.length - i).padStart(3, '0')}
                </span>
              </div>
              <p className="text-cream-50/80 text-sm leading-relaxed font-serif text-pretty">
                {entry.content}
              </p>
            </motion.article>
          ))
        )}
      </div>
    </div>
  );
}
