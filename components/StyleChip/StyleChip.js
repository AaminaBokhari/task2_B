'use client';

import { motion } from 'framer-motion';
import styles from './StyleChip.module.css';

export default function StyleChip({ label, active, onClick }) {
  return (
    <motion.button
      className={`${styles.chip} ${active ? styles.chipActive : ''}`}
      onClick={onClick}
      whileHover={{ scale: 1.06, y: -2 }}
      whileTap={{ scale: 0.96 }}
      aria-label={`Style preset: ${label}`}
      aria-pressed={active}
    >
      <span className={styles.chipGlow} aria-hidden="true" />
      {label}
    </motion.button>
  );
}
