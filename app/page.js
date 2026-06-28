'use client';

import { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import Sidebar from '@/components/Sidebar/Sidebar';
import PromptPanel from '@/components/PromptPanel/PromptPanel';
import FlashcardDeck from '@/components/FlashcardDeck/FlashcardDeck';
import MagicOverlay from '@/components/MagicOverlay/MagicOverlay';
import WishToast from '@/components/WishToast/WishToast';
import HistoryBar from '@/components/HistoryBar/HistoryBar';
import ImageViewer from '@/components/ImageViewer/ImageViewer';
import AmbientSpotlight from '@/components/AmbientSpotlight/AmbientSpotlight';
import NeuralGrid from '@/components/NeuralGrid/NeuralGrid';
import { normalizeMediaItem } from '@/lib/media';

const BREW_MS = 2200;

function playWhoosh() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.4);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.4);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.5);
  } catch { /* audio optional */ }
}

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.5);
  } catch { /* audio optional */ }
}

function wait(ms) {
  return new Promise((resolve) => { setTimeout(resolve, ms); });
}

export default function DreamCanvas() {
  const [activeNav, setActiveNav] = useState('image');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [activeHistoryId, setActiveHistoryId] = useState(null);
  const [isBrewing, setIsBrewing] = useState(false);
  const [showMagicOverlay, setShowMagicOverlay] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [loadingCount, setLoadingCount] = useState(4);
  const [mode, setMode] = useState('image');
  const [revealItems, setRevealItems] = useState([]);
  const [displayBatch, setDisplayBatch] = useState([]);
  const [viewerState, setViewerState] = useState(null);
  const generatedBatchRef = useRef([]);

  const fanImages = useMemo(() => {
    if (history.length === 0) return [];
    if (activeHistoryId) {
      const active = history.find((h) => h.id === activeHistoryId);
      const rest = history.filter((h) => h.id !== activeHistoryId);
      return (active ? [active, ...rest] : history).slice(0, 3);
    }
    return history.slice(0, 3);
  }, [history, activeHistoryId]);

  const addToHistory = useCallback((items, { prepend = true } = {}) => {
    const normalized = items.map(normalizeMediaItem);
    setHistory((prev) => {
      const map = new Map(prev.map((p) => [p.id, p]));
      normalized.forEach((item) => map.set(item.id, item));
      const merged = Array.from(map.values());
      if (prepend) {
        const newIds = new Set(normalized.map((n) => n.id));
        return normalized.concat(merged.filter((m) => !newIds.has(m.id)));
      }
      return merged;
    });
    if (normalized[0]) setActiveHistoryId(normalized[0].id);
  }, []);

  const handleHistorySeed = useCallback((seedItems) => {
    setHistory(seedItems.map(normalizeMediaItem));
  }, []);

  const handleHistorySelect = useCallback((item) => {
    const normalized = normalizeMediaItem(item);
    setActiveHistoryId(normalized.id);
    setHistory((prev) => [normalized, ...prev.filter((p) => p.id !== normalized.id)]);
  }, []);

  const handleHistoryView = useCallback((item) => {
    const normalized = history.map(normalizeMediaItem);
    const idx = normalized.findIndex((h) => h.id === item.id);
    setViewerState({ items: normalized, index: idx >= 0 ? idx : 0 });
  }, [history]);

  const handleViewMedia = useCallback((item) => {
    let batch;
    if (revealItems.length > 0) batch = revealItems;
    else if (displayBatch.length > 0) batch = displayBatch;
    else if (fanImages.some((f) => f.id === item.id)) batch = fanImages;
    else batch = history;
    const normalized = batch.map(normalizeMediaItem);
    const idx = normalized.findIndex((img) => img.id === item.id);
    setViewerState({ items: normalized, index: idx >= 0 ? idx : 0 });
  }, [revealItems, displayBatch, fanImages, history]);

  useEffect(() => {
    if (!isRevealing) return undefined;
    const timer = setTimeout(() => {
      const batch = generatedBatchRef.current;
      if (batch.length > 0) {
        const normalized = batch.map(normalizeMediaItem);
        addToHistory(batch);
        setDisplayBatch(normalized);
        generatedBatchRef.current = [];
        playChime();
        setShowToast(true);
        setTimeout(() => setShowToast(false), 4000);
      }
      setIsRevealing(false);
      setRevealItems([]);
    }, 6000);
    return () => clearTimeout(timer);
  }, [isRevealing, addToHistory]);

  const handleGenerate = useCallback(async (params) => {
    const count = Math.max(4, Math.min(params.count || 4, 8));
    setLoadingCount(count);
    setIsBrewing(true);
    setShowMagicOverlay(true);
    setIsGenerating(false);
    setIsRevealing(false);
    setRevealItems([]);
    setViewerState(null);
    generatedBatchRef.current = [];
    playWhoosh();

    const brewStart = Date.now();
    let apiItems = null;

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...params, count }),
      });
      const data = await res.json();
      const items = data?.items || data?.images;
      if (Array.isArray(items) && items.length > 0) {
        apiItems = items;
        generatedBatchRef.current = items;
      }
    } catch (err) {
      console.error('Generation failed:', err);
    }

    const remaining = BREW_MS - (Date.now() - brewStart);
    if (remaining > 0) await wait(remaining);

    setShowMagicOverlay(false);
    setIsBrewing(false);

    if (apiItems) {
      setIsGenerating(true);
      await wait(700);
      setRevealItems(apiItems);
      setIsGenerating(false);
      setIsRevealing(true);
    }
  }, []);

  const handleModeChange = useCallback((nextMode) => {
    setMode(nextMode);
    if (nextMode === 'video' || nextMode === 'image') setActiveNav(nextMode);
  }, []);

  const busy = isBrewing || showMagicOverlay || isGenerating || isRevealing;

  return (
    <div className="app-shell">
      <AmbientSpotlight intense={busy} />
      <NeuralGrid active={busy} />
      <HistoryBar
        items={history}
        activeId={activeHistoryId}
        onSelect={handleHistorySelect}
        onSeed={handleHistorySeed}
        onView={handleHistoryView}
      />
      <MagicOverlay
        visible={showMagicOverlay}
        exiting={false}
        onExitComplete={() => setShowMagicOverlay(false)}
      />
      <ImageViewer
        item={viewerState?.items?.[viewerState.index] ?? null}
        items={viewerState?.items ?? []}
        index={viewerState?.index ?? 0}
        onClose={() => setViewerState(null)}
        onNavigate={(i) => setViewerState((s) => (s ? { ...s, index: i } : s))}
      />
      <WishToast visible={showToast} />

      <div className="main-layout">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
          <Sidebar
            activeNav={activeNav}
            onNavChange={(id) => {
              setActiveNav(id);
              if (id === 'image' || id === 'video') setMode(id);
              setSidebarOpen(false);
            }}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            onOpen={() => setSidebarOpen(true)}
          />
        </motion.div>

        <main className="center-workspace" role="main">
          <FlashcardDeck
            images={fanImages}
            displayBatch={displayBatch}
            revealImages={revealItems}
            isBrewing={isBrewing}
            isGenerating={isGenerating}
            isRevealing={isRevealing}
            mode={mode}
            loadingCount={loadingCount}
            onViewImage={handleViewMedia}
          />
          <PromptPanel
            onGenerate={handleGenerate}
            isGenerating={busy}
            mode={mode}
            onModeChange={handleModeChange}
          />
        </main>
      </div>
    </div>
  );
}
