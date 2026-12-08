import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import { DentalService, inferServiceCategory, SERVICE_CATEGORIES } from '../data/services';
import { useLanguage } from '../context/LanguageContext';
import { ServiceIconBadge } from './DentalVisuals';

export const ServiceCard: React.FC<{ service: DentalService & { price?: { ar: string; en: string } } }> = ({
  service,
}) => {
  const { lang, t } = useLanguage();
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const shouldReduce = useReducedMotion();
  const cat = service.category ?? inferServiceCategory(service.slug);
  const catLabel = SERVICE_CATEGORIES.find((c) => c.id === cat)?.label;

  return (
    <motion.article
      whileHover={shouldReduce ? undefined : { y: -4 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="luxury-card group relative flex flex-col justify-between rounded-3xl bg-white dark:bg-dark-card border border-silver-400/50 dark:border-dark-border border-t-4 border-t-navy-900 dark:border-t-dark-primary p-6 shadow-xs hover:shadow-xl hover:border-silver-400 dark:hover:border-dark-silver/60 transition-shadow duration-300"
    >
      <div>
        <div className="flex items-start justify-between gap-4 mb-5">
          <div
            className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${service.accentGradient} text-white flex items-center justify-center shadow-md ring-1 ring-silver-400/30 dark:ring-dark-border group-hover:scale-105 transition-transform duration-300`}
          >
            <ServiceIconBadge icon={service.icon} className="w-7 h-7 text-surface-50" />
          </div>
          <div className="flex flex-col items-end gap-1.5">
            {catLabel && (
              <span className="px-2.5 py-0.5 rounded-full bg-navy-900/5 dark:bg-dark-primary/20 text-navy-900 dark:text-dark-silver text-[11px] font-bold">
                {t(catLabel)}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-50 dark:bg-dark-elevated border border-silver-200 dark:border-dark-border text-steel-600 dark:text-dark-muted text-xs font-semibold">
              <Clock className="w-3.5 h-3.5 text-silver-500 dark:text-dark-silver" />
              {t(service.duration)}
            </span>
          </div>
        </div>

        <h3 className="text-xl font-bold text-navy-900 dark:text-dark-text group-hover:text-steel-600 dark:group-hover:text-dark-primary transition-colors duration-200">
          {t(service.title)}
        </h3>
        <p className="mt-2.5 text-sm sm:text-base text-steel-600 dark:text-dark-muted leading-relaxed">
          {t(service.shortDesc)}
        </p>

        <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs font-bold">
          {service.sessionsCount && t(service.sessionsCount) && (
            <span className="px-2.5 py-1 rounded-lg bg-surface-50 dark:bg-dark-elevated border border-silver-200 dark:border-dark-border text-steel-600 dark:text-dark-muted">
              {t(service.sessionsCount)}
            </span>
          )}
          <span className="text-navy-900 dark:text-dark-primary">
            {service.price && t(service.price)
              ? t(service.price)
              : lang === 'ar'
                ? 'يُحدد بعد الكشف'
                : 'Determined upon consultation'}
          </span>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-silver-200/70 dark:border-dark-border flex items-center justify-between">
        <Link
          to={`/services/${service.slug}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-navy-900 dark:text-dark-text hover:text-steel-600 dark:hover:text-dark-primary transition-colors"
        >
          <span>{lang === 'ar' ? 'اعرف التفاصيل' : 'View Details'}</span>
          <ArrowIcon className="w-4 h-4 text-silver-500 dark:text-dark-silver transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
        </Link>
        <Link
          to={`/book?service=${service.slug}`}
          className="text-xs font-bold px-3.5 py-1.5 rounded-lg bg-surface-50 dark:bg-dark-elevated border border-silver-300/70 dark:border-dark-border text-navy-900 dark:text-dark-text hover:bg-navy-900 dark:hover:bg-dark-primary hover:text-white dark:hover:text-dark-bg hover:border-navy-900 transition-all duration-200"
        >
          {lang === 'ar' ? 'احجز الآن' : 'Book'}
        </Link>
      </div>
    </motion.article>
  );
};
