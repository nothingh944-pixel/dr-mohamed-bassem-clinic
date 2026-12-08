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
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useClinicData } from '../context/ClinicDataContext';
import { LUXURY_EASE } from './MotionPrimitives';
import heroClinicImg from '../assets/hero-clinic.jpg';
import clinicLogoImg from '../assets/clinic-logo.png';

export const ClinicLogo: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const { content } = useClinicData();
  const dims =
    size === 'sm'
      ? 'h-9 w-auto'
      : size === 'lg'
        ? 'h-13 w-auto'
        : 'h-10 sm:h-11 w-auto';
  return (
    <img
      src={content.logoUrl || clinicLogoImg}
      alt="Dr. Mohamed Bassem Dental Clinic Logo"
      className={`${dims} object-contain shrink-0 select-none drop-shadow-sm rounded-lg`}
    />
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
  const { content } = useClinicData();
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
        initial={shouldReduce ? false : { opacity: 0, scale: 0.97, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.52, delay: 0.1, ease: LUXURY_EASE }}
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

        {/* Hero Clinic Photograph — dynamic from Admin Content or default */}
        <div className="group relative rounded-2xl overflow-hidden border border-silver-300/40 dark:border-dark-border shadow-lg bg-navy-950">
          <img
            src={content.heroImageUrl || heroClinicImg}
            alt={
              lang === 'ar'
                ? 'عيادة د. محمد باسم لطب وتجميل الأسنان'
                : 'Dr. Mohamed Bassem Dental Clinic treatment suite'
            }
            loading="eager"
            className="w-full h-56 sm:h-68 lg:h-72 object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl" />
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
  const { content } = useClinicData();
  const hasCustomPortrait = Boolean(content.doctorImageUrl);
  return (
    <div
      className={`group relative rounded-3xl overflow-hidden bg-gradient-to-br from-surface-50 via-white to-silver-200/40 dark:from-dark-elevated dark:via-dark-card dark:to-dark-section border border-silver-300/60 dark:border-dark-border shadow-lg ${
        compact ? 'p-5' : 'p-6 sm:p-8'
      }`}
    >
      <div className="absolute top-4 end-4 px-3 py-1 rounded-full bg-white/95 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-[11px] font-semibold text-steel-600 dark:text-dark-muted shadow-xs">
        {hasCustomPortrait
          ? lang === 'ar'
            ? 'د. محمد باسم'
            : 'Dr. Mohamed Bassem'
          : lang === 'ar'
            ? 'صورة شخصية توضيحية'
            : 'Illustrative Portrait'}
      </div>
      <div className="flex flex-col items-center text-center pt-4">
        <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-gradient-to-b from-surface-50 to-silver-200/60 dark:from-dark-elevated dark:to-dark-bg border-4 border-white dark:border-dark-border shadow-md flex items-center justify-center overflow-hidden">
          {hasCustomPortrait ? (
            <img
              src={content.doctorImageUrl}
              alt={lang === 'ar' ? 'د. محمد باسم' : 'Dr. Mohamed Bassem'}
              className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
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
          )}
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
