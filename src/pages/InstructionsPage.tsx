import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, ClipboardList } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SectionHeader } from '../components/SectionHeader';
import { RevealSection } from '../components/MotionPrimitives';

const INSTRUCTIONS_DATA = [
  {
    id: 'whitening',
    title: { ar: 'تبييض الأسنان', en: 'Teeth Whitening' },
    before: [
      { ar: 'تنظيف الأسنان وإزالة الجير قبل الجلسة لضمان تجانس اللون.', en: 'Complete scaling/cleaning beforehand for even brightening.' },
      { ar: 'إبلاغ الطبيب إذا كنت تعاني من حساسية أسنان مزمنة.', en: 'Inform the doctor of any chronic tooth sensitivity.' },
    ],
    after: [
      { ar: 'تجنب القهوة، الشاي، التدخين، والمشروبات الملونة لمدة 48 ساعة.', en: 'Avoid coffee, tea, smoking, and dark foods for 48 hours.' },
      { ar: 'استخدام معجون للأسنان الحساسة إذا شعرت بحساسية مؤقتة.', en: 'Use desensitizing toothpaste if mild sensitivity occurs.' },
    ],
  },
  {
    id: 'implants',
    title: { ar: 'زراعة الأسنان والخلع الجراحي', en: 'Dental Implants & Oral Surgery' },
    before: [
      { ar: 'تناول وجبة خفيفة قبل الموعد وعدم الحضور على معدة فارغة.', en: 'Eat a light meal before your visit unless instructed otherwise.' },
      { ar: 'إبلاغ الطبيب بجميع الأدوية أو الأمراض المزمنة (كالسكري أو الضغط).', en: 'Disclose all medications and chronic conditions.' },
    ],
    after: [
      { ar: 'العض على قطعة الشاش المعقمة لمدة 30–45 دقيقة بعد الإجراء.', en: 'Bite gently on sterile gauze for 30–45 minutes.' },
      { ar: 'استخدام كمادات باردة خارجيًا وتجنب المضمضة العنيفة في أول 24 ساعة.', en: 'Apply cold compresses and avoid vigorous rinsing for 24 hours.' },
      { ar: 'تجنب الأطعمة الساخنة والصلبة والتدخين خلال الأيام الأولى.', en: 'Stick to soft cool foods and avoid smoking during early healing.' },
    ],
  },
  {
    id: 'root-canal',
    title: { ar: 'علاج العصب والتركيبات', en: 'Root Canal & Crowns' },
    before: [
      { ar: 'تجنب تناول مسكنات قوية قبل الفحص مباشرة حتى لا تخفي الأعراض التشخيصية.', en: 'Avoid masking symptoms right before diagnostic testing unless advised.' },
    ],
    after: [
      { ar: 'عدم المضغ على الضرس المعالج حتى يزول التخدير تمامًا.', en: 'Avoid chewing on the treated side until numbness wears off.' },
      { ar: 'الالتزام بموعد التركيبة النهائية (التاج) لحماية الضرس من الكسر.', en: 'Complete the final crown visit promptly to protect the tooth.' },
    ],
  },
];

export const InstructionsPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const [selectedId, setSelectedId] = useState(INSTRUCTIONS_DATA[0].id);

  useEffect(() => {
    document.title =
      lang === 'ar'
        ? 'تعليمات ما قبل وبعد العلاج | عيادة د. محمد باسم'
        : 'Pre & Post-Treatment Instructions | Dr. Mohamed Bassem';
  }, [lang]);

  const current = INSTRUCTIONS_DATA.find((x) => x.id === selectedId) ?? INSTRUCTIONS_DATA[0];

  return (
    <div className="bg-surface-50 dark:bg-dark-bg min-h-[75vh] py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          as="h1"
          eyebrow={lang === 'ar' ? 'دليل المريض' : 'Patient Care Guide'}
          title={
            lang === 'ar'
              ? 'تعليمات وإرشادات ما قبل وبعد العلاج'
              : 'Pre & Post-Treatment Instructions'
          }
          subtitle={
            lang === 'ar'
              ? 'إرشادات طبية مبسطة تساعدك على الاستعداد للجلسة والتعافي السريع بعدها.'
              : 'Clear clinical guidelines to help you prepare for your visit and recover smoothly.'
          }
        />

        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          {INSTRUCTIONS_DATA.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                selectedId === item.id
                  ? 'bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text shadow-sm'
                  : 'bg-white dark:bg-dark-card text-steel-600 dark:text-dark-muted border border-silver-300 dark:border-dark-border hover:border-navy-900'
              }`}
            >
              {t(item.title)}
            </button>
          ))}
        </div>

        <RevealSection className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text flex items-center justify-center">
                <ClipboardList className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-extrabold text-navy-900 dark:text-dark-text">
                {lang === 'ar' ? 'قبل الجلسة' : 'Before Treatment'}
              </h2>
            </div>
            <ul className="space-y-3">
              {current.before.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base text-steel-600 dark:text-dark-muted">
                  <CheckCircle2 className="w-5 h-5 text-navy-900 dark:text-dark-primary shrink-0 mt-0.5" />
                  <span>{t(b)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-steel-600 dark:bg-dark-elevated text-white dark:text-dark-primary flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-extrabold text-navy-900 dark:text-dark-text">
                {lang === 'ar' ? 'بعد الجلسة' : 'After Treatment'}
              </h2>
            </div>
            <ul className="space-y-3">
              {current.after.map((a, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base text-steel-600 dark:text-dark-muted">
                  <CheckCircle2 className="w-5 h-5 text-steel-600 dark:text-dark-primary shrink-0 mt-0.5" />
                  <span>{t(a)}</span>
                </li>
              ))}
            </ul>
          </div>
        </RevealSection>

        <div className="mt-10 text-center">
          <Link
            to="/book"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold hover:bg-steel-600 transition-colors"
          >
            <CalendarCheck className="w-5 h-5" />
            <span>{lang === 'ar' ? 'احجز موعدك الآن' : 'Book Your Appointment'}</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
