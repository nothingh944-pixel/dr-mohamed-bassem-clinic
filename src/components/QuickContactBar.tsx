import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { CLINIC_CONFIG } from '../config/clinic';
import { useLanguage } from '../context/LanguageContext';
import { useClinicData } from '../context/ClinicDataContext';

export const QuickContactBar: React.FC = () => {
  const { lang } = useLanguage();
  const { content } = useClinicData();

  const cleanPhone = content.contactPhone.replace(/\s+/g, '');
  const whatsappUrl = `https://wa.me/${
    cleanPhone.startsWith('0') ? `2${cleanPhone}` : cleanPhone.replace(/^\+/, '')
  }`;

  return (
    <div className="flex flex-wrap gap-2.5">
      <a
        href={`tel:${cleanPhone}`}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs sm:text-sm font-bold hover:bg-steel-600 dark:hover:bg-dark-silver transition-colors"
      >
        <Phone className="w-4 h-4" />
        <span dir="ltr">{content.contactPhone || CLINIC_CONFIG.contact.phoneDisplay}</span>
      </a>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 dark:bg-emerald-600 text-white text-xs sm:text-sm font-bold hover:bg-emerald-800 transition-colors"
      >
        <MessageCircle className="w-4 h-4" />
        <span>WhatsApp</span>
      </a>

      <Link
        to="/contact"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-xs sm:text-sm font-bold hover:bg-surface-50 dark:hover:bg-dark-card transition-colors"
      >
        <MapPin className="w-4 h-4 text-steel-600 dark:text-dark-silver" />
        <span>{lang === 'ar' ? 'موقع العيادة' : 'Clinic Location'}</span>
      </Link>
    </div>
  );
};
