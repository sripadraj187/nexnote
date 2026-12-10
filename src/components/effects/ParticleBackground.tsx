"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  hue: number;
}

export function ParticleBackground({ count = 60 }: { count?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let frame = 0;
    let mouseX = 0.5;
    let mouseY = 0.5;

    function resize() {
      const dpr = Math.min(devicePixelRatio, 2);
      canvas!.width = canvas!.offsetWidth * dpr;
      canvas!.height = canvas!.offsetHeight * dpr;
      ctx!.scale(dpr, dpr);
    }
    resize();
    window.addEventListener("resize", resize);

    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: Math.random() * 0.8 + 0.2,
      vx: (Math.random() - 0.5) * 0.0003,
      vy: (Math.random() - 0.5) * 0.0003,
      size: Math.random() * 2.5 + 1,
      opacity: Math.random() * 0.4 + 0.1,
      hue: 140 + Math.random() * 60, // green-teal range matching brand
    }));

    function handleMouse(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect();
      mouseX = (e.clientX - rect.left) / rect.width;
      mouseY = (e.clientY - rect.top) / rect.height;
    }
    canvas.addEventListener("mousemove", handleMouse);

    function draw() {
      const w = canvas!.offsetWidth;
      const h = canvas!.offsetHeight;
      ctx!.clearRect(0, 0, w, h);

      for (const p of particles) {
        // Parallax shift from mouse
        const parallax = p.z * 0.3;
        const px = p.x * w + (mouseX - 0.5) * parallax * 60;
        const py = p.y * h + (mouseY - 0.5) * parallax * 40;

        // Move
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;
        if (p.y < -0.05) p.y = 1.05;
        if (p.y > 1.05) p.y = -0.05;

        // Draw glow
        const radius = p.size * p.z;
        const gradient = ctx!.createRadialGradient(px, py, 0, px, py, radius * 4);
        gradient.addColorStop(0, `hsla(${p.hue}, 55%, 60%, ${p.opacity})`);
        gradient.addColorStop(1, `hsla(${p.hue}, 55%, 60%, 0)`);
        ctx!.beginPath();
        ctx!.arc(px, py, radius * 4, 0, Math.PI * 2);
        ctx!.fillStyle = gradient;
        ctx!.fill();

        // Draw core
        ctx!.beginPath();
        ctx!.arc(px, py, radius, 0, Math.PI * 2);
        ctx!.fillStyle = `hsla(${p.hue}, 65%, 70%, ${p.opacity * 1.5})`;
        ctx!.fill();
      }

      // Draw connection lines between close particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = (a.x - b.x) * w;
          const dy = (a.y - b.y) * h;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            const alpha = (1 - dist / 120) * 0.12 * Math.min(a.z, b.z);
            ctx!.beginPath();
            ctx!.moveTo(
              a.x * w + (mouseX - 0.5) * a.z * 0.3 * 60,
              a.y * h + (mouseY - 0.5) * a.z * 0.3 * 40
            );
            ctx!.lineTo(
              b.x * w + (mouseX - 0.5) * b.z * 0.3 * 60,
              b.y * h + (mouseY - 0.5) * b.z * 0.3 * 40
            );
            ctx!.strokeStyle = `hsla(160, 40%, 60%, ${alpha})`;
            ctx!.lineWidth = 0.5;
            ctx!.stroke();
          }
        }
      }

      frame = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", handleMouse);
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      className="particle-canvas"
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "auto",
        zIndex: 0,
      }}
    />
  );
}
