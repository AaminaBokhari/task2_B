'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import styles from './MagicOverlay.module.css';

const PHASES = [
  '✨ Initializing creative engine...',
  '🎨 Interpreting your vision...',
  '⚡ Synthesizing pixel intelligence...',
  '🌌 Rendering possibilities...',
  '💎 Refining the details...',
  '🪄 Applying the final strokes...',
  '✦ Almost ready — your creation awaits...',
];

const DUST_COLORS = ['#FDE68A', '#C084FC', '#67E8F9', '#F9A8D4', '#FFFFFF'];

function seededRandom(seed) {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
}

function buildParticles(count) {
  return Array.from({ length: count }, (_, i) => {
    const r = (n) => seededRandom(i * 17 + n);
    return {
      id: i,
      left: r(1) * 100,
      top: 40 + r(2) * 60,
      drift: -100 + r(3) * 200,
      duration: 1.5 + r(4) * 2.5,
      delay: r(5) * 3,
      size: 3 + r(6) * 5,
      color: DUST_COLORS[i % DUST_COLORS.length],
      spiral: i % 3 === 0,
    };
  });
}

function buildStars(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: seededRandom(i * 3) * 100,
    top: seededRandom(i * 7) * 100,
    delay: seededRandom(i * 11) * 4,
    duration: 2 + seededRandom(i * 13) * 3,
    size: 1 + seededRandom(i * 19) * 2,
  }));
}

const PARTICLES = buildParticles(40);
const STARS = buildStars(60);

export default function MagicOverlay({ visible, exiting, onExitComplete }) {
  const [phase, setPhase] = useState(0);
  const [phaseVisible, setPhaseVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const [cursorTrail, setCursorTrail] = useState([]);
  const trailIdRef = useRef(0);
  const exitCalledRef = useRef(false);

  useEffect(() => {
    if (!visible) {
      exitCalledRef.current = false;
      setPhase(0);
      setProgress(0);
      setPhaseVisible(true);
      return undefined;
    }

    const start = Date.now();
    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - start;
      setProgress(Math.min((elapsed / 2000) * 100, 100));
    }, 50);

    const phaseInterval = setInterval(() => {
      setPhaseVisible(false);
      setTimeout(() => {
        setPhase((p) => (p + 1) % PHASES.length);
        setPhaseVisible(true);
      }, 400);
    }, 2500);

    return () => {
      clearInterval(phaseInterval);
      clearInterval(progressInterval);
    };
  }, [visible]);

  useEffect(() => {
    if (exiting && visible && !exitCalledRef.current) {
      const timer = setTimeout(() => {
        if (!exitCalledRef.current) {
          exitCalledRef.current = true;
          onExitComplete?.();
        }
      }, 800);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [exiting, visible, onExitComplete]);

  const handleMouseMove = useCallback((e) => {
    if (!visible || exiting) return;
    const id = trailIdRef.current++;
    setCursorTrail((prev) => [...prev.slice(-12), { id, x: e.clientX, y: e.clientY }]);
    setTimeout(() => {
      setCursorTrail((prev) => prev.filter((s) => s.id !== id));
    }, 600);
  }, [visible, exiting]);

  useEffect(() => {
    if (!visible) return undefined;
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [visible, handleMouseMove]);

  if (!visible) return null;

  return (
    <div
      className={`${styles.overlay} ${exiting ? styles.overlayExiting : ''}`}
      role="status"
      aria-live="polite"
      aria-label="AI generation in progress"
    >
      <div className={styles.bg} aria-hidden="true" />
      {STARS.map((star) => (
        <span
          key={star.id}
          className={styles.star}
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: star.size,
            height: star.size,
            animationDuration: `${star.duration}s`,
            animationDelay: `${star.delay}s`,
          }}
        />
      ))}
      <div className={styles.vignette} aria-hidden="true" />
      {cursorTrail.map((s) => (
        <span key={s.id} className={styles.cursorSparkle} style={{ left: s.x, top: s.y }} />
      ))}
      <div className={styles.particleContainer} aria-hidden="true">
        {PARTICLES.map((p) => (
          <span
            key={p.id}
            className={`${styles.dust} ${p.spiral ? styles.dustSpiral : ''}`}
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: p.size,
              height: p.size,
              background: `radial-gradient(circle, ${p.color}, transparent 70%)`,
              '--drift': `${p.drift}px`,
              '--duration': `${p.duration}s`,
              '--delay': `${p.delay}s`,
            }}
          />
        ))}
      </div>
      <div className={`${styles.swirlRing} ${styles.swirlOuter} ${exiting ? styles.swirlExit : ''}`} aria-hidden="true" />
      <div className={`${styles.swirlRing} ${styles.swirlInner} ${exiting ? styles.swirlExit : ''}`} aria-hidden="true" />
      <div className={`${styles.orbContainer} ${exiting ? styles.orbExit : ''}`} aria-hidden="true">
        <div className={styles.orbBorder} />
        <div className={styles.orbCore} />
        <div className={styles.orbInnerPulse} />
      </div>
      <div className={styles.textBlock}>
        <p className={`${styles.phaseText} ${phaseVisible ? styles.phaseVisible : styles.phaseHidden}`}>
          {PHASES[phase]}
        </p>
        <p className={styles.subText}>Powered by fomi.art — turning imagination into reality</p>
        <div className={styles.progressTrack}>
          <div className={styles.progressFill} style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
}
