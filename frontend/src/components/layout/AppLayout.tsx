'use client';

import { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { AuroraBackground } from '@/components/animations/AuroraBackground';
import { EntranceScreen } from '@/components/animations/EntranceScreen';
import { DockNav } from '@/components/layout/DockNav';
import { useGuestProfile, GuestProfile } from '@/hooks/useGuestProfile';
import { useViewCounter } from '@/hooks/useViewCounter';
import { MusicPlayer } from '@/components/MusicPlayer';
import { ScrollRestore } from '@/hooks/ScrollRestore';
import { GoldenParticles } from '@/components/ambient/GoldenParticles';

// 访客身份 Context
export const GuestContext = createContext<GuestProfile | null>(null);
export const useGuest = () => useContext(GuestContext);

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [entranceDone, setEntranceDone] = useState(false);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const { profile, loading, saveProfile, getRandomNickname, isLoggedIn, clearProfile } = useGuestProfile();
  const isTopLevel = ['/', '/photos', '/timeline', '/today', '/about'].includes(pathname);

  useEffect(() => {
    if (sessionStorage.getItem('entrance_v2')) {
      setEntranceDone(true);
    }
  }, []);

  // 加载完成后判断是否需要登录
  useEffect(() => {
    if (!loading) {
      const isAnonymous = !!sessionStorage.getItem('guest_anonymous');
      if (!isLoggedIn && !isAnonymous && isTopLevel) {
        setNeedsLogin(true);
      }
    }
  }, [loading, isLoggedIn, isTopLevel]);

  const handleEntranceComplete = () => {
    sessionStorage.setItem('entrance_v2', '1');
    setEntranceDone(true);
    setNeedsLogin(false);
  };

  const handleGuestLogin = async (nickname: string, avatar: string | null) => {
    await saveProfile(nickname, avatar);
  };

  const handleGuestAnonymous = () => {
    sessionStorage.setItem('guest_anonymous', '1');
  };

  // WeChat 浏览器全屏（路由切换也重新尝试隐藏）
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const tryHide = () => {
      try {
        // @ts-expect-error WeChat JS Bridge
        if (typeof WeixinJSBridge !== 'undefined') WeixinJSBridge.call('hideToolbar');
      } catch {}
      setTimeout(() => {
        window.scrollTo(0, 1);
      }, 100);
    };
    tryHide();
    document.addEventListener('WeixinJSBridgeReady', tryHide);
    return () => document.removeEventListener('WeixinJSBridgeReady', tryHide);
  }, [pathname]);

  // 阻止双指缩放兜底（iOS Safari）
  useEffect(() => {
    const stop = (e: TouchEvent) => {
      if (e.touches.length > 1) e.preventDefault();
    };
    document.addEventListener('touchmove', stop, { passive: false });
    let lastTouch = 0;
    const stopDoubleTap = (e: TouchEvent) => {
      const now = Date.now();
      if (now - lastTouch <= 300) e.preventDefault();
      lastTouch = now;
    };
    document.addEventListener('touchend', stopDoubleTap, { passive: false });
    return () => {
      document.removeEventListener('touchmove', stop);
      document.removeEventListener('touchend', stopDoubleTap);
    };
  }, []);

  return (
    <GuestContext.Provider value={profile}>
    <div className="relative min-h-screen min-h-[100dvh] overflow-x-hidden">
      <AuroraBackground />

      <AnimatePresence>
        {!entranceDone && (
          <EntranceScreen
            onComplete={handleEntranceComplete}
            needsLogin={needsLogin}
            onLogin={handleGuestLogin}
            onAnonymous={handleGuestAnonymous}
            getRandomNickname={getRandomNickname}
          />
        )}
      </AnimatePresence>

      {entranceDone && (
        <>
          {/* 退出确认弹窗 */}
          <AnimatePresence>
            {showExitModal && (
              <motion.div
                className="fixed inset-0 z-[100] flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowExitModal(false)} />
                <motion.div
                  className="relative z-10 mx-5 w-full max-w-xs rounded-2xl p-6 text-center"
                  style={{
                    background: 'var(--color-surface-heavy)',
                    border: '1px solid var(--color-border)',
                    boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
                  }}
                  initial={{ scale: 0.92, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.92, y: 20 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="font-serif italic text-cream-50/90 text-base mb-2">退出登录</p>
                  <p className="text-cream-50/40 text-sm leading-relaxed">
                    如需重新登录，请刷新页面再次进入。
                  </p>
                  <div className="mt-5 flex gap-3">
                    <button
                      onClick={() => setShowExitModal(false)}
                      className="flex-1 py-2.5 rounded-xl font-serif italic text-sm text-cream-50/50 hover:text-cream-50/70 transition-colors"
                      style={{
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.08)',
                      }}
                    >
                      取消
                    </button>
                    <button
                      onClick={() => {
                        setShowExitModal(false);
                        clearProfile();
                        sessionStorage.removeItem('guest_anonymous');
                        setTimeout(() => window.location.reload(), 400);
                      }}
                      className="flex-1 py-2.5 rounded-xl font-serif italic text-sm text-cream-50 tracking-wider transition-opacity"
                      style={{
                        background: 'linear-gradient(135deg, #C7558A 0%, #7B5CFF 100%)',
                      }}
                    >
                      确认退出
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 金色微尘粒子层 — 背景之上，所有面板之下 */}
          <GoldenParticles />

          <div className="relative z-10">
            <TopBar pathname={pathname} onExit={() => setShowExitModal(true)} />

            <main className={`relative pt-2 px-5 md:px-8 mx-auto max-w-[640px] md:max-w-[960px] lg:max-w-[1080px] safe-wechat-bottom ${isTopLevel ? 'pb-6' : 'pb-8'}`}>
              <ScrollRestore />
              {children}
            </main>
          </div>

          {/* 导航栏独立于页面动效，切换页面时不动 */}
          <DockNav />

          {/* 音乐悬浮窗 */}
          <MusicPlayer />
        </>
      )}
    </div>
    </GuestContext.Provider>
  );
}

function TopBar({ pathname, onExit }: { pathname: string; onExit: () => void }) {
  const isHome = pathname === '/';
  const totalViews = useViewCounter();
  const guest = useContext(GuestContext);

  return (
    <header className="relative pt-[max(14px,env(safe-area-inset-top,14px))] px-5 md:px-8 max-w-[640px] md:max-w-[960px] lg:max-w-[1080px] mx-auto">
      <div className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-serif italic text-cream-50 text-lg tracking-tight">
            Suyu<span className="text-rose-300">.</span>
          </span>
          <span className="hidden sm:inline eyebrow">velvet aurora</span>
          {totalViews != null && (
            <span className="flex items-center gap-1 text-cream-50/40 text-xs tabular-nums">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-cream-50/35">
                <path d="M1 12s3.5-8 11-8 11 8 11 8-3.5 8-11 8-11-8-11-8Z" stroke="currentColor" strokeWidth="1.4" />
                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.4" />
              </svg>
              {totalViews.toLocaleString()}
            </span>
          )}
        </Link>
        <div className="flex items-center gap-1">
          <Link
            href="/search"
            aria-label="Search"
            className="w-9 h-9 rounded-full flex items-center justify-center text-cream-50/70 hover:text-cream-50 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.4" />
              <path d="M16 16L20 20" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </Link>
          <Link
            href="/guestbook"
            aria-label="Guestbook"
            className="w-9 h-9 rounded-full flex items-center justify-center text-cream-50/70 hover:text-cream-50 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M4 6.5C4 5.4 4.9 4.5 6 4.5H18C19.1 4.5 20 5.4 20 6.5V15.5C20 16.6 19.1 17.5 18 17.5H9L4.5 21V6.5Z"
                stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          </Link>
          {/* 当前访客身份 */}
          {guest && (
            <button
              onClick={onExit}
              className="text-cream-50/40 hover:text-cream-50 text-[11px] transition-colors font-serif italic max-w-[130px] truncate flex flex-col items-end gap-0.5 -mr-2"
              title="点击退出"
            >
              <span>{guest.nickname}</span>
              <span className="text-rose-300/50 text-[9px] leading-none">点击退出</span>
            </button>
          )}
        </div>
      </div>
      {!isHome && (
        <div className="mt-3 hairline" />
      )}
    </header>
  );
}
