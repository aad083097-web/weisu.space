'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { api } from '@/services/api';
import { MomentCard } from '@/components/moment/MomentCard';
import { MomentSkeleton } from '@/components/moment/MomentSkeleton';

export default function HomePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['moments'],
    queryFn: async () => {
      const res: any = await api.get('/moments');
      return res.data as { list: any[]; page: number; pageSize: number; total: number };
    },
  });

  const today = new Date();
  const dateLine = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-10">
      {/* —— Hero Magazine Cover —— */}
      <section className="relative pt-6 pb-2">
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Vol. 01 — Velvet Aurora
        </motion.p>

        <motion.h1
          className="display-title mt-4"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.2, 0.6, 0.2, 1] }}
        >
          A garden
          <br />
          of <em>quiet</em>
          <br />
          memories.
        </motion.h1>

        <motion.div
          className="mt-7 flex items-end justify-between gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.7 }}
        >
          <p className="text-cream-50/60 text-sm leading-relaxed font-serif italic max-w-[280px] text-pretty">
            欢迎来到 酥鱼的世界。<br />
            这里收藏柔软的呼吸、未说完的句子，和那些舍不得忘掉的傍晚。
            每一个黄昏都值得被认真对待，每一缕光线都有名字。
          </p>
          <div className="text-right shrink-0">
            <p className="number-mark text-xs">— {dateLine}</p>
            <p className="text-cream-50/40 text-[11px] tracking-[0.25em] uppercase mt-1">
              Today's Issue
            </p>
          </div>
        </motion.div>
      </section>

      {/* —— Moments Stream —— */}
      <section>
        <SectionHead
          title={
            <>
              Latest <em>moments.</em>
            </>
          }
          right={
            <Link
              href="/timeline"
              className="text-xs text-cream-50/55 hover:text-cream-50 transition-colors font-serif italic"
            >
              查看全部 →
            </Link>
          }
        />

        <div className="space-y-4 mt-6">
          {isLoading ? (
            <>
              <MomentSkeleton />
              <MomentSkeleton />
            </>
          ) : !data?.list?.length ? (
            <EmptyMoments />
          ) : (
            data.list.map((moment: any, i: number) => (
              <MomentCard key={moment.id} moment={moment} index={i} />
            ))
          )}
        </div>
      </section>

      {/* —— Foot signature —— */}
      <Footer />
    </div>
  );
}

function SectionHead({
  title,
  right,
}: {
  title: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        <h2 className="font-serif text-cream-50 text-3xl mt-1.5 leading-none tracking-tight">
          {title}
        </h2>
      </div>
      {right}
    </div>
  );
}

function EmptyMoments() {
  return (
    <motion.div
      className="velvet-card p-10 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <p className="font-serif italic text-cream-50/70 text-xl">还没有故事</p>
      <p className="text-cream-50/40 text-sm mt-2 font-serif italic">
        The pages are still blank — waiting for your first whisper.
      </p>
    </motion.div>
  );
}

function Footer() {
  return (
    <div className="pt-6 pb-2">
      <div className="hairline" />
      <div className="mt-5 text-center">
        <p className="font-serif italic text-cream-50/45 text-sm">
          Crafted with velvet & aurora — for the days worth remembering.
        </p>
        <p className="number-mark text-[10px] tracking-[0.4em] mt-2 uppercase">
          Suyu's Private Garden · MMXXVI
        </p>
      </div>
    </div>
  );
}
