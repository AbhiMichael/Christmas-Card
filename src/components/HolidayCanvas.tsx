import React, { useEffect, useRef } from 'react';
import { TemplateId } from '../types/card';

interface HolidayCanvasProps {
  template: TemplateId;
  burstKey?: number;
  interactive?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  color: string;
  kind: 'snow' | 'spark' | 'star';
  life?: number;
  maxLife?: number;
}

const PALETTES: Record<TemplateId, string[]> = {
  'storybook-fireside': ['#ffffff', '#f59e0b', '#fbbf24', '#e11d48', '#fef3c7'],
  'door-santa': ['#ffffff', '#fbbf24', '#f59e0b', '#ef4444', '#fef08a'],
};

export const HolidayCanvas: React.FC<HolidayCanvasProps> = ({
  template,
  burstKey = 0,
  interactive = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const templateRef = useRef(template);
  templateRef.current = template;

  const spawnBurst = (cx: number, cy: number, count: number) => {
    const colors = PALETTES[templateRef.current];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = 1.4 + Math.random() * 4.5;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 0.8,
        size: 1.8 + Math.random() * 3.4,
        alpha: 1,
        baseAlpha: 0.95,
        phase: Math.random() * Math.PI * 2,
        speed: 0.08 + Math.random() * 0.08,
        color: colors[Math.floor(Math.random() * colors.length)],
        kind: i % 2 === 0 ? 'star' : 'spark',
        life: 0,
        maxLife: 44 + Math.random() * 36,
      });
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animId = 0;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = rect ? rect.width : window.innerWidth;
      height = rect ? rect.height : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const colors = PALETTES[templateRef.current];
    const ambient: Particle[] = [];
    for (let i = 0; i < 46; i++) {
      const isStar = i % 4 === 0;
      ambient.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: 0.32 + Math.random() * 0.72,
        size: isStar ? 1.6 + Math.random() * 2.1 : 1.8 + Math.random() * 2.8,
        alpha: 0.65,
        baseAlpha: isStar ? 0.55 + Math.random() * 0.4 : 0.45 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.025 + Math.random() * 0.035,
        color: isStar ? '#f59e0b' : colors[i % 2],
        kind: isStar ? 'star' : 'snow',
      });
    }
    particlesRef.current = ambient;

    const drawStar = (x: number, y: number, r: number, alpha: number, color: string) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.shadowColor = 'rgba(217, 119, 6, 0.35)';
      ctx.shadowBlur = 4;
      ctx.translate(x, y);
      ctx.beginPath();
      const inner = r * 0.3;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * r * 1.9, Math.sin(a) * r * 1.9);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * inner, Math.sin(a + Math.PI / 4) * inner);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      const nextList: Particle[] = [];

      for (const p of particlesRef.current) {
        p.phase += p.speed;

        if (p.life !== undefined && p.maxLife !== undefined) {
          p.life += 1;
          if (p.life >= p.maxLife) continue;
          p.vx *= 0.97;
          p.vy = p.vy * 0.97 + 0.03;
          p.x += p.vx;
          p.y += p.vy;
          p.alpha = p.baseAlpha * (1 - p.life / p.maxLife);
        } else {
          p.x += p.vx + Math.sin(p.phase) * 0.28;
          p.y += p.vy;
          p.alpha = p.baseAlpha * (0.65 + 0.35 * Math.sin(p.phase * 1.4));
          if (p.y > height + 20) {
            p.y = -16;
            p.x = Math.random() * width;
          }
          if (p.x > width + 20) p.x = -16;
          if (p.x < -20) p.x = width + 16;
        }

        if (p.kind === 'star') {
          drawStar(p.x, p.y, p.size, p.alpha, p.color);
        } else {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.shadowColor = 'rgba(180, 120, 60, 0.18)';
          ctx.shadowBlur = 4;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        nextList.push(p);
      }

      particlesRef.current = nextList.length > 240 ? nextList.slice(-240) : nextList;
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [template]);

  useEffect(() => {
    if (burstKey > 0 && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      spawnBurst(rect.width / 2, rect.height * 0.45, 44);
    }
  }, [burstKey]);

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive || !canvasRef.current) return;
    if (e.pointerType === 'mouse' && e.buttons === 0 && Math.random() > 0.3) return;
    const rect = canvasRef.current.getBoundingClientRect();
    spawnBurst(e.clientX - rect.left, e.clientY - rect.top, e.type === 'pointerdown' ? 10 : 3);
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointer}
      onPointerMove={handlePointer}
      className={`absolute inset-0 h-full w-full ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
      style={{ zIndex: 15, touchAction: 'pan-y' }}
    />
  );
};
