'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';

/**
 * 移动端底部 Dock 导航 — 5 个核心入口
 * 图标 + 文字标签，大小统一
 */
const items = [
  { href: '/', icon: HomeIcon, label: '首页' },
  { href: '/photos', icon: PhotoIcon, label: '相册' },
  { href: '/timeline', icon: TimelineIcon, label: '时光轴' },
  { href: '/today', icon: CalendarIcon, label: '往日' },
  { href: '/about', icon: SparkleIcon, label: '关于' },
];

export function DockNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const activeIndex = useMemo(() => {
    const idx = items.findIndex((it) => {
      if (it.href === '/') return pathname === '/';
      return pathname.startsWith(it.href);
    });
    return idx >= 0 ? idx : 0;
  }, [pathname]);

  if (!mounted) return null;

  // 只在一级界面显示，二级/三级界面（详情页、灯箱等）隐藏
  const isTopLevel = ['/', '/photos', '/timeline', '/today', '/about'].includes(pathname);
  if (!isTopLevel) return null;

  return (
    <div className="dock-nav-container">
      <motion.nav
        className="dock-nav"
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6, ease: [0.2, 0.6, 0.2, 1] }}
      >
        {items.map((item, i) => {
          const Icon = item.icon;
          const active = i === activeIndex;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch
              aria-label={item.label}
              className={`dock-item ${active ? 'active' : ''}`}
              onClick={(e) => {
                if (pathname === item.href) {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            >
              <span className="dock-item-icon">
                <Icon active={active} />
              </span>
              <span className={`dock-item-label ${active ? 'active' : ''}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </motion.nav>
    </div>
  );
}

/* ===== Hand-tuned line icons ===== */
function HomeIcon({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M4 11.5L12 4.5L20 11.5V19.5C20 20.0523 19.5523 20.5 19 20.5H15V14.5H9V20.5H5C4.44772 20.5 4 20.0523 4 19.5V11.5Z"
        stroke="currentColor" strokeWidth={active ? 1.8 : 1.4} strokeLinejoin="round" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.12 : 0} />
    </svg>
  );
}
function PhotoIcon({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.5"
        stroke="currentColor" strokeWidth={active ? 1.8 : 1.4} fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.12 : 0} />
      <circle cx="9" cy="10.5" r="1.6" fill="currentColor" />
      <path d="M5 17L10 12L13.5 15.5L16 13L19 16" stroke="currentColor" strokeWidth={active ? 1.8 : 1.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function TimelineIcon({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="6" cy="6" r="2" stroke="currentColor" strokeWidth={active ? 1.8 : 1.4} fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.2 : 0} />
      <circle cx="6" cy="18" r="2" stroke="currentColor" strokeWidth={active ? 1.8 : 1.4} fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.2 : 0} />
      <path d="M6 8V16" stroke="currentColor" strokeWidth={active ? 1.8 : 1.4} strokeLinecap="round" />
      <path d="M10 6H19" stroke="currentColor" strokeWidth={active ? 1.8 : 1.4} strokeLinecap="round" />
      <path d="M10 12H16" stroke="currentColor" strokeWidth={active ? 1.8 : 1.4} strokeLinecap="round" />
      <path d="M10 18H17" stroke="currentColor" strokeWidth={active ? 1.8 : 1.4} strokeLinecap="round" />
    </svg>
  );
}
function CalendarIcon({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="3.5" y="5.5" width="17" height="14" rx="2.5"
        stroke="currentColor" strokeWidth={active ? 1.8 : 1.4} fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.12 : 0} />
      <path d="M3.5 10H20.5" stroke="currentColor" strokeWidth={active ? 1.8 : 1.4} />
      <path d="M8 3.5V7M16 3.5V7" stroke="currentColor" strokeWidth={active ? 1.8 : 1.4} strokeLinecap="round" />
      <circle cx="12" cy="14.5" r="1.4" fill="currentColor" />
    </svg>
  );
}
function SparkleIcon({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M12 3.5L13.6 9.2L19.5 10.8L13.6 12.4L12 18.5L10.4 12.4L4.5 10.8L10.4 9.2L12 3.5Z"
        stroke="currentColor" strokeWidth={active ? 1.8 : 1.4} strokeLinejoin="round"
        fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.18 : 0} />
      <path d="M18 16L18.7 17.8L20.5 18.5L18.7 19.2L18 21L17.3 19.2L15.5 18.5L17.3 17.8L18 16Z"
        stroke="currentColor" strokeWidth={active ? 1.6 : 1.2} strokeLinejoin="round" />
    </svg>
  );
}
