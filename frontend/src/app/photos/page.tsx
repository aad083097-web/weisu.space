'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { api } from '@/services/api';
import { getMediaUrl } from '@/lib/utils';
import { PageHeader, EmptyState } from '@/components/layout/PageHeader';
import { FullscreenViewer } from '@/components/FullscreenViewer';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003/api';

/** 从缩略图 URL 推导微缩图 URL（200px，首屏极速加载） */
function toMicroUrl(url: string): string {
  if (!url) return '';
  return url.replace(/\/thumbnails\/(thumb_)?/, '/thumbnails/micro_');
}

/* ── 相册横滑条 ── */
function AlbumStrip() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });

  const { data } = useQuery({
    queryKey: ['albums-strip'],
    queryFn: () => fetch(`${API}/albums`).then(r => r.json()),
  });

  const albums: any[] = data?.data?.list || data?.list || [];

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScroll({
      left: el.scrollLeft > 4,
      right: el.scrollLeft < el.scrollWidth - el.clientWidth - 4,
    });
  };

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (el) el.addEventListener('scroll', checkScroll, { passive: true });
    return () => { if (el) el.removeEventListener('scroll', checkScroll); };
  }, [albums]);

  if (albums.length === 0) return null;

  return (
    <div className="relative -mx-4 sm:-mx-6">
      {/* 左渐变遮罩 */}
      {canScroll.left && (
        <div className="absolute left-0 top-0 bottom-0 w-12 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to right, var(--color-bg) 0%, transparent 100%)' }} />
      )}
      {/* 右渐变遮罩 */}
      {canScroll.right && (
        <div className="absolute right-0 top-0 bottom-0 w-12 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to left, var(--color-bg) 0%, transparent 100%)' }} />
      )}

      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto px-4 sm:px-6 pb-2 scroll-smooth"
        style={{
          scrollbarWidth: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {albums.map((album: any) => (
          <Link
            key={album.id}
            href={`/albums/${album.id}`}
            className="flex-shrink-0 group w-36 text-left no-underline"
          >
            <div className="w-36 h-36 rounded-2xl overflow-hidden mb-2 relative"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              {album.coverUrl ? (
                <img
                  src={getMediaUrl(album.coverUrl)}
                  alt={album.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-cream-50/15">
                  <svg className="w-8 h-8 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
                  </svg>
                  <span className="text-[10px]">暂无封面</span>
                </div>
              )}
            </div>
            <p className="text-cream-50/80 text-xs font-medium truncate">{album.name}</p>
            <p className="text-cream-50/30 text-[10px]">{album._count?.media || 0} 张</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function PhotosPage() {
  const [viewerIdx, setViewerIdx] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['moments-photos'],
    queryFn: async () => {
      const res: any = await api.get('/moments', { params: { pageSize: 60 } });
      return res.data;
    },
  });

  const photos =
    data?.list
      .flatMap((m: any) =>
        (m.media || [])
          .filter((media: any) => media.type === 'image')
          .map((media: any) => ({
            url: getMediaUrl(media.url),
            thumbnailUrl: getMediaUrl(media.thumbnailUrl || media.url),
            microUrl: toMicroUrl(getMediaUrl(media.thumbnailUrl || media.url)),
            caption: m.content,
          })),
      ) || [];

  const viewerImages = useMemo(() => photos.map((p: any) => ({ url: p.url })), [photos]);

  // 自动缓慢下滑展示照片，仅首次进入（无保存的滚动位置）时启动
  const autoScrolling = useRef(false);
  useEffect(() => {
    if (isLoading || photos.length === 0) return;
    // 如果有保存的滚动位置，说明是回访，不自动滚动
    const savedScroll = sessionStorage.getItem('__scroll_y__/photos');
    if (savedScroll) return;

    autoScrolling.current = true;
    let raf: number;
    const speed = 0.4;
    const animate = () => {
      if (!autoScrolling.current) return;
      window.scrollBy(0, speed);
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 10) {
        autoScrolling.current = false;
        return;
      }
      raf = requestAnimationFrame(animate);
    };
    // 延迟启动，等 ScrollRestore 和新页布局稳定
    const t = setTimeout(() => { raf = requestAnimationFrame(animate); }, 800);
    const stop = () => { autoScrolling.current = false; cancelAnimationFrame(raf); };
    window.addEventListener('wheel', stop, { once: true });
    window.addEventListener('touchstart', stop, { once: true });
    return () => { clearTimeout(t); autoScrolling.current = false; cancelAnimationFrame(raf); window.removeEventListener('wheel', stop); window.removeEventListener('touchstart', stop); };
  }, [isLoading, photos.length]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Chapter — Photos"
        title={<>Light, <em>frozen.</em></>}
        sub="光与影最诚实的切片"
        count={photos.length}
      />

      {/* 相册横滑列表 */}
      <AlbumStrip />

      {isLoading ? (
        <div className="masonry">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="masonry-item">
              <div
                className="photo-frame animate-pulse"
                style={{ paddingBottom: `${70 + ((i * 17) % 50)}%`, background: 'rgba(255,255,255,0.06)' }}
              />
            </div>
          ))}
        </div>
      ) : !photos.length ? (
        <EmptyState text="还没有上传照片" />
      ) : (
        <div className="masonry">
          <AnimatePresence>
            {photos.map((photo: any, i: number) => (
              <motion.div
                key={photo.url + i}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: Math.min(i * 0.025, 0.4) }}
                className="masonry-item cursor-pointer"
                onClick={() => setViewerIdx(i)}
              >
                <div className="photo-frame">
                  <img
                    src={photo.microUrl || photo.thumbnailUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto object-cover transition-transform duration-700 hover:scale-[1.05]"
                  />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* 全屏滑动浏览器 — 相册内所有图片 */}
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
