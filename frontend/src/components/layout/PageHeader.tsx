'use client';

import { motion } from 'framer-motion';

export function PageHeader({
  eyebrow,
  title,
  sub,
  count,
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub?: string;
  count?: number;
}) {
  return (
    <motion.section
      className="pt-4 pb-2"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="eyebrow">{eyebrow}</p>
        {typeof count === 'number' && (
          <span className="number-mark text-xs">— {String(count).padStart(3, '0')}</span>
        )}
      </div>
      <h1 className="display-title mt-3" style={{ fontSize: 'clamp(2.8rem, 11vw, 5rem)' }}>
        {title}
      </h1>
      {sub && (
        <p className="font-serif italic text-cream-50/55 text-sm mt-3 leading-relaxed">
          {sub}
        </p>
      )}
      <div className="hairline mt-5" />
    </motion.section>
  );
}

export function EmptyState({ text, sub }: { text: string; sub?: string }) {
  return (
    <div className="velvet-card p-12 text-center">
      <p className="font-serif italic text-cream-50/70 text-xl">{text}</p>
      <p className="text-cream-50/40 text-xs mt-2 tracking-widest uppercase">
        {sub || 'Empty Pages'}
      </p>
    </div>
  );
}
