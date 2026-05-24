'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

import { api } from '@/services/api';
import { formatDate, getMoodEmoji, getWeatherEmoji, getMediaUrl } from '@/lib/utils';
import { CommentThread } from '@/components/CommentThread';
import { FullscreenViewer } from '@/components/FullscreenViewer';

const GUEST_KEY = 'memgarden_guest';
function getGuestProfileId(): string | null {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    if (!raw) return null;
    return JSON.parse(raw).guestId || null;
  } catch { return null; }
}
function isGuestLoggedIn(): boolean {
  return !!getGuestProfileId();
}

/* ============================================================
   主页面
   ============================================================ */
export default function MomentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<{ id: string; name: string } | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const { data: moment, isLoading } = useQuery({
    queryKey: ['moment', id],
    queryFn: async () => {
      const res: any = await api.get(`/moments/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  const likeMutation = useMutation({
    mutationFn: () => {
      const guestProfileId = getGuestProfileId();
      return api.post('/likes', { momentId: id, guestProfileId });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['moment', id] }),
  });

  const commentMutation = useMutation({
    mutationFn: (content: string) => {
      const guestProfileId = getGuestProfileId();
      return api.post('/comments', {
        momentId: id,
        content,
        parentId: replyTo?.id || undefined,
        guestProfileId,
      });
    },
    onSuccess: () => {
      setCommentText('');
      setReplyTo(null);
      queryClient.invalidateQueries({ queryKey: ['moment', id] });
    },
  });

  // 判断当前用户是否已点赞
  const currentGuestId = useMemo(() => getGuestProfileId(), []);
  const isLiked = useMemo(() =>
    moment?.likes?.some((l: any) => l.guestProfileId === currentGuestId),
    [moment, currentGuestId]
  );
  const canInteract = !!(isGuestLoggedIn());

  // 获取评论作者信息（user 或 guestProfile）
  const getAuthor = (c: any) => {
    if (c.user) return { name: c.user.nickname || c.user.username, avatar: c.user.avatar, initial: (c.user.nickname || c.user.username)?.charAt(0) || '?' };
    if (c.guestProfile) return { name: c.guestProfile.nickname, avatar: c.guestProfile.avatar, initial: c.guestProfile.nickname?.charAt(0) || '?' };
    return { name: '匿名', avatar: null, initial: '?' };
  };
  const mediaList = useMemo(() => (moment as any)?.media || [], [moment]);
  const lightboxImages = useMemo(
    () => mediaList.map((m: any) => ({ url: getMediaUrl(m.url) })),
    [mediaList],
  );

  if (isLoading) {
    return (
      <div className="velvet-card p-6 space-y-3">
        <div className="h-4 bg-cream-50/6 rounded w-1/3" />
        <div className="h-6 bg-cream-50/6 rounded w-3/4" />
        <div className="aspect-video bg-cream-50/5 rounded-2xl" />
      </div>
    );
  }

  if (!moment) {
    return (
      <div className="velvet-card p-12 text-center space-y-4">
        <p className="font-serif italic text-cream-50/70 text-2xl">这页找不到了</p>
        <button onClick={() => router.back()} className="velvet-btn-ghost">返回</button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-2 safe-bottom">
      <button
        onClick={() => router.back()}
        className="text-cream-50/60 hover:text-cream-50 text-sm flex items-center gap-1.5 transition-colors font-serif italic"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M14 6L8 12L14 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        返回
      </button>

      <motion.article
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="velvet-card p-6"
      >
        {/* Meta */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <p className="number-mark text-xs">— A Moment</p>
            <time className="font-serif italic text-cream-50 text-lg block mt-1 leading-tight">
              {formatDate(moment.createdAt)}
            </time>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {moment.weather && (
              <span className="velvet-tag">{getWeatherEmoji(moment.weather)} {moment.weather}</span>
            )}
            {moment.mood && (
              <span className="velvet-tag velvet-tag-mood">
                {getMoodEmoji(moment.mood)} {moment.mood}
              </span>
            )}
          </div>
        </div>

        <div className="hairline mb-5" />

        {/* Content */}
        <p className="font-serif text-cream-50/95 text-[1.1rem] leading-relaxed whitespace-pre-wrap text-pretty mb-6">
          {moment.content}
        </p>

        {/* Media — 自适应网格 */}
        {mediaList.length > 0 && (() => {
          const count = mediaList.length;
          let gridClass = 'grid-cols-3';
          if (count === 1) gridClass = 'grid-cols-1';
          else if (count === 2) gridClass = 'grid-cols-2';
          else if (count === 4) gridClass = 'grid-cols-2';
          const isSingle = count === 1;
          return (
            <div className={`grid ${gridClass} gap-1.5 mb-6`}>
              {mediaList.map((media: any, i: number) => (
                <motion.div
                  key={media.id}
                  className={`photo-frame cursor-pointer ${isSingle ? '' : 'aspect-square'}`}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: Math.min(i * 0.04, 0.3) }}
                  onClick={() => setLightboxIdx(i)}
                >
                  <img
                    src={getMediaUrl(media.thumbnailUrl || media.url)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]"
                  />
                </motion.div>
              ))}
            </div>
          );
        })()}

        {/* Footer */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {moment.location && (
            <span className="velvet-tag velvet-tag-gold">📍 {moment.location}</span>
          )}
          {moment.tags?.map(({ tag }: any) => (
            <span key={tag.id} className="velvet-tag">#{tag.name}</span>
          ))}
        </div>

        <div className="hairline mb-4" />

        <div className="flex items-center gap-5 text-cream-50/65 text-sm">
          <button
            onClick={() => canInteract && likeMutation.mutate()}
            disabled={!canInteract}
            className={`flex items-center gap-2 transition-colors ${canInteract ? 'hover:text-rose-300' : 'opacity-50 cursor-not-allowed'} ${isLiked ? 'text-rose-400' : ''}`}
            title={canInteract ? '点赞' : '请先设置昵称才能点赞'}
          >
            <span className="text-base">{isLiked ? '♥' : '♡'}</span>
            {moment._count?.likes || 0}
          </button>
          <span className="flex items-center gap-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M4 6.5C4 5.4 4.9 4.5 6 4.5H18C19.1 4.5 20 5.4 20 6.5V15.5C20 16.6 19.1 17.5 18 17.5H9L4.5 21V6.5Z"
                stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
            {moment._count?.comments || 0}
          </span>
          <span className="flex items-center gap-2 ml-auto text-cream-50/40 text-xs">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
              <path d="M2.5 12C4 8 7.5 5.5 12 5.5C16.5 5.5 20 8 21.5 12C20 16 16.5 18.5 12 18.5C7.5 18.5 4 16 2.5 12Z"
                stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            {moment.viewCount}
          </span>
        </div>
      </motion.article>

      {/* Comments */}
      <motion.section
        className="velvet-card p-6"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <p className="eyebrow">Comments — {moment.comments?.length || 0}</p>
        <h2 className="font-serif italic text-cream-50 text-2xl mt-1.5 leading-none mb-5">
          Whispers <em>back.</em>
        </h2>

        <div className="space-y-3 mb-6">
          {!canInteract && (
            <p className="text-center text-cream-50/45 py-2 text-xs font-serif italic">
              设置昵称后才能评论和点赞 — 刷新页面重新选择
            </p>
          )}
          {replyTo && (
            <div className="flex items-center gap-2 text-xs text-cream-50/70 bg-cream-50/5 px-3 py-2 rounded-2xl border border-cream-50/10">
              回复 @{replyTo.name}
              <button onClick={() => setReplyTo(null)} className="text-cream-50/40 hover:text-cream-50 ml-auto">
                ✕
              </button>
            </div>
          )}
          <div className="relative">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={canInteract ? (replyTo ? `回复 @${replyTo.name}...` : '写下你的回响...') : '请先设置昵称才能评论'}
              className="velvet-input !py-3 !pr-16"
              maxLength={500}
              disabled={!canInteract}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && commentText.trim()) {
                  commentMutation.mutate(commentText);
                }
              }}
            />
            <button
              onClick={() => commentText.trim() && commentMutation.mutate(commentText)}
              disabled={!commentText.trim() || commentMutation.isPending || !canInteract}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg text-xs font-serif italic text-cream-50 tracking-wide transition-all duration-200 disabled:opacity-30"
              style={{
                background: 'linear-gradient(135deg, #C7558A 0%, #7B5CFF 100%)',
              }}
            >
              {commentMutation.isPending ? '…' : '发送'}
            </button>
          </div>
        </div>

        <div className="hairline mb-5" />

        <div className="space-y-5">
          {(!moment.comments || moment.comments.length === 0) ? (
            <p className="text-center text-cream-50/45 py-3 font-serif italic text-sm">
              还没有人留下回响 — 来当第一个吧
            </p>
          ) : (
            moment.comments.map((comment: any) => (
              <CommentThread
                key={comment.id}
                comment={comment}
                getAuthor={getAuthor}
                onReply={(id, name) => setReplyTo({ id, name })}
              />
            ))
          )}
        </div>
      </motion.section>

      {/* —— 全屏图片浏览器 (3级界面) —— */}
      {lightboxIdx !== null && (
        <FullscreenViewer
          images={lightboxImages}
          startIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
        />
      )}
    </div>
  );
}
