'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

/**
 * 全屏图片浏览器 — 毛玻璃背景 + 左右滑动 + 下滑退出
 * 通过 Portal 渲染到 body 末尾，确保 backdrop-filter 生效
 */
export function FullscreenViewer({
  images,
  startIndex,
  onClose,
}: {
  images: { url: string }[];
  startIndex: number;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(startIndex);
  const [dragX, setDragX] = useState(0);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [showUI, setShowUI] = useState(true);
  const [animating, setAnimating] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [winW, setWinW] = useState(0);

  const touchRef = useRef({
    startX: 0, startY: 0,
    moved: false, startTime: 0,
    dragDir: '' as 'h' | 'v' | '',
  });

  const total = images.length;

  useEffect(() => {
    setWinW(window.innerWidth);
    setMounted(true);

    // 锁定背景滚动（保持页面渲染以支持 backdrop-filter）
    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    // 阻止 iOS 橡皮筋
    const onTouchMove = (e: TouchEvent) => e.preventDefault();

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      window.scrollTo({ top: scrollY, behavior: 'instant' as ScrollBehavior });
      document.removeEventListener('touchmove', onTouchMove, { passive: false } as any);
    };
  }, []);

  const dismiss = useCallback(() => {
    onClose();
  }, [onClose]);

  const snapTo = useCallback((targetIdx: number) => {
    setAnimating(true);
    setIdx(targetIdx);
    setDragX(0);
    setDragY(0);
    setTimeout(() => setAnimating(false), 350);
  }, []);

  const onTouchStart = (e: React.TouchEvent) => {
    if (animating) return;
    touchRef.current.startX = e.touches[0].clientX;
    touchRef.current.startY = e.touches[0].clientY;
    touchRef.current.moved = false;
    touchRef.current.startTime = Date.now();
    touchRef.current.dragDir = '';
    setIsDragging(true);
    setShowUI(false);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (animating) return;
    if (e.touches.length !== 1) return;

    const dx = e.touches[0].clientX - touchRef.current.startX;
    const dy = e.touches[0].clientY - touchRef.current.startY;

    if (!touchRef.current.moved && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
      touchRef.current.moved = true;
      touchRef.current.dragDir = Math.abs(dx) >= Math.abs(dy) ? 'h' : 'v';
    }
    if (!touchRef.current.moved) return;

    if (touchRef.current.dragDir === 'h') {
      const atStart = idx === 0 && dx > 0;
      const atEnd = idx === total - 1 && dx < 0;
      setDragX(atStart || atEnd ? dx * 0.2 : dx);
      setDragY(0);
    } else {
      setDragY(Math.max(0, dy));
      setDragX(0);
    }
  };

  const onTouchEnd = () => {
    setIsDragging(false);

    if (touchRef.current.dragDir === 'v') {
      if (dragY > 100) { dismiss(); return; }
      setDragX(0); setDragY(0);
    } else if (touchRef.current.dragDir === 'h' && total > 1) {
      const atStart = idx === 0 && dragX > 0;
      const atEnd = idx === total - 1 && dragX < 0;
      if (atStart || atEnd) { setDragX(0); setDragY(0); }
      else {
        const elapsed = Date.now() - touchRef.current.startTime;
        const velocity = elapsed > 0 ? Math.abs(dragX) / elapsed : 0;
        if (Math.abs(dragX) > 50 || velocity > 0.5) snapTo(dragX > 0 ? idx - 1 : idx + 1);
        else { setDragX(0); setDragY(0); }
      }
    } else {
      setDragX(0); setDragY(0);
    }

    if (!touchRef.current.moved && Date.now() - touchRef.current.startTime < 300) {
      setShowUI(v => !v);
    }
  };

  if (!mounted) return null;

  const content = (
    <div className="viewer-root">
      {/* 毛玻璃背景层 — 两层：底层模糊 + 上层透明遮罩 */}
      <div
        className="viewer-backdrop"
        style={{ opacity: Math.max(0.7, 1 - dragY / 500) }}
        onClick={dismiss}
      />

      {/* 图片层 */}
      <div className="viewer-image-stage">
        {images.map((img, i) => {
          if (Math.abs(i - idx) > 1) return null;
          const offset = i - idx;
          const baseX = offset * (winW || window.innerWidth);

          return (
            <motion.div
              key={i}
              className="viewer-image-frame"
              style={{
                transform: `translateX(${baseX + dragX}px) translateY(${dragY}px)`,
                transition: animating
                  ? 'transform 0.35s cubic-bezier(0.25, 0.1, 0.25, 1)'
                  : isDragging ? 'none'
                  : dragX === 0 && dragY === 0 ? 'transform 0.3s ease' : 'none',
                willChange: 'transform',
              }}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              <img
                src={img.url}
                alt=""
                className="viewer-image"
                draggable={false}
              />
            </motion.div>
          );
        })}
      </div>

      {/* 顶部 UI */}
      <AnimatePresence>
        {showUI && (
          <motion.div className="viewer-top-ui" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="viewer-top-grad" />
            <div className="viewer-top-row">
              <span className="viewer-counter">{idx + 1} / {total}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 关闭按钮 */}
      <button onClick={dismiss} className="viewer-close" aria-label="关闭">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M6 6L18 18M6 18L18 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      {/* 左右箭头 */}
      {total > 1 && showUI && !isDragging && (
        <>
          {idx > 0 && (
            <button onClick={() => snapTo(idx - 1)} className="viewer-nav viewer-nav-l">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M15 6L9 12L15 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          )}
          {idx < total - 1 && (
            <button onClick={() => snapTo(idx + 1)} className="viewer-nav viewer-nav-r">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          )}
        </>
      )}

      {/* 退出提示 */}
      {showUI && dragY > 30 && (
        <div className="viewer-dismiss-hint">松开退出</div>
      )}
    </div>
  );

  return createPortal(content, document.body);
}
