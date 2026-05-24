'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

const KEY_PREFIX = '__sy__';

/**
 * 滚动位置记忆 + 即时恢复
 *
 * 工作原理：
 *   1. 每次滚动时把 scrollY 写入 sessionStorage
 *   2. 路由切换时，先阻止浏览器默认滚动行为，
 *      等页面 DOM 稳定后（3 帧），直接跳到保存位置
 *   3. 用户在跳转后手动滚动则放弃自动恢复
 *
 * 为什么用 useEffect + setTimeout 而不是 useLayoutEffect：
 *   Next.js App Router 中，layout 的 useLayoutEffect 执行时
 *   新页面的子组件 DOM 可能还没提交，pageHeight 为 0 导致 scrollTo 无效。
 *   用 useEffect + setTimeout(80ms) 给 React 足够时间挂载页面内容。
 */
export function ScrollRestore() {
  const pathname = usePathname();
  const interruptRef = useRef(false);
  const lastPathRef = useRef('');

  // ── 保存：路由变化时先记下当前页的滚动位置 ──
  useEffect(() => {
    const prevPath = lastPathRef.current;
    if (prevPath && prevPath !== pathname) {
      sessionStorage.setItem(KEY_PREFIX + prevPath, String(window.scrollY));
    }
    lastPathRef.current = pathname;
  }, [pathname]);

  // ── 持续保存 ──
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        sessionStorage.setItem(KEY_PREFIX + pathname, String(window.scrollY));
      }, 100);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(timer);
    };
  }, [pathname]);

  // ── 恢复：等页面渲染完再跳 ──
  useEffect(() => {
    const saved = sessionStorage.getItem(KEY_PREFIX + pathname);
    if (!saved) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }

    const targetY = parseInt(saved, 10);
    interruptRef.current = false;

    // 监听用户手动操作 → 打断
    const onUserAction = () => { interruptRef.current = true; };
    window.addEventListener('wheel', onUserAction, { passive: true, once: true });
    window.addEventListener('touchstart', onUserAction, { passive: true, once: true });

    // 给 React 80ms 渲染页面内容
    const timer = setTimeout(() => {
      if (!interruptRef.current) {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
      }
      // 清理
      setTimeout(() => {
        window.removeEventListener('wheel', onUserAction);
        window.removeEventListener('touchstart', onUserAction);
      }, 200);
    }, 80);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('wheel', onUserAction);
      window.removeEventListener('touchstart', onUserAction);
    };
  }, [pathname]);

  return null;
}
