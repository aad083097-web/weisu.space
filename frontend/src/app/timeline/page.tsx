'use client';

import { useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';
import { api } from '@/services/api';
import { formatDate, getMoodEmoji, getMediaUrl } from '@/lib/utils';
import { PageHeader, EmptyState } from '@/components/layout/PageHeader';
import type { Moment } from '@/types';

// Computed: the flattened timeline entry with type info
interface TimelineEntry {
  id: string;
  content: string;
  mood?: string;
  weather?: string;
  location?: string;
  createdAt: string;
  media: Moment['media'];
  _count: { comments: number; likes: number };
  viewCount: number;
}

interface TimelineGroup {
  year: number;
  month: number;
  moments: TimelineEntry[];
}

const MONTH_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function TimelineDot({ index }: { index: number }) {
  return (
    <div className="timeline-dot">
      <div className="timeline-dot-inner" />
      <div className="timeline-dot-pulse" />
    </div>
  );
}

function TimelineCard({
  entry,
  side,
}: {
  entry: TimelineEntry;
  side: 'left' | 'right';
  groupIndex: number;
  itemIndex: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const firstMedia = entry.media?.[0];
  const hasPhoto = firstMedia && firstMedia.type === 'image';

  return (
    <div
      ref={ref}
      className={`timeline-card-wrapper ${side === 'right' ? 'md:flex-row-reverse' : ''}`}
    >
      {/* Connector line from dot to card */}
      <div className="timeline-connector" />

      {/* Center dot on the axis line */}
      <TimelineDot index={0} />

      {/* Card body */}
      <motion.div
        initial={{ opacity: 0, x: side === 'left' ? -24 : 24, y: 0 }}
        animate={isInView ? { opacity: 1, x: 0, y: 0 } : {}}
        transition={{ duration: 0.5, ease: [0.2, 0.6, 0.2, 1] }}
        className="timeline-card"
      >
        <Link href={`/moment/${entry.id}`} className="block group" onClick={() => sessionStorage.setItem('timeline_scroll', String(window.scrollY))}>
          {/* Photo */}
          {hasPhoto && (
            <div className="photo-frame mb-3 aspect-[16/9] overflow-hidden">
              <img
                src={getMediaUrl(firstMedia.thumbnailUrl || firstMedia.url)}
                alt=""
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
              />
            </div>
          )}

          {/* Meta */}
          <div className="flex items-center gap-2 mb-2 text-xs text-cream-50/45">
            <time className="font-serif italic">{formatDate(entry.createdAt)}</time>
            {entry.mood && (
              <span className="velvet-tag velvet-tag-mood text-[10px] py-0">
                {getMoodEmoji(entry.mood)} {entry.mood}
              </span>
            )}
          </div>

          {/* Content */}
          <p className="text-cream-50/85 text-sm leading-relaxed line-clamp-3 font-serif">
            {entry.content}
          </p>

          {/* Stats footer */}
          <div className="flex items-center gap-3 mt-3 pt-2.5 border-t border-cream-50/10 text-xs text-cream-50/40">
            <span className="flex items-center gap-1">
              <HeartIcon /> {entry._count.likes}
            </span>
            <span className="flex items-center gap-1">
              <ChatIcon /> {entry._count.comments}
            </span>
            <span className="flex items-center gap-1">
              <EyeIcon /> {entry.viewCount}
            </span>
            {entry.location && (
              <span className="ml-auto italic font-serif truncate max-w-[120px]">
                · {entry.location}
              </span>
            )}
          </div>
        </Link>
      </motion.div>
    </div>
  );
}

function MonthSection({
  group,
  groupIndex,
}: {
  group: TimelineGroup;
  groupIndex: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section ref={ref} className="relative mb-12">
      {/* Month header — centered */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={isInView ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-center gap-4 mb-8"
      >
        <div className="h-px flex-1 max-w-16 bg-gradient-to-r from-transparent to-rose-400/30" />
        <div className="text-center">
          <p className="number-mark text-xs">{group.year}</p>
          <h3 className="font-serif italic text-cream-50 text-2xl leading-none">
            {MONTH_EN[group.month - 1]}
            <span className="text-cream-50/40 text-sm ml-2 font-sans not-italic">
              / {group.month}月
            </span>
          </h3>
        </div>
        <div className="h-px flex-1 max-w-16 bg-gradient-to-l from-transparent to-rose-400/30" />
      </motion.div>

      {/* Timeline entries */}
      <div className="timeline-axis">
        {group.moments.map((entry, mi) => {
          const side = mi % 2 === 0 ? 'left' : 'right';
          return (
            <TimelineCard
              key={entry.id}
              entry={entry}
              side={side}
              groupIndex={groupIndex}
              itemIndex={mi}
            />
          );
        })}
      </div>
    </section>
  );
}

function groupMomentsByMonth(data: Moment[]): TimelineGroup[] {
  const sorted = [...data].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const groups: Record<string, TimelineGroup> = {};

  for (const m of sorted) {
    const d = new Date(m.createdAt);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    if (!groups[key]) {
      groups[key] = {
        year: d.getFullYear(),
        month: d.getMonth() + 1,
        moments: [],
      };
    }
    groups[key].moments.push({
      id: m.id,
      content: m.content,
      mood: m.mood,
      weather: m.weather,
      location: m.location,
      createdAt: m.createdAt,
      media: m.media,
      _count: m._count,
      viewCount: m.viewCount,
    });
  }

  // Sort groups by date descending
  return Object.values(groups).sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    return b.month - a.month;
  });
}

export default function TimelinePage() {
  const scrollRef = useRef<number>(0);

  // 保存/恢复滚动位置
  useEffect(() => {
    const saved = sessionStorage.getItem('timeline_scroll');
    if (saved) {
      requestAnimationFrame(() => window.scrollTo(0, parseInt(saved, 10)));
      sessionStorage.removeItem('timeline_scroll');
    }
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['timeline-moments'],
    queryFn: async () => {
      const res: any = await api.get('/moments', { params: { pageSize: 200 } });
      return res.data;
    },
  });

  const allMoments: Moment[] = data?.list || [];
  const timeline: TimelineGroup[] = groupMomentsByMonth(allMoments);
  const total = allMoments.length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Chapter — Timeline"
        title={<>Threads of <em>time.</em></>}
        sub="一根细细的金线，串起所有不舍的傍晚"
        count={total}
      />

      {isLoading ? (
        <div className="space-y-8 animate-pulse">
          {[0, 1].map((i) => (
            <div key={i}>
              <div className="mx-auto h-6 w-40 rounded bg-cream-50/10 mb-8" />
              <div className="space-y-6 max-w-lg mx-auto">
                <div className="h-40 rounded-3xl bg-cream-50/8" />
                <div className="h-40 rounded-3xl bg-cream-50/8" />
              </div>
            </div>
          ))}
        </div>
      ) : !timeline.length ? (
        <EmptyState text="时间还没流出第一道折痕" sub="No Records" />
      ) : (
        <>
          {/* Central axis container */}
          <div className="timeline-axis-outer">
            {/* The continuous vertical line */}
            <div className="timeline-line" />

            {/* Month sections */}
            {timeline.map((group, gi) => (
              <MonthSection key={`${group.year}-${group.month}`} group={group} groupIndex={gi} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ──── Inline SVG Icons ──── */

function HeartIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 20S4 14.5 4 9C4 6.5 6 4.5 8.5 4.5C10 4.5 11.3 5.3 12 6.5C12.7 5.3 14 4.5 15.5 4.5C18 4.5 20 6.5 20 9C20 14.5 12 20 12 20Z"
        stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"
      />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 6.5C4 5.4 4.9 4.5 6 4.5H18C19.1 4.5 20 5.4 20 6.5V15.5C20 16.6 19.1 17.5 18 17.5H9L4.5 21V6.5Z"
        stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"
      />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
      <path
        d="M2.5 12C4 8 7.5 5.5 12 5.5C16.5 5.5 20 8 21.5 12C20 16 16.5 18.5 12 18.5C7.5 18.5 4 16 2.5 12Z"
        stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}
