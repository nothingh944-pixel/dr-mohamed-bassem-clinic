import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, ExternalLink, Eye, EyeOff, Plus, Trash2, Upload } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicData } from '../../context/ClinicDataContext';
import {
  GALLERY_CATEGORIES,
  GALLERY_IMAGE_PRESETS,
  GalleryCategory,
  GalleryItem,
  GalleryStatus,
} from '../../data/gallery';

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 800;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height / width) * maxDim);
            width = maxDim;
          } else {
            width = Math.round((width / height) * maxDim);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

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
  const [beforeImageUrl, setBeforeImageUrl] = useState(GALLERY_IMAGE_PRESETS[0].url);
  const [afterImageUrl, setAfterImageUrl] = useState(GALLERY_IMAGE_PRESETS[0].url);
  const [isBeforeAfter, setIsBeforeAfter] = useState(true);
  const [status, setStatus] = useState<GalleryStatus>('published');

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
    setBeforeImageUrl(GALLERY_IMAGE_PRESETS[0].url);
    setAfterImageUrl(GALLERY_IMAGE_PRESETS[0].url);
    setIsBeforeAfter(true);
    setStatus('published');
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
    setBeforeImageUrl(item.beforeImageUrl || item.imageUrl);
    setAfterImageUrl(item.imageUrl);
    setIsBeforeAfter(Boolean(item.isBeforeAfter));
    setStatus(item.status ?? (item.visible ? 'published' : 'draft'));
  };

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setter(dataUrl);
    } catch {
      // ignore invalid file
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleAr.trim()) return;
    const catLabel = GALLERY_CATEGORIES.find((c) => c.id === category)?.label ?? {
      ar: category,
      en: category,
    };
    const isPublished = status === 'published';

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
          imageUrl: afterImageUrl,
          beforeImageUrl: isBeforeAfter ? beforeImageUrl : afterImageUrl,
          isBeforeAfter,
          status,
          visible: isPublished,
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
          imageUrl: afterImageUrl,
          beforeImageUrl: isBeforeAfter ? beforeImageUrl : afterImageUrl,
          isBeforeAfter,
          status,
          visible: isPublished,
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
              ? 'أي حالة بحالة "منشورة" تظهر تلقائيًا في صفحة المعرض العامة للمرضى، بينما "مسودة (Draft)" تبقى مخفية.'
              : 'Published cases appear automatically on the public /gallery page; Draft cases stay hidden.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-card text-navy-900 dark:text-dark-text text-xs font-bold hover:bg-surface-50 dark:hover:bg-dark-elevated"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'فتح المعرض العام' : 'View Public Gallery'}</span>
          </Link>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'ar' ? 'إضافة حالة جديدة' : 'Add Case'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {content.gallery.map((item) => {
          const isPublished = item.status === 'published' && item.visible !== false;
          return (
            <div
              key={item.id}
              className={`rounded-2xl bg-white dark:bg-dark-card border overflow-hidden flex flex-col justify-between ${
                isPublished
                  ? 'border-silver-300/70 dark:border-dark-border'
                  : 'border-dashed border-amber-400 opacity-85'
              }`}
            >
              <div>
                <div className="h-40 overflow-hidden bg-navy-950 relative grid grid-cols-2 gap-0.5">
                  <div className="relative h-full overflow-hidden">
                    <img
                      src={item.beforeImageUrl || item.imageUrl}
                      alt="Before"
                      className="w-full h-full object-cover object-center brightness-90"
                    />
                    <span className="absolute bottom-1.5 start-1.5 px-1.5 py-0.5 rounded bg-navy-950/80 text-white text-[9px] font-bold">
                      {lang === 'ar' ? 'قبل' : 'Before'}
                    </span>
                  </div>
                  <div className="relative h-full overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt="After"
                      className="w-full h-full object-cover object-center"
                    />
                    <span className="absolute bottom-1.5 end-1.5 px-1.5 py-0.5 rounded bg-navy-900/85 text-white text-[9px] font-bold">
                      {lang === 'ar' ? 'بعد' : 'After'}
                    </span>
                  </div>
                  <span
                    className={`absolute top-2.5 end-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isPublished
                        ? 'bg-emerald-700/90 text-white'
                        : 'bg-amber-600/95 text-white'
                    }`}
                  >
                    {isPublished
                      ? lang === 'ar'
                        ? 'منشورة'
                        : 'Published'
                      : lang === 'ar'
                        ? 'مسودة (Draft)'
                        : 'Draft'}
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
                    updateGalleryItem(
                      item.id,
                      {
                        status: isPublished ? 'draft' : 'published',
                        visible: !isPublished,
                      },
                      actor
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-50 dark:bg-dark-elevated text-xs font-bold text-steel-600 dark:text-dark-silver hover:bg-silver-200 cursor-pointer"
                >
                  {isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>
                    {isPublished
                      ? lang === 'ar'
                        ? 'تحويل لمسودة'
                        : 'Set Draft'
                      : lang === 'ar'
                        ? 'نشر للمرضى'
                        : 'Publish'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteGalleryItem(item.id, actor)}
                  className="ms-auto p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 cursor-pointer"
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
        <div className="fixed inset-0 z-50 bg-navy-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="w-full max-w-xl rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-6 space-y-4 my-auto"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                placeholder={lang === 'ar' ? 'عنوان الحالة (عربي) *' : 'Case Title (AR) *'}
                className="px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
              />
              <input
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="Case Title (EN)"
                className="px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
              />
            </div>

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
                value={status}
                onChange={(e) => setStatus(e.target.value as GalleryStatus)}
                className="px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm font-bold text-navy-900 dark:text-dark-text"
              >
                <option value="published">
                  {lang === 'ar' ? 'منشورة (تظهر في المعرض العام)' : 'Published (Visible to patients)'}
                </option>
                <option value="draft">
                  {lang === 'ar' ? 'مسودة Draft (مخفية عن المرضى)' : 'Draft (Hidden from patients)'}
                </option>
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

            {/* Before & After Images */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border p-3 space-y-2">
                <div className="text-xs font-bold text-navy-900 dark:text-dark-text">
                  {lang === 'ar' ? 'صورة قبل العلاج' : 'Before Treatment Image'}
                </div>
                <img
                  src={beforeImageUrl}
                  alt="Before preview"
                  className="w-full h-24 object-cover rounded-xl"
                />
                <select
                  value={GALLERY_IMAGE_PRESETS.some((p) => p.url === beforeImageUrl) ? beforeImageUrl : ''}
                  onChange={(e) => e.target.value && setBeforeImageUrl(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-card text-xs text-navy-900 dark:text-dark-text"
                >
                  <option value="">{lang === 'ar' ? 'اختر صورة جاهزة...' : 'Choose preset...'}</option>
                  {GALLERY_IMAGE_PRESETS.map((p) => (
                    <option key={p.id} value={p.url}>{t(p.label)}</option>
                  ))}
                </select>
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-navy-900 dark:bg-dark-primary text-white text-[11px] font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'رفع صورة من الجهاز' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUpload(e, setBeforeImageUrl)}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="rounded-2xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border p-3 space-y-2">
                <div className="text-xs font-bold text-navy-900 dark:text-dark-text">
                  {lang === 'ar' ? 'صورة بعد العلاج' : 'After Treatment Image'}
                </div>
                <img
                  src={afterImageUrl}
                  alt="After preview"
                  className="w-full h-24 object-cover rounded-xl"
                />
                <select
                  value={GALLERY_IMAGE_PRESETS.some((p) => p.url === afterImageUrl) ? afterImageUrl : ''}
                  onChange={(e) => e.target.value && setAfterImageUrl(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-card text-xs text-navy-900 dark:text-dark-text"
                >
                  <option value="">{lang === 'ar' ? 'اختر صورة جاهزة...' : 'Choose preset...'}</option>
                  {GALLERY_IMAGE_PRESETS.map((p) => (
                    <option key={p.id} value={p.url}>{t(p.label)}</option>
                  ))}
                </select>
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-navy-900 dark:bg-dark-primary text-white text-[11px] font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'رفع صورة من الجهاز' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUpload(e, setAfterImageUrl)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <textarea
              rows={2}
              value={descAr}
              onChange={(e) => setDescAr(e.target.value)}
              placeholder={lang === 'ar' ? 'وصف مختصر للحالة...' : 'Short case description...'}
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
                className="px-5 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'حفظ الحالة' : 'Save Case'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
