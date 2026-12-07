import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Lock, Mail, MapPin, Phone } from 'lucide-react';
import { CLINIC_CONFIG } from '../config/clinic';
import { useLanguage } from '../context/LanguageContext';
import { useClinicData } from '../context/ClinicDataContext';
import { ClinicLogo } from './DentalVisuals';

export const Footer: React.FC = () => {
  const { lang, t } = useLanguage();
  const { services, content } = useClinicData();
  const year = new Date().getFullYear();

  const visibleServices = services.filter((s) => s.visible).slice(0, 6);

  return (
    <footer className="bg-navy-900 dark:bg-dark-card text-silver-300 dark:text-dark-muted border-t border-silver-400/20 dark:border-dark-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <ClinicLogo size="md" />
              <div>
                <div className="text-lg font-extrabold text-white dark:text-dark-text">
                  {t(CLINIC_CONFIG.doctorName)}
                </div>
                <div className="text-xs text-silver-400 font-medium">
                  {t(CLINIC_CONFIG.specialty)}
                </div>
              </div>
            </Link>
            <p className="text-sm text-silver-400 dark:text-dark-muted leading-relaxed">
              {lang === 'ar'
                ? 'رعاية طبية وتجميلية متكاملة للأسنان في بيئة هادئة ومعقمة بمعايير عالمية.'
                : 'Comprehensive medical and cosmetic dental care in a calm, globally sterilized environment.'}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold text-white dark:text-dark-text uppercase tracking-wider mb-4">
              {lang === 'ar' ? 'روابط سريعة' : 'Quick Links'}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: '/', label: { ar: 'الرئيسية', en: 'Home' } },
                { to: '/about', label: { ar: 'عن الدكتور', en: 'About Dr. Bassem' } },
                { to: '/services', label: { ar: 'الخدمات الطبية', en: 'Our Services' } },
                { to: '/instructions', label: { ar: 'تعليمات العلاج', en: 'Care Instructions' } },
                { to: '/faq', label: { ar: 'الأسئلة الشائعة', en: 'FAQ' } },
                { to: '/book', label: { ar: 'حجز موعد', en: 'Book Appointment' } },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-silver-400 hover:text-white dark:hover:text-dark-primary transition-colors duration-200"
                  >
                    {t(link.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Links */}
          <div>
            <h3 className="text-sm font-bold text-white dark:text-dark-text uppercase tracking-wider mb-4">
              {lang === 'ar' ? 'أبرز الخدمات' : 'Featured Services'}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {visibleServices.map((service) => (
                <li key={service.slug}>
                  <Link
                    to={`/services/${service.slug}`}
                    className="text-silver-400 hover:text-white dark:hover:text-dark-primary transition-colors duration-200"
                  >
                    {t(service.title)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-sm font-bold text-white dark:text-dark-text uppercase tracking-wider mb-4">
              {lang === 'ar' ? 'بيانات التواصل (مؤقتة)' : 'Contact Info (Placeholder)'}
            </h3>
            <ul className="space-y-3 text-sm text-silver-400 dark:text-dark-muted">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-silver-400 dark:text-dark-primary shrink-0 mt-1" />
                <div>
                  <span dir="ltr" className="text-white dark:text-dark-text font-medium block">
                    {content.contactPhone}
                  </span>
                  <span className="text-xs text-silver-500">
                    {t(CLINIC_CONFIG.contact.phonePlaceholderNote)}
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-silver-400 dark:text-dark-primary shrink-0 mt-1" />
                <span className="break-all">{content.contactEmail}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-silver-400 dark:text-dark-primary shrink-0 mt-1" />
                <span>{t(content.contactAddress)}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-silver-400 dark:text-dark-primary shrink-0 mt-1" />
                <span>{t(content.workingHoursText)}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-silver-400/20 dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-silver-500">
          <p>
            © {year} {t(CLINIC_CONFIG.clinicTitle)}.{' '}
            {lang === 'ar' ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
          </p>
          <div className="flex items-center gap-4">
            <Link
              to="/portal"
              className="text-silver-400 hover:text-white dark:hover:text-dark-primary transition-colors"
            >
              {lang === 'ar' ? 'بوابة المريض' : 'Patient Portal'}
            </Link>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1 text-silver-400 hover:text-white dark:hover:text-dark-primary transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'دخول الإدارة' : 'Staff / Admin Login'}</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
