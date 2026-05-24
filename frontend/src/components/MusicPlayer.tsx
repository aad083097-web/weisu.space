'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003/api';

interface Song {
  title: string;
  artist: string;
  url: string;
}

const DRAG_THRESHOLD = 6;
const AUTO_CLOSE_MS = 2000; // 2 秒无操作自动收起

export function MusicPlayer() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [currentIdx, setCurrentIdx] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [initialized, setInitialized] = useState(false);
  const [snappedSide, setSnappedSide] = useState<'left' | 'right'>('right');
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const dragging = useRef(false);
  const didDrag = useRef(false);
  const dragStart = useRef({ x: 0, y: 0, pX: 0, pY: 0 });
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── 重置自动收起计时 ──
  const resetCloseTimer = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    if (expanded) {
      closeTimer.current = setTimeout(() => setExpanded(false), AUTO_CLOSE_MS);
    }
  }, [expanded]);

  // 展开时启动 / 收起时清除
  useEffect(() => {
    if (expanded) {
      resetCloseTimer();
    } else {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    }
    return () => { if (closeTimer.current) clearTimeout(closeTimer.current); };
  }, [expanded, resetCloseTimer]);

  // ── 点击外部收起 ──
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!expanded) return;
      const target = e.target as HTMLElement;
      if (panelRef.current?.contains(target)) {
        resetCloseTimer();
        return;
      }
      if (buttonRef.current?.contains(target)) return;
      setExpanded(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [expanded, resetCloseTimer]);

  // ── 播放列表加载（只加载一次）────────────────────────────
  useEffect(() => {
    axios.get(`${API}/site-settings/music`).then(r => {
      const list = r.data?.data || r.data || [];
      if (Array.isArray(list) && list.length > 0) setSongs(list);
    }).catch(() => {});
  }, []);

  // ── 初始位置 ─────────────────────────────────────────────
  useEffect(() => {
    if (!initialized && typeof window !== 'undefined') {
      const h = window.innerHeight;
      setPos({ x: h > 0 ? window.innerWidth - 64 : 0, y: h > 0 ? Math.round(h * 0.75 - 24) : 120 });
      setSnappedSide('right');
      setInitialized(true);
    }
  }, [initialized]);

  // ── 音频初始化（只创建一次，跨路由复用）─────────────────
  useEffect(() => {
    if (audioRef.current) return; // 已经存在就不重建
    const audio = new Audio();
    audioRef.current = audio;

    const onEnded = () => handleNext();
    const onError = () => {
      // 播放出错不停止状态，静默处理
    };
    const onTimeUpdate = () => setProgress(audio.currentTime);
    const onDurationChange = () => setDuration(audio.duration || 0);

    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('durationchange', onDurationChange);

    return () => {
      audio.pause();
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('durationchange', onDurationChange);
      audioRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── 曲目切换 ──
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || currentIdx < 0 || currentIdx >= songs.length) return;
    audio.src = songs[currentIdx].url;
    setProgress(0);
    if (playing) audio.play().catch(() => setPlaying(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIdx, songs]);

  // ── 播放/暂停 ──
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  }, [playing]);

  // ── 控制函数 ──
  const handlePlayPause = useCallback(() => {
    if (songs.length === 0) return;
    if (currentIdx < 0) {
      setCurrentIdx(0);
      setPlaying(true);
    } else {
      setPlaying(p => !p);
    }
  }, [songs.length, currentIdx]);

  const handleNext = useCallback(() => {
    if (songs.length === 0) return;
    setCurrentIdx(prev => (prev + 1) % songs.length);
    setPlaying(true);
  }, [songs.length]);

  const handlePrev = useCallback(() => {
    if (songs.length === 0) return;
    setCurrentIdx(prev => (prev - 1 + songs.length) % songs.length);
    setPlaying(true);
  }, [songs.length]);

  const handlePlaySong = useCallback((i: number) => {
    setCurrentIdx(i);
    setPlaying(true);
    resetCloseTimer();
  }, [resetCloseTimer]);

  const handleSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * duration;
    setProgress(ratio * duration);
    resetCloseTimer();
  }, [duration, resetCloseTimer]);

  // ── 拖拽 ──
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true;
    didDrag.current = false;
    dragStart.current = { x: e.clientX, y: e.clientY, pX: pos.x, pY: pos.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    e.preventDefault();
  }, [pos]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    if (!didDrag.current && Math.sqrt(dx * dx + dy * dy) > DRAG_THRESHOLD) {
      didDrag.current = true;
    }
    if (!didDrag.current) return;
    setPos({
      x: Math.max(0, Math.min(window.innerWidth - 56, dragStart.current.pX + dx)),
      y: Math.max(60, Math.min(window.innerHeight - 80, dragStart.current.pY + dy)),
    });
  }, []);

  const handlePointerUp = useCallback(() => {
    if (!dragging.current) return;
    dragging.current = false;
    if (!didDrag.current) return;
    setPos(prev => {
      const mid = window.innerWidth / 2;
      const snapRight = prev.x + 28 > mid;
      setSnappedSide(snapRight ? 'right' : 'left');
      return {
        x: snapRight ? window.innerWidth - 64 : 8,
        y: Math.max(60, Math.min(window.innerHeight - 80, prev.y)),
      };
    });
  }, []);

  // ── 格式化 ──
  const fmt = (s: number) => {
    if (!isFinite(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  if (songs.length === 0 || !initialized) return null;

  const currentSong = currentIdx >= 0 ? songs[currentIdx] : null;
  const progressPct = duration > 0 ? (progress / duration) * 100 : 0;
  const panelLeft = snappedSide === 'right' ? 'auto' : '64px';
  const panelRight = snappedSide === 'right' ? '64px' : 'auto';

  return (
    <div
      className="fixed z-50"
      style={{ left: pos.x, top: pos.y, touchAction: 'none', userSelect: 'none' }}
    >
      {/* ── 展开面板 ── */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            ref={panelRef}
            className="absolute music-panel"
            style={{
              bottom: 0,
              left: panelLeft,
              right: panelRight,
              width: 160,
            }}
            initial={{ opacity: 0, scale: 0.92, x: snappedSide === 'right' ? 12 : -12 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.92, x: snappedSide === 'right' ? 12 : -12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onPointerMove={resetCloseTimer}
          >
            <div
              className="rounded-2xl overflow-hidden music-panel-inner"
            >
              {/* 当前曲目信息 */}
              <div className="px-3 pt-3 pb-2">
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm music-cover"
                    style={{
                      background: playing
                        ? 'linear-gradient(135deg, #C7558A 0%, #7B5CFF 100%)'
                        : undefined,
                    }}
                  >
                    <span className="music-cover-emoji">
                      {playing ? '🎵' : '🎶'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="music-text-primary text-xs font-medium truncate leading-tight">
                      {currentSong?.title ?? '未播放'}
                    </p>
                    <p className="music-text-secondary text-[10px] truncate mt-0.5">
                      {currentSong?.artist ?? '—'}
                    </p>
                  </div>
                  <button
                    onClick={() => setExpanded(false)}
                    className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center music-close-btn"
                  >
                    <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
                      <path d="M2 2L8 8M8 2L2 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>

                {/* 进度条 */}
                <div
                  className="h-1 rounded-full mb-2 cursor-pointer overflow-hidden music-progress-track"
                  onClick={handleSeek}
                >
                  <motion.div
                    className="h-full rounded-full music-progress-fill"
                    style={{
                      width: `${progressPct}%`,
                    }}
                  />
                </div>
                <div className="flex justify-between text-[9px] music-text-dim tabular-nums mb-3">
                  <span>{fmt(progress)}</span>
                  <span>{fmt(duration)}</span>
                </div>

                {/* 播放控制 */}
                <div className="flex items-center justify-center gap-4">
                  <button onClick={handlePrev} className="music-control-btn">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
                    </svg>
                  </button>
                  <button
                    onClick={handlePlayPause}
                    className="w-8 h-8 rounded-full flex items-center justify-center transition-all music-play-btn"
                    style={{
                      background: 'linear-gradient(135deg, #9D4EDD 0%, #7B5CFF 100%)',
                      boxShadow: '0 4px 16px rgba(157,78,221,0.4)',
                    }}
                  >
                    {playing ? (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                        <rect x="6" y="4" width="4" height="16" rx="1" />
                        <rect x="14" y="4" width="4" height="16" rx="1" />
                      </svg>
                    ) : (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="white" style={{ marginLeft: 1 }}>
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    )}
                  </button>
                  <button onClick={handleNext} className="music-control-btn">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M6 18l8.5-6L6 6v12zm2.5-6 8.5 6V6z" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* 分隔线 */}
              <div className="music-divider" />

              {/* 播放列表 */}
              <div className="px-1 py-1 max-h-36 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
                <p className="px-2 pb-1.5 text-[9px] uppercase tracking-widest music-text-dim font-medium">
                  Playlist · {songs.length} tracks
                </p>
                {songs.map((s, i) => (
                  <button
                    key={i}
                    className="w-full text-left px-2 py-1.5 rounded-lg transition-colors flex items-center gap-2"
                    style={{
                      background: i === currentIdx ? 'rgba(199,85,138,0.12)' : undefined,
                    }}
                    onClick={() => handlePlaySong(i)}
                  >
                    <span
                      className="shrink-0 w-4 h-4 flex items-center justify-center text-[9px] tabular-nums"
                      style={{ color: i === currentIdx ? '#C7558A' : undefined }}
                    >
                      {i === currentIdx && playing ? '▶' : i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <span className="block text-[11px] truncate music-text-primary">
                        {s.title}
                      </span>
                      {s.artist && (
                        <span className="block text-[9px] truncate music-text-secondary">
                          {s.artist}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── 悬浮按钮 ── */}
      <motion.button
        ref={buttonRef}
        className="relative flex items-center justify-center rounded-full select-none cursor-grab active:cursor-grabbing music-float-btn"
        style={{
          width: 48,
          height: 48,
          touchAction: 'none',
        }}
        whileTap={{ scale: 0.93 }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onClick={() => {
          if (!didDrag.current) setExpanded(e => !e);
        }}
      >
        {playing && (
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background: 'conic-gradient(from 0deg, rgba(199,85,138,0.3), rgba(123,92,255,0.3), rgba(199,85,138,0.3))',
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          />
        )}
        <span className="relative text-lg music-float-emoji">
          {playing ? '🎵' : '🎶'}
        </span>

        {currentSong && duration > 0 && (
          <svg className="absolute inset-0 pointer-events-none" width="48" height="48" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="21" fill="none" className="music-progress-ring-bg" strokeWidth="2" />
            <circle cx="24" cy="24" r="21" fill="none" className="music-progress-ring-fill" strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 21}`}
              strokeDashoffset={`${2 * Math.PI * 21 * (1 - progressPct / 100)}`}
              transform="rotate(-90 24 24)"
              style={{ transition: 'stroke-dashoffset 0.5s linear' }}
            />
          </svg>
        )}
      </motion.button>
    </div>
  );
}
