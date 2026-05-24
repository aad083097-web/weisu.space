'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface EntranceScreenProps {
  onComplete: () => void;
  needsLogin?: boolean;
  onLogin?: (nickname: string, avatar: string | null) => Promise<void>;
  onAnonymous?: () => void;
  getRandomNickname?: () => string;
}

type Phase = 'in' | 'hold' | 'login' | 'out';

export function EntranceScreen({
  onComplete,
  needsLogin = false,
  onLogin,
  onAnonymous,
  getRandomNickname,
}: EntranceScreenProps) {
  const [phase, setPhase] = useState<Phase>('in');
  const [nickname, setNickname] = useState('');
  const [randomNickname, setRandomNickname] = useState(
    () => getRandomNickname?.() ?? '旅人'
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('hold'), 1100);

    if (!needsLogin) {
      const t2 = setTimeout(() => setPhase('out'), 2200);
      const t3 = setTimeout(onComplete, 3000);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    } else {
      const t2 = setTimeout(() => setPhase('login'), 1900);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [needsLogin, onComplete]);

  const handleSubmit = async () => {
    if (submitting) return;
    if (!nickname.trim()) {
      alert('请先填写昵称再踏入花园');
      return;
    }
    setSubmitting(true);
    const name = nickname.trim();
    const avatar = null;
    await onLogin?.(name, avatar);
    setPhase('out');
    setTimeout(onComplete, 900);
  };

  const handleAnonymous = () => {
    onAnonymous?.();
    setPhase('out');
    setTimeout(onComplete, 900);
  };

  const showLogin = phase === 'login';

  return (
    <AnimatePresence>
      {phase !== 'out' && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-ink-950"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
        >
          {/* 极光层 */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
          >
            <div className="aurora-blob aurora-blob-1" />
            <div className="aurora-blob aurora-blob-2" />
            <div className="aurora-blob aurora-blob-3" />
          </motion.div>

          {/* 主体内容 */}
          <div className="relative z-10 flex flex-col items-center w-full max-w-sm px-6">

            {/* Logo 区 */}
            <motion.div
              className="text-center"
              layout="position"
              transition={{
                layout: { duration: 0.85, ease: [0.34, 1.2, 0.64, 1] },
              }}
            >
              <motion.p
                className="eyebrow mb-6"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
              >
                · A Private Velvet Space ·
              </motion.p>

              <motion.h1
                className="display-title"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.9, ease: [0.2, 0.6, 0.2, 1] }}
              >
                <em>Suyu</em>
              </motion.h1>

              {/* "正在抵达" */}
              <motion.div
                className="mt-3 flex items-center justify-center gap-3"
                animate={{ opacity: showLogin ? 0 : 1 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                initial={{ opacity: 0 }}
              >
                <motion.span
                  className="h-px bg-gold-300/60"
                  initial={{ width: 0 }}
                  animate={{ width: 40 }}
                  transition={{ delay: 0.7, duration: 0.6 }}
                />
                <motion.span
                  className="font-serif italic text-gold-200/80 text-sm tracking-[0.3em]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7, duration: 0.6 }}
                >
                  正在抵达
                </motion.span>
                <motion.span
                  className="h-px bg-gold-300/60"
                  initial={{ width: 0 }}
                  animate={{ width: 40 }}
                  transition={{ delay: 0.7, duration: 0.6 }}
                />
              </motion.div>
            </motion.div>

            {/* 登录区 */}
            <AnimatePresence>
              {showLogin && (
                <motion.div
                  className="w-full"
                  initial={{ opacity: 0, y: 44 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 24 }}
                  transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                >
                  {/* 分隔线 */}
                  <div className="mt-8 mb-6 flex items-center gap-3">
                    <span className="flex-1 h-px bg-white/8" />
                    <span className="font-serif italic text-cream-50/45 text-sm tracking-[0.2em] whitespace-nowrap">
                      留下你的名字
                    </span>
                    <span className="flex-1 h-px bg-white/8" />
                  </div>

                  {/* 昵称输入 */}
                  <div className="flex gap-2 mb-5">
                    <input
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="请填写你的昵称"
                      maxLength={20}
                      onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                      className="flex-1 px-5 py-3.5 rounded-xl text-base font-serif
                        text-cream-50 placeholder-cream-50/25
                        transition-all duration-200
                        focus:outline-none"
                      style={{
                        background: 'var(--color-surface-light)',
                        border: '1px solid var(--color-border)',
                      }}
                      onFocus={(e) => {
                        e.target.style.background = 'var(--color-surface-heavy)';
                        e.target.style.border = '1px solid rgba(229,182,102,0.35)';
                      }}
                      onBlur={(e) => {
                        e.target.style.background = 'var(--color-surface-light)';
                        e.target.style.border = '1px solid var(--color-border)';
                      }}
                    />
                    <button
                      onClick={() => {
                        const nn = getRandomNickname?.() ?? '旅人';
                        setRandomNickname(nn);
                        setNickname(nn);
                      }}
                      title="随机生成昵称"
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-base
                        text-cream-50/45 hover:text-cream-50/80 transition-colors"
                      style={{
                        background: 'var(--color-surface-light)',
                        border: '1px solid var(--color-border)',
                      }}
                    >
                      🎲
                    </button>
                  </div>

                  {/* 进入按钮 */}
                  <motion.button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl font-serif italic text-sm
                      text-cream-50 tracking-widest
                      transition-opacity duration-200
                      disabled:opacity-40"
                    style={{
                      background:
                        'linear-gradient(135deg, #C7558A 0%, #7B5CFF 100%)',
                      boxShadow: '0 8px 32px -8px rgba(123,92,255,0.45)',
                    }}
                    whileHover={{ opacity: 0.92 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {submitting ? '正在抵达…' : '踏入花园'}
                  </motion.button>

                  {/* 匿名进入 */}
                  <button
                    onClick={handleAnonymous}
                    className="w-full mt-3 py-1.5 font-serif italic text-xs
                      text-cream-50/25 hover:text-cream-50/45 transition-colors tracking-wider"
                  >
                    匿名进入，不留名字
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}