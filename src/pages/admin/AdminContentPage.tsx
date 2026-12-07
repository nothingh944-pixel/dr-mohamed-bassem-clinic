import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicData } from '../../context/ClinicDataContext';

export const AdminContentPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { adminUser } = useAuth();
  const { content, updateContent } = useClinicData();

  const [bioAr, setBioAr] = useState(content.doctorBio.ar);
  const [philAr, setPhilAr] = useState(content.doctorPhilosophy.ar);
  const [phone, setPhone] = useState(content.contactPhone);
  const [email, setEmail] = useState(content.contactEmail);
  const [addrAr, setAddrAr] = useState(content.contactAddress.ar);
  const [hoursAr, setHoursAr] = useState(content.workingHoursText.ar);
  const [saved, setSaved] = useState(false);

  const actor = adminUser ? { name: t(adminUser.name), role: adminUser.role } : undefined;

  useEffect(() => {
    document.title = lang === 'ar' ? 'إدارة محتوى الموقع | الإدارة' : 'Site Content | Admin';
  }, [lang]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateContent(
      {
        doctorBio: { ...content.doctorBio, ar: bioAr },
        doctorPhilosophy: { ...content.doctorPhilosophy, ar: philAr },
        contactPhone: phone,
        contactEmail: email,
        contactAddress: { ...content.contactAddress, ar: addrAr },
        workingHoursText: { ...content.workingHoursText, ar: hoursAr },
      },
      actor
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text">
        {lang === 'ar' ? 'إدارة محتوى الموقع' : 'Website Content Management'}
      </h1>

      {saved && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5 flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {lang === 'ar'
              ? 'تم حفظ تعديلات المحتوى وتطبيقها على صفحات الموقع.'
              : 'Content changes saved and applied to public pages.'}
          </span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-8 space-y-5"
      >
        <div>
          <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1.5">
            {lang === 'ar' ? 'النبذة التعريفية للدكتور (عربي)' : 'Doctor Bio (AR)'}
          </label>
          <textarea
            rows={3}
            value={bioAr}
            onChange={(e) => setBioAr(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1.5">
            {lang === 'ar' ? 'فلسفة الطبيب (عربي)' : 'Doctor Philosophy (AR)'}
          </label>
          <textarea
            rows={3}
            value={philAr}
            onChange={(e) => setPhilAr(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1.5">
              {lang === 'ar' ? 'رقم هاتف العيادة' : 'Contact Phone'}
            </label>
            <input
              type="text"
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1.5">
              {lang === 'ar' ? 'البريد الإلكتروني' : 'Contact Email'}
            </label>
            <input
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1.5">
            {lang === 'ar' ? 'عنوان العيادة' : 'Clinic Address'}
          </label>
          <input
            type="text"
            value={addrAr}
            onChange={(e) => setAddrAr(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1.5">
            {lang === 'ar' ? 'نص مواعيد العمل' : 'Working Hours Text'}
          </label>
          <input
            type="text"
            value={hoursAr}
            onChange={(e) => setHoursAr(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
          />
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-steel-600 dark:text-dark-muted">
            {lang === 'ar'
              ? `معرض الصور: ${content.gallery.length} • التقييمات: ${content.testimonials.length} • الأسئلة: ${content.faqs.length}`
              : `Gallery: ${content.gallery.length} • Testimonials: ${content.testimonials.length} • FAQs: ${content.faqs.length}`}
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold text-sm hover:bg-steel-600 transition-colors cursor-pointer"
          >
            {lang === 'ar' ? 'حفظ التعديلات' : 'Save Content'}
          </button>
        </div>
      </form>
    </div>
  );
};
