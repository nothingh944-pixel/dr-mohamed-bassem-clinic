import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  Activity,
  CheckCircle2,
  Droplets,
  HeartPulse,
  Layers,
  Shield,
  Smile,
  Sparkles,
  Sun,
} from 'lucide-react';
import { ServiceIconKey } from '../data/services';
import { GalleryVisualVariant } from '../data/gallery';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { LUXURY_EASE } from './MotionPrimitives';

export const ClinicLogo: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const dims = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  return (
    <div
      className={`${dims} rounded-xl bg-gradient-to-br from-navy-900 to-steel-600 dark:from-dark-elevated dark:to-dark-primary flex items-center justify-center shadow-sm ring-1 ring-silver-400/35 dark:ring-dark-border shrink-0`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" className="w-6 h-6" fill="none">
        <path
          d="M13.5 10.5c-2.8 0-5 2.2-5 5.4 0 5 2.8 13.6 5.5 13.6 1.7 0 2.2-3.9 3.8-6 .9-1.1 1.6-1.5 2.2-1.5s1.3.4 2.2 1.5c1.6 2.1 2.1 6 3.8 6 2.7 0 5.5-8.6 5.5-13.6 0-3.2-2.2-5.4-5-5.4-2 0-3.5 1.1-4.8 1.6-.6.2-1.2.4-1.7.4s-1.1-.2-1.7-.4c-1.3-.5-2.8-1.6-4.8-1.6z"
          fill="#F5F7FA"
          stroke="#B8C4D0"
          strokeWidth="0.8"
        />
        <path
          d="M16 16.5c1.2 1.2 2.6 1.7 4 1.7s2.8-.5 4-1.7"
          stroke="#172B42"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

export const ServiceIconBadge: React.FC<{
  icon: ServiceIconKey;
  className?: string;
}> = ({ icon, className = 'w-6 h-6' }) => {
  const map: Record<ServiceIconKey, React.ReactNode> = {
    sparkles: <Sparkles className={className} />,
    sun: <Sun className={className} />,
    smile: <Smile className={className} />,
    shield: <Shield className={className} />,
    activity: <Activity className={className} />,
    heartPulse: <HeartPulse className={className} />,
    layers: <Layers className={className} />,
    droplets: <Droplets className={className} />,
    checkCircle: <CheckCircle2 className={className} />,
  };
  return <>{map[icon]}</>;
};

export const HeroClinicVisual: React.FC = () => {
  const { lang } = useLanguage();
  const { isDark } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, shouldReduce ? 0 : 28]);

  return (
    <div ref={containerRef} className="relative w-full max-w-xl mx-auto">
      <div className="absolute -inset-6 bg-gradient-to-tr from-silver-400/25 via-surface-50/40 dark:from-dark-primary/20 dark:via-dark-section/40 to-transparent rounded-[2.5rem] blur-2xl pointer-events-none" />
      <motion.div
        style={{ y: parallaxY }}
        initial={shouldReduce ? false : { opacity: 0, scale: 0.95, y: 18 }}
        animate={
          shouldReduce
            ? { opacity: 1 }
            : {
                opacity: 1,
                scale: 1,
                y: [0, -6, 0],
              }
        }
        transition={
          shouldReduce
            ? { duration: 0.3 }
            : {
                opacity: { duration: 0.6, delay: 0.12, ease: LUXURY_EASE },
                scale: { duration: 0.6, delay: 0.12, ease: LUXURY_EASE },
                y: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.7 },
              }
        }
        className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 dark:from-dark-card dark:via-dark-section dark:to-dark-bg p-6 sm:p-8 shadow-2xl border border-silver-400/25 dark:border-dark-border"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-silver-300 dark:bg-dark-silver animate-pulse" />
            <span className="text-xs font-medium text-surface-50/90 dark:text-dark-text">
              {lang === 'ar' ? 'رعاية طبية بمعايير عالمية' : 'Global Dental Standards'}
            </span>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-white/10 dark:bg-dark-elevated text-silver-200 dark:text-dark-silver border border-silver-400/25 dark:border-dark-border">
            {lang === 'ar' ? 'تعقيم 100%' : '100% Sterilized'}
          </span>
        </div>

        {/* Clean architectural dental suite illustration in Navy & Silver */}
        <div className="group relative rounded-2xl bg-gradient-to-b from-surface-50 to-white dark:from-dark-elevated dark:to-dark-card p-6 overflow-hidden border border-silver-200/70 dark:border-dark-border">
          <svg
            viewBox="0 0 420 250"
            className="w-full h-auto transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            role="img"
            aria-label={
              lang === 'ar'
                ? 'تصميم توضيحي لعيادة د. محمد باسم الحديثة'
                : 'Modern dental suite illustration for Dr. Mohamed Bassem Clinic'
            }
          >
            <defs>
              <linearGradient id="suiteBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={isDark ? '#1B2D40' : '#F5F7FA'} />
                <stop offset="100%" stopColor={isDark ? '#142334' : '#E6ECF2'} />
              </linearGradient>
              <linearGradient id="chairGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={isDark ? '#667B90' : '#52677D'} />
                <stop offset="100%" stopColor={isDark ? '#24384D' : '#172B42'} />
              </linearGradient>
            </defs>
            <rect width="420" height="250" rx="16" fill="url(#suiteBg)" />
            <rect
              x="26"
              y="22"
              width="130"
              height="120"
              rx="12"
              fill={isDark ? '#24384D' : '#ffffff'}
              opacity="0.92"
            />
            <line x1="91" y1="22" x2="91" y2="142" stroke={isDark ? '#344658' : '#AAB7C4'} strokeWidth="1.8" />
            <line x1="26" y1="82" x2="156" y2="82" stroke={isDark ? '#344658' : '#AAB7C4'} strokeWidth="1.8" />

            <path
              d="M235 0 V38 L205 62"
              stroke={isDark ? '#B8C4D0' : '#172B42'}
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
            <ellipse cx="200" cy="68" rx="26" ry="11" fill={isDark ? '#24384D' : '#172B42'} />
            <ellipse cx="200" cy="72" rx="16" ry="5" fill={isDark ? '#B8C4D0' : '#F5F7FA'} />
            <polygon points="184,74 216,74 245,155 155,155" fill="#B8C4D0" opacity={isDark ? '0.1' : '0.16'} />

            <rect x="130" y="188" width="160" height="18" rx="9" fill={isDark ? '#344658' : '#AAB7C4'} />
            <rect x="190" y="155" width="40" height="35" rx="6" fill={isDark ? '#101820' : '#172B42'} />
            <path
              d="M115 142 C115 128, 128 122, 145 126 L210 140 L278 104 C289 98, 302 103, 306 114 C310 125, 304 137, 293 142 L222 172 C210 177, 196 177, 184 173 L128 158 C119 155, 115 149, 115 142 Z"
              fill="url(#chairGrad)"
            />
            <rect x="288" y="88" width="28" height="18" rx="8" transform="rotate(-15 288 88)" fill="#52677D" />

            <rect x="318" y="48" width="76" height="54" rx="8" fill={isDark ? '#101820' : '#172B42'} />
            <rect x="324" y="54" width="64" height="42" rx="4" fill="#52677D" opacity="0.4" />
            <path
              d="M346 66 C341 66, 338 70, 338 75 C338 82, 342 90, 346 90 C349 90, 350 85, 352 82 C354 79, 358 79, 360 82 C362 85, 363 90, 366 90 C370 90, 374 82, 374 75 C374 70, 371 66, 366 66 C362 66, 360 68, 356 68 C352 68, 350 66, 346 66 Z"
              fill="#F2F5F8"
              stroke="#B8C4D0"
              strokeWidth="1"
            />
          </svg>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-white/10 dark:bg-dark-elevated backdrop-blur-sm p-3 border border-silver-400/20 dark:border-dark-border">
            <div className="text-white dark:text-dark-text font-bold text-sm sm:text-base">
              {lang === 'ar' ? 'تشخيص رقمي' : 'Digital Care'}
            </div>
            <div className="text-[11px] text-silver-300 dark:text-dark-muted mt-0.5">
              {lang === 'ar' ? 'دقة عالية' : 'High Precision'}
            </div>
          </div>
          <div className="rounded-xl bg-white/10 dark:bg-dark-elevated backdrop-blur-sm p-3 border border-silver-400/20 dark:border-dark-border">
            <div className="text-white dark:text-dark-text font-bold text-sm sm:text-base">
              {lang === 'ar' ? 'راحة المريض' : 'Comfort First'}
            </div>
            <div className="text-[11px] text-silver-300 dark:text-dark-muted mt-0.5">
              {lang === 'ar' ? 'رعاية هادئة' : 'Gentle Visits'}
            </div>
          </div>
          <div className="rounded-xl bg-white/10 dark:bg-dark-elevated backdrop-blur-sm p-3 border border-silver-400/20 dark:border-dark-border">
            <div className="text-white dark:text-dark-text font-bold text-sm sm:text-base">
              {lang === 'ar' ? '9 تخصصات' : '9 Services'}
            </div>
            <div className="text-[11px] text-silver-300 dark:text-dark-muted mt-0.5">
              {lang === 'ar' ? 'علاج متكامل' : 'Full Spectrum'}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export const DoctorPortraitVisual: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { lang } = useLanguage();
  const { isDark } = useTheme();
  return (
    <div
      className={`group relative rounded-3xl overflow-hidden bg-gradient-to-br from-surface-50 via-white to-silver-200/40 dark:from-dark-elevated dark:via-dark-card dark:to-dark-section border border-silver-300/60 dark:border-dark-border shadow-lg ${
        compact ? 'p-5' : 'p-6 sm:p-8'
      }`}
    >
      <div className="absolute top-4 end-4 px-3 py-1 rounded-full bg-white/95 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-[11px] font-semibold text-steel-600 dark:text-dark-muted shadow-xs">
        {lang === 'ar' ? 'صورة شخصية توضيحية' : 'Illustrative Portrait'}
      </div>
      <div className="flex flex-col items-center text-center pt-4">
        <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-gradient-to-b from-surface-50 to-silver-200/60 dark:from-dark-elevated dark:to-dark-bg border-4 border-white dark:border-dark-border shadow-md flex items-end justify-center overflow-hidden">
          <svg
            viewBox="0 0 180 180"
            className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105"
            aria-hidden="true"
          >
            <circle cx="90" cy="90" r="88" fill={isDark ? '#1B2D40' : '#F5F7FA'} />
            <path
              d="M25 180 C28 138, 55 124, 90 124 C125 124, 152 138, 155 180 Z"
              fill={isDark ? '#F2F5F8' : '#ffffff'}
            />
            <path d="M68 125 L90 162 L112 125 Z" fill="#172B42" />
            <path d="M68 125 L56 154 L76 168 L90 162 Z" fill="#DFE5EC" />
            <path d="M112 125 L124 154 L104 168 L90 162 Z" fill="#DFE5EC" />
            <rect x="78" y="102" width="24" height="28" rx="10" fill="#e2b99b" />
            <ellipse cx="90" cy="76" rx="28" ry="34" fill="#ecc4a7" />
            <path
              d="M62 72 C60 44, 78 34, 92 35 C109 35, 120 47, 118 72 C115 58, 105 52, 90 52 C75 52, 65 58, 62 72 Z"
              fill="#172B42"
            />
            <circle cx="79" cy="76" r="2.6" fill="#172B42" />
            <circle cx="101" cy="76" r="2.6" fill="#172B42" />
            <path d="M79 90 Q90 98 101 90" stroke="#9a5b42" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <rect x="112" y="148" width="20" height="12" rx="3" fill="#52677D" />
          </svg>
        </div>
        <div className="mt-5">
          <h3 className="text-xl font-bold text-navy-900 dark:text-dark-text">
            {lang === 'ar' ? 'د. محمد باسم' : 'Dr. Mohamed Bassem'}
          </h3>
          <p className="text-sm text-steel-600 dark:text-dark-muted font-medium mt-1">
            {lang === 'ar' ? 'طب وجراحة وتجميل الأسنان' : 'Cosmetic & Restorative Dentistry'}
          </p>
        </div>
      </div>
    </div>
  );
};

export const ServiceHeroVisual: React.FC<{
  icon: ServiceIconKey;
  title: string;
  gradient: string;
}> = ({ icon, title, gradient }) => {
  return (
    <div
      className={`group relative rounded-3xl overflow-hidden bg-gradient-to-br ${gradient} p-8 sm:p-10 text-white shadow-xl border border-silver-400/25 dark:border-dark-border`}
    >
      <div className="absolute -end-10 -top-10 w-44 h-44 rounded-full bg-silver-400/15 blur-xl" />
      <div className="absolute -start-10 -bottom-10 w-40 h-40 rounded-full bg-white/10 blur-xl" />
      <div className="relative flex flex-col items-center justify-center text-center min-h-[210px]">
        <div className="w-20 h-20 rounded-2xl bg-white/12 backdrop-blur-md border border-silver-400/35 flex items-center justify-center mb-4 shadow-inner transition-transform duration-300 group-hover:scale-105">
          <ServiceIconBadge icon={icon} className="w-10 h-10 text-silver-200" />
        </div>
        <span className="text-lg font-bold tracking-tight">{title}</span>
      </div>
    </div>
  );
};

export const GalleryVisual: React.FC<{
  variant: GalleryVisualVariant;
  isBeforeAfter?: boolean;
}> = ({ variant, isBeforeAfter }) => {
  const { lang } = useLanguage();
  const { isDark } = useTheme();

  if (isBeforeAfter) {
    const isWhitening = variant === 'before-after-shade';
    const isAlign = variant === 'before-after-alignment';
    return (
      <div className="relative w-full h-56 bg-surface-50 dark:bg-dark-elevated grid grid-cols-2 overflow-hidden">
        <div className="relative flex flex-col items-center justify-center bg-gradient-to-b from-silver-200/70 to-surface-50 dark:from-dark-section dark:to-dark-card p-4 border-e border-white dark:border-dark-border">
          <span className="absolute top-3 start-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-steel-600 dark:bg-dark-elevated text-white dark:text-dark-text border border-transparent dark:border-dark-border z-10">
            {lang === 'ar' ? 'قبل (توضيحي)' : 'Before (Sample)'}
          </span>
          <svg
            viewBox="0 0 120 80"
            className="w-28 h-20 transition-transform duration-500 ease-out group-hover:scale-105"
          >
            <rect
              x="10"
              y="22"
              width="100"
              height="36"
              rx="18"
              fill={isWhitening ? '#d8ccb2' : isDark ? '#24384D' : '#e2e8f0'}
              stroke={isDark ? '#52677D' : '#AAB7C4'}
              strokeWidth="2"
            />
            {[24, 42, 60, 78, 96].map((x, idx) => (
              <rect
                key={x}
                x={x - 7}
                y={isAlign && idx % 2 === 1 ? 26 : 29}
                width="14"
                height="22"
                rx="4"
                transform={isAlign && idx === 2 ? 'rotate(8 60 40)' : undefined}
                fill={isWhitening ? '#dfd2b5' : isDark ? '#B8C4D0' : '#F5F7FA'}
                stroke="#8F9EAD"
                strokeWidth="1.2"
              />
            ))}
          </svg>
        </div>
        <div className="relative flex flex-col items-center justify-center bg-gradient-to-b from-surface-50 to-white dark:from-dark-card dark:to-dark-elevated p-4">
          <span className="absolute top-3 end-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text z-10">
            {lang === 'ar' ? 'بعد (توضيحي)' : 'After (Sample)'}
          </span>
          <svg
            viewBox="0 0 120 80"
            className="w-28 h-20 transition-transform duration-500 ease-out group-hover:scale-105"
          >
            <rect
              x="10"
              y="22"
              width="100"
              height="36"
              rx="18"
              fill={isDark ? '#1B2D40' : '#ffffff'}
              stroke="#B8C4D0"
              strokeWidth="2"
            />
            {[24, 42, 60, 78, 96].map((x) => (
              <rect
                key={x}
                x={x - 7}
                y="29"
                width="14"
                height="22"
                rx="4"
                fill="#F2F5F8"
                stroke="#B8C4D0"
                strokeWidth="1.2"
              />
            ))}
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-56 bg-gradient-to-br from-surface-50 via-white to-silver-200/40 dark:from-dark-section dark:via-dark-card dark:to-dark-elevated flex items-center justify-center p-6 overflow-hidden">
      <svg
        viewBox="0 0 180 120"
        className="w-40 h-28 transition-transform duration-500 ease-out group-hover:scale-105"
      >
        <rect
          x="20"
          y="25"
          width="140"
          height="70"
          rx="35"
          fill={isDark ? '#24384D' : '#ffffff'}
          stroke="#B8C4D0"
          strokeWidth="2.5"
        />
        {[40, 62, 84, 106, 128].map((x) => (
          <rect
            key={x}
            x={x - 8}
            y="42"
            width="18"
            height="36"
            rx="6"
            fill={isDark ? '#F2F5F8' : '#F5F7FA'}
            stroke="#AAB7C4"
            strokeWidth="1.5"
          />
        ))}
        <circle cx="145" cy="24" r="6" fill="#B8C4D0" opacity="0.6" />
        <circle cx="35" cy="95" r="4" fill="#52677D" opacity="0.6" />
      </svg>
    </div>
  );
};
