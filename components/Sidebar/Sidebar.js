'use client';

import { useState, useEffect } from 'react';
import LogoF from '@/components/LogoF/LogoF';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  ImageIcon,
  Video,
  Sparkles,
  History,
  Settings,
  X,
  Menu,
  Sun,
  Moon,
} from 'lucide-react';
import styles from './Sidebar.module.css';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'image', label: 'Image', icon: ImageIcon },
  { id: 'video', label: 'Video', icon: Video },
  { id: 'enhance', label: 'Enhance', icon: Sparkles },
  { id: 'history', label: 'History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ activeNav, onNavChange, isOpen, onClose, onOpen }) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('fomi-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('fomi-theme', 'light');
    }
  };

  const sidebarContent = (
    <aside className={styles.sidebar} aria-label="Main navigation">
      <div className={styles.header}>
        <div className={styles.logo} aria-label="fomi.art">
          <LogoF size={34} className={styles.logoIcon} />
          <div className={styles.logoType}>
            <span className={styles.logoWord}>fomi</span>
            <span className={styles.logoSuffix}>.art</span>
          </div>
        </div>
        <button
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      <nav className={styles.nav} role="navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;
          return (
            <motion.button
              key={item.id}
              className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
              onClick={() => onNavChange(item.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className={styles.navIcon}>
                <Icon size={20} />
              </span>
              <span className={styles.navLabel}>{item.label}</span>
              {isActive && (
                <motion.span
                  className={styles.activeRing}
                  layoutId="activeRing"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </motion.button>
          );
        })}
      </nav>

      <div className={styles.footer}>
        <button
          className={styles.themeToggle}
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
          <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
        <p className={styles.tagline}>Imagination, generated.</p>
      </div>
    </aside>
  );

  return (
    <>
      <button
        className={styles.menuBtn}
        onClick={() => onOpen?.()}
        aria-label="Open navigation menu"
        style={{ display: isOpen ? 'none' : undefined }}
      >
        <Menu size={22} />
      </button>

      <div className={styles.desktopSidebar}>{sidebarContent}</div>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="sidebar-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              aria-hidden="true"
            />
            <motion.div
              className={styles.mobileSidebar}
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
