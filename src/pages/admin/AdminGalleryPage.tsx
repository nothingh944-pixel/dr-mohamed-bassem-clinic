import React, { useEffect, useState } from 'react';
import { Edit3, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicData } from '../../context/ClinicDataContext';
import {
  GALLERY_CATEGORIES,
  GALLERY_IMAGE_PRESETS,
  GalleryCategory,
  GalleryItem,
} from '../../data/gallery';

export const AdminGalleryPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { adminUser } = useAuth();
  const { content, addGalleryItem, updateGalleryItem, deleteGalleryItem } = useClinicData();

  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [creating, setCreating] = useState(false);

  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [category, setCategory] = useState<Exclude<GalleryCategory, 'all'>>('whitening');
  const [treatmentAr, setTreatmentAr] = useState('');
  const [durationAr, setDurationAr] = useState('');
  const [descAr, setDescAr] = useState('');
  const [imageUrl, setImageUrl] = useState(GALLERY_IMAGE_PRESETS[0].url);
  const [isBeforeAfter, setIsBeforeAfter] = useState(true);

  const actor = adminUser ? { name: t(adminUser.name), role: adminUser.role } : undefined;

  useEffect(() => {
    document.title = lang === 'ar' ? 'إدارة معرض الحالات | الإدارة' : 'Gallery | Admin';
  }, [lang]);

  const openCreate = () => {
    setEditing(null);
    setCreating(true);
    setTitleAr('');
    setTitleEn('');
    setCategory('whitening');
    setTreatmentAr('تبييض الأسنان بالعيادة');
    setDurationAr('45 دقيقة');
    setDescAr('');
    setImageUrl(GALLERY_IMAGE_PRESETS[0].url);
    setIsBeforeAfter(true);
  };

  const openEdit = (item: GalleryItem) => {
    setCreating(false);
    setEditing(item);
    setTitleAr(item.title.ar);
    setTitleEn(item.title.en);
    setCategory(item.category);
    setTreatmentAr(item.treatmentType.ar);
    setDurationAr(item.duration.ar);
    setDescAr(item.description.ar);
    setImageUrl(item.imageUrl);
    setIsBeforeAfter(Boolean(item.isBeforeAfter));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleAr.trim()) return;
    const catLabel = GALLERY_CATEGORIES.find((c) => c.id === category)?.label ?? {
      ar: category,
      en: category,
    };

    if (editing) {
      updateGalleryItem(
        editing.id,
        {
          category,
          title: { ar: titleAr, en: titleEn || titleAr },
          description: { ar: descAr, en: descAr },
          treatmentType: { ar: treatmentAr, en: treatmentAr },
          duration: { ar: durationAr, en: durationAr },
          badge: { ar: `${catLabel.ar} • توضيحي`, en: `${catLabel.en} • Sample` },
          imageUrl,
          beforeImageUrl: isBeforeAfter ? imageUrl : undefined,
          isBeforeAfter,
        },
        actor
      );
      setEditing(null);
    } else if (creating) {
      addGalleryItem(
        {
          id: `case-${Date.now()}`,
          category,
          title: { ar: titleAr, en: titleEn || titleAr },
          description: { ar: descAr, en: descAr },
          treatmentType: { ar: treatmentAr, en: treatmentAr },
          duration: { ar: durationAr, en: durationAr },
          badge: { ar: `${catLabel.ar} • توضيحي`, en: `${catLabel.en} • Sample` },
          imageUrl,
          beforeImageUrl: isBeforeAfter ? imageUrl : undefined,
          isBeforeAfter,
          visible: true,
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
            {lang === 'ar' ? 'إدارة معرض الحالات' : 'Cases Gallery Management'}
          </h1>
          <p className="text-xs text-steel-600 dark:text-dark-muted mt-0.5">
            {lang === 'ar'
              ? 'إضافة وتعديل وإخفاء وحذف حالات المعرض (نماذج توضيحية فقط).'
              : 'Add, edit, hide, or delete illustrative gallery cases.'}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة حالة جديدة' : 'Add Case'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {content.gallery.map((item) => (
          <div
            key={item.id}
            className={`rounded-2xl bg-white dark:bg-dark-card border overflow-hidden flex flex-col justify-between ${
              item.visible !== false
                ? 'border-silver-300/70 dark:border-dark-border'
                : 'border-dashed border-amber-400 opacity-75'
            }`}
          >
            <div>
              <div className="h-40 overflow-hidden bg-navy-950 relative">
                <img
                  src={item.imageUrl}
                  alt={t(item.title)}
                  className="w-full h-full object-cover object-center"
                />
                <span className="absolute top-2.5 end-2.5 px-2.5 py-0.5 rounded-full bg-navy-900/85 text-white text-[10px] font-bold">
                  {item.visible !== false
                    ? lang === 'ar'
                      ? 'ظاهرة'
                      : 'Visible'
                    : lang === 'ar'
                      ? 'مخفية'
                      : 'Hidden'}
                </span>
              </div>
              <div className="p-4 space-y-1.5">
                <h3 className="font-bold text-navy-900 dark:text-dark-text text-sm line-clamp-1">
                  {t(item.title)}
                </h3>
                <p className="text-xs text-steel-600 dark:text-dark-muted line-clamp-2">
                  {t(item.description)}
                </p>
                <div className="text-[11px] font-semibold text-navy-900 dark:text-dark-silver pt-1">
                  {t(item.treatmentType)} • {t(item.duration)}
                </div>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-silver-200 dark:border-dark-border flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="p-2 rounded-lg bg-surface-50 dark:bg-dark-elevated text-navy-900 dark:text-dark-text hover:bg-silver-200 cursor-pointer"
                title={lang === 'ar' ? 'تعديل' : 'Edit'}
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateGalleryItem(item.id, { visible: item.visible === false }, actor)
                }
                className="p-2 rounded-lg bg-surface-50 dark:bg-dark-elevated text-steel-600 dark:text-dark-silver hover:bg-silver-200 cursor-pointer"
                title={item.visible !== false ? (lang === 'ar' ? 'إخفاء' : 'Hide') : lang === 'ar' ? 'إظهار' : 'Show'}
              >
                {item.visible !== false ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => deleteGalleryItem(item.id, actor)}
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
        <div className="fixed inset-0 z-50 bg-navy-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-6 space-y-3.5 my-auto"
          >
            <h3 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
              {editing
                ? lang === 'ar'
                  ? 'تعديل الحالة'
                  : 'Edit Case'
                : lang === 'ar'
                  ? 'إضافة حالة توضيحية جديدة'
                  : 'Add New Illustrative Case'}
            </h3>

            <input
              type="text"
              required
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              placeholder={lang === 'ar' ? 'عنوان الحالة (عربي)' : 'Case Title (AR)'}
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
            <input
              type="text"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder="Case Title (EN)"
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Exclude<GalleryCategory, 'all'>)}
                className="px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
              >
                {GALLERY_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>{t(c.label)}</option>
                ))}
              </select>

              <select
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
              >
                {GALLERY_IMAGE_PRESETS.map((p) => (
                  <option key={p.id} value={p.url}>{t(p.label)}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={treatmentAr}
                onChange={(e) => setTreatmentAr(e.target.value)}
                placeholder={lang === 'ar' ? 'نوع العلاج' : 'Treatment Type'}
                className="px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
              />
              <input
                type="text"
                value={durationAr}
                onChange={(e) => setDurationAr(e.target.value)}
                placeholder={lang === 'ar' ? 'مدة العلاج' : 'Duration'}
                className="px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
              />
            </div>

            <textarea
              rows={3}
              value={descAr}
              onChange={(e) => setDescAr(e.target.value)}
              placeholder={lang === 'ar' ? 'وصف الحالة...' : 'Case description...'}
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />

            <label className="flex items-center gap-2 text-xs font-bold text-navy-900 dark:text-dark-text cursor-pointer">
              <input
                type="checkbox"
                checked={isBeforeAfter}
                onChange={(e) => setIsBeforeAfter(e.target.checked)}
                className="w-4 h-4"
              />
              <span>
                {lang === 'ar'
                  ? 'تفعيل مقارنة Before & After التفاعلية (Slider)'
                  : 'Enable interactive Before & After Slider'}
              </span>
            </label>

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
