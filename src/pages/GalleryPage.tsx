import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Clock, Info, Maximize2, SlidersHorizontal, Stethoscope, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useClinicData } from '../context/ClinicDataContext';
import { GALLERY_CATEGORIES, GalleryCategory } from '../data/gallery';
import { SectionHeader } from '../components/SectionHeader';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { LUXURY_EASE } from '../components/MotionPrimitives';

export const GalleryPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { content } = useClinicData();
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    document.title =
      lang === 'ar'
        ? 'معرض الحالات التوضيحي | عيادة د. محمد باسم'
        : 'Cases Gallery | Dr. Mohamed Bassem Clinic';
  }, [lang]);

  const visibleItems = content.gallery.filter((item) => item.visible !== false);
  const filteredItems =
    activeCategory === 'all'
      ? visibleItems
      : visibleItems.filter((item) => item.category === activeCategory);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, filteredItems.length]);

  const selectedItem = selectedIndex !== null ? filteredItems[selectedIndex] : null;

  return (
    <div className="bg-surface-50 dark:bg-dark-bg min-h-[75vh] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          as="h1"
          eyebrow={lang === 'ar' ? 'معرض الحالات التوضيحي' : 'Illustrative Cases Gallery'}
          title={lang === 'ar' ? 'معرض حالات طب وتجميل الأسنان' : 'Dental & Cosmetic Cases Gallery'}
          subtitle={
            lang === 'ar'
              ? 'استعرض نماذج توضيحية لمختلف علاجات الأسنان مع إمكانية المقارنة التفاعلية قبل وبعد.'
              : 'Explore illustrative dental treatment cases with interactive Before & After comparisons.'
          }
        />

        {/* Clear Ethical Disclaimer */}
        <div className="max-w-3xl mx-auto mt-6 rounded-2xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-4 flex items-start gap-3 text-navy-900 dark:text-dark-text text-sm shadow-xs">
          <Info className="w-5 h-5 text-steel-600 dark:text-dark-silver shrink-0 mt-0.5" />
          <p>
            {lang === 'ar'
              ? 'تنويه أخلاقي: جميع الصور والنماذج المعروضة هنا هي أمثلة تعليمية وتوضيحية تجريبية فقط لشرح الإجراءات الطبية، ولا تمثل حالات مرضى حقيقيين أو نتائج علاج فعلية للدكتور محمد باسم.'
              : 'Ethical Notice: All images shown here are illustrative educational samples only and do not represent actual patient cases or guaranteed clinical outcomes.'}
          </p>
        </div>

        {/* Category Filters */}
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {GALLERY_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.id);
                  setSelectedIndex(null);
                }}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 cursor-pointer ${
                  active
                    ? 'bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text shadow-sm'
                    : 'bg-white dark:bg-dark-card text-steel-600 dark:text-dark-muted border border-silver-300 dark:border-dark-border hover:border-navy-900 dark:hover:border-dark-silver hover:text-navy-900 dark:hover:text-dark-text'
                }`}
              >
                {t(cat.label)}
              </button>
            );
          })}
        </div>

        {/* Gallery Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-12 text-center py-12 rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border max-w-lg mx-auto">
            <p className="text-steel-600 dark:text-dark-muted text-sm font-semibold">
              {lang === 'ar' ? 'لا توجد حالات ظاهرة في هذا التصنيف حاليًا.' : 'No visible cases in this category yet.'}
            </p>
          </div>
        ) : (
          <motion.div
            layout={!shouldReduce}
            className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item, idx) => (
                <motion.article
                  key={item.id}
                  layout={!shouldReduce}
                  initial={shouldReduce ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={shouldReduce ? undefined : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: LUXURY_EASE }}
                  className="group flex flex-col justify-between rounded-3xl overflow-hidden bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border border-t-4 border-t-navy-900 dark:border-t-dark-primary shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      className="relative w-full h-56 overflow-hidden bg-navy-950 block cursor-pointer focus:outline-none"
                    >
                      <img
                        src={item.imageUrl}
                        alt={t(item.title)}
                        loading="lazy"
                        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-navy-950/0 group-hover:bg-navy-950/25 transition-colors duration-300 flex items-center justify-center">
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/95 dark:bg-dark-card text-navy-900 dark:text-dark-text text-xs font-bold shadow-md border border-silver-300 dark:border-dark-border">
                          <Maximize2 className="w-4 h-4 text-steel-600 dark:text-dark-silver" />
                          {item.isBeforeAfter
                            ? lang === 'ar'
                              ? 'معاينة قبل وبعد'
                              : 'Compare Before & After'
                            : lang === 'ar'
                              ? 'عرض التفاصيل'
                              : 'View Case'}
                        </span>
                      </div>
                      {item.isBeforeAfter && (
                        <span className="absolute top-3 start-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-navy-900/85 text-white text-[11px] font-bold backdrop-blur-xs border border-silver-400/30">
                          <SlidersHorizontal className="w-3 h-3" />
                          <span>{lang === 'ar' ? 'قبل / بعد' : 'Before / After'}</span>
                        </span>
                      )}
                    </button>

                    <div className="p-5 space-y-2.5">
                      <span className="inline-block text-[11px] font-bold px-2.5 py-1 rounded-full bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-steel-600 dark:text-dark-silver">
                        {t(item.badge)}
                      </span>
                      <h3 className="font-bold text-navy-900 dark:text-dark-text text-base leading-snug">
                        {t(item.title)}
                      </h3>
                      <p className="text-xs sm:text-sm text-steel-600 dark:text-dark-muted line-clamp-2">
                        {t(item.description)}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-silver-200/70 dark:border-dark-border flex items-center justify-between text-xs text-steel-600 dark:text-dark-muted">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-silver-500 dark:text-dark-silver" />
                      {t(item.duration)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      className="font-bold text-navy-900 dark:text-dark-text hover:underline cursor-pointer"
                    >
                      {lang === 'ar' ? 'التفاصيل ←' : 'Details →'}
                    </button>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Case Detail & Interactive Before/After Lightbox Modal */}
      <AnimatePresence>
        {selectedItem && selectedIndex !== null && (
          <motion.div
            initial={shouldReduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label={t(selectedItem.title)}
            onClick={() => setSelectedIndex(null)}
          >
            <motion.div
              initial={shouldReduce ? false : { opacity: 0, scale: 0.93, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduce ? undefined : { opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.32, ease: LUXURY_EASE }}
              className="relative w-full max-w-3xl rounded-3xl bg-white dark:bg-dark-card overflow-hidden shadow-2xl border border-silver-300 dark:border-dark-border my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-silver-200 dark:border-dark-border">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-steel-600 dark:text-dark-silver">
                  {t(selectedItem.badge)}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                  className="p-2 rounded-xl text-steel-600 dark:text-dark-muted hover:bg-surface-50 dark:hover:bg-dark-elevated cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-navy-950">
                {selectedItem.isBeforeAfter ? (
                  <BeforeAfterSlider
                    beforeUrl={selectedItem.beforeImageUrl || selectedItem.imageUrl}
                    afterUrl={selectedItem.imageUrl}
                    alt={t(selectedItem.title)}
                    heightClass="h-64 sm:h-96"
                  />
                ) : (
                  <img
                    src={selectedItem.imageUrl}
                    alt={t(selectedItem.title)}
                    className="w-full h-64 sm:h-96 object-cover object-center"
                  />
                )}
              </div>

              <div className="p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <h3 className="font-extrabold text-navy-900 dark:text-dark-text text-lg sm:text-xl">
                      {t(selectedItem.title)}
                    </h3>
                    <p className="text-sm text-steel-600 dark:text-dark-muted leading-relaxed">
                      {t(selectedItem.description)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex(
                          (selectedIndex - 1 + filteredItems.length) % filteredItems.length
                        )
                      }
                      aria-label={lang === 'ar' ? 'السابق' : 'Previous'}
                      className="p-2.5 rounded-xl border border-silver-300 dark:border-dark-border text-navy-900 dark:text-dark-text hover:bg-surface-50 dark:hover:bg-dark-elevated cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5 rtl:rotate-0 ltr:rotate-180" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex((selectedIndex + 1) % filteredItems.length)
                      }
                      aria-label={lang === 'ar' ? 'التالي' : 'Next'}
                      className="p-2.5 rounded-xl border border-silver-300 dark:border-dark-border text-navy-900 dark:text-dark-text hover:bg-surface-50 dark:hover:bg-dark-elevated cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5 rtl:rotate-0 ltr:rotate-180" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="rounded-2xl bg-surface-50 dark:bg-dark-elevated border border-silver-200 dark:border-dark-border p-3 flex items-center gap-2.5 text-xs">
                    <Stethoscope className="w-4 h-4 text-navy-900 dark:text-dark-silver shrink-0" />
                    <div>
                      <span className="text-steel-600 dark:text-dark-muted block">
                        {lang === 'ar' ? 'نوع العلاج' : 'Treatment Type'}
                      </span>
                      <span className="font-bold text-navy-900 dark:text-dark-text">
                        {t(selectedItem.treatmentType)}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-surface-50 dark:bg-dark-elevated border border-silver-200 dark:border-dark-border p-3 flex items-center gap-2.5 text-xs">
                    <Clock className="w-4 h-4 text-navy-900 dark:text-dark-silver shrink-0" />
                    <div>
                      <span className="text-steel-600 dark:text-dark-muted block">
                        {lang === 'ar' ? 'مدة العلاج التقديرية' : 'Estimated Duration'}
                      </span>
                      <span className="font-bold text-navy-900 dark:text-dark-text">
                        {t(selectedItem.duration)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
