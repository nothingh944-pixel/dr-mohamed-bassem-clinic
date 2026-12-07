import { BilingualText } from '../config/clinic';

export interface ClinicFeature {
  id: string;
  icon: 'shieldCheck' | 'cpu' | 'heartHandshake' | 'clock';
  title: BilingualText;
  description: BilingualText;
}

export interface TestimonialItem {
  id: string;
  author: BilingualText;
  serviceTag: BilingualText;
  quote: BilingualText;
  rating: number;
}

export interface GeneralFaq {
  question: BilingualText;
  answer: BilingualText;
}

export const CLINIC_FEATURES: ClinicFeature[] = [
  {
    id: 'sterilization',
    icon: 'shieldCheck',
    title: {
      ar: 'تعقيم بمعايير عالمية',
      en: 'Global Sterilization Standards',
    },
    description: {
      ar: 'بروتوكولات تعقيم صارمة للأدوات والأسطح وأكياس تعقيم أحادية الاستخدام لكل مريض.',
      en: 'Strict multi-stage autoclave sterilization and single-use sealed instruments for every patient.',
    },
  },
  {
    id: 'technology',
    icon: 'cpu',
    title: {
      ar: 'أجهزة تشخيص وعلاج حديثة',
      en: 'Modern Digital Dentistry',
    },
    description: {
      ar: 'تقنيات رقمية دقيقة لتقليل وقت الجلسة وضمان أعلى دقة في التشخيص والنتائج.',
      en: 'Precision digital diagnostics and modern equipment for faster, more comfortable visits.',
    },
  },
  {
    id: 'comfort',
    icon: 'heartHandshake',
    title: {
      ar: 'رعاية مريحة بدون توتر',
      en: 'Gentle, Stress-Free Care',
    },
    description: {
      ar: 'شرح واضح لكل خطوة قبل البدء مع اهتمام خاص براحة المريض وتخفيف القلق.',
      en: 'Clear step-by-step communication and gentle techniques designed around patient comfort.',
    },
  },
  {
    id: 'punctuality',
    icon: 'clock',
    title: {
      ar: 'تنظيم دقيق للمواعيد',
      en: 'Respect for Your Time',
    },
    description: {
      ar: 'نظام مواعيد منظم لتقليل وقت الانتظار ومنح كل حالة الوقت الكافي للفحص والعلاج.',
      en: 'Well-structured scheduling to minimize waiting times and dedicate full attention to your visit.',
    },
  },
];

// Clearly marked sample/placeholder testimonials for UI demonstration
export const SAMPLE_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    author: { ar: 'مريض تجريبي (نموذج عرض)', en: 'Sample Patient (Demo)' },
    serviceTag: { ar: 'تنظيف وتبييض الأسنان', en: 'Cleaning & Whitening' },
    quote: {
      ar: 'تعامل راقٍ جدًا وشرح مفصل لكل خطوة قبل البدء، والاهتمام بالنظافة والتعقيم واضح من أول لحظة.',
      en: 'Very refined care and clear explanation of every step before starting. Cleanliness and sterilization are top-notch.',
    },
    rating: 5,
  },
  {
    id: 't2',
    author: { ar: 'مريضة تجريبية (نموذج عرض)', en: 'Sample Patient (Demo)' },
    serviceTag: { ar: 'علاج العصب والتركيبات', en: 'Root Canal & Crown' },
    quote: {
      ar: 'كنت متخوفة من علاج العصب، لكن الجلسة كانت هادئة ومريحة جدًا بدون ألم يُذكر.',
      en: 'I was anxious about root canal treatment, yet the session was calm, gentle, and virtually painless.',
    },
    rating: 5,
  },
  {
    id: 't3',
    author: { ar: 'مريض تجريبي (نموذج عرض)', en: 'Sample Patient (Demo)' },
    serviceTag: { ar: 'تجميل الأسنان', en: 'Cosmetic Dentistry' },
    quote: {
      ar: 'نتيجة طبيعية جدًا ومتناسقة، والعيادة منظمة والمواعيد منضبطة.',
      en: 'Very natural and harmonious result, with an organized clinic and punctual appointments.',
    },
    rating: 5,
  },
];

export const GENERAL_FAQS: GeneralFaq[] = [
  {
    question: {
      ar: 'كيف يمكنني حجز موعد في العيادة؟',
      en: 'How can I book an appointment at the clinic?',
    },
    answer: {
      ar: 'يمكنك الحجز بسهولة عبر صفحة "احجز موعد" واختيار الخدمة والتاريخ والوقت المناسبين، كما يمكنك التواصل عبر الهاتف أو صفحة تواصل معنا.',
      en: 'You can book easily through our Book Appointment page by choosing your preferred service, date, and time, or reach out via our Contact page.',
    },
  },
  {
    question: {
      ar: 'كم مرة يُنصح بزيارة طبيب الأسنان للفحص الدوري؟',
      en: 'How often should I visit the dentist for a checkup?',
    },
    answer: {
      ar: 'يُنصح بزيارة طبيب الأسنان كل 6 أشهر لإجراء الفحص الدوري وتنظيف الأسنان وإزالة الجير، مما يساعد على اكتشاف أي مشكلة في بدايتها.',
      en: 'A routine checkup and professional cleaning every 6 months is recommended to maintain gum health and catch minor issues early.',
    },
  },
  {
    question: {
      ar: 'هل تتوفر خطط علاجية مخصصة قبل البدء في التجميل أو الزراعة؟',
      en: 'Do I receive a customized treatment plan before cosmetic or implant work?',
    },
    answer: {
      ar: 'نعم، بعد الفحص والتشخيص يتم شرح الخيارات المتاحة، عدد الجلسات المتوقع، وخطة العلاج المناسبة لحالتك بوضوح تام.',
      en: 'Yes, after a thorough exam, we walk you through all suitable options, expected visits, and a clear tailored plan before starting.',
    },
  },
  {
    question: {
      ar: 'ما هي إجراءات التعقيم المتبعة داخل العيادة؟',
      en: 'What sterilization protocols are followed in the clinic?',
    },
    answer: {
      ar: 'تخضع جميع الأدوات لدورات تعقيم قياسية وتُغلف في أكياس معقمة تُفتح أمام المريض، مع تعقيم شامل لكرسي الأسنان والأسطح بين كل زيارة وأخرى.',
      en: 'All instruments undergo standard autoclave sterilization in sealed pouches opened chairside, alongside full surface disinfection between visits.',
    },
  },
];

// Editable Doctor Profile — NO fabricated degrees or fake years of experience
export const DOCTOR_PROFILE = {
  bio: {
    ar: 'د. محمد باسم — طبيب أسنان يضع صحة المريض وراحته في مقدمة أولوياته، مع التركيز على الدقة الطبية، العلاج التحفظي، وتقديم تجربة علاجية هادئة وموثوقة وفق أحدث معايير طب الأسنان.',
    en: 'Dr. Mohamed Bassem is a dental practitioner dedicated to patient-centered care, clinical precision, conservative dentistry, and delivering a calm, trustworthy experience aligned with modern dental standards.',
  },
  qualificationsPlaceholder: [
    {
      ar: '[يُضاف المؤهل العلمي الأساسي هنا — مثال: بكالوريوس طب وجراحة الفم والأسنان، اسم الجامعة]',
      en: '[Add Primary Dental Degree Here — e.g., BDS / DDS, University Name]',
    },
    {
      ar: '[تُضاف الدبلومات أو الدراسات العليا هنا — مثال: دبلومة / ماجستير في التخصص]',
      en: '[Add Postgraduate Diplomas / Master’s Degrees Here]',
    },
    {
      ar: '[تُضاف الشهادات والدورات التدريبية المعتمدة هنا]',
      en: '[Add Accredited Certifications & Specialized Courses Here]',
    },
  ],
  experiencePlaceholder: [
    {
      ar: '[يُضاف المسمى الوظيفي وسنوات الخبرة الفعلية هنا عند التحديث]',
      en: '[Add Actual Clinical Roles & Years of Experience Here]',
    },
    {
      ar: '[تُضاف المستشفيات أو المراكز الطبية السابقة إن وجدت]',
      en: '[Add Previous Hospitals or Medical Centers if Applicable]',
    },
    {
      ar: '[تُضاف العضويات المهنية أو المؤتمرات الطبية]',
      en: '[Add Professional Memberships or Medical Associations]',
    },
  ],
  philosophy: {
    ar: 'نؤمن بأن زيارة طبيب الأسنان يجب أن تكون تجربة مريحة وواضحة خالية من القلق. نستمع جيدًا لشكوى كل مريض، نشرح الخيارات العلاجية بشفافية، ونلتزم بالحفاظ على الأسنان الطبيعية لأطول فترة ممكنة.',
    en: 'We believe a dental visit should be calm, transparent, and stress-free. We listen carefully to every patient, explain all treatment options clearly, and prioritize preserving natural teeth.',
  },
  treatmentAdvantages: [
    {
      title: { ar: 'التشخيص الدقيق أولاً', en: 'Diagnosis-First Approach' },
      desc: {
        ar: 'عدم التسرع في الإجراءات والبدء بفحص شامل وتحديد السبب الجذري للمشكلة.',
        en: 'Thorough clinical evaluation to address the root cause before any intervention.',
      },
    },
    {
      title: { ar: 'العلاج التحفظي', en: 'Conservative Dentistry' },
      desc: {
        ar: 'الحفاظ على أكبر قدر ممكن من بنية السن الطبيعية وتجنب التدخلات غير الضرورية.',
        en: 'Preserving maximum natural tooth structure and avoiding unnecessary procedures.',
      },
    },
    {
      title: { ar: 'الوضوح والشفافية', en: 'Clarity & Transparency' },
      desc: {
        ar: 'مناقشة خطة العلاج والبدائل المتاحة وعدد الجلسات بوضوح قبل البدء.',
        en: 'Discussing treatment plans, alternatives, and timelines openly before starting.',
      },
    },
    {
      title: { ar: 'المتابعة المستمرة', en: 'Ongoing Follow-up' },
      desc: {
        ar: 'إرشادات واضحة للعناية بعد العلاج ومتابعة دورية لضمان استدامة النتائج.',
        en: 'Clear post-treatment guidance and periodic follow-ups for lasting results.',
      },
    },
  ],
};
