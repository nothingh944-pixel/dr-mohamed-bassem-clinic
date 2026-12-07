import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BriefcaseMedical,
  CalendarCheck,
  CheckCircle2,
  Heart,
  Info,
} from 'lucide-react';
import { CLINIC_CONFIG } from '../config/clinic';
import { useLanguage } from '../context/LanguageContext';
import { useClinicData } from '../context/ClinicDataContext';
import { DOCTOR_PROFILE } from '../data/homeData';
import { DoctorPortraitVisual } from '../components/DentalVisuals';
import { SectionHeader } from '../components/SectionHeader';
import { RevealSection, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

export const AboutPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { content } = useClinicData();

  useEffect(() => {
    document.title =
      lang === 'ar'
        ? 'عن الدكتور | د. محمد باسم لطب وتجميل الأسنان'
        : 'About Dr. Mohamed Bassem | Dental Clinic';
  }, [lang]);

  return (
    <div className="bg-white dark:bg-dark-bg">
      <section className="bg-gradient-to-b from-surface-50 to-white dark:from-dark-card dark:to-dark-bg border-b border-silver-200/70 dark:border-dark-border py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <DoctorPortraitVisual />
            </div>
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-steel-600 dark:text-dark-silver text-xs font-bold">
                {lang === 'ar' ? 'الملف الطبي التعريفي' : 'Doctor Profile'}
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-navy-900 dark:text-dark-text">
                {t(CLINIC_CONFIG.doctorName)}
              </h1>
              <p className="text-base sm:text-lg text-steel-600 dark:text-dark-muted leading-relaxed">
                {t(content.doctorBio)}
              </p>

              <div className="rounded-2xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border p-4 flex items-start gap-3 text-navy-900 dark:text-dark-text text-sm">
                <Info className="w-5 h-5 text-steel-600 dark:text-dark-primary shrink-0 mt-0.5" />
                <p>
                  {lang === 'ar'
                    ? 'ملاحظة: المؤهلات العلمية وسنوات الخبرة أدناه موضوعة كحقول تجريبية قابلة للتعديل لحين إدخال الشهادات والبيانات الفعلية للطبيب.'
                    : 'Note: Academic degrees and experience entries below are editable placeholders to be updated with the doctor’s verified credentials.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-18">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-3xl bg-surface-50 dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-7 sm:p-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-2xl bg-navy-900 dark:bg-dark-primary text-silver-200 dark:text-dark-text flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900 dark:text-dark-text">
                {lang === 'ar' ? 'المؤهلات العلمية (قابلة للتعديل)' : 'Academic Qualifications (Editable)'}
              </h2>
            </div>
            <ul className="space-y-3.5">
              {DOCTOR_PROFILE.qualificationsPlaceholder.map((item, idx) => (
                <li
                  key={idx}
                  className="rounded-2xl bg-white dark:bg-dark-elevated border border-dashed border-silver-400 dark:border-dark-border p-4 text-sm sm:text-base text-steel-600 dark:text-dark-muted"
                >
                  {t(item)}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-surface-50 dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-7 sm:p-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-2xl bg-steel-600 dark:bg-dark-elevated text-white dark:text-dark-primary flex items-center justify-center">
                <BriefcaseMedical className="w-6 h-6" />
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900 dark:text-dark-text">
                {lang === 'ar' ? 'الخبرات العملية (قابلة للتعديل)' : 'Clinical Experience (Editable)'}
              </h2>
            </div>
            <ul className="space-y-3.5">
              {DOCTOR_PROFILE.experiencePlaceholder.map((item, idx) => (
                <li
                  key={idx}
                  className="rounded-2xl bg-white dark:bg-dark-elevated border border-dashed border-silver-400 dark:border-dark-border p-4 text-sm sm:text-base text-steel-600 dark:text-dark-muted"
                >
                  {t(item)}
                </li>
              ))}
            </ul>
          </div>
        </RevealSection>
      </section>

      <section className="py-14 sm:py-18 bg-surface-50 dark:bg-dark-section border-t border-silver-200/70 dark:border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-7 sm:p-10 mb-12 shadow-xs">
            <div className="flex items-center gap-3 mb-4">
              <Heart className="w-6 h-6 text-navy-900 dark:text-dark-primary" />
              <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900 dark:text-dark-text">
                {lang === 'ar' ? 'فلسفة الطبيب في التعامل مع المرضى' : 'Patient Care Philosophy'}
              </h2>
            </div>
            <p className="text-steel-600 dark:text-dark-muted text-base sm:text-lg leading-relaxed">
              {t(content.doctorPhilosophy)}
            </p>
          </RevealSection>

          <RevealSection>
            <SectionHeader
              eyebrow={lang === 'ar' ? 'منهجية العلاج' : 'Treatment Approach'}
              title={lang === 'ar' ? 'مميزات طريقة العلاج لدينا' : 'How We Approach Your Care'}
            />
          </RevealSection>

          <StaggerGrid className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {DOCTOR_PROFILE.treatmentAdvantages.map((adv, idx) => (
              <StaggerItem key={idx}>
                <div className="h-full rounded-3xl bg-white dark:bg-dark-card border border-silver-300/60 dark:border-dark-border p-6 hover:shadow-md transition-shadow">
                  <CheckCircle2 className="w-6 h-6 text-steel-600 dark:text-dark-primary mb-3" />
                  <h3 className="text-lg font-bold text-navy-900 dark:text-dark-text">
                    {t(adv.title)}
                  </h3>
                  <p className="mt-2 text-sm text-steel-600 dark:text-dark-muted leading-relaxed">
                    {t(adv.desc)}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <RevealSection className="mt-12 text-center">
            <Link
              to="/book"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold hover:bg-steel-600 dark:hover:bg-dark-silver transition-all duration-300 shadow-md hover:-translate-y-0.5"
            >
              <CalendarCheck className="w-5 h-5" />
              <span>{lang === 'ar' ? 'احجز استشارتك الآن' : 'Book Your Consultation'}</span>
            </Link>
          </RevealSection>
        </div>
      </section>
    </div>
  );
};
