import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Phone, Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useClinicData } from '../context/ClinicDataContext';
import { inferServiceCategory, SERVICE_CATEGORIES, ServiceCategory } from '../data/services';
import { SectionHeader } from '../components/SectionHeader';
import { ServiceCard } from '../components/ServiceCard';
import { RevealSection, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

export const ServicesPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { services } = useClinicData();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | ServiceCategory>('all');

  useEffect(() => {
    document.title =
      lang === 'ar'
        ? 'الخدمات الطبية | عيادة د. محمد باسم'
        : 'Dental Services | Dr. Mohamed Bassem Clinic';
  }, [lang]);

  const visibleServices = services.filter((s) => s.visible);
  const filtered = visibleServices.filter((service) => {
    const cat = service.category ?? inferServiceCategory(service.slug);
    const matchesCat = activeCategory === 'all' || cat === activeCategory;
    if (!matchesCat) return false;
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
              ? 'اختر التصنيف أو الخدمة التي تهمك لمعرفة التفاصيل الكاملة، خطوات العلاج، والمدة المتوقعة.'
              : 'Filter by specialty or explore any service to view full details, steps, and duration.'
          }
        />

        {/* Category Filter Tabs */}
        <RevealSection className="mt-8 flex flex-wrap justify-center gap-2">
          {SERVICE_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`luxury-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer ${
                  active
                    ? 'bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text border-navy-900 shadow-sm'
                    : 'bg-white dark:bg-dark-card text-steel-600 dark:text-dark-muted border-silver-300 dark:border-dark-border hover:border-navy-900 dark:hover:border-dark-silver hover:text-navy-900 dark:hover:text-dark-text'
                }`}
              >
                {t(cat.label)}
              </button>
            );
          })}
        </RevealSection>

        {/* Search Input */}
        <RevealSection delay={0.04} className="max-w-md mx-auto mt-5 relative">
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
        </RevealSection>

        {filtered.length === 0 ? (
          <div className="mt-12 text-center py-12 rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border max-w-lg mx-auto">
            <p className="text-steel-600 dark:text-dark-muted font-medium">
              {lang === 'ar'
                ? 'لا توجد خدمات مطابقة لبحثك. جرّب تصنيفًا آخر أو كلمة مختلفة.'
                : 'No services match your search. Try another category or keyword.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('all');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-navy-900 dark:text-dark-text text-sm font-bold hover:bg-navy-900 dark:hover:bg-dark-primary hover:text-white dark:hover:text-dark-bg transition-colors cursor-pointer"
            >
              {lang === 'ar' ? 'عرض كل الخدمات' : 'Reset Filters'}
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

        {/* Consultation CTA Section */}
        <RevealSection className="mt-16 rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 dark:from-dark-card dark:via-dark-section dark:to-dark-bg border border-silver-400/25 dark:border-dark-border p-8 sm:p-10 text-center text-white shadow-xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold">
            {lang === 'ar'
              ? 'هل تحتاج إلى استشارة لتحديد العلاج الأنسب لك؟'
              : 'Need a Consultation to Choose the Right Treatment?'}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-silver-300 max-w-2xl mx-auto">
            {lang === 'ar'
              ? 'احجز موعد الكشف والتشخيص مع د. محمد باسم للحصول على خطة علاجية مخصصة ومناقشة كافة التفاصيل.'
              : 'Book a consultation with Dr. Mohamed Bassem for a personalized diagnosis and treatment plan.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/book"
              className="luxury-btn inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-navy-900 font-extrabold text-sm hover:bg-silver-200 shadow-md"
            >
              <CalendarCheck className="w-5 h-5" />
              <span>{lang === 'ar' ? 'احجز استشارة الآن' : 'Book a Consultation'}</span>
            </Link>
            <Link
              to="/contact"
              className="luxury-btn inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/10 border border-silver-400/35 text-white font-bold text-sm hover:bg-white/20"
            >
              <Phone className="w-4 h-4" />
              <span>{lang === 'ar' ? 'تواصل مع العيادة' : 'Contact Clinic'}</span>
            </Link>
          </div>
        </RevealSection>
      </div>
    </div>
  );
};
