'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import styles from './CursorSparkles.module.css';

const COLORS = ['#7C3AED', '#0891B2', '#BE185D', '#9333EA'];

export default function CursorSparkles() {
  const [active, setActive] = useState(false);
  const [cursor, setCursor] = useState({ x: -200, y: -200 });
  const [sparkles, setSparkles] = useState([]);
  const idRef = useRef(0);
  const lastSpawnRef = useRef(0);

  useEffect(() => {
    const sync = () => setActive(!document.documentElement.classList.contains('dark'));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  const spawn = useCallback((x, y) => {
    const id = ++idRef.current;
    const sparkle = {
      id,
      x: x + (Math.random() - 0.5) * 24,
      y: y + (Math.random() - 0.5) * 24,
      size: 3 + Math.random() * 4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      driftX: (Math.random() - 0.5) * 36,
      driftY: -16 - Math.random() * 24,
      duration: 600 + Math.random() * 400,
    };
    setSparkles((prev) => [...prev.slice(-24), sparkle]);
    setTimeout(() => setSparkles((prev) => prev.filter((s) => s.id !== id)), sparkle.duration + 50);
  }, []);

  useEffect(() => {
    if (!active) { setSparkles([]); return undefined; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const onMove = (e) => {
      setCursor({ x: e.clientX, y: e.clientY });
      const now = performance.now();
      if (now - lastSpawnRef.current < 50) return;
      lastSpawnRef.current = now;
      spawn(e.clientX, e.clientY);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [active, spawn]);

  if (!active) return null;

  return (
    <div className={styles.layer} aria-hidden="true">
      <div className={styles.cursorGlow} style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }} />
      {sparkles.map((s) => (
        <span
          key={s.id}
          className={styles.sparkle}
          style={{
            left: s.x,
            top: s.y,
            width: s.size,
            height: s.size,
            color: s.color,
            '--drift-x': `${s.driftX}px`,
            '--drift-y': `${s.driftY}px`,
            animationDuration: `${s.duration}ms`,
          }}
        />
      ))}
    </div>
  );
}
