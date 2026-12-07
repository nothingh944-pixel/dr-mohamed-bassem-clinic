import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useClinicData } from '../context/ClinicDataContext';

export const QuickContactBar: React.FC = () => {
  const { lang } = useLanguage();
  const { content } = useClinicData();
  const [notice, setNotice] = useState<string | null>(null);

  const triggerNotice = (msgAr: string, msgEn: string) => {
    setNotice(lang === 'ar' ? msgAr : msgEn);
    setTimeout(() => setNotice(null), 3500);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2.5">
        <a
          href={`tel:${content.contactPhone.replace(/\s+/g, '')}`}
          onClick={(e) => {
            e.preventDefault();
            triggerNotice(
              `رقم العيادة التجريبي: ${content.contactPhone}`,
              `Demo Clinic Phone: ${content.contactPhone}`
            );
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs sm:text-sm font-bold hover:bg-steel-600 dark:hover:bg-dark-silver transition-colors"
        >
          <Phone className="w-4 h-4" />
          <span>{lang === 'ar' ? 'اتصال بالعيادة' : 'Call Clinic'}</span>
        </a>

        <button
          type="button"
          onClick={() =>
            triggerNotice(
              'زر WhatsApp جاهز للربط برقم العيادة الفعلي عند النشر.',
              'WhatsApp button ready to connect to your official clinic number.'
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 dark:bg-emerald-600 text-white text-xs sm:text-sm font-bold hover:bg-emerald-800 transition-colors cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" />
          <span>WhatsApp</span>
        </button>

        <Link
          to="/contact"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-xs sm:text-sm font-bold hover:bg-surface-50 dark:hover:bg-dark-card transition-colors"
        >
          <MapPin className="w-4 h-4 text-steel-600 dark:text-dark-primary" />
          <span>{lang === 'ar' ? 'موقع العيادة' : 'Clinic Location'}</span>
        </Link>
      </div>
      {notice && (
        <p className="text-xs font-medium text-steel-600 dark:text-dark-muted bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border rounded-xl px-3 py-2">
          {notice}
        </p>
      )}
    </div>
  );
};
