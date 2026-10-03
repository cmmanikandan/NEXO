import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  shape: 'rect' | 'circle' | 'ribbon';
  wobble: number;
  wobbleSpeed: number;
  life: number;
  maxLife: number;
}

const ORANGE_COLORS = [
  '#FF5A36', // Brand Primary
  '#E94727', // Primary Hover
  '#FF7A59', // Warm Light Orange
  '#FFA07A', // Soft Coral Orange
  '#FF4500', // Deep Orange
  '#FFD166', // Golden Amber Accent
  '#FFF0EB', // Subtle White/Peach Tint
];

export const OrangeBlastEffect: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Trigger subtle success haptic on mobile if available
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([40, 60, 80]);
      }
    } catch (_) {}

    const width = (canvas.width = window.innerWidth);
    const height = (canvas.height = window.innerHeight);

    const originX = width / 2;
    const originY = height / 2;

    const particles: Particle[] = [];
    const particleCount = 100;

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 14;
      const maxLife = 70 + Math.random() * 60;

      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (2 + Math.random() * 4), // upward pop bias
        size: 5 + Math.random() * 7,
        color: ORANGE_COLORS[Math.floor(Math.random() * ORANGE_COLORS.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 12,
        shape: Math.random() > 0.4 ? 'rect' : Math.random() > 0.5 ? 'ribbon' : 'circle',
        wobble: Math.random() * 10,
        wobbleSpeed: 0.05 + Math.random() * 0.08,
        life: 0,
        maxLife,
      });
    }

    let animationId: number;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      let aliveCount = 0;

      for (const p of particles) {
        p.life++;
        if (p.life >= p.maxLife) continue;
        aliveCount++;

        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22; // Gravity
        p.vx *= 0.985; // Air resistance
        p.vy *= 0.985;
        p.rotation += p.rotationSpeed;
        p.wobble += p.wobbleSpeed;

        const progress = p.life / p.maxLife;
        const opacity = progress > 0.7 ? 1 - (progress - 0.7) / 0.3 : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, opacity);
        ctx.fillStyle = p.color;

        const currentWidth = p.size * Math.cos(p.wobble);

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, Math.abs(currentWidth) / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ribbon') {
          ctx.fillRect(-Math.abs(currentWidth) / 2, -p.size * 0.8, Math.abs(currentWidth), p.size * 1.6);
        } else {
          ctx.fillRect(-Math.abs(currentWidth) / 2, -p.size / 2, Math.abs(currentWidth), p.size);
        }

        ctx.restore();
      }

      if (aliveCount > 0) {
        animationId = requestAnimationFrame(render);
      }
    };

    animationId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-55 pointer-events-none w-full h-full"
      style={{ pointerEvents: 'none' }}
    />
  );
};
