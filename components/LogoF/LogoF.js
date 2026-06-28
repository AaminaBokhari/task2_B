'use client';

import styles from './LogoF.module.css';

export default function LogoF({ size = 34, className = '' }) {
  return (
    <span className={`${styles.mark} ${className}`} style={{ width: size * 0.88, height: size }} aria-hidden="true">
      <svg viewBox="0 0 32 36" fill="none" xmlns="http://www.w3.org/2000/svg" className={styles.svg}>
        <defs>
          <linearGradient id="fomi-f-grad" x1="4" y1="2" x2="28" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--logo-grad-a, #9333EA)" />
            <stop offset="50%" stopColor="var(--logo-grad-b, #7C3AED)" />
            <stop offset="100%" stopColor="var(--logo-grad-c, #0891B2)" />
          </linearGradient>
        </defs>
        <path d="M8 2h16l-2.5 5.5H13v6.5h9.5L20 19H13v15l-5 2V2z" fill="url(#fomi-f-grad)" />
      </svg>
      <span className={styles.glowRing} />
    </span>
  );
}
