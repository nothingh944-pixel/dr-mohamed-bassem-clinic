import React, { useEffect, useState } from 'react';
import { Edit3, Eye, EyeOff, Image as ImageIcon, Plus, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicData } from '../../context/ClinicDataContext';
import {
  inferServiceCategory,
  SERVICE_CATEGORIES,
  ServiceCategory,
} from '../../data/services';
import { getServiceDefaultHeroImage } from '../../lib/serviceMedia';
import { uploadClinicImageToSupabase } from '../../lib/supabaseSync';
import { compressImageToDataUrl } from '../../lib/imageUtils';
import { ManagedService } from '../../types/clinic';

export const AdminServicesPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { adminUser } = useAuth();
  const { services, addService, updateService, deleteService } = useClinicData();

  const [editing, setEditing] = useState<ManagedService | null>(null);
  const [creating, setCreating] = useState(false);

  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('therapeutic');
  const [descAr, setDescAr] = useState('');
  const [descEn, setDescEn] = useState('');
  const [fullDescAr, setFullDescAr] = useState('');
  const [priceAr, setPriceAr] = useState('');
  const [durationAr, setDurationAr] = useState('');
  const [sessionsAr, setSessionsAr] = useState('');
  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [extraImgInput, setExtraImgInput] = useState('');

  const actor = adminUser ? { name: t(adminUser.name), role: adminUser.role } : undefined;

  useEffect(() => {
    document.title = lang === 'ar' ? 'إدارة الخدمات | الإدارة' : 'Services | Admin';
  }, [lang]);

  const openEdit = (s: ManagedService) => {
    setCreating(false);
    setEditing(s);
    setTitleAr(s.title.ar);
    setTitleEn(s.title.en);
    setCategory(s.category ?? inferServiceCategory(s.slug));
    setDescAr(s.shortDesc.ar);
    setDescEn(s.shortDesc.en);
    setFullDescAr(s.fullDesc.ar);
    setPriceAr(s.price.ar);
    setDurationAr(s.duration.ar);
    setSessionsAr(s.sessionsCount?.ar ?? '');
    setHeroImageUrl(s.heroImageUrl ?? '');
    setGalleryImages(s.galleryImages ?? []);
    setExtraImgInput('');
  };

  const openCreate = () => {
    setEditing(null);
    setCreating(true);
    setTitleAr('');
    setTitleEn('');
    setCategory('therapeutic');
    setDescAr('');
    setDescEn('');
    setFullDescAr('');
    setPriceAr('يُحدد بعد الكشف');
    setDurationAr('45 دقيقة');
    setSessionsAr('1 – 2 جلسة');
    setHeroImageUrl('');
    setGalleryImages([]);
    setExtraImgInput('');
  };

  const handleHeroUpload = async (file?: File | null) => {
    if (!file) return;
    const url =
      (await uploadClinicImageToSupabase(file, 'gallery')) ??
      (await compressImageToDataUrl(file, 1000));
    setHeroImageUrl(url);
  };

  const handleExtraUpload = async (file?: File | null) => {
    if (!file) return;
    const url =
      (await uploadClinicImageToSupabase(file, 'gallery')) ??
      (await compressImageToDataUrl(file, 900));
    setGalleryImages((prev) => [...prev, url]);
  };

  const handleAddExtraUrl = () => {
    const clean = extraImgInput.trim();
    if (!clean) return;
    setGalleryImages((prev) => [...prev, clean]);
    setExtraImgInput('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleAr.trim()) return;
    const finalPrice = priceAr.trim() || 'يُحدد بعد الكشف';
    const finalSessions = sessionsAr.trim();

    if (editing) {
      updateService(
        editing.slug,
        {
          category,
          title: { ar: titleAr, en: titleEn || titleAr },
          shortDesc: { ar: descAr, en: descEn || descAr },
          fullDesc: { ar: fullDescAr || descAr, en: editing.fullDesc.en || descEn || descAr },
          price: {
            ar: finalPrice,
            en: finalPrice === 'يُحدد بعد الكشف' ? 'Determined upon consultation' : finalPrice,
          },
          duration: { ar: durationAr, en: durationAr },
          sessionsCount: finalSessions ? { ar: finalSessions, en: finalSessions } : undefined,
          heroImageUrl: heroImageUrl.trim() || undefined,
          galleryImages,
        },
        actor
      );
      setEditing(null);
    } else if (creating) {
      const slug = `service-${Date.now()}`;
      addService(
        {
          slug,
          category,
          icon: 'sparkles',
          accentGradient: 'from-navy-900 to-steel-600',
          title: { ar: titleAr, en: titleEn || titleAr },
          shortDesc: { ar: descAr, en: descEn || descAr },
          fullDesc: { ar: fullDescAr || descAr, en: descEn || descAr },
          duration: { ar: durationAr, en: durationAr },
          sessionsCount: finalSessions ? { ar: finalSessions, en: finalSessions } : undefined,
          heroImageUrl: heroImageUrl.trim() || undefined,
          galleryImages,
          price: {
            ar: finalPrice,
            en: finalPrice === 'يُحدد بعد الكشف' ? 'Determined upon consultation' : finalPrice,
          },
          visible: true,
          featured: true,
          benefits: [{ ar: 'رعاية دقيقة ومعقمة بأحدث الأجهزة.', en: 'Sterile precision care.' }],
          steps: [
            {
              title: { ar: 'الفحص والتشخيص', en: 'Exam & Diagnosis' },
              description: { ar: 'تقييم شامل قبل العلاج.', en: 'Comprehensive evaluation.' },
            },
          ],
          faqs: [],
        },
        actor
      );
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text">
            {lang === 'ar' ? 'إدارة الخدمات الطبية' : 'Services Management'}
          </h1>
          <p className="text-xs text-steel-600 dark:text-dark-muted mt-0.5">
            {lang === 'ar'
              ? 'تعديل التصنيف، الأسعار، المدة، والصور الخاصة بصفحة تفاصيل كل خدمة.'
              : 'Manage service categories, pricing, duration, and detail page images.'}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة خدمة' : 'Add Service'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((s) => {
          const cat = s.category ?? inferServiceCategory(s.slug);
          const catLabel = SERVICE_CATEGORIES.find((c) => c.id === cat)?.label;
          return (
            <div
              key={s.slug}
              className={`rounded-2xl bg-white dark:bg-dark-card border p-5 space-y-3 ${
                s.visible
                  ? 'border-silver-300/70 dark:border-dark-border'
                  : 'border-dashed border-amber-400 opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-navy-900 dark:text-dark-text">{t(s.title)}</h3>
                  {catLabel && (
                    <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-navy-900/5 dark:bg-dark-primary/20 text-navy-900 dark:text-dark-silver">
                      {t(catLabel)}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-surface-50 dark:bg-dark-elevated text-steel-600 dark:text-dark-muted">
                  {s.visible ? (lang === 'ar' ? 'ظاهرة' : 'Visible') : lang === 'ar' ? 'مخفية' : 'Hidden'}
                </span>
              </div>
              <p className="text-xs text-steel-600 dark:text-dark-muted line-clamp-2">
                {t(s.shortDesc)}
              </p>
              <div className="text-xs font-bold text-navy-900 dark:text-dark-primary">
                {t(s.price)} • {t(s.duration)}
                {s.sessionsCount && t(s.sessionsCount) ? ` • ${t(s.sessionsCount)}` : ''}
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-silver-200 dark:border-dark-border">
                <button
                  type="button"
                  onClick={() => openEdit(s)}
                  className="p-2 rounded-lg bg-surface-50 dark:bg-dark-elevated text-navy-900 dark:text-dark-text hover:bg-silver-200 cursor-pointer"
                  title={lang === 'ar' ? 'تعديل' : 'Edit'}
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => updateService(s.slug, { visible: !s.visible }, actor)}
                  className="p-2 rounded-lg bg-surface-50 dark:bg-dark-elevated text-steel-600 dark:text-dark-primary hover:bg-silver-200 cursor-pointer"
                  title={s.visible ? (lang === 'ar' ? 'إخفاء' : 'Hide') : lang === 'ar' ? 'إظهار' : 'Show'}
                >
                  {s.visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => deleteService(s.slug, actor)}
                  className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 cursor-pointer"
                  title={lang === 'ar' ? 'حذف' : 'Delete'}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {(editing || creating) && (
        <div className="fixed inset-0 z-50 bg-navy-950/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-6 space-y-3.5 shadow-2xl"
          >
            <h3 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
              {editing
                ? lang === 'ar'
                  ? 'تعديل الخدمة وصورها'
                  : 'Edit Service & Photos'
                : lang === 'ar'
                  ? 'إضافة خدمة جديدة'
                  : 'Add Service'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                placeholder={lang === 'ar' ? 'اسم الخدمة (عربي)' : 'Service Title (AR)'}
                className="w-full px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
              />
              <input
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="Service Title (EN)"
                className="w-full px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1">
                {lang === 'ar' ? 'التصنيف' : 'Category'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                className="w-full px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
              >
                {SERVICE_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>
                    {t(c.label)}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              rows={2}
              value={descAr}
              onChange={(e) => setDescAr(e.target.value)}
              placeholder={lang === 'ar' ? 'وصف مختصر للكارت (عربي)' : 'Short Description (AR)'}
              className="w-full px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
            <textarea
              rows={3}
              value={fullDescAr}
              onChange={(e) => setFullDescAr(e.target.value)}
              placeholder={lang === 'ar' ? 'الوصف الكامل لصفحة التفاصيل (عربي)' : 'Full Description (AR)'}
              className="w-full px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={priceAr}
                onChange={(e) => setPriceAr(e.target.value)}
                placeholder={lang === 'ar' ? 'السعر أو يُحدد بعد الكشف' : 'Price'}
                className="w-full px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-xs text-navy-900 dark:text-dark-text"
              />
              <input
                type="text"
                value={durationAr}
                onChange={(e) => setDurationAr(e.target.value)}
                placeholder={lang === 'ar' ? 'مدة الجلسة' : 'Duration'}
                className="w-full px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-xs text-navy-900 dark:text-dark-text"
              />
              <input
                type="text"
                value={sessionsAr}
                onChange={(e) => setSessionsAr(e.target.value)}
                placeholder={lang === 'ar' ? 'عدد الجلسات (مثال: 1-2 جلسة)' : 'Sessions count'}
                className="w-full px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-xs text-navy-900 dark:text-dark-text"
              />
            </div>

            {/* Detail Page Hero Image */}
            <div className="rounded-2xl bg-surface-50 dark:bg-dark-elevated border border-silver-200 dark:border-dark-border p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-navy-900 dark:text-dark-text flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-steel-600 dark:text-dark-primary" />
                  <span>{lang === 'ar' ? 'الصورة الرئيسية لصفحة التفاصيل' : 'Detail Page Hero Image'}</span>
                </span>
                {heroImageUrl && (
                  <button
                    type="button"
                    onClick={() => setHeroImageUrl('')}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{lang === 'ar' ? 'استعادة الافتراضي' : 'Reset'}</span>
                  </button>
                )}
              </div>
              <div className="h-28 rounded-xl overflow-hidden bg-navy-950">
                <img
                  src={heroImageUrl || getServiceDefaultHeroImage(editing?.slug ?? '', category)}
                  alt="Hero preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="url"
                  dir="ltr"
                  value={heroImageUrl}
                  onChange={(e) => setHeroImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-card text-xs text-navy-900 dark:text-dark-text"
                />
                <label className="px-3 py-1.5 rounded-lg bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer inline-flex items-center gap-1 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'رفع' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void handleHeroUpload(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Additional Illustrative Images */}
            <div className="rounded-2xl bg-surface-50 dark:bg-dark-elevated border border-silver-200 dark:border-dark-border p-3.5 space-y-2.5">
              <span className="text-xs font-extrabold text-navy-900 dark:text-dark-text block">
                {lang === 'ar' ? 'صور توضيحية إضافية داخل صفحة التفاصيل' : 'Additional Detail Photos'}
              </span>
              {galleryImages.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {galleryImages.map((img, idx) => (
                    <div key={idx} className="relative h-16 rounded-lg overflow-hidden bg-navy-950">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute top-1 end-1 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                        title={lang === 'ar' ? 'حذف' : 'Remove'}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-1.5">
                <input
                  type="url"
                  dir="ltr"
                  value={extraImgInput}
                  onChange={(e) => setExtraImgInput(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-card text-xs text-navy-900 dark:text-dark-text"
                />
                <button
                  type="button"
                  onClick={handleAddExtraUrl}
                  className="px-2.5 py-1.5 rounded-lg border border-silver-300 dark:border-dark-border text-xs font-bold cursor-pointer"
                >
                  {lang === 'ar' ? 'إضافة' : 'Add'}
                </button>
                <label className="px-2.5 py-1.5 rounded-lg bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer inline-flex items-center gap-1 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'رفع' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void handleExtraUpload(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setCreating(false);
                }}
                className="px-4 py-2 rounded-xl border border-silver-300 dark:border-dark-border text-xs font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'حفظ' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
