import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicData } from '../../context/ClinicDataContext';
import { compressImageToDataUrl } from '../../lib/imageUtils';
import { uploadClinicImageToSupabase } from '../../lib/supabaseSync';
import heroClinicImg from '../../assets/hero-clinic.jpg';
import clinicLogoImg from '../../assets/clinic-logo.png';

type BrandImageField = 'logoUrl' | 'doctorImageUrl' | 'heroImageUrl';

export const AdminContentPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { adminUser } = useAuth();
  const { content, updateContent, addGalleryItem, deleteGalleryItem } = useClinicData();

  const [bioAr, setBioAr] = useState(content.doctorBio.ar);
  const [philAr, setPhilAr] = useState(content.doctorPhilosophy.ar);
  const [phone, setPhone] = useState(content.contactPhone);
  const [email, setEmail] = useState(content.contactEmail);
  const [addrAr, setAddrAr] = useState(content.contactAddress.ar);
  const [hoursAr, setHoursAr] = useState(content.workingHoursText.ar);
  const [saved, setSaved] = useState(false);

  const [urlInputs, setUrlInputs] = useState<Record<BrandImageField, string>>({
    logoUrl: content.logoUrl ?? '',
    doctorImageUrl: content.doctorImageUrl ?? '',
    heroImageUrl: content.heroImageUrl ?? '',
  });

  // Quick Add Showcase Image (reflects on Home Page & Gallery)
  const [newImgTitleAr, setNewImgTitleAr] = useState('');
  const [newImgUrl, setNewImgUrl] = useState('');
  const [imgFeedback, setImgFeedback] = useState<string | null>(null);

  const actor = adminUser ? { name: t(adminUser.name), role: adminUser.role } : undefined;

  useEffect(() => {
    document.title = lang === 'ar' ? 'إدارة محتوى الموقع والصور | الإدارة' : 'Site Content & Images | Admin';
  }, [lang]);

  const showNotice = (msg: string) => {
    setImgFeedback(msg);
    setTimeout(() => setImgFeedback(null), 3500);
  };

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

  const handleBrandFileUpload = async (field: BrandImageField, file?: File | null) => {
    if (!file) return;
    try {
      const uploadedUrl = await uploadClinicImageToSupabase(file, 'brand');
      const finalUrl =
        uploadedUrl ?? (await compressImageToDataUrl(file, field === 'logoUrl' ? 480 : 900));
      updateContent({ [field]: finalUrl }, actor);
      setUrlInputs((prev) => ({ ...prev, [field]: '' }));
      showNotice(
        lang === 'ar'
          ? 'تم رفع الصورة وتحديثها على الموقع والرئيسية.'
          : 'Image uploaded and applied across the site.'
      );
    } catch {
      // ignore invalid file
    }
  };

  const handleBrandUrlApply = (field: BrandImageField) => {
    const clean = urlInputs[field].trim();
    if (!clean) return;
    updateContent({ [field]: clean }, actor);
    showNotice(
      lang === 'ar'
        ? 'تم حفظ رابط الصورة وتطبيقه على الموقع والرئيسية.'
        : 'Image URL saved and applied across the site.'
    );
  };

  const handleBrandReset = (field: BrandImageField) => {
    updateContent({ [field]: undefined }, actor);
    setUrlInputs((prev) => ({ ...prev, [field]: '' }));
    showNotice(
      lang === 'ar'
        ? 'تمت إزالة الصورة المخصصة واستعادة الافتراضي.'
        : 'Custom image removed and default restored.'
    );
  };

  const handleQuickAddGalleryFile = async (file?: File | null) => {
    if (!file) return;
    try {
      const uploadedUrl = await uploadClinicImageToSupabase(file, 'gallery');
      const finalUrl = uploadedUrl ?? (await compressImageToDataUrl(file, 900));
      setNewImgUrl(finalUrl);
    } catch {
      // ignore
    }
  };

  const handleAddHomeImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newImgUrl.trim()) return;
    const titleText = newImgTitleAr.trim() || (lang === 'ar' ? 'صورة من العيادة' : 'Clinic Photo');
    addGalleryItem(
      {
        id: `gal-${Date.now()}`,
        category: 'cosmetic',
        title: { ar: titleText, en: titleText },
        description: {
          ar: 'صورة مضافة من لوحة تحكم الأدمن للعرض في الرئيسية والمعرض.',
          en: 'Added from Admin Dashboard for Home & Gallery showcase.',
        },
        treatmentType: { ar: 'معرض العيادة', en: 'Clinic Showcase' },
        duration: { ar: 'حديث', en: 'Recent' },
        badge: { ar: 'جديد', en: 'New' },
        imageUrl: newImgUrl.trim(),
        isBeforeAfter: false,
        status: 'published',
        visible: true,
      },
      actor
    );
    setNewImgTitleAr('');
    setNewImgUrl('');
    showNotice(
      lang === 'ar'
        ? 'تمت إضافة الصورة بنجاح وستظهر في الرئيسية ومعرض الحالات.'
        : 'Image added and now visible on Home and Gallery.'
    );
  };

  const brandCards: {
    field: BrandImageField;
    title: { ar: string; en: string };
    desc: { ar: string; en: string };
    currentPreview: string | null;
    isCustom: boolean;
  }[] = [
    {
      field: 'logoUrl',
      title: { ar: 'شعار العيادة (Logo)', en: 'Clinic Logo' },
      desc: {
        ar: 'يظهر في الشريط العلوي والتذييل ولوحة الإدارة.',
        en: 'Shown in Navbar, Footer, and Admin pages.',
      },
      currentPreview: content.logoUrl || clinicLogoImg,
      isCustom: Boolean(content.logoUrl),
    },
    {
      field: 'doctorImageUrl',
      title: { ar: 'الصورة الشخصية للدكتور', en: 'Doctor Portrait Photo' },
      desc: {
        ar: 'تظهر في الصفحة الرئيسية وصفحة عن الدكتور.',
        en: 'Shown on Home Page and About Doctor page.',
      },
      currentPreview: content.doctorImageUrl || null,
      isCustom: Boolean(content.doctorImageUrl),
    },
    {
      field: 'heroImageUrl',
      title: { ar: 'صورة العيادة الرئيسية (Hero)', en: 'Main Clinic Hero Photo' },
      desc: {
        ar: 'تظهر في واجهة الصفحة الرئيسية بالأعلى.',
        en: 'Shown in the top Hero section of Home Page.',
      },
      currentPreview: content.heroImageUrl || heroClinicImg,
      isCustom: Boolean(content.heroImageUrl),
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text">
            {lang === 'ar' ? 'إدارة محتوى الموقع والصور' : 'Website Content & Images'}
          </h1>
          <p className="text-xs text-steel-600 dark:text-dark-muted mt-0.5">
            {lang === 'ar'
              ? 'أي تعديل أو إضافة أو حذف للصور هنا ينعكس فورًا على الصفحة الرئيسية وبقية الصفحات.'
              : 'Any image change, addition, or deletion here reflects immediately on the Home page.'}
          </p>
        </div>
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-card text-xs font-bold text-navy-900 dark:text-dark-text hover:bg-surface-50 dark:hover:bg-dark-elevated"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>{lang === 'ar' ? 'معاينة الرئيسية' : 'Preview Home'}</span>
        </Link>
      </div>

      {(saved || imgFeedback) && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5 flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            {imgFeedback ??
              (lang === 'ar'
                ? 'تم حفظ تعديلات المحتوى وتطبيقها على صفحات الموقع.'
                : 'Content changes saved and applied to public pages.')}
          </span>
        </div>
      )}

      {/* 1. Brand Logo, Doctor Portrait & Hero Image Manager */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-navy-900 dark:text-dark-text flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-steel-600 dark:text-dark-primary" />
          <span>
            {lang === 'ar'
              ? 'الشعار والصورة الشخصية وصورة الواجهة'
              : 'Logo, Doctor Portrait & Hero Photo'}
          </span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {brandCards.map((card) => (
            <div
              key={card.field}
              className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className="text-sm font-extrabold text-navy-900 dark:text-dark-text">
                    {t(card.title)}
                  </h3>
                  {card.isCustom && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-[10px] font-bold">
                      {lang === 'ar' ? 'مخصّصة' : 'Custom'}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-steel-600 dark:text-dark-muted mb-3">
                  {t(card.desc)}
                </p>

                <div className="h-36 rounded-2xl bg-surface-50 dark:bg-dark-elevated border border-silver-200 dark:border-dark-border overflow-hidden flex items-center justify-center p-2">
                  {card.currentPreview ? (
                    <img
                      src={card.currentPreview}
                      alt={t(card.title)}
                      className={`max-h-full ${
                        card.field === 'logoUrl'
                          ? 'object-contain'
                          : 'w-full h-full object-cover rounded-xl'
                      }`}
                    />
                  ) : (
                    <span className="text-xs text-steel-600 dark:text-dark-muted text-center px-3">
                      {lang === 'ar'
                        ? 'يُعرض الرسم التوضيحي الافتراضي حاليًا'
                        : 'Using default illustration'}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer hover:bg-steel-600 transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'رفع صورة من الجهاز' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      handleBrandFileUpload(card.field, e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>

                <div className="flex gap-1.5">
                  <input
                    type="url"
                    dir="ltr"
                    value={urlInputs[card.field]}
                    onChange={(e) =>
                      setUrlInputs((prev) => ({ ...prev, [card.field]: e.target.value }))
                    }
                    placeholder="https://..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-silver-300 dark:border-dark-border bg-surface-50 dark:bg-dark-elevated text-xs text-navy-900 dark:text-dark-text"
                  />
                  <button
                    type="button"
                    onClick={() => handleBrandUrlApply(card.field)}
                    className="px-2.5 py-1.5 rounded-lg border border-silver-300 dark:border-dark-border text-[11px] font-bold text-navy-900 dark:text-dark-text hover:bg-surface-50 dark:hover:bg-dark-elevated cursor-pointer"
                  >
                    {lang === 'ar' ? 'تطبيق' : 'Set'}
                  </button>
                </div>

                {card.isCustom && (
                  <button
                    type="button"
                    onClick={() => handleBrandReset(card.field)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs font-bold cursor-pointer hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'ar' ? 'حذف واستعادة الافتراضي' : 'Remove & Restore Default'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Quick Add / Delete Home Showcase & Gallery Photos */}
      <section className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
              {lang === 'ar'
                ? 'صور المعرض الظاهرة في الرئيسية'
                : 'Home Showcase & Gallery Images'}
            </h2>
            <p className="text-xs text-steel-600 dark:text-dark-muted mt-0.5">
              {lang === 'ar'
                ? 'أضف أو احذف صورًا هنا لتظهر مباشرة في قسم النماذج بالصفحة الرئيسية ومعرض الحالات.'
                : 'Add or delete photos here to update the Home page showcase and Gallery.'}
            </p>
          </div>
          <Link
            to="/admin/gallery"
            className="text-xs font-bold text-navy-900 dark:text-dark-primary hover:underline"
          >
            {lang === 'ar' ? 'إدارة متقدمة (قبل / بعد) ←' : 'Advanced Before/After Manager →'}
          </Link>
        </div>

        <form onSubmit={handleAddHomeImage} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-4">
            <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1">
              {lang === 'ar' ? 'عنوان الصورة' : 'Photo Title'}
            </label>
            <input
              type="text"
              value={newImgTitleAr}
              onChange={(e) => setNewImgTitleAr(e.target.value)}
              placeholder={lang === 'ar' ? 'مثال: تصميم ابتسامة' : 'e.g. Smile Design'}
              className="w-full px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-surface-50 dark:bg-dark-elevated text-xs text-navy-900 dark:text-dark-text"
            />
          </div>
          <div className="sm:col-span-5 flex gap-2 items-end">
            <div className="flex-1">
              <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1">
                {lang === 'ar' ? 'رابط الصورة أو ارفع ملفًا' : 'Image URL or Upload'}
              </label>
              <input
                type="text"
                dir="ltr"
                value={newImgUrl}
                onChange={(e) => setNewImgUrl(e.target.value)}
                placeholder="https://... or upload →"
                className="w-full px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-surface-50 dark:bg-dark-elevated text-xs text-navy-900 dark:text-dark-text"
              />
            </div>
            <label className="px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-surface-50 dark:bg-dark-elevated text-xs font-bold text-navy-900 dark:text-dark-text cursor-pointer inline-flex items-center gap-1 shrink-0">
              <Upload className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'رفع' : 'Upload'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  handleQuickAddGalleryFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={!newImgUrl.trim()}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إضافة للرئيسية' : 'Add Photo'}</span>
            </button>
          </div>
        </form>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
          {content.gallery.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-silver-200 dark:border-dark-border bg-surface-50 dark:bg-dark-elevated overflow-hidden flex flex-col justify-between"
            >
              <div className="h-28 bg-navy-950 overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={t(item.title)}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-2.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-navy-900 dark:text-dark-text truncate">
                  {t(item.title)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    deleteGalleryItem(item.id, actor);
                    showNotice(
                      lang === 'ar' ? 'تم حذف الصورة بنجاح.' : 'Image deleted.'
                    );
                  }}
                  title={lang === 'ar' ? 'حذف الصورة' : 'Delete Photo'}
                  className="p-1 rounded-lg text-rose-600 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Text & Contact Info Form */}
      <form
        onSubmit={handleSave}
        className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-8 space-y-5"
      >
        <h2 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
          {lang === 'ar' ? 'النصوص وبيانات التواصل' : 'Text & Contact Details'}
        </h2>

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
