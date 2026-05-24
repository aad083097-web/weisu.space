'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useState, useMemo } from 'react';
import { api } from '@/services/api';
import { getMediaUrl } from '@/lib/utils';
import { FullscreenViewer } from '@/components/FullscreenViewer';

export default function AlbumDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [viewerIdx, setViewerIdx] = useState<number | null>(null);

  const { data: album, isLoading } = useQuery({
    queryKey: ['album', id],
    queryFn: async () => {
      const res: any = await api.get(`/albums/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  const viewerImages = useMemo(
    () => (album?.media || []).map((m: any) => ({ url: getMediaUrl(m.url) })),
    [album],
  );

  return (
    <div className="space-y-8">
      <button
        onClick={() => router.back()}
        className="text-cream-50/60 hover:text-cream-50 text-sm flex items-center gap-1.5 transition-colors font-serif italic"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M14 6L8 12L14 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        返回
      </button>

      <section className="pt-2">
        <p className="eyebrow">— Album · Detail</p>
        <h1 className="display-title mt-3" style={{ fontSize: 'clamp(2.4rem, 9vw, 4rem)' }}>
          {album?.name || '...'}
        </h1>
        {album?.description && (
          <p className="font-serif italic text-cream-50/60 text-sm mt-3 leading-relaxed">
            {album.description}
          </p>
        )}
        <div className="hairline mt-5" />
      </section>

      {isLoading ? (
        <div className="masonry">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="masonry-item">
              <div className="rounded-2xl bg-cream-50/8 animate-pulse aspect-square" />
            </div>
          ))}
        </div>
      ) : !album?.media?.length ? (
        <div className="velvet-card p-12 text-center">
          <p className="font-serif italic text-cream-50/70 text-xl">这本相册还是空的</p>
        </div>
      ) : (
        <div className="masonry">
          {album.media.map((media: any, i: number) => (
            <motion.div
              key={media.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: Math.min(i * 0.03, 0.4) }}
              className="masonry-item cursor-pointer"
              onClick={() => setViewerIdx(i)}
            >
              <div className="photo-frame">
                <img
                  src={getMediaUrl(media.thumbnailUrl || media.url)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-cover transition-transform duration-700 hover:scale-[1.05]"
                />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {viewerIdx !== null && (
        <FullscreenViewer
          images={viewerImages}
          startIndex={viewerIdx}
          onClose={() => setViewerIdx(null)}
        />
      )}
    </div>
  );
}
