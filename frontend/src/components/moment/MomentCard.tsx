'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { formatDate, getMoodEmoji, getWeatherEmoji, getMediaUrl } from '@/lib/utils';
import type { Moment } from '@/types';

interface MomentCardProps {
  moment: Moment;
  index?: number;
}

/* ============================================================
   微信朋友圈式九宫格
   1 张 → 单张大图
   2 张 → 双列正方形
   3 张 → 左大右二（1 占 2/3，2,3 各 1/3）
   4 张 → 2×2
   5-9 张 → 3 列网格
   >9 张 → 前 9 张 + 第 9 张上显示 +N
   ============================================================ */
function WechatGrid({ media }: { media: any[] }) {
  const count = media.length;
  const displayMedia = media.slice(0, 9);
  const overflow = count > 9 ? count - 9 : 0;

  /* ---- 单张 ---- */
  if (count === 1) {
    return (
      <div className="photo-frame">
        <img
          src={getMediaUrl(media[0].thumbnailUrl || media[0].url)}
          alt=""
          loading="lazy"
          decoding="async"
          className="w-full h-auto max-h-[420px] object-cover transition-transform duration-700 hover:scale-[1.04]"
        />
      </div>
    );
  }

  /* ---- 3 张：左大右二 ---- */
  if (count === 3) {
    return (
      <div className="grid grid-cols-3 gap-1">
        <div className="photo-frame col-span-2 row-span-2 aspect-square">
          <img src={getMediaUrl(displayMedia[0].thumbnailUrl || displayMedia[0].url)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]" />
        </div>
        <div className="photo-frame aspect-square">
          <img src={getMediaUrl(displayMedia[1].thumbnailUrl || displayMedia[1].url)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]" />
        </div>
        <div className="photo-frame aspect-square">
          <img src={getMediaUrl(displayMedia[2].thumbnailUrl || displayMedia[2].url)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]" />
        </div>
      </div>
    );
  }

  /* ---- 2 / 4 / 5~9 张：按图片数量适配列数 ---- */
  if (count === 4) {
    // 2×2
    return (
      <div className="grid grid-cols-2 gap-1">
        {displayMedia.map((m, i) => (
          <div key={m.id} className="photo-frame aspect-square relative">
            <img src={getMediaUrl(m.thumbnailUrl || m.url)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]" />
          </div>
        ))}
      </div>
    );
  }

  const cols = count === 2 ? 2 : 3;
  return (
    <div className={`grid gap-1`} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {displayMedia.map((m, i) => (
        <div key={m.id} className="photo-frame aspect-square relative">
          <img
            src={getMediaUrl(m.thumbnailUrl || m.url)}
            alt=""
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]"
          />
          {overflow > 0 && i === 8 && (
            <div className="absolute inset-0 bg-ink-950/60 flex items-center justify-center text-cream-50 font-serif italic text-xl rounded-[24px]">
              +{overflow}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function MomentCard({ moment, index = 0 }: MomentCardProps) {
  const mediaCount = moment.media?.length || 0;
  const hasMedia = mediaCount > 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.6,
        delay: Math.min(index * 0.06, 0.4),
        ease: [0.2, 0.6, 0.2, 1],
      }}
      className="velvet-card p-5"
    >
      {/* —— Meta line —— */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="number-mark text-base">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="h-px w-6 bg-cream-50/20" />
          <time className="font-serif italic text-cream-50/55 text-sm tracking-wide">
            {formatDate(moment.createdAt)}
          </time>
        </div>
        <div className="flex items-center gap-2 text-sm">
          {moment.weather && (
            <span className="opacity-60">{getWeatherEmoji(moment.weather)}</span>
          )}
          {moment.mood && (
            <span className="velvet-tag velvet-tag-mood">
              {getMoodEmoji(moment.mood)} {moment.mood}
            </span>
          )}
        </div>
      </div>

      {/* —— Content —— */}
      <Link href={`/moment/${moment.id}`} className="block">
        <p className="font-serif text-cream-50/95 text-[1.05rem] leading-relaxed whitespace-pre-wrap text-pretty mb-4">
          {moment.content}
        </p>
      </Link>

      {/* —— Media —— 微信朋友圈式九宫格 */}
      {hasMedia && (
        <Link href={`/moment/${moment.id}`} className="block mb-4">
          <WechatGrid media={moment.media} />
        </Link>
      )}

      {/* —— Footer —— */}
      <div className="flex items-center justify-between pt-3.5 mt-1 border-t border-cream-50/10">
        <div className="flex items-center gap-4 text-xs text-cream-50/45">
          <Link href={`/moment/${moment.id}`} className="flex items-center gap-1.5 hover:text-rose-300 transition-colors">
            <HeartIcon /> {moment._count.likes}
          </Link>
          <Link href={`/moment/${moment.id}`} className="flex items-center gap-1.5 hover:text-cream-50 transition-colors">
            <ChatIcon /> {moment._count.comments}
          </Link>
          <span className="flex items-center gap-1.5">
            <EyeIcon /> {moment.viewCount}
          </span>
        </div>
        <div className="flex items-center gap-1 max-w-[55%] overflow-hidden">
          {moment.location && (
            <span className="text-xs text-cream-50/40 italic font-serif truncate">
              · {moment.location}
            </span>
          )}
          {moment.tags?.slice(0, 2).map(({ tag }) => (
            <span key={tag.id} className="velvet-tag text-[10px] py-0.5">
              {tag.name}
            </span>
          ))}
        </div>
      </div>
    </motion.article>
  );
}

function HeartIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 20S4 14.5 4 9C4 6.5 6 4.5 8.5 4.5C10 4.5 11.3 5.3 12 6.5C12.7 5.3 14 4.5 15.5 4.5C18 4.5 20 6.5 20 9C20 14.5 12 20 12 20Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function ChatIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M4 6.5C4 5.4 4.9 4.5 6 4.5H18C19.1 4.5 20 5.4 20 6.5V15.5C20 16.6 19.1 17.5 18 17.5H9L4.5 21V6.5Z"
        stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}
function EyeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M2.5 12C4 8 7.5 5.5 12 5.5C16.5 5.5 20 8 21.5 12C20 16 16.5 18.5 12 18.5C7.5 18.5 4 16 2.5 12Z"
        stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
