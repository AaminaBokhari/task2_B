'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Minus,
  Plus,
  Image as ImageLucide,
  Video,
  SlidersHorizontal,
} from 'lucide-react';
import StyleChip from '@/components/StyleChip/StyleChip';
import styles from './PromptPanel.module.css';

const EXAMPLE_PROMPTS = [
  'A luminous forest where bioluminescent trees whisper ancient secrets...',
  'An astronaut painting watercolors on the rings of Saturn at golden hour...',
  'A cyberpunk geisha with holographic cherry blossoms falling in rain...',
  'Underwater cathedral with stained glass windows filtering sunbeams...',
  'A dragon made of aurora borealis soaring over a frozen crystal city...',
];

const STYLES = [
  'Photorealistic', 'Anime', 'Oil Paint', 'Watercolor', 'Cinematic',
  'Fantasy', 'Cyberpunk', 'Minimalist', 'Surreal', 'Vintage',
];

const ASPECT_RATIOS = ['1:1', '16:9', '9:16', '4:3'];
const MODELS = ['fomi Dream v3', 'fomi Realism XL', 'fomi Anime Pro', 'fomi Cinematic'];
const SAMPLERS = ['Euler a', 'DPM++ 2M', 'DDIM', 'PLMS', 'UniPC'];

export default function PromptPanel({ onGenerate, isGenerating, mode, onModeChange }) {
  const [prompt, setPrompt] = useState('');
  const [typewriterText, setTypewriterText] = useState('');
  const [promptIndex, setPromptIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(true);
  const [imageCount, setImageCount] = useState(4);
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [model, setModel] = useState(MODELS[0]);
  const [style, setStyle] = useState('Photorealistic');
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [steps, setSteps] = useState(30);
  const [cfgScale, setCfgScale] = useState(7);
  const [seed, setSeed] = useState('');
  const [sampler, setSampler] = useState(SAMPLERS[0]);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (prompt || isFocused) return;
    const current = EXAMPLE_PROMPTS[promptIndex];
    if (isTyping) {
      if (charIndex < current.length) {
        const timer = setTimeout(() => {
          setTypewriterText(current.slice(0, charIndex + 1));
          setCharIndex((c) => c + 1);
        }, 35);
        return () => clearTimeout(timer);
      }
      const pause = setTimeout(() => setIsTyping(false), 2000);
      return () => clearTimeout(pause);
    }
    if (charIndex > 0) {
      const timer = setTimeout(() => {
        setTypewriterText(current.slice(0, charIndex - 1));
        setCharIndex((c) => c - 1);
      }, 20);
      return () => clearTimeout(timer);
    }
    setPromptIndex((i) => (i + 1) % EXAMPLE_PROMPTS.length);
    setIsTyping(true);
  }, [charIndex, isTyping, promptIndex, prompt, isFocused]);

  const handleGenerate = useCallback(() => {
    onGenerate({
      prompt: prompt || typewriterText,
      count: imageCount,
      aspectRatio,
      model,
      style,
      steps,
      cfgScale,
      seed: seed || Math.floor(Math.random() * 999999),
      sampler,
      mode,
    });
  }, [prompt, typewriterText, imageCount, aspectRatio, model, style, steps, cfgScale, seed, sampler, mode, onGenerate]);

  return (
    <motion.section
      className={styles.bar}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.25 }}
      aria-label="Prompt creation panel"
    >
      <div className={`holo-border ${styles.barSurface}`}>
        <div className={`holo-border-inner ${styles.barInner}`}>
          <div className={styles.tabs} role="tablist" aria-label="Generation mode">
            {[
              { id: 'image', label: 'Image', icon: ImageLucide },
              { id: 'video', label: 'Video', icon: Video },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={mode === tab.id}
                  className={`${styles.tab} ${mode === tab.id ? styles.tabActive : ''}`}
                  onClick={() => onModeChange(tab.id)}
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className={`${styles.promptWrapper} focus-glow`}>
            <textarea
              className={styles.promptInput}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => !prompt && setIsFocused(false)}
              rows={2}
              aria-label="Image generation prompt"
            />
            {!prompt && !isFocused && (
              <div className={styles.typewriter} aria-hidden="true">
                {typewriterText}
                <span className={styles.cursor}>|</span>
              </div>
            )}
          </div>

          <div className={styles.toolbar}>
            <div className={styles.toolPill} aria-label="Model selection">
              <select className={styles.toolSelect} value={model} onChange={(e) => setModel(e.target.value)} aria-label="Model">
                {MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>

            <div className={styles.stylesScroll} aria-label="Style presets">
              {STYLES.slice(0, 5).map((s) => (
                <StyleChip key={s} label={s} active={style === s} onClick={() => setStyle(s)} />
              ))}
            </div>

            <div className={styles.countSelector} aria-label="Image count">
              <button className={styles.countBtn} onClick={() => setImageCount((c) => Math.max(1, c - 1))} aria-label="Decrease count">
                <Minus size={12} />
              </button>
              <span className={styles.countValue}>{imageCount}</span>
              <button className={styles.countBtn} onClick={() => setImageCount((c) => Math.min(4, c + 1))} aria-label="Increase count">
                <Plus size={12} />
              </button>
            </div>

            {ASPECT_RATIOS.map((ratio) => (
              <button
                key={ratio}
                className={`${styles.ratioPill} ${aspectRatio === ratio ? styles.ratioPillActive : ''}`}
                onClick={() => setAspectRatio(ratio)}
                aria-pressed={aspectRatio === ratio}
              >
                {ratio}
              </button>
            ))}

            <button
              className={`${styles.settingsBtn} ${advancedOpen ? styles.settingsActive : ''}`}
              onClick={() => setAdvancedOpen((o) => !o)}
              aria-expanded={advancedOpen}
              aria-label="Advanced settings"
            >
              <SlidersHorizontal size={16} />
            </button>

            <motion.button
              className={`${styles.generateBtn} btn-shimmer ${isGenerating ? styles.generating : ''}`}
              onClick={handleGenerate}
              disabled={isGenerating}
              whileHover={{ scale: isGenerating ? 1 : 1.08 }}
              whileTap={{ scale: isGenerating ? 1 : 0.95 }}
              aria-label={isGenerating ? 'Generating' : 'Generate'}
            >
              <span className={isGenerating ? 'loading-spin' : ''}>
                <Sparkles size={22} />
              </span>
            </motion.button>
          </div>

          <AnimatePresence>
            {advancedOpen && (
              <motion.div
                className={styles.advanced}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
              >
                <div className={styles.advancedGrid}>
                  <label className={styles.advancedField}>
                    <span>Steps: {steps}</span>
                    <input type="range" min={10} max={50} value={steps} onChange={(e) => setSteps(Number(e.target.value))} aria-label="Steps" />
                  </label>
                  <label className={styles.advancedField}>
                    <span>CFG: {cfgScale}</span>
                    <input type="range" min={1} max={20} value={cfgScale} onChange={(e) => setCfgScale(Number(e.target.value))} aria-label="CFG scale" />
                  </label>
                  <label className={styles.advancedField}>
                    <span>Seed</span>
                    <input type="text" className={styles.seedInput} placeholder="Random" value={seed} onChange={(e) => setSeed(e.target.value)} aria-label="Seed" />
                  </label>
                  <label className={styles.advancedField}>
                    <span>Sampler</span>
                    <select className={styles.toolSelect} value={sampler} onChange={(e) => setSampler(e.target.value)} aria-label="Sampler">
                      {SAMPLERS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  );
}
