'use client';

import { memo, useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Image as ImageIcon, Video as VideoIcon } from 'lucide-react';
import Flashcard from '@/components/Flashcard/Flashcard';
import { PRESET_CARDS } from '@/lib/gallery';
import styles from './FlashcardDeck.module.css';

const MIN_CARDS = 4;

function FlashcardDeck({
  images = [],
  displayBatch = [],
  revealImages = [],
  isBrewing = false,
  isGenerating = false,
  isRevealing = false,
  mode = 'image',
  loadingCount = 4,
  onViewImage,
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [tiltPaused, setTiltPaused] = useState(false);
  const [spreadEntered, setSpreadEntered] = useState(false);
  const tiltTarget = useRef({ x: 0, y: 0 });
  const tiltFrame = useRef(null);
  const prevShowSpread = useRef(false);

  const cardCount = Math.max(MIN_CARDS, loadingCount);
  const isVideoMode = mode === 'video';

  const showSpread = !isBrewing && (
    isGenerating || isRevealing || revealImages.length > 0 || displayBatch.length > 0
  );

  useEffect(() => {
    if (showSpread && !prevShowSpread.current) {
      setSpreadEntered(true);
      const timer = setTimeout(() => setSpreadEntered(false), 900);
      prevShowSpread.current = showSpread;
      return () => clearTimeout(timer);
    }
    prevShowSpread.current = showSpread;
    return undefined;
  }, [showSpread]);

  const spreadCards = useMemo(() => {
    if (isGenerating) {
      return Array.from({ length: cardCount }, (_, i) => ({
        id: `slot-${i}`,
        label: 'Rendering…',
        url: null,
        type: isVideoMode ? 'video' : 'image',
      }));
    }
    const source = revealImages.length > 0 ? revealImages : displayBatch;
    if (source.length > 0) {
      return source.slice(0, cardCount).map((img, i) => ({
        ...img,
        id: img.id || `slot-${i}`,
        label: img.style || img.prompt || img.label,
      }));
    }
    return [];
  }, [isGenerating, revealImages, displayBatch, cardCount, isVideoMode]);

  const fanCards = useMemo(() => {
    const source = images.length > 0 ? images : PRESET_CARDS;
    return source.slice(0, 3).map((img) => ({
      ...img,
      label: img.style || img.prompt || img.label,
    }));
  }, [images]);

  const enableTilt = !showSpread && !isBrewing && !isGenerating && !isRevealing;

  const handleFanMove = useCallback((e) => {
    if (!enableTilt || tiltPaused) return;
    const rect = e.currentTarget.getBoundingClientRect();
    tiltTarget.current = {
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 5,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * -3,
    };
    if (!tiltFrame.current) {
      tiltFrame.current = requestAnimationFrame(() => {
        setTilt(tiltTarget.current);
        tiltFrame.current = null;
      });
    }
  }, [enableTilt, tiltPaused]);

  const handleFanLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 });
    setTiltPaused(false);
    tiltTarget.current = { x: 0, y: 0 };
  }, []);

  const stageClass = [
    styles.cardStage,
    showSpread ? styles.spreadStage : styles.fanStage,
  ].join(' ');

  const cards = showSpread ? spreadCards : fanCards;
  const layout = showSpread ? 'spread' : 'fan';
  const ModeIcon = isVideoMode ? VideoIcon : ImageIcon;

  const tiltStyle = enableTilt ? {
    transform: tiltPaused
      ? 'perspective(1200px) rotateX(0deg) rotateY(0deg)'
      : `perspective(1200px) rotateX(${tilt.y * 0.35}deg) rotateY(${tilt.x * 0.35}deg)`,
    transition: tiltPaused ? 'transform 0.4s ease' : 'transform 0.2s ease-out',
  } : undefined;

  return (
    <section className={styles.deck} aria-label="Generated content gallery">
      <motion.header
        className={styles.header}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <p className={styles.heroEyebrow}>fomi.art creative engine</p>
        <h1 className={styles.heroTitle}>
          What will you <span className={styles.heroAccent}>create</span>?
        </h1>
        <div className={styles.modeRow}>
          <div className={styles.modeIcon} aria-hidden="true">
            <ModeIcon size={22} strokeWidth={1.5} />
          </div>
          <h2 className={styles.modeTitle}>{isVideoMode ? 'Video' : 'Image'}</h2>
        </div>
      </motion.header>

      <div className={stageClass}>
        <div className={styles.fanGlow} aria-hidden="true" />

        <div
          className={styles.fanStageInner}
          onMouseMove={enableTilt ? handleFanMove : undefined}
          onMouseLeave={enableTilt ? handleFanLeave : undefined}
          onPointerDown={enableTilt ? () => setTiltPaused(true) : undefined}
          onPointerUp={enableTilt ? () => setTiltPaused(false) : undefined}
          style={tiltStyle}
        >
            {!isBrewing && cards.map((card, i) => (
              <Flashcard
                key={showSpread ? `slot-${i}` : card.id}
                image={card}
                index={i}
                layout={layout}
                enter={showSpread && spreadEntered}
                isGenerating={isGenerating}
                isRevealing={isRevealing && !!card.url}
                onView={onViewImage}
              />
            ))}
        </div>

        <div
          className={`${styles.brewingOverlay} ${isBrewing ? styles.brewingVisible : ''}`}
          aria-hidden={!isBrewing}
        >
          <div className={styles.brewingOrb} aria-hidden="true">
            <div className={styles.brewingRing} />
            <div className={styles.brewingCore} />
          </div>
          <p className={styles.brewingText}>Brewing your vision…</p>
          <p className={styles.brewingSub}>Flashcards will appear in a moment</p>
        </div>
      </div>

      {!showSpread && !isBrewing && images.length === 0 && (
        <motion.p
          className={styles.hint}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          Your latest work appears here — browse all in History above
        </motion.p>
      )}
    </section>
  );
}

export default memo(FlashcardDeck);
