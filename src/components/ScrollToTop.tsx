import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { LUXURY_EASE } from './MotionPrimitives';

export const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  const { lang } = useLanguage();
  const [visible, setVisible] = useState(false);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={shouldReduce ? false : { opacity: 0, scale: 0.85, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={shouldReduce ? undefined : { opacity: 0, scale: 0.85, y: 10 }}
          transition={{ duration: 0.25, ease: LUXURY_EASE }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          title={lang === 'ar' ? 'الرجوع لأعلى الصفحة' : 'Back to top'}
          aria-label={lang === 'ar' ? 'الرجوع لأعلى الصفحة' : 'Back to top'}
          className="luxury-btn fixed bottom-6 end-6 z-40 w-11 h-11 rounded-full bg-navy-900/95 dark:bg-dark-primary/95 backdrop-blur-sm text-white dark:text-dark-text shadow-lg hover:shadow-xl hover:-translate-y-1 hover:bg-navy-800 dark:hover:bg-dark-silver flex items-center justify-center cursor-pointer ring-2 ring-silver-300/80 dark:ring-dark-border"
        >
          <ArrowUp className="w-5 h-5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};
