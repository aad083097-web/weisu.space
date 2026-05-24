'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { api } from '@/services/api';
import { formatDate, getMoodEmoji } from '@/lib/utils';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQ = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQ);

  const { data, isLoading } = useQuery({
    queryKey: ['search', initialQ],
    queryFn: async () => {
      if (!initialQ) return null;
      const res: any = await api.get('/search', { params: { q: initialQ } });
      return res.data;
    },
    enabled: !!initialQ,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const moments = data?.moments || [];

  return (
    <div className="space-y-8">
      <section className="pt-4">
        <p className="eyebrow">Look for —</p>
        <h1 className="display-title mt-3" style={{ fontSize: 'clamp(2.8rem, 11vw, 5rem)' }}>
          Search the <em>archive.</em>
        </h1>
        <div className="hairline mt-5" />
      </section>

      <motion.form
        onSubmit={handleSearch}
        className="relative"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索动态、关键词..."
          className="velvet-input pr-14 text-base"
          autoFocus
        />
        <button
          type="submit"
          aria-label="Search"
          className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-cream-50/10 hover:bg-cream-50/20 text-cream-50 flex items-center justify-center transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6" />
            <path d="M16 16L20 20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </motion.form>

      {!initialQ ? (
        <motion.div className="velvet-card p-10 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <p className="font-serif italic text-cream-50/70 text-lg">输入关键词，开始翻找</p>
          <p className="number-mark text-[10px] tracking-[0.3em] mt-2 uppercase">Type Anything</p>
        </motion.div>
      ) : isLoading ? (
        <div className="space-y-3 animate-pulse">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-cream-50/8" />
          ))}
        </div>
      ) : !moments.length ? (
        <motion.div className="velvet-card p-10 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <p className="font-serif italic text-cream-50/70 text-lg">
            没有找到 "{initialQ}" 相关的内容
          </p>
        </motion.div>
      ) : (
        <div>
          <p className="eyebrow mb-3">Results — {moments.length}</p>
          <div className="space-y-3">
            {moments.map((m: any, i: number) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.04 }}
              >
                <Link href={`/moment/${m.id}`}>
                  <article className="velvet-card p-5">
                    <div className="flex items-center gap-2 mb-2 text-xs text-cream-50/45">
                      <time className="font-serif italic">{formatDate(m.createdAt)}</time>
                      {m.mood && (
                        <span className="velvet-tag velvet-tag-mood text-[10px]">
                          {getMoodEmoji(m.mood)} {m.mood}
                        </span>
                      )}
                    </div>
                    <p className="text-cream-50/85 text-sm leading-relaxed line-clamp-3 font-serif">
                      {m.content}
                    </p>
                  </article>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
