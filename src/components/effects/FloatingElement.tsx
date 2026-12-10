"use client";

import { useEffect, useRef, type ReactNode, type CSSProperties } from "react";

interface FloatingElementProps {
  children: ReactNode;
  className?: string;
  amplitude?: number;
  speed?: number;
  delay?: number;
  style?: CSSProperties;
}

/** Applies a smooth sinusoidal float animation via JS (so it respects reduced-motion). */
export function FloatingElement({
  children,
  className = "",
  amplitude = 12,
  speed = 3000,
  delay = 0,
  style,
}: FloatingElementProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const start = performance.now() + delay;

    function animate(now: number) {
      const elapsed = now - start;
      const y = Math.sin(elapsed / speed * Math.PI * 2) * amplitude;
      const r = Math.cos(elapsed / (speed * 1.3) * Math.PI * 2) * 1.5;
      el!.style.transform = `translateY(${y}px) rotate(${r}deg)`;
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [amplitude, speed, delay]);

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
