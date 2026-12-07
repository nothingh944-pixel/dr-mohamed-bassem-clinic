import { BilingualText } from '../config/clinic';

export type GalleryCategory = 'all' | 'cosmetic' | 'whitening' | 'before-after';

export type GalleryVisualVariant =
  | 'veneers-smile'
  | 'whitening-bright'
  | 'before-after-shade'
  | 'before-after-alignment'
  | 'composite-bonding'
  | 'before-after-crown';

export interface GalleryItem {
  id: string;
  category: Exclude<GalleryCategory, 'all'>;
  visual: GalleryVisualVariant;
  title: BilingualText;
  description: BilingualText;
  badge: BilingualText;
  isBeforeAfter?: boolean;
}

export const GALLERY_CATEGORIES: { id: GalleryCategory; label: BilingualText }[] = [
  { id: 'all', label: { ar: 'جميع النماذج', en: 'All Samples' } },
  { id: 'cosmetic', label: { ar: 'تجميل الأسنان', en: 'Cosmetic Dentistry' } },
  { id: 'whitening', label: { ar: 'تبييض الأسنان', en: 'Teeth Whitening' } },
  { id: 'before-after', label: { ar: 'قبل وبعد (توضيحي)', en: 'Before & After (Sample)' } },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'sample-1',
    category: 'cosmetic',
    visual: 'veneers-smile',
    title: {
      ar: 'نموذج توضيحي: تصميم ابتسامة بالعدسات الخزفية',
      en: 'Illustrative Sample: Ceramic Veneers Smile Design',
    },
    description: {
      ar: 'مثال بصري توضيحي لتناسق الأسنان الأمامية وإغلاق الفراغات البسيطة (بيانات تجريبية للعرض).',
      en: 'Visual illustration demonstrating front tooth symmetry and minor gap closure (demo placeholder).',
    },
    badge: { ar: 'تجميل الأسنان • توضيحي', en: 'Cosmetic • Sample' },
  },
  {
    id: 'sample-2',
    category: 'whitening',
    visual: 'whitening-bright',
    title: {
      ar: 'نموذج توضيحي: تفتيح لون الأسنان بالعيادة',
      en: 'Illustrative Sample: In-Clinic Whitening',
    },
    description: {
      ar: 'عرض توضيحي لدرجات تفتيح لون المينا وإزالة التصبغات السطحية بأمان.',
      en: 'Illustrative visual of safe enamel brightening and surface stain removal.',
    },
    badge: { ar: 'تبييض • توضيحي', en: 'Whitening • Sample' },
  },
  {
    id: 'sample-3',
    category: 'before-after',
    visual: 'before-after-shade',
    isBeforeAfter: true,
    title: {
      ar: 'مقارنة توضيحية: قبل وبعد التبييض',
      en: 'Illustrative Comparison: Before & After Whitening',
    },
    description: {
      ar: 'نموذج مقارنة توضيحي يبيّن الفرق بين درجة اللون قبل الجلسة وبعدها (لا يمثل حالة مريض فعلي).',
      en: 'Illustrative comparison showing shade improvement (not an actual patient case).',
    },
    badge: { ar: 'قبل وبعد • توضيحي', en: 'Before & After • Sample' },
  },
  {
    id: 'sample-4',
    category: 'before-after',
    visual: 'before-after-alignment',
    isBeforeAfter: true,
    title: {
      ar: 'مقارنة توضيحية: قبل وبعد تقويم وتنسيق الأسنان',
      en: 'Illustrative Comparison: Alignment & Orthodontics',
    },
    description: {
      ar: 'رسم توضيحي لمراحل اصطفاف الأسنان وتحسين توازن الإطباق (نموذج تجريبي).',
      en: 'Illustrative visual of dental arch alignment and bite balance (demo sample).',
    },
    badge: { ar: 'قبل وبعد • توضيحي', en: 'Before & After • Sample' },
  },
  {
    id: 'sample-5',
    category: 'cosmetic',
    visual: 'composite-bonding',
    title: {
      ar: 'نموذج توضيحي: الترميم والحشو التجميلي',
      en: 'Illustrative Sample: Aesthetic Composite Bonding',
    },
    description: {
      ar: 'عرض توضيحي لإصلاح الكسور الطفيفة ومطابقة لون الحشوة مع السن الطبيعي.',
      en: 'Illustrative visual of repairing minor chips with shade-matched composite.',
    },
    badge: { ar: 'تجميل الأسنان • توضيحي', en: 'Cosmetic • Sample' },
  },
  {
    id: 'sample-6',
    category: 'before-after',
    visual: 'before-after-crown',
    isBeforeAfter: true,
    title: {
      ar: 'مقارنة توضيحية: قبل وبعد التركيبات الخزفية',
      en: 'Illustrative Comparison: Ceramic Crown Restoration',
    },
    description: {
      ar: 'نموذج توضيحي لاستعادة شكل ووظيفة السن باستخدام تاج زيركون/إيماكس (بيانات عرض فقط).',
      en: 'Illustrative model of restoring tooth form and function with ceramic crowns (demo only).',
    },
    badge: { ar: 'قبل وبعد • توضيحي', en: 'Before & After • Sample' },
  },
];
