import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useClinicData } from '../context/ClinicDataContext';
import { SectionHeader } from '../components/SectionHeader';
import { ServiceCard } from '../components/ServiceCard';
import { StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

export const ServicesPage: React.FC = () => {
  const { lang } = useLanguage();
  const { services } = useClinicData();
  const [query, setQuery] = useState('');

  useEffect(() => {
    document.title =
      lang === 'ar'
        ? 'الخدمات الطبية | عيادة د. محمد باسم'
        : 'Dental Services | Dr. Mohamed Bassem Clinic';
  }, [lang]);

  const visibleServices = services.filter((s) => s.visible);
  const filtered = visibleServices.filter((service) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      service.title.ar.toLowerCase().includes(q) ||
      service.title.en.toLowerCase().includes(q) ||
      service.shortDesc.ar.toLowerCase().includes(q) ||
      service.shortDesc.en.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-surface-50 dark:bg-dark-bg min-h-[70vh] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          as="h1"
          eyebrow={lang === 'ar' ? 'تخصصاتنا الطبية' : 'Our Dental Specialties'}
          title={lang === 'ar' ? 'جميع خدمات طب وتجميل الأسنان' : 'Complete Dental Services'}
          subtitle={
            lang === 'ar'
              ? 'اختر الخدمة التي تهمك لمعرفة التفاصيل الكاملة، خطوات العلاج، والأسئلة الشائعة.'
              : 'Explore any service to view detailed treatment steps, benefits, and FAQs.'
          }
        />

        <div className="max-w-md mx-auto mt-8 relative">
          <Search className="w-5 h-5 text-silver-500 dark:text-dark-muted absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'ar' ? 'ابحث عن خدمة (مثلاً: تبييض، زراعة، تقويم)...' : 'Search services...'
            }
            aria-label={lang === 'ar' ? 'ابحث عن خدمة' : 'Search services'}
            className="w-full ps-12 pe-4 py-3 rounded-2xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border text-sm text-navy-900 dark:text-dark-text placeholder:text-silver-500 dark:placeholder:text-dark-muted focus:outline-none focus:ring-2 focus:ring-navy-900/15 dark:focus:ring-dark-primary/30 focus:border-navy-900 dark:focus:border-dark-primary shadow-xs transition-all"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="mt-12 text-center py-12 rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border max-w-lg mx-auto">
            <p className="text-steel-600 dark:text-dark-muted font-medium">
              {lang === 'ar'
                ? 'لا توجد خدمات مطابقة لبحثك. جرّب كلمة أخرى.'
                : 'No services match your search. Try another keyword.'}
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 px-4 py-2 rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-navy-900 dark:text-dark-text text-sm font-bold hover:bg-navy-900 dark:hover:bg-dark-primary hover:text-white dark:hover:text-dark-bg transition-colors cursor-pointer"
            >
              {lang === 'ar' ? 'عرض كل الخدمات' : 'Reset Search'}
            </button>
          </div>
        ) : (
          <StaggerGrid className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((service) => (
              <StaggerItem key={service.slug}>
                <ServiceCard service={service} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </div>
  );
};
