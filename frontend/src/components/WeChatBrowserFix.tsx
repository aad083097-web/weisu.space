'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * WeChatBrowserFix — 微信内置浏览器适配
 *
 * 核心策略：
 * - CSS min-height: 100.5dvh 强制页面永远比视口高，触发微信"可滚动"模式 → 隐藏底部栏
 * - JS: 检测微信 → 添加 .is-wechat class → CSS 规则自动生效
 * - 路由切换：每次 pathname 变化重新添加 class + 微滚
 *
 * 非微信浏览器不受任何影响。
 */
export function WeChatBrowserFix() {
  const pathname = usePathname();

  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    const isWechat = ua.includes('micromessenger');

    if (!isWechat) return;

    document.documentElement.classList.add('is-wechat');

    // iOS 微信：微滚一下帮助触发 hideToolbar
    if (/iphone|ipad|ipod/.test(ua)) {
      const t = setTimeout(() => {
        window.scrollBy(0, 1);
        setTimeout(() => window.scrollBy(0, -1), 50);
      }, 300);
      return () => clearTimeout(t);
    }
  }, [pathname]);

  return null;
}
