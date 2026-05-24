'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { api } from '@/services/api';
import { formatDate, getMoodEmoji, getMediaUrl } from '@/lib/utils';
import { PageHeader, EmptyState } from '@/components/layout/PageHeader';

export default function TodayPage() {
  const today = new Date();
  const month = today.getMonth() + 1;
  const day = today.getDate();

  const { data, isLoading } = useQuery({
    queryKey: ['timeline-today'],
    queryFn: async () => {
      const res: any = await api.get('/timeline');
      return res.data;
    },
  });

  const thisDay =
    data?.timeline
      .flatMap((group: any) =>
        group.moments.map((m: any) => ({ ...m, year: group.year, month: group.month })),
      )
      .filter((m: any) => {
        const d = new Date(m.createdAt);
        return d.getMonth() + 1 === month && d.getDate() === day;
      })
      .sort((a: any, b: any) => b.year - a.year) || [];

  const monthDay = `${month.toString().padStart(2, '0')}.${day.toString().padStart(2, '0')}`;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`On This Day — ${monthDay}`}
        title={<>Echoes of <em>this date.</em></>}
        sub={`这一天的过往与回声 · ${today.getFullYear()} 年 ${month} 月 ${day} 日`}
        count={thisDay.length}
      />

      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-cream-50/8" />
          ))}
        </div>
      ) : !thisDay.length ? (
        <EmptyState text="这一天，记忆还是空白页" sub="No Echoes Yet" />
      ) : (
        <div className="space-y-4">
          {thisDay.map((m: any, i: number) => {
            const yearsAgo = today.getFullYear() - m.year;
            const firstImage = m.media?.find((media: any) => media.type === 'image');
            const thumbnail = firstImage
              ? getMediaUrl(firstImage.thumbnailUrl || firstImage.url)
              : null;

            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
              >
                <Link href={`/moment/${m.id}`}>
                  <article className="velvet-card p-5 flex gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-3 mb-3">
                        <p className="font-serif italic text-cream-50">
                          <span className="text-rose-300 text-2xl mr-2 align-baseline">
                            {m.year}
                          </span>
                          <span className="text-cream-50/45 text-xs tracking-wider">
                            {yearsAgo === 0 ? '· 就在今年' : `· ${yearsAgo} 年前`}
                          </span>
                        </p>
                        {m.mood && (
                          <span className="velvet-tag velvet-tag-mood text-[10px] shrink-0">
                            {getMoodEmoji(m.mood)} {m.mood}
                          </span>
                        )}
                      </div>
                      <p className="font-serif text-cream-50/90 text-[1rem] leading-relaxed line-clamp-3 text-pretty">
                        {m.content}
                      </p>
                      <p className="text-cream-50/40 text-xs mt-3 font-serif italic">
                        — {formatDate(m.createdAt)}
                      </p>
                    </div>

                    {/* 缩略图 */}
                    {thumbnail && (
                      <div className="shrink-0 w-20 h-20 rounded-xl overflow-hidden self-center">
                        <img
                          src={thumbnail}
                          alt=""
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </article>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
