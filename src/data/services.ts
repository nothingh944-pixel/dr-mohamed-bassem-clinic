import { BilingualText } from '../config/clinic';

export type ServiceIconKey =
  | 'sparkles'
  | 'sun'
  | 'smile'
  | 'shield'
  | 'activity'
  | 'heartPulse'
  | 'layers'
  | 'droplets'
  | 'checkCircle';

export interface ServiceStep {
  title: BilingualText;
  description: BilingualText;
}

export interface ServiceFaq {
  question: BilingualText;
  answer: BilingualText;
}

export type ServiceCategory = 'cosmetic' | 'therapeutic' | 'preventive' | 'surgical';

export const SERVICE_CATEGORIES: { id: 'all' | ServiceCategory; label: BilingualText }[] = [
  { id: 'all', label: { ar: 'كل الخدمات', en: 'All Services' } },
  { id: 'cosmetic', label: { ar: 'تجميلية', en: 'Cosmetic' } },
  { id: 'therapeutic', label: { ar: 'علاجية', en: 'Therapeutic' } },
  { id: 'preventive', label: { ar: 'وقائية', en: 'Preventive' } },
  { id: 'surgical', label: { ar: 'جراحية', en: 'Surgical' } },
];

export function inferServiceCategory(slug: string): ServiceCategory {
  if (['cosmetic-dentistry', 'teeth-whitening', 'orthodontics', 'dental-prosthetics'].includes(slug)) {
    return 'cosmetic';
  }
  if (slug === 'dental-implants') return 'surgical';
  if (slug === 'teeth-cleaning') return 'preventive';
  return 'therapeutic';
}

export interface DentalService {
  slug: string;
  category?: ServiceCategory;
  title: BilingualText;
  shortDesc: BilingualText;
  fullDesc: BilingualText;
  icon: ServiceIconKey;
  accentGradient: string;
  featured?: boolean;
  duration: BilingualText;
  sessionsCount?: BilingualText;
  heroImageUrl?: string;
  galleryImages?: string[];
  preCare?: BilingualText[];
  postCare?: BilingualText[];
  benefits: BilingualText[];
  steps: ServiceStep[];
  faqs: ServiceFaq[];
}

export const DENTAL_SERVICES: DentalService[] = [
  {
    slug: 'cosmetic-dentistry',
    featured: true,
    icon: 'sparkles',
    accentGradient: 'from-navy-900 to-steel-600',
    title: {
      ar: 'تجميل الأسنان',
      en: 'Cosmetic Dentistry',
    },
    shortDesc: {
      ar: 'تصميم ابتسامة متناسقة وطبيعية باستخدام الفينيرز والعدسات التجميلية فائقة الدقة.',
      en: 'Natural, harmonious smile design using ultra-thin veneers and precision aesthetic restorations.',
    },
    fullDesc: {
      ar: 'نركز في تجميل الأسنان على تحقيق توازن طبيعي بين شكل الأسنان ولونها وملامح الوجه، باستخدام تصميم الابتسامة الرقمي وخامات عالية الجودة تحافظ على بنية السن الطبيعية وتمنحك مظهرًا مشرقًا يدوم طويلاً.',
      en: 'Our cosmetic dentistry approach balances tooth shape, shade, and facial proportions using digital smile design and biocompatible ceramics that preserve natural tooth structure.',
    },
    duration: {
      ar: '2 – 3 زيارات',
      en: '2 – 3 Visits',
    },
    benefits: [
      {
        ar: 'تصميم رقمي مسبق لمعاينة شكل الابتسامة قبل التنفيذ.',
        en: 'Digital smile preview before final treatment.',
      },
      {
        ar: 'خامات خزفية مقاومة للتصبغ وتمنح مظهرًا طبيعيًا.',
        en: 'Stain-resistant ceramics with lifelike translucency.',
      },
      {
        ar: 'الحفاظ على أكبر قدر ممكن من مينا الأسنان.',
        en: 'Minimally invasive preparation preserving enamel.',
      },
      {
        ar: 'تحسين تناسق الأسنان وإغلاق الفراغات البسيطة.',
        en: 'Corrects minor gaps, chips, and shape irregularities.',
      },
    ],
    steps: [
      {
        title: { ar: 'التقييم وتصميم الابتسامة', en: 'Assessment & Smile Design' },
        description: {
          ar: 'فحص شامل والتقاط صور رقمية لتحديد الشكل واللون الأنسب لملامح وجهك.',
          en: 'Comprehensive exam and digital imaging to plan ideal tooth proportions and shade.',
        },
      },
      {
        title: { ar: 'التجربة الأولية (Mock-up)', en: 'Trial Smile Mock-up' },
        description: {
          ar: 'معاينة نموذج تجريبي للابتسامة للتأكد من راحتك ورضاك عن النتيجة.',
          en: 'Preview a temporary mock-up to confirm comfort and aesthetics.',
        },
      },
      {
        title: { ar: 'التثبيت النهائي', en: 'Final Bonding' },
        description: {
          ar: 'تثبيت العدسات أو الترميمات التجميلية بدقة عالية وفحص الإطباق.',
          en: 'Precision bonding of final restorations and bite verification.',
        },
      },
    ],
    faqs: [
      {
        question: {
          ar: 'هل يتطلب الفينير بردًا كبيرًا للأسنان؟',
          en: 'Do veneers require heavy tooth shaving?',
        },
        answer: {
          ar: 'نعتمد على التحضير التحفظي الدقيق بأقل سماكة ممكنة للحفاظ على صحة السن وقوته.',
          en: 'We prioritize conservative, minimal-prep techniques to preserve healthy tooth structure.',
        },
      },
      {
        question: {
          ar: 'كم تدوم التركيبات التجميلية؟',
          en: 'How long do cosmetic restorations last?',
        },
        answer: {
          ar: 'مع العناية اليومية والمتابعة الدورية، تدوم التركيبات الخزفية لسنوات طويلة بكفاءة عالية.',
          en: 'With proper oral hygiene and routine checkups, ceramic restorations last for many years.',
        },
      },
    ],
  },
  {
    slug: 'teeth-whitening',
    featured: true,
    icon: 'sun',
    accentGradient: 'from-navy-800 to-navy-950',
    title: {
      ar: 'تبييض الأسنان',
      en: 'Teeth Whitening',
    },
    shortDesc: {
      ar: 'تفتيح آمن وفعّال للون الأسنان لإزالة التصبغات دون الإضرار بطبقة المينا.',
      en: 'Safe, effective shade brightening that removes stains while protecting tooth enamel.',
    },
    fullDesc: {
      ar: 'جلسات تبييض احترافية داخل العيادة أو بإشراف منزلي مخصص، مع استخدام مواد طبية معتمدة وعازل لحماية اللثة وتقليل حساسية الأسنان بعد الجلسة.',
      en: 'Professional in-clinic or custom take-home whitening using clinically approved gels, gingival barriers, and desensitizing care for safe, noticeable brightness.',
    },
    duration: {
      ar: '45 – 60 دقيقة',
      en: '45 – 60 Minutes',
    },
    benefits: [
      {
        ar: 'تفتيح ملحوظ خلال جلسة واحدة آمنة.',
        en: 'Noticeable brightening in a single safe session.',
      },
      {
        ar: 'حماية كاملة للثة والأنسجة المحيطة.',
        en: 'Full protection for gums and soft tissues.',
      },
      {
        ar: 'تطبيق جل مهدئ لتقليل حساسية الأسنان.',
        en: 'Desensitizing treatment to minimize post-visit sensitivity.',
      },
      {
        ar: 'إزالة تصبغات القهوة والشاي والتدخين.',
        en: 'Lifts coffee, tea, and lifestyle staining.',
      },
    ],
    steps: [
      {
        title: { ar: 'فحص الأسنان وتنظيف السطح', en: 'Exam & Surface Cleaning' },
        description: {
          ar: 'التأكد من خلو الأسنان من التسوس وإزالة أي رواسب سطحية قبل التبييض.',
          en: 'Checking for cavities and removing surface plaque for even results.',
        },
      },
      {
        title: { ar: 'عزل اللثة وتطبيق مادة التبييض', en: 'Gum Protection & Gel Application' },
        description: {
          ar: 'تغطية اللثة بعازل طبي آمن ثم تطبيق جل التبييض على دورات مدروسة.',
          en: 'Applying a protective gum barrier followed by controlled whitening cycles.',
        },
      },
      {
        title: { ar: 'التهدئة وإرشادات العناية', en: 'Desensitizing & Aftercare' },
        description: {
          ar: 'وضع مادة مقوية للمينا وتزويدك بنصائح للحفاظ على بياض الأسنان.',
          en: 'Enamel-soothing care and dietary guidance to maintain your bright shade.',
        },
      },
    ],
    faqs: [
      {
        question: {
          ar: 'هل يسبب التبييض حساسية دائمة للأسنان؟',
          en: 'Does whitening cause permanent sensitivity?',
        },
        answer: {
          ar: 'قد تحدث حساسية خفيفة ومؤقتة خلال 24-48 ساعة فقط، وتزول سريعًا بفضل المواد المهدئة.',
          en: 'Any mild sensitivity is temporary for 24–48 hours and is minimized by our desensitizing care.',
        },
      },
      {
        question: {
          ar: 'متى تظهر نتيجة التبييض؟',
          en: 'When will I see the results?',
        },
        answer: {
          ar: 'تظهر النتيجة فور انتهاء الجلسة مباشرة مع تحسن واضح في درجة لون الأسنان.',
          en: 'Results are visible immediately after the session.',
        },
      },
    ],
  },
  {
    slug: 'orthodontics',
    featured: true,
    icon: 'smile',
    accentGradient: 'from-steel-600 to-navy-900',
    title: {
      ar: 'تقويم الأسنان',
      en: 'Orthodontics',
    },
    shortDesc: {
      ar: 'تصحيح اصطفاف الأسنان ومشاكل الإطباق بالتقويم المعدني أو الشفاف المتحرك.',
      en: 'Correcting alignment and bite issues with modern metal, ceramic, or clear aligners.',
    },
    fullDesc: {
      ar: 'نضع خطة تقويم دقيقة لكل حالة بعد دراسة الأشعة والقياسات الرقمية، لتحسين وظيفة المضغ وصحة الفك وتناسق الابتسامة سواء للأطفال أو البالغين.',
      en: 'Tailored orthodontic plans based on digital scans and radiographs to align teeth, balance bite function, and enhance facial harmony for teens and adults.',
    },
    duration: {
      ar: 'متابعة شهرية منتظمة',
      en: 'Monthly Follow-ups',
    },
    benefits: [
      {
        ar: 'خيارات متعددة: تقويم معدني، خزفي، أو شفاف.',
        en: 'Multiple options: metal, ceramic, or clear aligners.',
      },
      {
        ar: 'تحسين صحة اللثة وسهولة تنظيف الأسنان.',
        en: 'Improves gum health and makes daily brushing easier.',
      },
      {
        ar: 'توزيع متوازن لقوى المضغ وحماية المفصل الفكي.',
        en: 'Balances bite forces and supports jaw joint comfort.',
      },
      {
        ar: 'خطة متابعة واضحة ومريحة للمريض.',
        en: 'Clear, structured progress milestones.',
        },
    ],
    steps: [
      {
        title: { ar: 'التشخيص والأشعة الرقمية', en: 'Diagnostics & Digital Scans' },
        description: {
          ar: 'أخذ طبعة رقمية وصور أشعة لتحديد خطة الحركة المثالية للأسنان.',
          en: 'Digital impressions and X-rays to map precise tooth movement.',
        },
      },
      {
        title: { ar: 'تركيب التقويم', en: 'Appliance Placement' },
        description: {
          ar: 'تثبيت الحاصرات أو تسليم قوالب التقويم الشفاف مع شرح طريقة العناية.',
          en: 'Placing brackets or fitting clear aligners with full care instructions.',
        },
      },
      {
        title: { ar: 'المتابعة الدورية والمثبت', en: 'Adjustments & Retention' },
        description: {
          ar: 'زيارات متابعة منتظمة ثم استخدام المثبت للحفاظ على النتيجة النهائية.',
          en: 'Regular checkups followed by retainers to lock in your new smile.',
        },
      },
    ],
    faqs: [
      {
        question: {
          ar: 'هل التقويم مناسب للبالغين؟',
          en: 'Is orthodontics suitable for adults?',
        },
        answer: {
          ar: 'نعم، يمكن تحريك الأسنان وتصحيح الإطباق بنجاح في مختلف الأعمار بشرط صحة اللثة والعظم.',
          en: 'Yes, teeth can be safely aligned at any adult age provided gums and bone are healthy.',
        },
      },
    ],
  },
  {
    slug: 'dental-implants',
    featured: true,
    icon: 'shield',
    accentGradient: 'from-navy-950 to-navy-800',
    title: {
      ar: 'زراعة الأسنان',
      en: 'Dental Implants',
    },
    shortDesc: {
      ar: 'تعويض الأسنان المفقودة بجذور تيتانيوم متوافقة حيويًا تمنح ثباتًا ومظهرًا طبيعيًا.',
      en: 'Permanent replacement for missing teeth using biocompatible titanium implants.',
    },
    fullDesc: {
      ar: 'تُعد زراعة الأسنان الحل الأمثل لتعويض سن واحد أو عدة أسنان دون المساس بالأسنان المجاورة، مع التخطيط ثلاثي الأبعاد لضمان أعلى درجات الأمان والدقة.',
      en: 'Dental implants replace missing roots without affecting neighboring teeth, utilizing 3D imaging for precise placement, stability, and natural chewing function.',
    },
    duration: {
      ar: 'خطة مرحلية متكاملة',
      en: 'Staged Treatment Plan',
    },
    benefits: [
      {
        ar: 'الحفاظ على عظام الفك ومنع تآكلها بعد فقدان السن.',
        en: 'Preserves jawbone density and prevents bone loss.',
      },
      {
        ar: 'عدم الحاجة لبرد الأسنان السليمة المجاورة.',
        en: 'No grinding down of adjacent healthy teeth.',
      },
      {
        ar: 'ثبات عالٍ وقدرة مضغ قريبة جدًا من السن الطبيعي.',
        en: 'Restores natural biting strength and confidence.',
      },
      {
        ar: 'تعقيم صارم وتخطيط ثلاثي الأبعاد.',
        en: 'Strict sterilization and 3D-guided planning.',
      },
    ],
    steps: [
      {
        title: { ar: 'الأشعة ثلاثية الأبعاد والتخطيط', en: '3D CBCT & Planning' },
        description: {
          ar: 'تقييم كثافة العظم وتحديد المقاس والموضع الدقيق للزرعة.',
          en: 'Evaluating bone volume and planning exact implant positioning.',
        },
      },
      {
        title: { ar: 'وضع الغرسة الطبية', en: 'Implant Placement' },
        description: {
          ar: 'إجراء بسيط تحت التخدير الموضعي مع عناية فائقة براحة المريض.',
          en: 'Gentle procedure under local anesthesia focused on patient comfort.',
        },
      },
      {
        title: { ar: 'تركيب التاج النهائي', en: 'Final Crown Restoration' },
        description: {
          ar: 'بعد الالتئام العظمي، يتم تركيب التاج الخزفي المطابق للون أسنانك.',
          en: 'After osseointegration, a custom ceramic crown is securely attached.',
        },
      },
    ],
    faqs: [
      {
        question: {
          ar: 'هل عملية زراعة الأسنان مؤلمة؟',
          en: 'Is dental implant surgery painful?',
        },
        answer: {
          ar: 'تتم تحت تخدير موضعي فعّال ولا يشعر المريض بألم أثناء الإجراء، مع مسكنات بسيطة بعد الجلسة.',
          en: 'Performed under effective local anesthesia; patients feel no pain during placement and minimal post-op discomfort.',
        },
      },
    ],
  },
  {
    slug: 'root-canal',
    featured: true,
    icon: 'activity',
    accentGradient: 'from-navy-900 to-navy-800',
    title: {
      ar: 'علاج العصب',
      en: 'Root Canal Treatment',
    },
    shortDesc: {
      ar: 'علاج الجذور بأجهزة حديثة لإنقاذ السن الطبيعي وإنهاء الألم في أقل عدد من الجلسات.',
      en: 'Modern rotary endodontics to relieve pain and save your natural tooth.',
    },
    fullDesc: {
      ar: 'نستخدم أجهزة قياس أطوال الجذور الإلكترونية والمبارد الدوارة الحديثة لتنظيف القنوات العصبية بدقة وحشوها بإحكام، مما يحافظ على السن الطبيعي ويمنع تكرار الالتهاب.',
      en: 'Using electronic apex locators and rotary instruments, we thoroughly clean, disinfect, and seal root canals to eliminate infection and preserve your natural tooth.',
    },
    duration: {
      ar: '1 – 2 جلسة',
      en: '1 – 2 Visits',
    },
    benefits: [
      {
        ar: 'تخفيف فوري لألم العصب والالتهابات.',
        en: 'Prompt relief from toothache and nerve inflammation.',
      },
      {
        ar: 'استخدام العازل المطاطي (Rubber Dam) لأقصى تعقيم.',
        en: 'Rubber dam isolation for maximum sterility and safety.',
      },
      {
        ar: 'إنقاذ السن الطبيعي بدلًا من الخلع.',
        en: 'Saves your natural tooth instead of extraction.',
      },
    ],
    steps: [
      {
        title: { ar: 'التخدير والعزل الكامل', en: 'Anesthesia & Isolation' },
        description: {
          ar: 'تخدير مريح وعزل السن لضمان بيئة جافة ومعقمة تمامًا.',
          en: 'Comfortable local anesthesia and sterile rubber dam isolation.',
        },
      },
      {
        title: { ar: 'تنظيف وتشكيل القنوات', en: 'Cleaning & Shaping' },
        description: {
          ar: 'إزالة النسيج الملتهب وتعقيم القنوات بدقة باستخدام أجهزة حديثة.',
          en: 'Removing infected pulp and disinfecting canals with rotary precision.',
        },
      },
      {
        title: { ar: 'حشو القنوات والترميم', en: 'Sealing & Restoration' },
        description: {
          ar: 'إغلاق القنوات بمادة محكمة وتقوية السن بحشوة أو تاج عند الحاجة.',
          en: 'Sealing the canals and restoring tooth strength with a filling or crown.',
        },
      },
    ],
    faqs: [
      {
        question: {
          ar: 'هل يحتاج السن إلى تاج (طربوش) بعد علاج العصب؟',
          en: 'Does a tooth need a crown after root canal?',
        },
        answer: {
          ar: 'في كثير من الضروس الخلفية يُنصح بتركيب تاج لحماية السن من الكسر على المدى الطويل.',
          en: 'Back molars often benefit from a protective crown to prevent future fractures.',
        },
      },
    ],
  },
  {
    slug: 'gum-treatment',
    featured: false,
    icon: 'heartPulse',
    accentGradient: 'from-steel-600 to-navy-800',
    title: {
      ar: 'علاج اللثة',
      en: 'Gum Treatment',
    },
    shortDesc: {
      ar: 'علاج التهابات ونزيف اللثة والجيوب اللثوية لاستعادة صحة الأنسجة الداعمة للأسنان.',
      en: 'Treating gum inflammation, bleeding, and periodontal pockets to protect tooth support.',
    },
    fullDesc: {
      ar: 'اللثة السليمة هي الأساس لأي ابتسامة صحية. نقدم تشخيصًا وعلاجًا متدرجًا لالتهابات اللثة وتراجعها والجيوب اللثوية مع برامج متابعة وقائية مخصصة.',
      en: 'Healthy gums are the foundation of a lasting smile. We diagnose and treat gingivitis, bleeding gums, and periodontal pockets with gentle, targeted care.',
    },
    duration: {
      ar: '30 – 60 دقيقة',
      en: '30 – 60 Minutes',
    },
    benefits: [
      {
        ar: 'إيقاف نزيف اللثة وتقليل التورم والاحمرار.',
        en: 'Stops gum bleeding and reduces swelling.',
      },
      {
        ar: 'التخلص من الروائح غير المرغوبة الناتجة عن التهاب اللثة.',
        en: 'Eliminates bad breath caused by periodontal bacteria.',
      },
      {
        ar: 'حماية العظم الداعم ومنع تخلخل الأسنان.',
        en: 'Protects supporting bone and prevents tooth mobility.',
      },
    ],
    steps: [
      {
        title: { ar: 'قياس صحة اللثة', en: 'Periodontal Assessment' },
        description: {
          ar: 'فحص عمق الجيوب اللثوية وتحديد درجة الالتهاب بدقة.',
          en: 'Measuring pocket depths and evaluating gum attachment.',
        },
      },
      {
        title: { ar: 'التنظيف العميق وتنعيم الجذور', en: 'Deep Scaling & Root Planing' },
        description: {
          ar: 'إزالة الرواسب الجيرية تحت اللثة برفق لتشجيع التئام الأنسجة.',
          en: 'Gentle removal of subgingival tartar to help gums heal tightly.',
        },
      },
      {
        title: { ar: 'المتابعة والوقاية', en: 'Maintenance Plan' },
        description: {
          ar: 'خطة عناية منزلية ومواعيد متابعة لضمان استقرار صحة اللثة.',
          en: 'Personalized home care routine and preventive checkups.',
        },
      },
    ],
    faqs: [
      {
        question: {
          ar: 'ما سبب نزيف اللثة عند تفريش الأسنان؟',
          en: 'Why do gums bleed when brushing?',
        },
        answer: {
          ar: 'غالبًا ما يكون علامة على تراكم البلاك والجير والتهاب اللثة المبكر، ويزول بالعلاج المناسب.',
          en: 'It is usually an early sign of plaque buildup and gingivitis, which resolves with proper treatment.',
        },
      },
    ],
  },
  {
    slug: 'prosthodontics',
    featured: false,
    icon: 'layers',
    accentGradient: 'from-navy-800 to-steel-600',
    title: {
      ar: 'التركيبات',
      en: 'Crowns & Bridges (Prosthodontics)',
    },
    shortDesc: {
      ar: 'تيجان وجسور الزيركون والايماكس لتعويض الأسنان المتضررة أو المفقودة بدقة عالية.',
      en: 'Zirconia and E-max crowns and bridges for durable, natural tooth restoration.',
    },
    fullDesc: {
      ar: 'نصمم التركيبات الثابتة والمتحركة باستخدام خامات خزفية متطورة مثل الزيركون والإيماكس لتوفير قوة مضغ ممتازة ولون متطابق تمامًا مع الأسنان الطبيعية.',
      en: 'Custom fixed and removable prosthetics crafted from high-strength Zirconia and E-max ceramics for seamless aesthetics and reliable chewing function.',
    },
    duration: {
      ar: '2 – 3 زيارات',
      en: '2 – 3 Visits',
    },
    benefits: [
      {
        ar: 'مظهر طبيعي خالٍ من الحواف المعدنية الداكنة.',
        en: 'Metal-free natural appearance with no dark margins.',
      },
      {
        ar: 'قوة تحمل عالية للضروس والأسنان الأمامية.',
        en: 'High fracture resistance for both front and back teeth.',
      },
      {
        ar: 'إطباق مريح ودقة في الحواف لمنع التسوس الثانوي.',
        en: 'Precision marginal fit to protect against secondary decay.',
      },
    ],
    steps: [
      {
        title: { ar: 'تحضير السن وأخذ المقاسات', en: 'Preparation & Impressions' },
        description: {
          ar: 'تجهيز السن بدقة وأخذ مقاس رقمي أو تقليدي عالي الدقة.',
          en: 'Careful tooth shaping and high-accuracy impressions.',
        },
      },
      {
        title: { ar: 'تركيب التاج المؤقت', en: 'Temporary Crown' },
        description: {
          ar: 'حماية السن والحفاظ على الشكل الجمالي لحين تجهيز التركيبة النهائية.',
          en: 'Protecting the tooth and aesthetics while the lab crafts the final piece.',
        },
      },
      {
        title: { ar: 'التجربة والتثبيت الدائم', en: 'Try-in & Permanent Cementation' },
        description: {
          ar: 'فحص اللون والإطباق وتثبيت التركيبة بمادة لاصقة طبية دائمة.',
          en: 'Verifying shade and bite before permanent bonding.',
        },
      },
    ],
    faqs: [
      {
        question: {
          ar: 'ما الفرق بين الزيركون والإيماكس؟',
          en: 'What is the difference between Zirconia and E-max?',
        },
        answer: {
          ar: 'الزيركون يتميز بقوة فائقة تناسب الضروس والجسور، بينما يمتاز الإيماكس بشفافية جمالية عالية للأسنان الأمامية.',
          en: 'Zirconia offers superior strength for molars and bridges, while E-max provides exceptional translucency for front teeth.',
        },
      },
    ],
  },
  {
    slug: 'teeth-cleaning',
    featured: true,
    icon: 'droplets',
    accentGradient: 'from-navy-900 to-steel-600',
    title: {
      ar: 'تنظيف الأسنان وإزالة الجير',
      en: 'Teeth Cleaning & Scaling',
    },
    shortDesc: {
      ar: 'إزالة الجير والتصبغات السطحية بالموجات فوق الصوتية وتلميع الأسنان لحماية اللثة.',
      en: 'Ultrasonic tartar removal and polishing to keep gums healthy and breath fresh.',
    },
    fullDesc: {
      ar: 'جلسة وقائية أساسية يُنصح بها كل 6 أشهر لإزالة الجير المتراكم الذي لا تصل إليه الفرشاة، مع تلميع الأسنان لإزالة التصبغات الخفيفة ومنحك إحساسًا بالانتعاش.',
      en: 'An essential preventive visit recommended every 6 months to remove calcified tartar with ultrasonic technology, followed by gentle polishing for a smooth, fresh finish.',
    },
    duration: {
      ar: '30 دقيقة',
      en: '30 Minutes',
    },
    benefits: [
      {
        ar: 'الوقاية من التهابات اللثة وتسوس الأسنان.',
        en: 'Prevents gum disease and reduces cavity risk.',
      },
      {
        ar: 'إزالة التصبغات السطحية واستعادة لمعان الأسنان.',
        en: 'Removes surface stains and restores natural luster.',
      },
      {
        ar: 'إجراء سريع ومريح بدون ألم.',
        en: 'Quick, comfortable, and gentle procedure.',
      },
    ],
    steps: [
      {
        title: { ar: 'إزالة الجير بالموجات فوق الصوتية', en: 'Ultrasonic Scaling' },
        description: {
          ar: 'تفكيك الرواسب الجيرية بلطف حول الأسنان وخط اللثة.',
          en: 'Gently dislodging tartar deposits along teeth and gumline.',
        },
      },
      {
        title: { ar: 'تلميع الأسنان', en: 'Polishing' },
        description: {
          ar: 'تنعيم سطح الأسنان بمعجون خاص لإزالة البقع السطحية.',
          en: 'Buffing tooth surfaces to remove stains and slow plaque buildup.',
        },
      },
      {
        title: { ar: 'فحص وقائي شامل', en: 'Preventive Checkup' },
        description: {
          ar: 'مراجعة حالة الأسنان واللثة واكتشاف أي مشكلة في بدايتها.',
          en: 'Routine inspection to catch minor concerns early.',
        },
      },
    ],
    faqs: [
      {
        question: {
          ar: 'هل إزالة الجير تضعف مينا الأسنان؟',
          en: 'Does scaling weaken tooth enamel?',
        },
        answer: {
          ar: 'لا على الإطلاق، الجهاز يزيل الجير المتراكم فقط ولا يخدش طبقة المينا السليمة.',
          en: 'Not at all. Ultrasonic scaling targets calcified tartar without harming healthy enamel.',
        },
      },
    ],
  },
  {
    slug: 'dental-fillings',
    featured: false,
    icon: 'checkCircle',
    accentGradient: 'from-steel-600 to-navy-950',
    title: {
      ar: 'حشو الأسنان',
      en: 'Dental Fillings',
    },
    shortDesc: {
      ar: 'حشوات تجميلية بلون السن الطبيعي لعلاج التسوس واستعادة شكل السن ووظيفته.',
      en: 'Tooth-colored composite fillings that restore decayed teeth seamlessly.',
    },
    fullDesc: {
      ar: 'نعتمد على الحشوات الضوئية التجميلية عالية الجودة التي تندمج تمامًا مع لون السن الطبيعي وتوفر متانة ممتازة دون استخدام الحشوات المعدنية التقليدية.',
      en: 'We use high-grade tooth-colored composite resins that blend invisibly with natural enamel while restoring strength and preventing further decay.',
    },
    duration: {
      ar: '30 – 45 دقيقة',
      en: '30 – 45 Minutes',
    },
    benefits: [
      {
        ar: 'تطابق تام مع لون السن الطبيعي.',
        en: 'Seamless shade match with natural teeth.',
      },
      {
        ar: 'إزالة التسوس بدقة والحفاظ على أكبر جزء من السن.',
        en: 'Conservative decay removal preserving healthy structure.',
      },
      {
        ar: 'تصلب فوري يسمح بالأكل بعد زوال التخدير مباشرة.',
        en: 'Instant light-curing for immediate durability.',
      },
    ],
    steps: [
      {
        title: { ar: 'تنظيف التسوس', en: 'Decay Removal' },
        description: {
          ar: 'إزالة الجزء المتسوس فقط تحت تخدير موضعي مريح.',
          en: 'Gentle removal of decayed tissue under local anesthesia.',
        },
      },
      {
        title: { ar: 'بناء الحشوة التجميلية', en: 'Composite Layering' },
        description: {
          ar: 'وضع مادة الحشو على طبقات وتشكيلها لتطابق تضاريس السن الطبيعي.',
          en: 'Layering and sculpting composite resin to match natural anatomy.',
        },
      },
      {
        title: { ar: 'التلميع وضبط الإطباق', en: 'Bite Check & Polishing' },
        description: {
          ar: 'التأكد من راحة العضة وتلميع الحشوة لتبدو طبيعية تمامًا.',
          en: 'Adjusting the bite and polishing for a smooth, invisible finish.',
        },
      },
    ],
    faqs: [
      {
        question: {
          ar: 'هل يمكن استبدال الحشوات المعدنية القديمة بحشوات تجميلية؟',
          en: 'Can old silver fillings be replaced with white ones?',
        },
        answer: {
          ar: 'نعم، يمكن استبدالها بأمان بحشوات ضوئية بلون السن بعد تقييم حالة الضرس.',
          en: 'Yes, they can be safely replaced with tooth-colored composite after clinical evaluation.',
        },
      },
    ],
  },
];

export function getServiceBySlug(slug: string): DentalService | undefined {
  return DENTAL_SERVICES.find((s) => s.slug === slug);
}
