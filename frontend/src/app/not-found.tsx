'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <motion.p
        className="font-serif italic text-cream-50 leading-none"
        style={{ fontSize: 'clamp(7rem, 30vw, 12rem)' }}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.2, 0.6, 0.2, 1] }}
      >
        4<span className="bg-gradient-to-br from-rose-300 via-aurora-magenta to-aurora-mint bg-clip-text text-transparent">0</span>4
      </motion.p>
      <motion.p
        className="eyebrow mt-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        Page not found
      </motion.p>
      <motion.p
        className="font-serif italic text-cream-50/60 mt-5 text-base max-w-xs leading-relaxed"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45 }}
      >
        这页可能已经飘走了，或者从来没存在过。
      </motion.p>
      <motion.div
        className="mt-7"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Link href="/" className="velvet-btn">
          回到首页
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M5 12H19M19 12L13 6M19 12L13 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </motion.div>
    </div>
  );
}
