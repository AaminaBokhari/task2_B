'use client';

import { useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, ChevronLeft, ChevronRight, Maximize } from 'lucide-react';
import { getDisplayUrl, isVideoItem } from '@/lib/media';
import styles from './ImageViewer.module.css';

function getLabel(item) {
  return item?.prompt || item?.label || item?.style || 'Generated artwork';
}

export default function ImageViewer({ item, items = [], index = 0, onClose, onNavigate }) {
  const panelRef = useRef(null);
  const videoRef = useRef(null);
  const current = item || items[index];
  const hasNav = items.length > 1;
  const canPrev = hasNav && index > 0;
  const canNext = hasNav && index < items.length - 1;
  const isVideo = isVideoItem(current);

  useEffect(() => {
    if (!current) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (e.key === 'ArrowLeft' && canPrev) onNavigate?.(index - 1);
      if (e.key === 'ArrowRight' && canNext) onNavigate?.(index + 1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      if (document.fullscreenElement === panelRef.current) {
        document.exitFullscreen?.().catch(() => {});
      }
    };
  }, [current, onClose, onNavigate, index, canPrev, canNext]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
    }
  }, [current?.id, current?.url]);

  const toggleFullscreen = useCallback(async () => {
    const el = panelRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) await el.requestFullscreen();
      else await document.exitFullscreen();
    } catch { /* unsupported */ }
  }, []);

  if (!current?.url) return null;

  const label = getLabel(current);
  const viewerLabel = isVideo ? 'Video viewer' : 'Image viewer';

  return (
    <AnimatePresence>
      {current && (
        <motion.div
          className={styles.backdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={viewerLabel}
        >
          <motion.div
            ref={panelRef}
            className={styles.panel}
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.toolbar}>
              <span className={styles.counter}>
                {hasNav ? `${index + 1} / ${items.length}` : 'Preview'}
                {isVideo && <span className={styles.typeBadge}>Video</span>}
              </span>
              <div className={styles.toolbarActions}>
                <button type="button" className={styles.iconBtn} onClick={toggleFullscreen} aria-label="Toggle fullscreen">
                  <Maximize size={18} />
                </button>
                <button type="button" className={styles.iconBtn} onClick={() => window.open(current.url, '_blank')} aria-label="Download">
                  <Download size={18} />
                </button>
                <button type="button" className={styles.iconBtn} onClick={onClose} aria-label="Close viewer">
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className={styles.imageStage}>
              {hasNav && (
                <button type="button" className={`${styles.navBtn} ${styles.navPrev}`} disabled={!canPrev} onClick={() => onNavigate?.(index - 1)} aria-label="Previous">
                  <ChevronLeft size={24} />
                </button>
              )}
              <div className={`${styles.imageWrap} ${isVideo ? styles.videoWrap : ''}`}>
                {isVideo ? (
                  <video
                    ref={videoRef}
                    key={current.id}
                    className={styles.video}
                    src={current.url}
                    poster={getDisplayUrl(current)}
                    controls
                    playsInline
                    aria-label={label}
                  />
                ) : (
                  <Image
                    src={current.url}
                    alt={label}
                    fill
                    className={styles.image}
                    sizes="(max-width: 640px) 95vw, (max-width: 1024px) 90vw, 80vw"
                    priority
                  />
                )}
              </div>
              {hasNav && (
                <button type="button" className={`${styles.navBtn} ${styles.navNext}`} disabled={!canNext} onClick={() => onNavigate?.(index + 1)} aria-label="Next">
                  <ChevronRight size={24} />
                </button>
              )}
            </div>

            <p className={styles.caption}>{label}</p>
            <button type="button" className={styles.fullscreenCta} onClick={toggleFullscreen}>
              <Maximize size={16} />
              View fullscreen
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
