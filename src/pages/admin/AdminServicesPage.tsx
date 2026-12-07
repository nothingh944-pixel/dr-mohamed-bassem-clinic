import React, { useEffect, useState } from 'react';
import { Edit3, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicData } from '../../context/ClinicDataContext';
import { ManagedService } from '../../types/clinic';

export const AdminServicesPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { adminUser } = useAuth();
  const { services, addService, updateService, deleteService } = useClinicData();

  const [editing, setEditing] = useState<ManagedService | null>(null);
  const [creating, setCreating] = useState(false);

  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [descAr, setDescAr] = useState('');
  const [descEn, setDescEn] = useState('');
  const [priceAr, setPriceAr] = useState('');
  const [durationAr, setDurationAr] = useState('');

  const actor = adminUser ? { name: t(adminUser.name), role: adminUser.role } : undefined;

  useEffect(() => {
    document.title = lang === 'ar' ? 'إدارة الخدمات | الإدارة' : 'Services | Admin';
  }, [lang]);

  const openEdit = (s: ManagedService) => {
    setCreating(false);
    setEditing(s);
    setTitleAr(s.title.ar);
    setTitleEn(s.title.en);
    setDescAr(s.shortDesc.ar);
    setDescEn(s.shortDesc.en);
    setPriceAr(s.price.ar);
    setDurationAr(s.duration.ar);
  };

  const openCreate = () => {
    setEditing(null);
    setCreating(true);
    setTitleAr('');
    setTitleEn('');
    setDescAr('');
    setDescEn('');
    setPriceAr('سعر تجريبي (600 ج.م)');
    setDurationAr('45 دقيقة');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleAr.trim()) return;
    if (editing) {
      updateService(
        editing.slug,
        {
          title: { ar: titleAr, en: titleEn || titleAr },
          shortDesc: { ar: descAr, en: descEn || descAr },
          price: { ar: priceAr, en: priceAr },
          duration: { ar: durationAr, en: durationAr },
        },
        actor
      );
      setEditing(null);
    } else if (creating) {
      const slug = `service-${Date.now()}`;
      addService(
        {
          slug,
          icon: 'sparkles',
          accentGradient: 'from-navy-900 to-steel-600',
          title: { ar: titleAr, en: titleEn || titleAr },
          shortDesc: { ar: descAr, en: descEn || descAr },
          fullDesc: { ar: descAr, en: descEn || descAr },
          duration: { ar: durationAr, en: durationAr },
          price: { ar: priceAr, en: priceAr },
          visible: true,
          featured: true,
          benefits: [{ ar: 'رعاية دقيقة ومعقمة.', en: 'Sterile precision care.' }],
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
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text">
          {lang === 'ar' ? 'إدارة الخدمات الطبية' : 'Services Management'}
        </h1>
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
        {services.map((s) => (
          <div
            key={s.slug}
            className={`rounded-2xl bg-white dark:bg-dark-card border p-5 space-y-3 ${
              s.visible
                ? 'border-silver-300/70 dark:border-dark-border'
                : 'border-dashed border-amber-400 opacity-75'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-navy-900 dark:text-dark-text">{t(s.title)}</h3>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-surface-50 dark:bg-dark-elevated text-steel-600 dark:text-dark-muted">
                {s.visible ? (lang === 'ar' ? 'ظاهرة' : 'Visible') : lang === 'ar' ? 'مخفية' : 'Hidden'}
              </span>
            </div>
            <p className="text-xs text-steel-600 dark:text-dark-muted line-clamp-2">
              {t(s.shortDesc)}
            </p>
            <div className="text-xs font-bold text-navy-900 dark:text-dark-primary">
              {t(s.price)} • {t(s.duration)}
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
        ))}
      </div>

      {(editing || creating) && (
        <div className="fixed inset-0 z-50 bg-navy-950/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-6 space-y-3.5"
          >
            <h3 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
              {editing
                ? lang === 'ar'
                  ? 'تعديل الخدمة'
                  : 'Edit Service'
                : lang === 'ar'
                  ? 'إضافة خدمة جديدة'
                  : 'Add Service'}
            </h3>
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
            <textarea
              rows={2}
              value={descAr}
              onChange={(e) => setDescAr(e.target.value)}
              placeholder={lang === 'ar' ? 'وصف مختصر (عربي)' : 'Short Description (AR)'}
              className="w-full px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
            <input
              type="text"
              value={priceAr}
              onChange={(e) => setPriceAr(e.target.value)}
              placeholder={lang === 'ar' ? 'السعر التقديري' : 'Price'}
              className="w-full px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
            <input
              type="text"
              value={durationAr}
              onChange={(e) => setDurationAr(e.target.value)}
              placeholder={lang === 'ar' ? 'المدة التقديرية' : 'Duration'}
              className="w-full px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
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
