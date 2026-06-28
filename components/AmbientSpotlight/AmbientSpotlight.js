'use client';

import { useEffect, useState } from 'react';
import styles from './AmbientSpotlight.module.css';

export default function AmbientSpotlight({ intense = false }) {
  const [pos, setPos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const onMove = (e) => {
      setPos({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <div
      className={`${styles.spotlight} ${intense ? styles.intense : ''}`}
      aria-hidden="true"
      style={{
        '--mx': `${pos.x}%`,
        '--my': `${pos.y}%`,
      }}
    />
  );
}
