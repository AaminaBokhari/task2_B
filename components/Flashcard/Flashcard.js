'use client';

import { memo, useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Download, Heart, Share2, Maximize2, Play } from 'lucide-react';
import { getDisplayUrl, isVideoItem } from '@/lib/media';
import styles from './Flashcard.module.css';

function Flashcard({
  image,
  index = 0,
  isGenerating = false,
  isRevealing = false,
  onView,
  layout = 'fan',
  enter = false,
}) {
  const [liked, setLiked] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const progressRef = useRef(0);
  const isFan = layout === 'fan';
  const isSpread = layout === 'spread';
  const isVideo = isVideoItem(image);
  const isLoading = isGenerating && !image?.url;
  const showReveal = isRevealing && !!image?.url;
  const hasMedia = !!image?.url;
  const showActions = hasMedia && !isGenerating;
  const displaySrc = getDisplayUrl(image);
  const label = image?.label || image?.prompt || (isLoading ? `Rendering ${index + 1}…` : 'Style preset');

  useEffect(() => {
    if (!isLoading) {
      progressRef.current = 0;
      setLoadProgress(0);
      return undefined;
    }
    const start = Date.now();
    const duration = 2200 + index * 350;
    let frame;
    const tick = () => {
      const pct = Math.min(92, ((Date.now() - start) / duration) * 92);
      if (Math.abs(pct - progressRef.current) >= 2) {
        progressRef.current = pct;
        setLoadProgress(pct);
      }
      if (pct < 92) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isLoading, index]);

  const slotClass = [
    styles.cardSlot,
    isFan ? styles.cardFan : '',
    isFan ? styles[`cardFan${index}`] : '',
    isSpread ? styles.cardSpread : '',
    isSpread ? styles[`cardSpread${index}`] : '',
    enter ? styles.cardEnter : '',
  ].filter(Boolean).join(' ');

  const cardClass = [
    styles.card,
    isLoading ? styles.cardLoading : '',
    showReveal ? styles.cardReveal : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={slotClass}>
      <article
        className={cardClass}
        onClick={() => hasMedia && onView?.(image)}
        role="button"
        tabIndex={0}
        aria-label={`${isVideo ? 'Video' : 'Image'}: ${label}`}
        onKeyDown={(e) => e.key === 'Enter' && hasMedia && onView?.(image)}
      >
        {isLoading && (
          <>
            <div className={styles.softBorder} aria-hidden="true" />
            <div className={styles.loadingGlow} aria-hidden="true" />
            <div className={styles.skeletonShimmer} aria-hidden="true" />
            <div className={styles.progressRing} aria-hidden="true">
              <svg viewBox="0 0 36 36" aria-hidden="true">
                <circle className={styles.progressTrack} cx="18" cy="18" r="15" />
                <circle
                  className={styles.progressFill}
                  cx="18"
                  cy="18"
                  r="15"
                  style={{ strokeDashoffset: 94 - (94 * loadProgress) / 100 }}
                />
              </svg>
              <span className={styles.progressPct}>{Math.round(loadProgress)}%</span>
            </div>
          </>
        )}

        <div className={`${styles.imageArea} ${showReveal ? styles.revealing : ''} ${isLoading ? styles.imageLoading : ''}`}>
          {hasMedia ? (
            <>
              <Image
                src={displaySrc}
                alt={label}
                fill
                className={`${styles.image} ${showReveal ? styles.imageReveal : ''}`}
                sizes={isSpread ? '(max-width: 480px) 120px, 165px' : '(max-width: 480px) 130px, 180px'}
                draggable={false}
              />
              {isVideo && (
                <span className={styles.videoBadge} aria-hidden="true">
                  <Play size={14} fill="currentColor" />
                </span>
              )}
              {showReveal && <div className={styles.revealBloom} aria-hidden="true" />}
            </>
          ) : !isLoading && <div className={styles.placeholder} aria-hidden="true" />}

          {showActions && (
            <div className={styles.actions}>
              <button
                type="button"
                className={`${styles.actionBtn} ${styles.actionPrimary}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => { e.stopPropagation(); onView?.(image); }}
                aria-label="View fullscreen"
              >
                <Maximize2 size={14} />
              </button>
              {[
                {
                  Icon: Download,
                  label: 'Download',
                  onClick: (e) => { e.stopPropagation(); window.open(image.url, '_blank'); },
                },
                {
                  Icon: Heart,
                  label: 'Like',
                  onClick: (e) => { e.stopPropagation(); setLiked(!liked); },
                  active: liked,
                },
                {
                  Icon: Share2,
                  label: 'Share',
                  onClick: (e) => { e.stopPropagation(); navigator.clipboard?.writeText(image.url); },
                },
              ].map(({ Icon, label: actionLabel, onClick, active }) => (
                <button
                  key={actionLabel}
                  type="button"
                  className={`${styles.actionBtn} ${active ? styles.actionActive : ''}`}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={onClick}
                  aria-label={actionLabel}
                >
                  <Icon size={14} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={styles.labelBar}>
          <span className={styles.label}>{label.slice(0, 28)}</span>
        </div>
      </article>
    </div>
  );
}

export default memo(Flashcard);
