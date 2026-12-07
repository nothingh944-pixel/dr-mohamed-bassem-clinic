import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const NotFoundPage: React.FC = () => {
  const { lang } = useLanguage();
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center bg-white dark:bg-dark-bg">
      <div className="text-6xl font-extrabold text-steel-600 dark:text-dark-primary">404</div>
      <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-dark-text">
        {lang === 'ar' ? 'الصفحة غير موجودة' : 'Page Not Found'}
      </h1>
      <p className="mt-2 text-steel-600 dark:text-dark-muted max-w-md">
        {lang === 'ar'
          ? 'عذرًا، الصفحة التي تبحث عنها غير متاحة. يمكنك العودة إلى الصفحة الرئيسية.'
          : 'Sorry, the page you are looking for could not be found.'}
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold hover:bg-steel-600 transition-colors"
      >
        <Home className="w-4 h-4" />
        <span>{lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}</span>
      </Link>
    </div>
  );
};
