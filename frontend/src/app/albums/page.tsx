'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { api } from '@/services/api';
import { PageHeader, EmptyState } from '@/components/layout/PageHeader';

interface AlbumItem {
  id: string;
  name: string;
  description?: string;
  coverUrl?: string;
  createdAt: string;
  _count?: { media: number };
}

interface MonthGroup {
  yearMonth: string;
  label: string;
  albums: AlbumItem[];
  count: number;
}

export default function AlbumsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['albums-grouped'],
    queryFn: async () => {
      const res: any = await api.get('/albums/grouped');
      return (res.data || res).groups as MonthGroup[];
    },
    retry: false,
  });

  const groups = data || [];
  const totalAlbums = groups.reduce((sum, g) => sum + g.count, 0);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Chapter — Albums"
        title={<>Curated <em>chapters.</em></>}
        sub="把零散的瞬间，装进有名字的盒子"
        count={totalAlbums}
      />

      {isLoading ? (
        <div className="space-y-10">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-3">
              <div className="h-5 w-28 rounded bg-cream-50/8 animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[0, 1].map((j) => (
                  <div key={j} className="velvet-card animate-pulse overflow-hidden">
                    <div className="aspect-[5/3] bg-cream-50/8" />
                    <div className="p-4 space-y-2">
                      <div className="h-4 w-2/3 rounded bg-cream-50/10" />
                      <div className="h-3 w-1/3 rounded bg-cream-50/8" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : !groups.length ? (
        <EmptyState text="还没有创建相册" sub="Empty Library" />
      ) : (
        <div className="space-y-10">
          {groups.map((group, gi: number) => (
            <motion.section
              key={group.yearMonth}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: gi * 0.08 }}
            >
              {/* 月份标题 */}
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-cream-50/8">
                <h2 className="font-serif italic text-cream-50 text-xl">
                  {group.label}
                </h2>
                <span className="velvet-tag text-[10px]">
                  {group.count} 个相册
                </span>
              </div>

              {/* 相册网格 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {group.albums.map((album: AlbumItem, ai: number) => (
                  <motion.div
                    key={album.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: gi * 0.08 + ai * 0.05 }}
                  >
                    <Link href={`/albums/${album.id}`}>
                      <article className="velvet-card overflow-hidden group h-full">
                        <div className="relative aspect-[5/3] overflow-hidden bg-ink-800">
                          {album.coverUrl ? (
                            <Image
                              src={album.coverUrl}
                              alt={album.name}
                              fill
                              sizes="(max-width: 640px) 100vw, 300px"
                              className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center text-5xl font-serif italic text-cream-50/15">
                              ◇
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent" />
                          <div className="absolute bottom-0 left-0 right-0 p-4">
                            <h3 className="font-serif italic text-cream-50 text-lg leading-tight truncate">
                              {album.name}
                            </h3>
                          </div>
                        </div>
                        <div className="px-4 py-2 flex items-center justify-between border-t border-cream-50/8">
                          <p className="text-cream-50/45 text-xs">
                            {album.description || '——'}
                          </p>
                          <span className="text-cream-50/35 text-xs tabular-nums">
                            {album._count?.media || 0} 张
                          </span>
                        </div>
                      </article>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          ))}
        </div>
      )}
    </div>
  );
}
