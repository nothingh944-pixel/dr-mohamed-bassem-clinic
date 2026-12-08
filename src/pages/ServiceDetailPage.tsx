import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useClinicData } from '../context/ClinicDataContext';
import { inferServiceCategory, SERVICE_CATEGORIES } from '../data/services';
import { getServiceDefaultHeroImage } from '../lib/serviceMedia';
import { ServiceIconBadge } from '../components/DentalVisuals';
import { Accordion } from '../components/Accordion';
import { RevealSection, ZoomInImage } from '../components/MotionPrimitives';

export const ServiceDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t } = useLanguage();
  const { services } = useClinicData();
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const service = slug ? services.find((s) => s.slug === slug && s.visible) : undefined;

  useEffect(() => {
    if (service) {
      document.title = `${t(service.title)} | ${
        lang === 'ar' ? 'د. محمد باسم' : 'Dr. Mohamed Bassem'
      }`;
    } else {
      document.title = lang === 'ar' ? 'الخدمة غير موجودة' : 'Service Not Found';
    }
  }, [service, lang, t]);

  if (!service) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-dark-text">
          {lang === 'ar' ? 'عذرًا، الخدمة المطلوبة غير موجودة' : 'Service Not Found'}
        </h1>
        <p className="text-steel-600 dark:text-dark-muted">
          {lang === 'ar'
            ? 'يمكنك تصفح قائمة الخدمات الطبية الكاملة لاختيار الخدمة المناسبة.'
            : 'Please browse our complete services directory to find what you need.'}
        </p>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold hover:bg-steel-600 transition-colors"
        >
          <BackIcon className="w-4 h-4" />
          <span>{lang === 'ar' ? 'العودة إلى الخدمات' : 'Back to Services'}</span>
        </Link>
      </div>
    );
  }

  const category = service.category ?? inferServiceCategory(service.slug);
  const categoryLabel = SERVICE_CATEGORIES.find((c) => c.id === category)?.label;
  const heroPhoto = service.heroImageUrl || getServiceDefaultHeroImage(service.slug, category);
  const extraImages = service.galleryImages ?? [];
  const preCareList =
    service.preCare && service.preCare.length > 0
      ? service.preCare
      : [
          {
            ar: 'تنظيف الأسنان جيدًا قبل الموعد وتناول وجبة خفيفة إذا لزم الأمر.',
            en: 'Brush thoroughly before your appointment and have a light meal if needed.',
          },
          {
            ar: 'إبلاغ الطبيب بأي أدوية تتناولها أو حالات صحية مزمنة أو حساسية.',
            en: 'Inform the dentist of any current medications, chronic conditions, or allergies.',
          },
        ];
  const postCareList =
    service.postCare && service.postCare.length > 0
      ? service.postCare
      : [
          {
            ar: 'الالتزام بتعليمات الطبيب وتجنب الأطعمة الصلبة أو شديدة السخونة في الساعات الأولى.',
            en: 'Follow clinical instructions and avoid hard or very hot foods during the first hours.',
          },
          {
            ar: 'المتابعة الدورية واستخدام الفرشاة والخيط الطبي يوميًا للحفاظ على النتائج.',
            en: 'Maintain daily brushing/flossing and attend scheduled follow-ups for lasting results.',
          },
        ];

  const otherServices = services.filter((s) => s.visible && s.slug !== service.slug).slice(0, 3);

  return (
    <div className="bg-white dark:bg-dark-bg py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-sm font-bold text-steel-600 dark:text-dark-muted hover:text-navy-900 dark:hover:text-dark-primary mb-6 transition-colors"
        >
          <BackIcon className="w-4 h-4" />
          <span>{lang === 'ar' ? 'جميع الخدمات' : 'All Services'}</span>
        </Link>

        {/* Hero Section with Large High-Res Medical Photo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <ZoomInImage>
              <div className="group relative rounded-3xl overflow-hidden bg-navy-950 border border-silver-300/60 dark:border-dark-border shadow-xl">
                <img
                  src={heroPhoto}
                  alt={t(service.title)}
                  className="w-full h-72 sm:h-96 object-cover object-center luxury-img-zoom"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-4 start-4 end-4 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-navy-900/85 backdrop-blur-md border border-silver-400/30 text-white text-xs font-bold">
                    <ServiceIconBadge icon={service.icon} className="w-4 h-4 text-silver-200" />
                    <span>{t(service.title)}</span>
                  </div>
                  {categoryLabel && (
                    <span className="px-3 py-1.5 rounded-full bg-white/90 text-navy-900 text-xs font-extrabold shadow-sm">
                      {t(categoryLabel)}
                    </span>
                  )}
                </div>
              </div>
            </ZoomInImage>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-steel-600 dark:text-dark-muted text-xs font-bold">
                <Clock className="w-4 h-4 text-silver-500 dark:text-dark-primary" />
                <span>
                  {lang === 'ar' ? 'المدة المتوقعة: ' : 'Estimated Duration: '}
                  {t(service.duration)}
                </span>
              </div>
              {service.sessionsCount && t(service.sessionsCount) && (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-steel-600 dark:text-dark-muted text-xs font-bold">
                  <Layers className="w-3.5 h-3.5 text-silver-500 dark:text-dark-primary" />
                  <span>{t(service.sessionsCount)}</span>
                </div>
              )}
              <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold">
                {t(service.price)}
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 dark:text-dark-text">
              {t(service.title)}
            </h1>

            <p className="text-base sm:text-lg text-steel-600 dark:text-dark-muted leading-relaxed">
              {t(service.fullDesc)}
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to={`/book?service=${service.slug}`}
                className="luxury-btn inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold hover:bg-steel-600 dark:hover:bg-dark-silver shadow-md hover:-translate-y-0.5"
              >
                <CalendarCheck className="w-5 h-5" />
                <span>{lang === 'ar' ? 'احجز موعد لهذه الخدمة' : 'Book This Service'}</span>
              </Link>
              <Link
                to="/instructions"
                className="luxury-btn inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl border border-silver-300 dark:border-dark-border text-navy-900 dark:text-dark-text font-bold hover:border-navy-900 dark:hover:border-dark-primary hover:bg-surface-50 dark:hover:bg-dark-elevated"
              >
                <span>{lang === 'ar' ? 'تعليمات ما قبل وبعد العلاج' : 'Care Instructions'}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Additional Illustrative Images (if configured by Admin) */}
        {extraImages.length > 0 && (
          <RevealSection className="mt-12 space-y-4">
            <h2 className="text-xl font-extrabold text-navy-900 dark:text-dark-text">
              {lang === 'ar' ? 'صور توضيحية للخدمة' : 'Illustrative Service Photos'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {extraImages.map((imgUrl, idx) => (
                <div
                  key={idx}
                  className="group rounded-2xl overflow-hidden border border-silver-300/70 dark:border-dark-border bg-navy-950 shadow-xs"
                >
                  <img
                    src={imgUrl}
                    alt={`${t(service.title)} - ${idx + 1}`}
                    className="w-full h-52 object-cover luxury-img-zoom"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </RevealSection>
        )}

        {/* Benefits & Steps */}
        <RevealSection className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 rounded-3xl bg-surface-50 dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-8">
            <h2 className="text-xl font-extrabold text-navy-900 dark:text-dark-text mb-5">
              {lang === 'ar' ? 'مميزات الخدمة' : 'Key Benefits'}
            </h2>
            <ul className="space-y-3.5">
              {service.benefits.map((b, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-navy-900 dark:text-dark-text text-sm sm:text-base"
                >
                  <CheckCircle2 className="w-5 h-5 text-steel-600 dark:text-dark-primary shrink-0 mt-0.5" />
                  <span>{t(b)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-extrabold text-navy-900 dark:text-dark-text mb-6">
              {lang === 'ar' ? 'خطوات العلاج في العيادة' : 'Treatment Steps'}
            </h2>
            <div className="space-y-5">
              {service.steps.map((step, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm">
                    {i + 1}
                  </div>
                  <div>
                    <h3 className="font-bold text-navy-900 dark:text-dark-text text-base">
                      {t(step.title)}
                    </h3>
                    <p className="mt-1 text-sm text-steel-600 dark:text-dark-muted leading-relaxed">
                      {t(step.description)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </RevealSection>

        {/* Pre & Post Care Instructions */}
        <RevealSection className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-surface-50 dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-dark-text flex items-center gap-2 mb-4">
              <ShieldCheck className="w-5 h-5 text-steel-600 dark:text-dark-primary" />
              <span>{lang === 'ar' ? 'تعليمات ما قبل العلاج' : 'Before Treatment Care'}</span>
            </h2>
            <ul className="space-y-2.5 text-sm text-steel-600 dark:text-dark-muted">
              {preCareList.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-navy-900 dark:bg-dark-primary mt-2 shrink-0" />
                  <span>{t(item)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-surface-50 dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-dark-text flex items-center gap-2 mb-4">
              <ShieldCheck className="w-5 h-5 text-steel-600 dark:text-dark-primary" />
              <span>{lang === 'ar' ? 'تعليمات ما بعد العلاج' : 'After Treatment Care'}</span>
            </h2>
            <ul className="space-y-2.5 text-sm text-steel-600 dark:text-dark-muted">
              {postCareList.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-navy-900 dark:bg-dark-primary mt-2 shrink-0" />
                  <span>{t(item)}</span>
                </li>
              ))}
            </ul>
          </div>
        </RevealSection>

        {service.faqs.length > 0 && (
          <RevealSection className="mt-14 max-w-3xl">
            <h2 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text mb-6">
              {lang === 'ar' ? 'أسئلة شائعة حول هذه الخدمة' : 'Service FAQs'}
            </h2>
            <Accordion
              items={service.faqs.map((f) => ({
                question: t(f.question),
                answer: t(f.answer),
              }))}
            />
          </RevealSection>
        )}

        <RevealSection className="mt-16 pt-10 border-t border-silver-200 dark:border-dark-border">
          <h2 className="text-xl font-extrabold text-navy-900 dark:text-dark-text mb-6">
            {lang === 'ar' ? 'خدمات أخرى قد تهمك' : 'Other Services You May Need'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {otherServices.map((other) => (
              <Link
                key={other.slug}
                to={`/services/${other.slug}`}
                className="luxury-card group rounded-2xl p-5 bg-surface-50 dark:bg-dark-card border border-silver-300/60 dark:border-dark-border hover:bg-white dark:hover:bg-dark-elevated hover:shadow-md transition-all"
              >
                <div className="font-bold text-navy-900 dark:text-dark-text group-hover:text-steel-600 dark:group-hover:text-dark-primary transition-colors">
                  {t(other.title)}
                </div>
                <p className="mt-1.5 text-xs sm:text-sm text-steel-600 dark:text-dark-muted line-clamp-2">
                  {t(other.shortDesc)}
                </p>
              </Link>
            ))}
          </div>
        </RevealSection>
      </div>
    </div>
  );
};
