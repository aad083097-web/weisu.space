'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useInView } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { getMediaUrl } from '@/lib/utils';

// ── Types ──
interface AboutData {
  avatar: string; nickname: string; signature: string;
  bio: string; location: string; birthday: string;
  qq: string; wechat: string; email: string;
  github: string; twitter: string; weibo: string; website: string;
  tags: string[];
  quote: string; quoteAuthor: string;
  moodToday: string; moodKeyword: string; moodLastHeartbeat: string;
  siteStartedAt: string;
}

interface AboutMilestone {
  id: string; date: string; title: string; description?: string;
}

const defaults: AboutData = {
  avatar: '', nickname: 'Suyu', signature: '',
  bio: '', location: '', birthday: '',
  qq: '', wechat: '', email: '',
  github: '', twitter: '', weibo: '', website: '',
  tags: [],
  quote: '', quoteAuthor: '',
  moodToday: '', moodKeyword: '', moodLastHeartbeat: '',
  siteStartedAt: '',
};

const DEFAULT_TAGS = ['全栈开发', 'UI/UX', '开源爱好者'];

// ── Animated Counter ──
function AnimatedNumber({ target, duration = 1500 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const started = useRef(false);

  useEffect(() => {
    if (!isInView || started.current) return;
    started.current = true;

    const startTime = performance.now();
    const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutQuart(progress);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
      else setCount(target);
    };

    requestAnimationFrame(tick);
  }, [isInView, target, duration]);

  return (
    <span ref={ref} className="about-stat-num tabular-nums">
      {count.toLocaleString()}
    </span>
  );
}

// ── Scroll-reveal wrapper ──
function RevealCard({
  children, delay = 0, className = '',
}: {
  children: React.ReactNode; delay?: number; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-30px' });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

// ── Glass Card ──
function GlassCard({
  label, title, children, className = '',
}: {
  label: string; title: string; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={`about-glass-card group ${className}`}>
      <div className="about-glass-border" />
      <p className="about-card-label">{label}</p>
      <h2 className="about-card-title">{title}</h2>
      {children}
      <div className="about-card-corner" />
    </div>
  );
}

// ── Quote Card ──
function QuoteCard({ text, author }: { text: string; author?: string }) {
  return (
    <div className="about-quote-card">
      <span className="about-quote-mark">&ldquo;</span>
      <p className="about-quote-text">{text}</p>
      {author && <p className="about-quote-author">{author}</p>}
    </div>
  );
}

// ── Main Page ──
export default function AboutPage() {
  const { data: apiData } = useQuery({
    queryKey: ['about'],
    queryFn: async () => {
      const res: any = await api.get('/site-settings/about');
      return res.data as AboutData;
    },
  });

  const { data: statsData } = useQuery({
    queryKey: ['about-stats'],
    queryFn: async () => {
      const res: any = await api.get('/site-settings/stats');
      return res.data as { totalMoments: number; totalComments: number; totalViews: number; daysRunning: number };
    },
  });

  const { data: timelineData } = useQuery({
    queryKey: ['about-timeline'],
    queryFn: async () => {
      const res: any = await api.get('/site-settings/about-timeline');
      return res.data as AboutMilestone[];
    },
  });

  const about = { ...defaults, ...apiData };
  const stats = statsData || { totalMoments: 0, totalComments: 0, totalViews: 0, daysRunning: 0 };
  const milestones = (timelineData || []).slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Display tags (fallback to defaults if backend has none)
  const displayTags = about.tags.length > 0 ? about.tags : DEFAULT_TAGS;

  // Social links
  const socials: { key: string; label: string; href: string; svg: string }[] = [];
  if (about.github) socials.push({ key: 'github', label: 'GitHub', href: about.github, svg: GitHubSvg });
  if (about.wechat) socials.push({ key: 'wechat', label: '微信', href: '#wechat', svg: WeChatSvg });
  if (about.email) socials.push({ key: 'email', label: '邮箱', href: `mailto:${about.email}`, svg: EmailSvg });
  if (about.twitter) socials.push({ key: 'twitter', label: 'Twitter', href: about.twitter, svg: TwitterSvg });
  if (about.website) socials.push({ key: 'website', label: '网站', href: about.website, svg: WebSvg });


  return (
    <div className="about-page pb-20">
      {/* ──── HERO ──── */}
      <section className="about-hero">
        {/* Avatar with rotating ring */}
        <div className="about-avatar-wrap">
          <div className="about-avatar-ring-2" />
          <div className="about-avatar-ring" />
          <div className="about-avatar-inner">
            {about.avatar ? (
              <img src={getMediaUrl(about.avatar)} alt="" className="about-avatar-img" />
            ) : (
              <span className="about-avatar-placeholder">
                {about.nickname?.charAt(0) || '🧑‍💻'}
              </span>
            )}
          </div>
        </div>

        {/* Name */}
        <motion.h1
          className="about-hero-name"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        >
          {about.nickname}
        </motion.h1>

        {/* EN subtitle */}
        <motion.p
          className="about-hero-en"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 0.7, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          Suyu · Developer
        </motion.p>

        {/* Divider */}
        <motion.div
          className="about-hero-divider"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        />

        {/* Signature */}
        {about.signature && (
          <motion.p
            className="about-hero-tagline"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            {about.signature}
          </motion.p>
        )}

        {/* Tags */}
        <motion.div
          className="about-hero-tags"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
        >
          {displayTags.map(tag => (
            <span key={tag} className="about-tag">{tag}</span>
          ))}
        </motion.div>
      </section>

      {/* ──── CONTENT ──── */}
      <div className="about-content">

        {/* 📖 About Me */}
        {about.bio && (
          <RevealCard>
            <GlassCard label="§ 01 · About" title="关于我">
              <p className="about-card-body">{about.bio}</p>
            </GlassCard>
          </RevealCard>
        )}

        {/* 💬 Quote */}
        {about.quote && (
          <RevealCard>
            <QuoteCard text={about.quote} author={about.quoteAuthor} />
          </RevealCard>
        )}

        {/* 📊 Stats with animated numbers */}
        <RevealCard delay={0.05}>
          <GlassCard label="§ 02 · Stats" title="数字足迹">
            <div className="about-stats-grid">
              <div className="about-stat-item">
                <AnimatedNumber target={stats.totalViews} />
                <span className="about-stat-label">次访问</span>
              </div>
              <div className="about-stat-item">
                <AnimatedNumber target={stats.totalMoments} />
                <span className="about-stat-label">条动态</span>
              </div>
              <div className="about-stat-item">
                <AnimatedNumber target={stats.totalComments} />
                <span className="about-stat-label">条评论</span>
              </div>
              <div className="about-stat-item">
                <AnimatedNumber target={stats.daysRunning || 0} />
                <span className="about-stat-label">天在线</span>
              </div>
            </div>
          </GlassCard>
        </RevealCard>

        {/* 📍 Info */}
        {(about.location || about.birthday || about.moodToday) && (
          <RevealCard delay={0.08}>
            <GlassCard label="§ 03 · Info" title="个人信息">
              <div className="about-info-list">
                {about.location && (
                  <div className="about-info-row">
                    <span className="about-info-icon">📍</span>
                    <span className="about-info-key">所在地</span>
                    <span className="about-info-val">{about.location}</span>
                  </div>
                )}
                {about.birthday && (
                  <div className="about-info-row">
                    <span className="about-info-icon">🎂</span>
                    <span className="about-info-key">生日</span>
                    <span className="about-info-val">{about.birthday}</span>
                  </div>
                )}
                {about.moodToday && (
                  <div className="about-info-row">
                    <span className="about-info-icon">🌙</span>
                    <span className="about-info-key">心情</span>
                    <span className="about-info-val">{about.moodToday}</span>
                  </div>
                )}
              </div>
            </GlassCard>
          </RevealCard>
        )}

        {/* ⏳ Timeline / Journey */}
        {milestones.length > 0 && (
          <RevealCard delay={0.1}>
            <GlassCard label="§ 04 · Journey" title="成长轨迹">
              <div className="about-timeline">
                {milestones.map((ms, i) => (
                  <div key={ms.id} className="about-tl-item" style={i === milestones.length - 1 ? { paddingBottom: 0 } : {}}>
                    <div className="about-tl-year">{formatMilestoneYear(ms.date)}</div>
                    <div className="about-tl-line-col">
                      <div className="about-tl-dot" />
                      {i < milestones.length - 1 && <div className="about-tl-connector" />}
                    </div>
                    <div className="about-tl-content">
                      <div className="about-tl-title">{ms.title}</div>
                      {ms.description && <div className="about-tl-desc">{ms.description}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </RevealCard>
        )}

        {/* ✉️ Contact */}
        {socials.length > 0 && (
          <RevealCard delay={0.12}>
            <GlassCard label="§ 05 · Contact" title="联系我">
              <p className="about-card-body">
                如果你有有趣的想法、合作机会或者只是想聊聊，欢迎找我。
              </p>
              <div className="about-social-row">
                {socials.map(s => (
                  <a
                    key={s.key}
                    href={s.key === 'wechat' ? undefined : s.href}
                    target={s.key === 'email' || s.key === 'wechat' ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    className="about-social-btn"
                    onClick={s.key === 'wechat' ? (e) => { e.preventDefault(); } : undefined}
                    title={s.key === 'wechat' ? `微信: ${about.wechat}` : undefined}
                  >
                    <span dangerouslySetInnerHTML={{ __html: s.svg }} />
                    {s.label}
                  </a>
                ))}
              </div>
            </GlassCard>
          </RevealCard>
        )}
      </div>

      {/* Footer */}
      <footer className="about-footer">
        <div className="about-footer-line" />
        <p>© {new Date().getFullYear()} · {about.nickname} · 用热爱编写每一行代码</p>
        <p className="about-footer-sub">Built with care · Velvet Aurora</p>
      </footer>
    </div>
  );
}

// ── Helpers ──
function formatMilestoneYear(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}`;
}

// ── SVG Icons ──
const GitHubSvg = '<svg viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.38.6.1.82-.26.82-.58v-2.03c-3.34.72-4.04-1.6-4.04-1.6-.55-1.4-1.34-1.77-1.34-1.77-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.04.14 3 .4 2.3-1.55 3.3-1.23 3.3-1.23.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.82.58C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z"/></svg>';
const EmailSvg = '<svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
const TwitterSvg = '<svg viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';
const WebSvg = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
const WeChatSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8.5 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/><path d="M15.5 9.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"/><path d="M12 2C6.48 2 2 6.03 2 11c0 2.8 1.42 5.28 3.6 6.86L5 21l3.8-2.28c.98.26 2.06.42 3.2.42 5.52 0 10-4.03 10-9S17.52 2 12 2z"/><path d="M16.2 13.3c2.4 0 4.3-1.7 4.3-3.8 0-2.1-1.9-3.8-4.3-3.8"/></svg>';
