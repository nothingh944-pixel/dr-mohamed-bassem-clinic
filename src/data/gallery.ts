import { BilingualText } from '../config/clinic';
import whiteningImg from '../assets/gallery/whitening.jpg';
import orthodonticsImg from '../assets/gallery/orthodontics.jpg';
import cosmeticImg from '../assets/gallery/cosmetic.jpg';
import veneersImg from '../assets/gallery/veneers.jpg';
import implantsImg from '../assets/gallery/implants.jpg';
import restorationImg from '../assets/gallery/restoration.jpg';

export type GalleryCategory =
  | 'all'
  | 'whitening'
  | 'orthodontics'
  | 'cosmetic'
  | 'veneers'
  | 'implants'
  | 'restoration';

export type GalleryStatus = 'published' | 'draft';

export interface GalleryItem {
  id: string;
  category: Exclude<GalleryCategory, 'all'>;
  title: BilingualText;
  description: BilingualText;
  treatmentType: BilingualText;
  duration: BilingualText;
  badge: BilingualText;
  imageUrl: string;
  beforeImageUrl?: string;
  isBeforeAfter?: boolean;
  status: GalleryStatus;
  visible: boolean;
}

export const GALLERY_IMAGE_PRESETS = [
  { id: 'whitening', label: { ar: 'صورة تبييض الأسنان', en: 'Teeth Whitening Photo' }, url: whiteningImg },
  { id: 'orthodontics', label: { ar: 'صورة تقويم الأسنان', en: 'Orthodontics Photo' }, url: orthodonticsImg },
  { id: 'cosmetic', label: { ar: 'صورة تجميل الأسنان الرقمي', en: 'Digital Cosmetic Photo' }, url: cosmeticImg },
  { id: 'veneers', label: { ar: 'صورة التركيبات والفينير', en: 'Crowns & Veneers Photo' }, url: veneersImg },
  { id: 'implants', label: { ar: 'صورة زراعة الأسنان', en: 'Dental Implants Photo' }, url: implantsImg },
  { id: 'restoration', label: { ar: 'صورة الترميم والحشو التجميلي', en: 'Composite Restoration Photo' }, url: restorationImg },
];

export const GALLERY_CATEGORIES: { id: GalleryCategory; label: BilingualText }[] = [
  { id: 'all', label: { ar: 'جميع الحالات', en: 'All Cases' } },
  { id: 'whitening', label: { ar: 'تبييض الأسنان', en: 'Teeth Whitening' } },
  { id: 'orthodontics', label: { ar: 'تقويم الأسنان', en: 'Orthodontics' } },
  { id: 'cosmetic', label: { ar: 'تجميل الأسنان', en: 'Cosmetic Dentistry' } },
  { id: 'veneers', label: { ar: 'التركيبات والفينير', en: 'Crowns & Veneers' } },
  { id: 'implants', label: { ar: 'زراعة الأسنان', en: 'Dental Implants' } },
  { id: 'restoration', label: { ar: 'الترميم والحشو التجميلي', en: 'Restorations & Fillings' } },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'case-whitening',
    category: 'whitening',
    title: {
      ar: 'نموذج توضيحي: جلسة تبييض الأسنان بالضوء الطبي',
      en: 'Illustrative Case: In-Office LED Teeth Whitening',
    },
    description: {
      ar: 'نموذج توضيحي لجلسة تفتيح لون الأسنان داخل العيادة مع عزل اللثة وتطبيق الجل الطبي المهدئ (صورة تعليمية توضيحية).',
      en: 'Illustrative sample of in-office LED tooth brightening with gingival protection and desensitizing care (demo visual only).',
    },
    treatmentType: { ar: 'تبييض الأسنان بالعيادة', en: 'In-Clinic LED Whitening' },
    duration: { ar: '45 – 60 دقيقة', en: '45 – 60 Minutes' },
    badge: { ar: 'تبييض الأسنان • توضيحي', en: 'Whitening • Sample' },
    imageUrl: whiteningImg,
    beforeImageUrl: whiteningImg,
    isBeforeAfter: true,
    status: 'published',
    visible: true,
  },
  {
    id: 'case-orthodontics',
    category: 'orthodontics',
    title: {
      ar: 'نموذج توضيحي: تقويم الأسنان وتصحيح الإطباق',
      en: 'Illustrative Case: Orthodontic Alignment & Bite Correction',
    },
    description: {
      ar: 'عرض توضيحي لمرحلة علاجية لتقويم الأسنان وتوجيه الأنياب وتحسين اصطفاف القوس السني (لا يمثل مريضًا فعليًا بالعيادة).',
      en: 'Illustrative orthodontic case showing bracket alignment and arch leveling (not an actual clinic patient).',
    },
    treatmentType: { ar: 'تقويم الأسنان الثابت', en: 'Fixed Orthodontics' },
    duration: { ar: '12 – 18 شهرًا', en: '12 – 18 Months' },
    badge: { ar: 'تقويم الأسنان • توضيحي', en: 'Orthodontics • Sample' },
    imageUrl: orthodonticsImg,
    beforeImageUrl: orthodonticsImg,
    isBeforeAfter: true,
    status: 'published',
    visible: true,
  },
  {
    id: 'case-cosmetic',
    category: 'cosmetic',
    title: {
      ar: 'نموذج توضيحي: تصميم الابتسامة الرقمي 3D',
      en: 'Illustrative Case: 3D Digital Smile Design',
    },
    description: {
      ar: 'نموذج توضيحي لفحص وتخطيط تجميل الأسنان رقميًا باستخدام الماسح الضوئي ثلاثي الأبعاد قبل بدء التنفيذ.',
      en: 'Illustrative sample of 3D intraoral scanning and digital smile consultation prior to cosmetic treatment.',
    },
    treatmentType: { ar: 'تصميم الابتسامة الرقمي', en: 'Digital Smile Design' },
    duration: { ar: 'زيارتان', en: '2 Visits' },
    badge: { ar: 'تجميل الأسنان • توضيحي', en: 'Cosmetic • Sample' },
    imageUrl: cosmeticImg,
    beforeImageUrl: cosmeticImg,
    isBeforeAfter: false,
    status: 'published',
    visible: true,
  },
  {
    id: 'case-veneers',
    category: 'veneers',
    title: {
      ar: 'نموذج توضيحي: التركيبات الخزفية والفينير (قبل وبعد)',
      en: 'Illustrative Case: Ceramic Crowns & Veneers (Before & After)',
    },
    description: {
      ar: 'نموذج سريري توضيحي لتحضير الأسنان وتركيب جسر زيركون/خزف متناسق اللون مع اللثة (صورة مرجعية تعليمية).',
      en: 'Illustrative clinical reference showing ceramic bridge preparation and final natural restoration (educational sample).',
    },
    treatmentType: { ar: 'تركيبات زيركون / فينير', en: 'Zirconia & Ceramic Veneers' },
    duration: { ar: '2 – 3 زيارات', en: '2 – 3 Visits' },
    badge: { ar: 'التركيبات والفينير • توضيحي', en: 'Veneers • Sample' },
    imageUrl: veneersImg,
    beforeImageUrl: veneersImg,
    isBeforeAfter: true,
    status: 'published',
    visible: true,
  },
  {
    id: 'case-implants',
    category: 'implants',
    title: {
      ar: 'نموذج توضيحي: زراعة الأسنان وتعويض الأضراس',
      en: 'Illustrative Case: Dental Implant & Crown Restoration',
    },
    description: {
      ar: 'نموذج تعليمي توضيحي لتعويض الأضراس المفقودة عبر غرسات التيتانيوم والتيجان الخزفية الدقيقة.',
      en: 'Illustrative prosthetic model demonstrating posterior implant crowns restoring natural chewing function.',
    },
    treatmentType: { ar: 'زراعة الأسنان والتاج الخزفي', en: 'Dental Implant & Crown' },
    duration: { ar: 'خطة مرحلية', en: 'Staged Plan' },
    badge: { ar: 'زراعة الأسنان • توضيحي', en: 'Implants • Sample' },
    imageUrl: implantsImg,
    beforeImageUrl: implantsImg,
    isBeforeAfter: false,
    status: 'published',
    visible: true,
  },
  {
    id: 'case-restoration',
    category: 'restoration',
    title: {
      ar: 'نموذج توضيحي: الترميم والحشو التجميلي بلون السن',
      en: 'Illustrative Case: Tooth-Colored Composite Restoration',
    },
    description: {
      ar: 'عرض توضيحي لترميم الضرس بحشوة تجميلية ضوئية تحت العازل المطاطي لمحاكاة التضاريس الطبيعية للسن.',
      en: 'Illustrative sample of composite resin restoration under rubber dam isolation matching natural anatomy.',
    },
    treatmentType: { ar: 'حشو تجميلي ضوئي', en: 'Aesthetic Composite Filling' },
    duration: { ar: '30 – 45 دقيقة', en: '30 – 45 Minutes' },
    badge: { ar: 'الترميم والحشو • توضيحي', en: 'Restoration • Sample' },
    imageUrl: restorationImg,
    beforeImageUrl: restorationImg,
    isBeforeAfter: true,
    status: 'published',
    visible: true,
  },
];
