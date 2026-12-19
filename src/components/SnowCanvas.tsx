import { useEffect, useRef } from 'react';

interface Flake {
  x: number;
  y: number;
  r: number;
  v: number;
  d: number;
  a: number;
}

export function SnowCanvas({ enabled }: { enabled: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flakesRef = useRef<Flake[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    if (!flakesRef.current.length) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const count = reduced ? 20 : 70;
      flakesRef.current = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 0.8 + Math.random() * 2.2,
        v: 0.3 + Math.random() * 0.9,
        d: Math.random() * 6,
        a: 0.25 + Math.random() * 0.45,
      }));
    }

    if (!enabled) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#f4eee3';
      for (const f of flakesRef.current) {
        f.y += f.v;
        f.x += Math.sin(f.y / 60 + f.d) * 0.35;
        if (f.y > canvas.height + 5) {
          f.y = -5;
          f.x = Math.random() * canvas.width;
        }
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [enabled]);

  return (
    <canvas
      ref={canvasRef}
      className="kar-snow"
      data-testid="snow-canvas"
      data-enabled={enabled ? 'true' : 'false'}
      aria-hidden="true"
    />
  );
}
