import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppLayout } from '@/components/layout/AppLayout';
import { Providers } from '@/components/Providers';
import { WeChatBrowserFix } from '@/components/WeChatBrowserFix';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: '酥鱼 · Velvet Aurora',
  description: '一座私藏的极光织绒空间，记录酥鱼的呼吸与心事',
  openGraph: {
    title: '酥鱼 · Velvet Aurora',
    description: '一座私藏的极光织绒空间',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="overflow-x-hidden">
      <head>
        <meta name="format-detection" content="telephone=no" />
        <meta name="x5-orientation" content="portrait" />
        <meta name="x5-fullscreen" content="true" />
        <meta name="x5-page-mode" content="app" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#06060A" />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#FCFAF5" />
        <meta name="color-scheme" content="dark light" />
      </head>
      <body className="antialiased overflow-x-hidden lock-x">
        <WeChatBrowserFix />
        <Providers>
          <AppLayout>{children}</AppLayout>
        </Providers>

        {/* ICP 备案号 — 服务端渲染，爬虫可抓；pb-24 避开底部导航栏 */}
        <footer className="relative z-10 text-center pt-4 pb-24 px-5">
          <div className="hairline max-w-[640px] md:max-w-[960px] lg:max-w-[1080px] mx-auto mb-2.5" />
          <a
            href="https://beian.miit.gov.cn/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cream-50/30 hover:text-cream-50/50 text-[11px] transition-colors no-underline"
          >
            冀ICP备2025133551号-1
          </a>
        </footer>
      </body>
    </html>
  );
}
