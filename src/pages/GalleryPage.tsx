import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Info, Maximize2, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { GALLERY_CATEGORIES, GALLERY_ITEMS, GalleryCategory } from '../data/gallery';
import { SectionHeader } from '../components/SectionHeader';
import { GalleryVisual } from '../components/DentalVisuals';
import { LUXURY_EASE } from '../components/MotionPrimitives';

export const GalleryPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    document.title =
      lang === 'ar'
        ? 'معرض الحالات التوضيحي | عيادة د. محمد باسم'
        : 'Illustrative Gallery | Dr. Mohamed Bassem Clinic';
  }, [lang]);

  const filteredItems =
    activeCategory === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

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
          eyebrow={lang === 'ar' ? 'معرض توضيحي' : 'Illustrative Showcase'}
          title={lang === 'ar' ? 'معرض الحالات والنتائج التوضيحية' : 'Cases & Results Gallery'}
          subtitle={
            lang === 'ar'
              ? 'نماذج بصرية توضيحية لعلاجات التجميل والتبييض وحالات قبل وبعد.'
              : 'Illustrative visuals demonstrating cosmetic dentistry, whitening, and before & after comparisons.'
          }
        />

        {/* Clear Illustrative Disclaimer */}
        <div className="max-w-3xl mx-auto mt-6 rounded-2xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-4 flex items-start gap-3 text-navy-900 dark:text-dark-text text-sm shadow-xs">
          <Info className="w-5 h-5 text-steel-600 dark:text-dark-primary shrink-0 mt-0.5" />
          <p>
            {lang === 'ar'
              ? 'تنويه: جميع الصور والنماذج المعروضة هنا هي أمثلة توضيحية تجريبية فقط لشرح شكل الإجراءات، ولا تمثل حالات مرضى فعلية للدكتور محمد باسم.'
              : 'Disclaimer: All visuals shown here are illustrative demo samples only and do not represent actual patient cases of Dr. Mohamed Bassem.'}
          </p>
        </div>

        {/* Category Filters */}
        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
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
                className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 cursor-pointer ${
                  active
                    ? 'bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text shadow-sm'
                    : 'bg-white dark:bg-dark-card text-steel-600 dark:text-dark-muted border border-silver-300 dark:border-dark-border hover:border-navy-900 dark:hover:border-dark-primary hover:text-navy-900 dark:hover:text-dark-text'
                }`}
              >
                {t(cat.label)}
              </button>
            );
          })}
        </div>

        {/* Gallery Grid with smooth filter transitions */}
        <motion.div
          layout={!shouldReduce}
          className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => (
              <motion.button
                key={item.id}
                layout={!shouldReduce}
                initial={shouldReduce ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={shouldReduce ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: LUXURY_EASE }}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className="group text-start rounded-3xl overflow-hidden bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-navy-900 dark:focus:ring-dark-primary"
              >
                <div className="relative">
                  <GalleryVisual variant={item.visual} isBeforeAfter={item.isBeforeAfter} />
                  <div className="absolute inset-0 bg-navy-950/0 group-hover:bg-navy-950/15 transition-colors duration-300 flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/95 dark:bg-dark-card text-navy-900 dark:text-dark-text text-xs font-bold shadow-md border border-silver-300 dark:border-dark-border">
                      <Maximize2 className="w-4 h-4 text-steel-600 dark:text-dark-primary" />
                      {lang === 'ar' ? 'تكبير العرض' : 'Zoom View'}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <span className="inline-block text-[11px] font-bold px-2.5 py-1 rounded-full bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-steel-600 dark:text-dark-silver mb-2">
                    {t(item.badge)}
                  </span>
                  <h3 className="font-bold text-navy-900 dark:text-dark-text text-base group-hover:text-steel-600 dark:group-hover:text-dark-primary transition-colors">
                    {t(item.title)}
                  </h3>
                  <p className="mt-1.5 text-sm text-steel-600 dark:text-dark-muted">{t(item.description)}</p>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Lightbox Modal with Zoom & Fade */}
      <AnimatePresence>
        {selectedItem && selectedIndex !== null && (
          <motion.div
            initial={shouldReduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-sm flex items-center justify-center p-4"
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
              className="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-dark-card overflow-hidden shadow-2xl border border-silver-300 dark:border-dark-border"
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

              <div className="p-4 sm:p-6 bg-surface-50 dark:bg-dark-bg">
                <div className="rounded-2xl overflow-hidden border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-card">
                  <GalleryVisual
                    variant={selectedItem.visual}
                    isBeforeAfter={selectedItem.isBeforeAfter}
                  />
                </div>
              </div>

              <div className="px-6 py-5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-extrabold text-navy-900 dark:text-dark-text text-lg">
                    {t(selectedItem.title)}
                  </h3>
                  <p className="mt-1 text-sm text-steel-600 dark:text-dark-muted">{t(selectedItem.description)}</p>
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
