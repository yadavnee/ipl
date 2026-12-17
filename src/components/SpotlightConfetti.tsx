import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  tilt: number;
  tiltSpeed: number;
  opacity: number;
}

const FOIL_COLORS = ['#fbbf24', '#fef08a', '#f59e0b', '#e2e8f0', '#cbd5e1', '#3b82f6'];

export const SpotlightConfetti: React.FC<{ teamColor?: string }> = ({ teamColor }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(320, rect.width || 620);
    const height = Math.max(200, rect.height || 260);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const palette = teamColor ? [teamColor, ...FOIL_COLORS] : FOIL_COLORS;
    const particles: Particle[] = [];

    // Launch dual cannon bursts from left & right spotlight corners
    for (let i = 0; i < 64; i++) {
      const fromLeft = i % 2 === 0;
      const angle = fromLeft
        ? -Math.PI * (0.18 + Math.random() * 0.28)
        : -Math.PI * (0.54 + Math.random() * 0.28);
      const speed = 4.2 + Math.random() * 5.8;
      particles.push({
        x: fromLeft ? width * 0.08 : width * 0.92,
        y: height * 0.82,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 3,
        color: palette[i % palette.length],
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.08 + Math.random() * 0.14,
        opacity: 0.95,
      });
    }

    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = false;
      for (const p of particles) {
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.17;
        p.x += p.vx;
        p.y += p.vy;
        p.tilt += p.tiltSpeed;
        if (p.y > height * 0.85) p.opacity -= 0.035;
        if (p.opacity <= 0.02 || p.y > height + 20) continue;
        alive = true;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.tilt);
        // 3D tumbling foil shimmer
        ctx.scale(1, Math.cos(p.tilt * 1.4));
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [teamColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
};
