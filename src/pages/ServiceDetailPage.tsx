import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useClinicData } from '../context/ClinicDataContext';
import { ServiceHeroVisual } from '../components/DentalVisuals';
import { Accordion } from '../components/Accordion';
import { RevealSection } from '../components/MotionPrimitives';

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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <ServiceHeroVisual
              icon={service.icon}
              title={t(service.title)}
              gradient={service.accentGradient}
            />
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-steel-600 dark:text-dark-muted text-xs font-bold">
                <Clock className="w-4 h-4 text-silver-500 dark:text-dark-primary" />
                <span>
                  {lang === 'ar' ? 'المدة المتوقعة: ' : 'Estimated Duration: '}
                  {t(service.duration)}
                </span>
              </div>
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
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold hover:bg-steel-600 dark:hover:bg-dark-silver transition-all duration-300 shadow-md hover:-translate-y-0.5"
              >
                <CalendarCheck className="w-5 h-5" />
                <span>{lang === 'ar' ? 'احجز موعد لهذه الخدمة' : 'Book This Service'}</span>
              </Link>
              <Link
                to="/instructions"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl border border-silver-300 dark:border-dark-border text-navy-900 dark:text-dark-text font-bold hover:border-navy-900 dark:hover:border-dark-primary hover:bg-surface-50 dark:hover:bg-dark-elevated transition-all duration-300"
              >
                <span>{lang === 'ar' ? 'تعليمات ما قبل وبعد العلاج' : 'Care Instructions'}</span>
              </Link>
            </div>
          </div>
        </div>

        <RevealSection className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 rounded-3xl bg-surface-50 dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-8">
            <h2 className="text-xl font-extrabold text-navy-900 dark:text-dark-text mb-5">
              {lang === 'ar' ? 'مميزات الخدمة' : 'Key Benefits'}
            </h2>
            <ul className="space-y-3.5">
              {service.benefits.map((b, i) => (
                <li key={i} className="flex items-start gap-3 text-navy-900 dark:text-dark-text text-sm sm:text-base">
                  <CheckCircle2 className="w-5 h-5 text-steel-600 dark:text-dark-primary shrink-0 mt-0.5" />
                  <span>{t(b)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-8">
            <h2 className="text-xl font-extrabold text-navy-900 dark:text-dark-text mb-6">
              {lang === 'ar' ? 'خطوات العلاج بشكل مبسط' : 'Simplified Treatment Steps'}
            </h2>
            <div className="space-y-5">
              {service.steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-full bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-extrabold text-sm flex items-center justify-center shrink-0 ring-2 ring-silver-300 dark:ring-dark-border">
                    {idx + 1}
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

        {service.faqs.length > 0 && (
          <RevealSection className="mt-14 max-w-3xl">
            <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900 dark:text-dark-text mb-5">
              {lang === 'ar' ? 'أسئلة شائعة حول الخدمة' : 'Service FAQs'}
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {otherServices.map((other) => (
              <Link
                key={other.slug}
                to={`/services/${other.slug}`}
                className="rounded-2xl border border-silver-300/70 dark:border-dark-border p-5 hover:border-navy-900 dark:hover:border-dark-primary hover:shadow-md transition-all bg-surface-50 dark:bg-dark-card"
              >
                <div className="font-bold text-navy-900 dark:text-dark-text">{t(other.title)}</div>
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
