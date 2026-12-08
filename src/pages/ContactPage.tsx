import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Share2,
} from 'lucide-react';
import { CLINIC_CONFIG } from '../config/clinic';
import { useLanguage } from '../context/LanguageContext';
import { useClinicData } from '../context/ClinicDataContext';
import { SectionHeader } from '../components/SectionHeader';
import { QuickContactBar } from '../components/QuickContactBar';
import { LUXURY_EASE, RevealSection } from '../components/MotionPrimitives';
import { submitContactMessageToSupabase } from '../lib/supabaseSync';

interface ContactFormState {
  name: string;
  phone: string;
  email: string;
  message: string;
}

export const ContactPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { content } = useClinicData();
  const shouldReduce = useReducedMotion();
  const [form, setForm] = useState<ContactFormState>({
    name: '',
    phone: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<ContactFormState>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [socialToast, setSocialToast] = useState<string | null>(null);

  useEffect(() => {
    document.title =
      lang === 'ar'
        ? 'تواصل معنا | عيادة د. محمد باسم'
        : 'Contact Us | Dr. Mohamed Bassem Clinic';
  }, [lang]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const nextErrors: Partial<ContactFormState> = {};

    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = lang === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.';
    }
    const cleanPhone = form.phone.replace(/[\s\-()]/g, '');
    if (!cleanPhone || !/^\+?\d{8,15}$/.test(cleanPhone)) {
      nextErrors.phone =
        lang === 'ar'
          ? 'يرجى إدخال رقم هاتف صحيح (8–15 رقمًا).'
          : 'Please enter a valid phone number (8–15 digits).';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email =
        lang === 'ar' ? 'صيغة البريد الإلكتروني غير صحيحة.' : 'Invalid email address.';
    }
    if (!form.message.trim() || form.message.trim().length < 5) {
      nextErrors.message =
        lang === 'ar'
          ? 'يرجى كتابة رسالتك (5 أحرف على الأقل).'
          : 'Please enter your message (at least 5 characters).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSending(true);
    const res = await submitContactMessageToSupabase({
      senderName: form.name,
      phone: form.phone,
      email: form.email,
      message: form.message,
    });
    setIsSending(false);

    if (!res.ok) {
      setSubmitError(
        lang === 'ar'
          ? `تعذر إرسال وحفظ الرسالة حاليًا (${res.error}). يرجى المحاولة مرة أخرى أو التواصل هاتفيًا.`
          : `Could not save your message (${res.error}). Please try again or contact us by phone.`
      );
      return;
    }

    setSent(true);
  };

  const handleSocialClick = (platform: string) => {
    setSocialToast(
      lang === 'ar'
        ? `رابط ${platform} مهيأ للإضافة عند تفعيل الحسابات الرسمية للعيادة.`
        : `${platform} link placeholder — ready to connect to your official clinic page.`
    );
    setTimeout(() => setSocialToast(null), 4000);
  };

  return (
    <div className="bg-surface-50 dark:bg-dark-bg min-h-[80vh] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          as="h1"
          eyebrow={lang === 'ar' ? 'بيانات التواصل' : 'Get in Touch'}
          title={lang === 'ar' ? 'تواصل مع عيادة د. محمد باسم' : 'Contact Dr. Mohamed Bassem Clinic'}
          subtitle={
            lang === 'ar'
              ? 'بيانات التواصل والعنوان أدناه مؤقتة وقابلة للتعديل، ويمكنك تجربة إرسال رسالة عبر النموذج.'
              : 'Contact details below are editable placeholders. Feel free to test the interactive message form.'
          }
        />

        <RevealSection className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <div className="luxury-card rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-7 space-y-5 shadow-xs">
              <div className="rounded-2xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border p-3.5 flex items-start gap-2.5 text-navy-900 dark:text-dark-text text-xs sm:text-sm">
                <Info className="w-4 h-4 text-steel-600 dark:text-dark-primary shrink-0 mt-0.5" />
                <span>
                  {lang === 'ar'
                    ? 'البيانات التالية مؤقتة وقابلة للتعديل من لوحة التحكم أو ملف الإعدادات.'
                    : 'Placeholder contact info — editable via Admin Dashboard or clinic config.'}
                </span>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-steel-600 dark:text-dark-primary" />
                </div>
                <div>
                  <div className="text-xs font-bold text-steel-600 dark:text-dark-muted">
                    {lang === 'ar' ? 'رقم الهاتف' : 'Phone'}
                  </div>
                  <div dir="ltr" className="font-bold text-navy-900 dark:text-dark-text mt-0.5">
                    {content.contactPhone}
                  </div>
                  <div className="text-xs text-silver-500">
                    {t(CLINIC_CONFIG.contact.phonePlaceholderNote)}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-steel-600 dark:text-dark-primary" />
                </div>
                <div>
                  <div className="text-xs font-bold text-steel-600 dark:text-dark-muted">
                    {lang === 'ar' ? 'عنوان العيادة' : 'Clinic Address'}
                  </div>
                  <div className="font-semibold text-navy-900 dark:text-dark-text mt-0.5 text-sm">
                    {t(content.contactAddress)}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-steel-600 dark:text-dark-primary" />
                </div>
                <div>
                  <div className="text-xs font-bold text-steel-600 dark:text-dark-muted">
                    {lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                  </div>
                  <div className="font-semibold text-navy-900 dark:text-dark-text mt-0.5 text-sm break-all">
                    {content.contactEmail}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-steel-600 dark:text-dark-primary" />
                </div>
                <div>
                  <div className="text-xs font-bold text-steel-600 dark:text-dark-muted">
                    {lang === 'ar' ? 'مواعيد العمل' : 'Working Hours'}
                  </div>
                  <div className="font-semibold text-navy-900 dark:text-dark-text mt-0.5 text-sm">
                    {t(content.workingHoursText)}
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <QuickContactBar />
              </div>

              <div className="pt-4 border-t border-silver-200 dark:border-dark-border">
                <div className="text-xs font-bold text-steel-600 dark:text-dark-muted mb-3 flex items-center gap-1.5">
                  <Share2 className="w-3.5 h-3.5" />
                  {lang === 'ar' ? 'التواصل الاجتماعي' : 'Social Media'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {['Facebook', 'Instagram', 'WhatsApp'].map((platform) => (
                    <button
                      key={platform}
                      type="button"
                      onClick={() => handleSocialClick(platform)}
                      className="px-3.5 py-2 rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border hover:bg-navy-900 dark:hover:bg-dark-primary hover:text-white dark:hover:text-dark-bg text-navy-900 dark:text-dark-text text-xs font-bold transition-all duration-200 cursor-pointer"
                    >
                      {platform}
                    </button>
                  ))}
                </div>
                {socialToast && (
                  <p className="mt-2.5 text-xs text-navy-900 dark:text-dark-text font-medium bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border rounded-lg px-3 py-2">
                    {socialToast}
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-4 shadow-xs">
              <div className="rounded-2xl bg-gradient-to-br from-surface-50 to-silver-200/40 dark:from-dark-elevated dark:to-dark-bg border border-dashed border-silver-400 dark:border-dark-border h-52 flex flex-col items-center justify-center text-center p-6">
                <MapPin className="w-8 h-8 text-steel-600 dark:text-dark-primary mb-2" />
                <div className="font-bold text-navy-900 dark:text-dark-text text-sm">
                  {lang === 'ar' ? 'موقع الخريطة التفاعلية (Google Maps)' : 'Interactive Map Container'}
                </div>
                <p className="mt-1 text-xs text-steel-600 dark:text-dark-muted max-w-xs">
                  {lang === 'ar'
                    ? 'مساحة مخصصة لإضافة خريطة الموقع الجغرافي للعيادة فور تحديد العنوان الفعلي.'
                    : 'Dedicated space to embed your clinic’s Google Map once the exact address is set.'}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-10 shadow-xs">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-2xl bg-navy-900 dark:bg-dark-primary text-silver-200 dark:text-dark-text flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-navy-900 dark:text-dark-text">
                    {lang === 'ar' ? 'أرسل لنا رسالة' : 'Send Us a Message'}
                  </h2>
                  <p className="text-xs sm:text-sm text-steel-600 dark:text-dark-muted">
                    {lang === 'ar'
                      ? 'نموذج تواصل تفاعلي (تجريبي للواجهة الأمامية)'
                      : 'Interactive contact form (frontend demo)'}
                  </p>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {sent ? (
                  <motion.div
                    key="contact-success"
                    initial={shouldReduce ? false : { opacity: 0, scale: 0.97, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={shouldReduce ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.35, ease: LUXURY_EASE }}
                    className="rounded-2xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border p-6 space-y-4"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-6 h-6 text-navy-900 dark:text-dark-primary shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-extrabold text-navy-900 dark:text-dark-text text-lg">
                          {lang === 'ar'
                            ? 'تم استلام وحفظ رسالتك بنجاح!'
                            : 'Your Message Has Been Sent & Saved!'}
                        </h3>
                        <p className="mt-1 text-sm text-steel-600 dark:text-dark-muted">
                          {lang === 'ar'
                            ? 'شكرًا لتواصلك مع عيادة د. محمد باسم. تم تسجيل رسالتك في النظام وسيقوم فريق العيادة بالرد عليك في أقرب وقت.'
                            : 'Thank you for contacting Dr. Mohamed Bassem Clinic. Your message is saved and our team will respond shortly.'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSent(false);
                        setForm({ name: '', phone: '', email: '', message: '' });
                      }}
                      className="px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-sm font-bold hover:bg-steel-600 transition-colors cursor-pointer"
                    >
                      {lang === 'ar' ? 'إرسال رسالة أخرى' : 'Send Another Message'}
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form"
                    initial={shouldReduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={shouldReduce ? undefined : { opacity: 0 }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3.5 flex items-center gap-2.5 text-rose-800 dark:text-rose-200 text-sm font-semibold"
                      >
                        <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    {Object.keys(errors).length > 0 && (
                      <div
                        role="alert"
                        className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3.5 flex items-center gap-2.5 text-rose-800 dark:text-rose-200 text-sm font-semibold"
                      >
                        <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                        <span>
                          {lang === 'ar'
                            ? 'يرجى تصحيح الحقول المطلوبة أدناه.'
                            : 'Please fix the highlighted fields below.'}
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="c-name" className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                          {lang === 'ar' ? 'الاسم *' : 'Name *'}
                        </label>
                        <input
                          id="c-name"
                          type="text"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                          className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm transition-colors focus:outline-none focus:ring-2 ${
                            errors.name
                              ? 'border-rose-400 focus:ring-rose-200'
                              : 'border-silver-300 dark:border-dark-border focus:border-navy-900 dark:focus:border-dark-primary focus:ring-navy-900/15'
                          }`}
                        />
                        {errors.name && (
                          <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 font-medium">{errors.name}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="c-phone" className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                          {lang === 'ar' ? 'رقم الهاتف *' : 'Phone *'}
                        </label>
                        <input
                          id="c-phone"
                          type="tel"
                          dir="ltr"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="+20 100 000 0000"
                          className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm transition-colors focus:outline-none focus:ring-2 ${
                            errors.phone
                              ? 'border-rose-400 focus:ring-rose-200'
                              : 'border-silver-300 dark:border-dark-border focus:border-navy-900 dark:focus:border-dark-primary focus:ring-navy-900/15'
                          }`}
                        />
                        {errors.phone && (
                          <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 font-medium">{errors.phone}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="c-email" className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                        {lang === 'ar' ? 'البريد الإلكتروني (اختياري)' : 'Email (Optional)'}
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        dir="ltr"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="name@example.com"
                        className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm transition-colors focus:outline-none focus:ring-2 ${
                          errors.email
                            ? 'border-rose-400 focus:ring-rose-200'
                            : 'border-silver-300 dark:border-dark-border focus:border-navy-900 dark:focus:border-dark-primary focus:ring-navy-900/15'
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 font-medium">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="c-msg" className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                        {lang === 'ar' ? 'الرسالة *' : 'Message *'}
                      </label>
                      <textarea
                        id="c-msg"
                        rows={4}
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        placeholder={
                          lang === 'ar'
                            ? 'اكتب استفسارك هنا...'
                            : 'Write your inquiry here...'
                        }
                        className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm transition-colors focus:outline-none focus:ring-2 ${
                          errors.message
                            ? 'border-rose-400 focus:ring-rose-200'
                            : 'border-silver-300 dark:border-dark-border focus:border-navy-900 dark:focus:border-dark-primary focus:ring-navy-900/15'
                        }`}
                      />
                      {errors.message && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 font-medium">{errors.message}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isSending}
                      className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-extrabold text-sm hover:bg-steel-600 dark:hover:bg-dark-silver transition-all duration-300 shadow-md cursor-pointer disabled:opacity-75"
                    >
                      {isSending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      <span>{lang === 'ar' ? 'إرسال الرسالة' : 'Send Message'}</span>
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </RevealSection>
      </div>
    </div>
  );
};
