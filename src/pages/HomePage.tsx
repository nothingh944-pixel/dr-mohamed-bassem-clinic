import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Cpu,
  HeartHandshake,
  Loader2,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { CLINIC_CONFIG } from '../config/clinic';
import { useLanguage } from '../context/LanguageContext';
import { useClinicData } from '../context/ClinicDataContext';
import { CLINIC_FEATURES } from '../data/homeData';
import {
  DoctorPortraitVisual,
  HeroClinicVisual,
} from '../components/DentalVisuals';
import { SectionHeader } from '../components/SectionHeader';
import { ServiceCard } from '../components/ServiceCard';
import { Accordion } from '../components/Accordion';
import { QuickContactBar } from '../components/QuickContactBar';
import {
  LUXURY_EASE,
  RevealSection,
  StaggerGrid,
  StaggerItem,
  ZoomInImage,
} from '../components/MotionPrimitives';

export const HomePage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { services, content, reviews, submitReview } = useClinicData();
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const shouldReduce = useReducedMotion();

  const [revName, setRevName] = useState('');
  const [revService, setRevService] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revSending, setRevSending] = useState(false);
  const [revError, setRevError] = useState<string | null>(null);
  const [revSuccess, setRevSuccess] = useState(false);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevError(null);
    setRevSuccess(false);
    if (revName.trim().length < 2) {
      setRevError(lang === 'ar' ? 'يرجى إدخال اسمك (حرفين على الأقل).' : 'Please enter your name.');
      return;
    }
    if (revComment.trim().length < 5) {
      setRevError(
        lang === 'ar'
          ? 'يرجى كتابة تعليقك (5 أحرف على الأقل).'
          : 'Please write your review (at least 5 characters).'
      );
      return;
    }
    setRevSending(true);
    const res = await submitReview({
      patientName: revName,
      serviceSlug: revService || undefined,
      rating: revRating,
      comment: revComment,
    });
    setRevSending(false);
    if (!res.ok) {
      setRevError(
        res.error || (lang === 'ar' ? 'تعذر حفظ التقييم حاليًا.' : 'Could not save review.')
      );
      return;
    }
    setRevName('');
    setRevService('');
    setRevRating(5);
    setRevComment('');
    setRevSuccess(true);
  };

  const getServiceLabel = (slug?: string) => {
    if (!slug) return lang === 'ar' ? 'زيارة العيادة' : 'Clinic Visit';
    const found = services.find((s) => s.slug === slug);
    return found ? t(found.title) : slug;
  };

  useEffect(() => {
    document.title =
      lang === 'ar'
        ? 'عيادة د. محمد باسم لطب وتجميل الأسنان | الرئيسية'
        : 'Dr. Mohamed Bassem Dental Clinic | Home';
  }, [lang]);

  const featuredServices = services.filter((s) => s.visible && s.featured);
  const previewGallery = content.gallery
    .filter((g) => g.status === 'published' && g.visible !== false)
    .slice(0, 3);

  const featureIcons = {
    shieldCheck: ShieldCheck,
    cpu: Cpu,
    heartHandshake: HeartHandshake,
    clock: Clock,
  };

  const heroStagger = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.09, delayChildren: 0.05 },
    },
  };

  const heroItem = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: LUXURY_EASE },
    },
  };

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-surface-50 via-white to-white dark:from-dark-card dark:via-dark-bg dark:to-dark-bg medical-grid-bg">
        <div className="pointer-events-none absolute -top-24 start-1/2 -translate-x-1/2 w-[42rem] h-[22rem] rounded-full bg-silver-300/20 dark:bg-dark-primary/10 blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              variants={shouldReduce ? undefined : heroStagger}
              initial={shouldReduce ? false : 'hidden'}
              animate="visible"
              className="lg:col-span-6 space-y-6"
            >
              <motion.div
                variants={shouldReduce ? undefined : heroItem}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white dark:bg-dark-elevated border border-silver-300/80 dark:border-dark-border shadow-xs text-xs sm:text-sm font-semibold text-steel-600 dark:text-dark-silver"
              >
                <Sparkles className="w-4 h-4 text-silver-500 dark:text-dark-primary" />
                <span>{t(CLINIC_CONFIG.clinicTitle)}</span>
              </motion.div>

              <motion.h1
                variants={shouldReduce ? undefined : heroItem}
                className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-navy-900 dark:text-dark-text leading-[1.18] tracking-tight"
              >
                {lang === 'ar'
                  ? 'ابتسامتك تستحق أفضل عناية'
                  : 'Your Smile Deserves the Best Care'}
              </motion.h1>

              <motion.p
                variants={shouldReduce ? undefined : heroItem}
                className="text-base sm:text-lg text-steel-600 dark:text-dark-muted leading-relaxed max-w-xl"
              >
                {lang === 'ar'
                  ? 'نقدم رعاية طبية وتجميلية متكاملة للأسنان بإشراف د. محمد باسم، مع أحدث تقنيات التشخيص والعلاج في بيئة هادئة ومعقمة تمنحك الثقة والراحة في كل زيارة.'
                  : 'Comprehensive medical and cosmetic dental care led by Dr. Mohamed Bassem, combining modern diagnostics, strict sterilization, and gentle treatment in a calm clinical setting.'}
              </motion.p>

              <motion.div
                variants={shouldReduce ? undefined : heroItem}
                className="flex flex-wrap items-center gap-3.5 pt-2"
              >
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold text-sm sm:text-base shadow-lg shadow-navy-900/15 hover:bg-steel-600 dark:hover:bg-dark-silver hover:-translate-y-0.5 transition-all duration-300"
                >
                  <CalendarCheck className="w-5 h-5 text-silver-300 dark:text-dark-text" />
                  <span>{lang === 'ar' ? 'احجز موعدك الآن' : 'Book Your Appointment'}</span>
                </Link>

                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text font-bold text-sm sm:text-base border border-silver-300 dark:border-dark-border hover:border-navy-900 dark:hover:border-dark-primary hover:bg-surface-50 dark:hover:bg-dark-card transition-all duration-300"
                >
                  <span>{lang === 'ar' ? 'اكتشف خدماتنا' : 'Explore Services'}</span>
                  <ArrowIcon className="w-4 h-4 text-silver-500 dark:text-dark-primary" />
                </Link>
              </motion.div>

              <motion.div variants={shouldReduce ? undefined : heroItem} className="pt-2">
                <QuickContactBar />
              </motion.div>
            </motion.div>

            <div className="lg:col-span-6">
              <ZoomInImage>
                <HeroClinicVisual />
              </ZoomInImage>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Brief About the Doctor */}
      <section className="py-16 sm:py-20 bg-white dark:bg-dark-bg border-t border-silver-200/70 dark:border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <ZoomInImage>
                <DoctorPortraitVisual compact />
              </ZoomInImage>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <SectionHeader
                align="start"
                eyebrow={lang === 'ar' ? 'تعرف على الطبيب' : 'Meet Your Dentist'}
                title={
                  lang === 'ar'
                    ? 'د. محمد باسم — رعاية دقيقة تضع راحتك أولاً'
                    : 'Dr. Mohamed Bassem — Precision Care Focused on Your Comfort'
                }
              />
              <p className="text-steel-600 dark:text-dark-muted text-base sm:text-lg leading-relaxed">
                {t(content.doctorBio)}
              </p>
              <p className="text-steel-600 dark:text-dark-muted text-sm sm:text-base leading-relaxed">
                {t(content.doctorPhilosophy)}
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-navy-900 dark:text-dark-text font-bold text-sm hover:bg-navy-900 dark:hover:bg-dark-primary hover:text-white dark:hover:text-dark-bg transition-all duration-300"
                >
                  <span>{lang === 'ar' ? 'المزيد عن د. محمد باسم' : 'More About Dr. Bassem'}</span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* 3. Featured Services */}
      <section className="py-16 sm:py-22 bg-surface-50 dark:bg-dark-section border-y border-silver-200/70 dark:border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <SectionHeader
              eyebrow={lang === 'ar' ? 'خدمات العيادة' : 'Dental Services'}
              title={
                lang === 'ar'
                  ? 'حلول طبية وتجميلية شاملة لصحة أسنانك'
                  : 'Comprehensive Medical & Cosmetic Dental Care'
              }
              subtitle={
                lang === 'ar'
                  ? 'نقدم مجموعة متكاملة من خدمات طب الأسنان بأحدث الأجهزة وخامات طبية موثوقة.'
                  : 'Explore our core treatments delivered with modern equipment and trusted clinical materials.'
              }
            />
          </RevealSection>

          <StaggerGrid className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredServices.map((service) => (
              <StaggerItem key={service.slug}>
                <ServiceCard service={service} />
              </StaggerItem>
            ))}
          </StaggerGrid>

          <RevealSection className="mt-10 text-center">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold text-sm sm:text-base hover:bg-steel-600 dark:hover:bg-dark-silver transition-all duration-300 shadow-sm hover:-translate-y-0.5"
            >
              <span>
                {lang === 'ar'
                  ? `عرض جميع الخدمات (${services.filter((s) => s.visible).length} خدمات)`
                  : `View All ${services.filter((s) => s.visible).length} Dental Services`}
              </span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </RevealSection>
        </div>
      </section>

      {/* 4. Clinic Features */}
      <section className="py-16 sm:py-20 bg-white dark:bg-dark-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <SectionHeader
              eyebrow={lang === 'ar' ? 'لماذا تختار عيادتنا' : 'Why Choose Our Clinic'}
              title={
                lang === 'ar'
                  ? 'معايير جودة تمنحك الثقة والأمان'
                  : 'Standards Built Around Safety & Trust'
              }
            />
          </RevealSection>

          <StaggerGrid className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CLINIC_FEATURES.map((feat) => {
              const Icon = featureIcons[feat.icon];
              return (
                <StaggerItem key={feat.id}>
                  <div className="group h-full rounded-3xl p-6 bg-surface-50 dark:bg-dark-card border border-silver-300/60 dark:border-dark-border hover:bg-white dark:hover:bg-dark-elevated hover:shadow-lg transition-all duration-300">
                    <div className="w-12 h-12 rounded-2xl bg-navy-900 dark:bg-dark-primary text-silver-200 dark:text-dark-text flex items-center justify-center mb-4 ring-1 ring-silver-400/30 group-hover:scale-105 transition-transform duration-300">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-navy-900 dark:text-dark-text">
                      {t(feat.title)}
                    </h3>
                    <p className="mt-2 text-sm text-steel-600 dark:text-dark-muted leading-relaxed">
                      {t(feat.description)}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 5. Mini Cases Gallery Preview */}
      <section className="py-16 sm:py-20 bg-surface-50 dark:bg-dark-section border-y border-silver-200/70 dark:border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <SectionHeader
              eyebrow={lang === 'ar' ? 'معرض توضيحي' : 'Illustrative Gallery'}
              title={
                lang === 'ar' ? 'نماذج توضيحية لنتائج العلاجات' : 'Illustrative Treatment Samples'
              }
              subtitle={
                lang === 'ar'
                  ? 'صور ونماذج توضيحية تجريبية لعرض أنواع العلاجات التجميلية (ليست حالات مرضى فعلية).'
                  : 'Illustrative sample visuals demonstrating cosmetic dental procedures (demo placeholders, not actual patient cases).'
              }
            />
          </RevealSection>

          <StaggerGrid className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {previewGallery.map((item) => (
              <StaggerItem key={item.id}>
                <div className="group h-full rounded-3xl overflow-hidden bg-white dark:bg-dark-card border border-silver-300/60 dark:border-dark-border shadow-xs hover:shadow-xl transition-all duration-300">
                  <div className="h-56 overflow-hidden bg-navy-950">
                    <img
                      src={item.imageUrl}
                      alt={t(item.title)}
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <span className="inline-block text-[11px] font-bold px-2.5 py-1 rounded-full bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-steel-600 dark:text-dark-silver mb-2">
                      {t(item.badge)}
                    </span>
                    <h3 className="font-bold text-navy-900 dark:text-dark-text text-base">
                      {t(item.title)}
                    </h3>
                    <p className="mt-1.5 text-sm text-steel-600 dark:text-dark-muted">
                      {t(item.description)}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <RevealSection className="mt-10 text-center">
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-navy-900 dark:text-dark-text font-bold text-sm hover:border-navy-900 dark:hover:border-dark-primary transition-all duration-300"
            >
              <span>{lang === 'ar' ? 'تصفح معرض الحالات الكامل' : 'Open Full Gallery'}</span>
              <ArrowIcon className="w-4 h-4 text-silver-500 dark:text-dark-primary" />
            </Link>
          </RevealSection>
        </div>
      </section>

      {/* 6. Patient Testimonials (Real Reviews) */}
      <section id="testimonials" className="py-16 sm:py-20 bg-white dark:bg-dark-bg scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <SectionHeader
              eyebrow={lang === 'ar' ? 'آراء المرضى' : 'Patient Reviews'}
              title={lang === 'ar' ? 'تقييمات المرضى الحقيقية' : 'Verified Patient Reviews'}
              subtitle={
                lang === 'ar'
                  ? 'شاركنا تجربتك في العيادة أو اطّلع على آراء مرضانا الكرام.'
                  : 'Share your clinic experience or read feedback from our patients.'
              }
            />
          </RevealSection>

          {reviews.length === 0 ? (
            <RevealSection className="mt-10 max-w-xl mx-auto rounded-3xl p-8 bg-surface-50 dark:bg-dark-card border border-silver-300/60 dark:border-dark-border text-center">
              <p className="text-sm font-bold text-steel-600 dark:text-dark-muted">
                {lang === 'ar'
                  ? 'لا توجد تقييمات منشورة بعد — كن أول من يشاركنا رأيه!'
                  : 'No reviews yet — be the first to share your experience!'}
              </p>
            </RevealSection>
          ) : (
            <StaggerGrid className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.slice(0, 6).map((review) => (
                <StaggerItem key={review.id}>
                  <div className="luxury-card h-full rounded-3xl p-6 bg-surface-50 dark:bg-dark-card border border-silver-300/60 dark:border-dark-border flex flex-col justify-between hover:shadow-md transition-shadow duration-300">
                    <div>
                      <div className="flex items-center gap-1 mb-4">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4 fill-navy-900 text-navy-900 dark:fill-dark-primary dark:text-dark-primary"
                          />
                        ))}
                      </div>
                      <p className="text-navy-900 dark:text-dark-text text-sm sm:text-base leading-relaxed">
                        "{review.comment}"
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-silver-200 dark:border-dark-border flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-navy-900 dark:text-dark-text text-sm">
                          {review.patientName}
                        </div>
                        <div className="text-xs text-steel-600 dark:text-dark-muted font-medium mt-0.5">
                          {getServiceLabel(review.serviceSlug)}
                        </div>
                      </div>
                      <span className="text-[11px] text-silver-500">
                        {review.createdAt.slice(0, 10)}
                      </span>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}

          {/* Write a Real Review Form */}
          <RevealSection delay={0.05} className="mt-12 max-w-2xl mx-auto">
            <form
              onSubmit={handleReviewSubmit}
              className="rounded-3xl bg-surface-50 dark:bg-dark-card border border-silver-300/80 dark:border-dark-border p-6 sm:p-8 space-y-4 shadow-xs"
            >
              <h3 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
                {lang === 'ar' ? 'أضف تقييمك للعيادة' : 'Leave a Review'}
              </h3>

              {revError && (
                <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3 text-xs font-bold text-rose-700 dark:text-rose-200">
                  {revError}
                </div>
              )}

              {revSuccess && (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3 flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-200">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'ar'
                      ? 'شكرًا لك! تم نشر تقييمك بنجاح.'
                      : 'Thank you! Your review has been published.'}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1">
                    {lang === 'ar' ? 'الاسم *' : 'Your Name *'}
                  </label>
                  <input
                    type="text"
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder={lang === 'ar' ? 'مثال: سارة أحمد' : 'e.g. Sara Ahmed'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1">
                    {lang === 'ar' ? 'الخدمة (اختياري)' : 'Service (Optional)'}
                  </label>
                  <select
                    value={revService}
                    onChange={(e) => setRevService(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
                  >
                    <option value="">{lang === 'ar' ? 'اختر الخدمة...' : 'Select service...'}</option>
                    {services
                      .filter((s) => s.visible)
                      .map((s) => (
                        <option key={s.slug} value={s.slug}>
                          {t(s.title)}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1.5">
                  {lang === 'ar' ? 'التقييم' : 'Rating'}
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRevRating(star)}
                      aria-label={`${star} stars`}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= revRating
                            ? 'fill-navy-900 text-navy-900 dark:fill-dark-primary dark:text-dark-primary'
                            : 'text-silver-400 dark:text-dark-border'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1">
                  {lang === 'ar' ? 'رأيك في الزيارة *' : 'Your Review *'}
                </label>
                <textarea
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder={
                    lang === 'ar'
                      ? 'اكتب تجربتك مع د. محمد باسم وفريق العيادة...'
                      : 'Share your experience with Dr. Mohamed Bassem...'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
                />
              </div>

              <button
                type="submit"
                disabled={revSending}
                className="luxury-btn inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-sm font-bold hover:bg-steel-600 cursor-pointer disabled:opacity-60"
              >
                {revSending && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{lang === 'ar' ? 'نشر التقييم' : 'Submit Review'}</span>
              </button>
            </form>
          </RevealSection>
        </div>
      </section>

      {/* 7. FAQ Section */}
      <section className="py-16 sm:py-20 bg-surface-50 dark:bg-dark-section border-t border-silver-200/70 dark:border-dark-border">
        <RevealSection className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={lang === 'ar' ? 'الأسئلة الشائعة' : 'FAQ'}
            title={
              lang === 'ar' ? 'إجابات على أكثر الأسئلة شيوعًا' : 'Frequently Asked Questions'
            }
          />

          <div className="mt-10">
            <Accordion
              items={content.faqs.map((f) => ({
                question: t(f.question),
                answer: t(f.answer),
              }))}
            />
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/faq"
              className="text-sm font-bold text-navy-900 dark:text-dark-primary hover:underline"
            >
              {lang === 'ar' ? 'عرض صفحة الأسئلة الشائعة الكاملة ←' : 'View Full FAQ Page →'}
            </Link>
          </div>
        </RevealSection>
      </section>

      {/* 8. Final Booking CTA */}
      <section className="py-16 sm:py-20 bg-white dark:bg-dark-bg">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 dark:from-dark-card dark:via-dark-elevated dark:to-dark-card px-6 py-12 sm:px-12 sm:py-16 text-center text-white shadow-xl border border-silver-400/25 dark:border-dark-border">
            <div className="pointer-events-none absolute -top-16 -end-16 w-64 h-64 rounded-full bg-silver-400/10 blur-2xl" />
            <div className="max-w-2xl mx-auto space-y-5 relative z-10">
              <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight">
                {lang === 'ar'
                  ? 'جاهز للاطمئنان على صحة أسنانك؟'
                  : 'Ready for a Healthier, Brighter Smile?'}
              </h2>
              <p className="text-silver-300 dark:text-dark-muted text-base sm:text-lg">
                {lang === 'ar'
                  ? 'احجز موعدك الآن بسهولة واختر الوقت والخدمة المناسبة لك.'
                  : 'Book your appointment online in seconds and choose your preferred time and service.'}
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-white dark:bg-dark-primary text-navy-900 dark:text-dark-text font-extrabold text-sm sm:text-base hover:bg-surface-50 transition-all duration-300 shadow-md hover:-translate-y-0.5"
                >
                  <CalendarCheck className="w-5 h-5" />
                  <span>{lang === 'ar' ? 'احجز موعدك الآن' : 'Book Appointment Now'}</span>
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-white/10 text-white border border-silver-400/35 dark:border-dark-border font-bold text-sm sm:text-base hover:bg-white/20 transition-all duration-300"
                >
                  <span>{lang === 'ar' ? 'تواصل معنا' : 'Contact Us'}</span>
                </Link>
              </div>
            </div>
          </div>
        </RevealSection>
      </section>
    </div>
  );
};
