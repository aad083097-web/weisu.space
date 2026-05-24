'use client';

import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  alphaSpeed: number;
  hue: number;
  /** 低通漂移目标 */
  driftX: number;
  driftY: number;
}

const COUNT = 50;
const FPS = 30;
const MAX_R = 2.5;
const MIN_R = 0.8;
const DRIFT_SCALE = 0.6;        // 每秒最大漂移速度
const BROWNIAN = 0.04;          // 布朗噪声幅度
const ALPHA_RANGE = [0.18, 0.50];
const GOLD_HUES = [38, 55];     // 暖金到琥珀色

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function GoldenParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);
  const dimsRef = useRef({ w: 0, h: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let { innerWidth: w, innerHeight: h } = window;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.scale(dpr, dpr);
    dimsRef.current = { w, h };

    // 初始化
    const particles: Particle[] = [];
    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: 0,
        vy: 0,
        r: MIN_R + Math.random() * (MAX_R - MIN_R),
        alpha: ALPHA_RANGE[0] + Math.random() * (ALPHA_RANGE[1] - ALPHA_RANGE[0]),
        alphaSpeed: (Math.random() - 0.5) * 0.012,
        hue: GOLD_HUES[0] + Math.random() * (GOLD_HUES[1] - GOLD_HUES[0]),
        driftX: (Math.random() - 0.5) * DRIFT_SCALE * 2,
        driftY: (Math.random() - 0.5) * DRIFT_SCALE * 2,
      });
    }
    particlesRef.current = particles;

    // 渲染循环
    let lastT = performance.now();
    const tick = (now: number) => {
      let dt = (now - lastT) / 1000;
      if (dt > 0.1) dt = 0.1; // 大跳帧保护
      lastT = now;

      const { w, h } = dimsRef.current;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        // 布朗噪声
        p.vx = p.driftX + (Math.random() - 0.5) * BROWNIAN;
        p.vy = p.driftY + (Math.random() - 0.5) * BROWNIAN;

        p.x += p.vx * dt * 60;
        p.y += p.vy * dt * 60;

        // 边界环绕（平滑折返）
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;

        // 呼吸透明度
        p.alpha += p.alphaSpeed;
        if (p.alpha > ALPHA_RANGE[1] || p.alpha < ALPHA_RANGE[0]) {
          p.alphaSpeed *= -1;
          p.alpha = clamp(p.alpha, ALPHA_RANGE[0], ALPHA_RANGE[1]);
        }

        // 偶尔改漂移方向
        if (Math.random() < 0.002) {
          p.driftX = (Math.random() - 0.5) * DRIFT_SCALE * 2;
          p.driftY = (Math.random() - 0.5) * DRIFT_SCALE * 2;
        }

        // 绘制：外发光 + 实心点
        ctx.save();
        ctx.globalAlpha = p.alpha;

        // 光晕
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
        glow.addColorStop(0, `hsla(${p.hue}, 80%, 75%, 0.7)`);
        glow.addColorStop(0.4, `hsla(${p.hue}, 70%, 65%, 0.25)`);
        glow.addColorStop(1, `hsla(${p.hue}, 60%, 55%, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
        ctx.fill();

        // 实心点
        ctx.fillStyle = `hsla(${p.hue}, 60%, 78%, 0.85)`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    // resize
    const onResize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      dimsRef.current = { w, h };
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 1 }}
      aria-hidden="true"
    />
  );
}
