'use client';

import { memo, useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { Play, X, ChevronDown, History } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getThumbUrl, isVideoItem } from '@/lib/media';
import styles from './HistoryBar.module.css';

function formatLabel(item, max = 48) {
  const text = item.prompt || item.label || item.style || 'Untitled';
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

function HistoryThumb({ item, isActive, onPick, variant = 'strip' }) {
  const isVideo = isVideoItem(item);
  const thumbSrc = getThumbUrl(item);
  const label = formatLabel(item, variant === 'strip' ? 32 : 48);
  const itemClass = variant === 'strip' ? styles.stripCard : styles.menuItem;
  const activeClass = variant === 'strip' ? styles.stripCardActive : styles.menuItemActive;

  return (
    <button
      type="button"
      className={`${itemClass} ${isActive ? activeClass : ''}`}
      onClick={() => onPick(item)}
      role="listitem"
      aria-label={`View ${isVideo ? 'video' : 'image'}: ${label}`}
      aria-current={isActive ? 'true' : undefined}
    >
      <div className={styles.thumbWrap}>
        <Image
          src={thumbSrc}
          alt=""
          fill
          className={styles.thumbImg}
          sizes={variant === 'strip' ? '120px' : '(max-width: 480px) 120px, 160px'}
        />
        {isVideo && (
          <span className={styles.videoBadge} aria-hidden="true">
            <Play size={variant === 'strip' ? 10 : 12} fill="currentColor" />
          </span>
        )}
        {isActive && <span className={styles.activeDot} aria-hidden="true" />}
      </div>
      <span className={styles.cardLabel}>{label}</span>
    </button>
  );
}

function HistoryBar({ items = [], activeId, onSelect, onSeed, onView }) {
  const [seeded, setSeeded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (seeded || items.length > 0) return;
    fetch('/api/history')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.history) && data.history.length > 0) {
          onSeed?.(data.history);
        }
      })
      .catch(() => {})
      .finally(() => setSeeded(true));
  }, [items.length, seeded, onSeed]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handlePick = useCallback((item) => {
    onSelect?.(item);
    onView?.(item);
    setMenuOpen(false);
  }, [onSelect, onView]);

  const activeItem = items.find((i) => i.id === activeId) || items[0];

  return (
    <>
      <motion.header
        className={styles.bar}
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        aria-label="Generation history"
      >
        <div className={styles.topRow}>
          <div className={styles.labelBlock}>
            <History size={14} className={styles.labelIcon} aria-hidden="true" />
            <span className={styles.label}>History</span>
            {items.length > 0 && (
              <span className={styles.count}>{items.length}</span>
            )}
          </div>

          {items.length > 0 && (
            <span className={styles.desktopHint}>Scroll to browse all creations</span>
          )}

          {items.length > 0 ? (
            <button
              type="button"
              className={styles.menuTrigger}
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-haspopup="dialog"
              aria-label={`Browse ${items.length} creations`}
            >
              <span className={styles.menuTriggerText}>Browse</span>
              <ChevronDown size={16} aria-hidden="true" />
            </button>
          ) : (
            <span className={styles.emptyInline}>No creations yet</span>
          )}
        </div>

        {activeItem && items.length > 0 && (
          <p className={styles.activePreview}>
            Latest: <span>{formatLabel(activeItem, 40)}</span>
          </p>
        )}

        <div className={styles.strip} role="list">
          {items.length === 0 ? (
            <p className={styles.empty}>Your previous creations will appear here</p>
          ) : (
            <AnimatePresence mode="popLayout">
              {items.map((item, i) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ delay: Math.min(i * 0.02, 0.25) }}
                >
                  <HistoryThumb
                    item={item}
                    isActive={activeId ? item.id === activeId : i === 0}
                    onPick={handlePick}
                    variant="strip"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && items.length > 0 && (
          <>
            <motion.button
              type="button"
              className={styles.backdrop}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              aria-label="Close history menu"
            />
            <motion.div
              className={styles.menuWrap}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className={styles.menuPanel}
                role="dialog"
                aria-modal="true"
                aria-label="Browse generation history"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 24 }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              >
                <div className={styles.menuHeader}>
                  <div>
                    <h2 className={styles.menuTitle}>Your creations</h2>
                    <p className={styles.menuSub}>{items.length} items in history</p>
                  </div>
                  <button
                    type="button"
                    className={styles.closeBtn}
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className={styles.menuGrid} role="list">
                  {items.map((item, i) => (
                    <HistoryThumb
                      key={item.id}
                      item={item}
                      isActive={activeId ? item.id === activeId : i === 0}
                      onPick={handlePick}
                      variant="menu"
                    />
                  ))}
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export default memo(HistoryBar);
