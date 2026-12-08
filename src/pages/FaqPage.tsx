import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useClinicData } from '../context/ClinicDataContext';
import { SectionHeader } from '../components/SectionHeader';
import { Accordion } from '../components/Accordion';
import { RevealSection } from '../components/MotionPrimitives';

export const FaqPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { content, services } = useClinicData();
  const [query, setQuery] = useState('');

  useEffect(() => {
    document.title =
      lang === 'ar'
        ? 'الأسئلة الشائعة | عيادة د. محمد باسم'
        : 'FAQ | Dr. Mohamed Bassem Clinic';
  }, [lang]);

  const allFaqs = [
    ...content.faqs,
    ...services.filter((s) => s.visible).flatMap((s) => s.faqs),
  ];

  const filtered = allFaqs.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.question.ar.toLowerCase().includes(q) ||
      item.question.en.toLowerCase().includes(q) ||
      item.answer.ar.toLowerCase().includes(q) ||
      item.answer.en.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-surface-50 dark:bg-dark-bg min-h-[75vh] py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          as="h1"
          eyebrow={lang === 'ar' ? 'مركز المساعدة' : 'Help Center'}
          title={lang === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
          subtitle={
            lang === 'ar'
              ? 'إجابات وافية حول الحجز، إجراءات التعقيم، ومختلف علاجات الأسنان.'
              : 'Answers about booking, sterilization standards, and dental treatments.'
          }
        />

        <RevealSection className="mt-8 relative">
          <Search className="w-5 h-5 text-silver-500 dark:text-dark-muted absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'ar' ? 'ابحث في الأسئلة الشائعة...' : 'Search FAQs...'}
            className="w-full ps-12 pe-4 py-3 rounded-2xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border text-sm text-navy-900 dark:text-dark-text placeholder:text-silver-500 focus:outline-none focus:ring-2 focus:ring-navy-900/15 dark:focus:ring-dark-primary/30"
          />
        </RevealSection>

        <RevealSection delay={0.05} className="mt-8">
          <Accordion
            items={filtered.map((f) => ({
              question: t(f.question),
              answer: t(f.answer),
            }))}
          />
        </RevealSection>
      </div>
    </div>
  );
};
