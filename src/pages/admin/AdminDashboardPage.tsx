import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  CalendarClock,
  CalendarX,
  Sparkles,
  Users,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinicData } from '../../context/ClinicDataContext';
import { RevealSection, StaggerGrid, StaggerItem } from '../../components/MotionPrimitives';

export const AdminDashboardPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { appointments, patients, services } = useClinicData();

  useEffect(() => {
    document.title =
      lang === 'ar' ? 'لوحة المؤشرات | الإدارة' : 'Dashboard | Clinic Admin';
  }, [lang]);

  const todayISO = new Date().toISOString().slice(0, 10);
  const todayBookings = appointments.filter((a) => a.date === todayISO);
  const newBookings = appointments.filter((a) => a.status === 'new');
  const confirmedBookings = appointments.filter((a) => a.status === 'confirmed');
  const cancelledBookings = appointments.filter((a) => a.status === 'cancelled');

  const kpis = [
    {
      label: { ar: 'إجمالي المرضى', en: 'Total Patients' },
      value: patients.length,
      icon: Users,
    },
    {
      label: { ar: 'حجوزات اليوم', en: 'Today Bookings' },
      value: todayBookings.length,
      icon: CalendarClock,
    },
    {
      label: { ar: 'الحجوزات الجديدة', en: 'New Bookings' },
      value: newBookings.length,
      icon: Sparkles,
    },
    {
      label: { ar: 'الحجوزات المؤكدة', en: 'Confirmed' },
      value: confirmedBookings.length,
      icon: CalendarCheck,
    },
    {
      label: { ar: 'الحجوزات الملغاة', en: 'Cancelled' },
      value: cancelledBookings.length,
      icon: CalendarX,
    },
  ];

  // Weekly & Monthly illustrative bar data (derived + demo distribution)
  const weeklyData = [
    { label: lang === 'ar' ? 'السبت' : 'Sat', count: 6 },
    { label: lang === 'ar' ? 'الأحد' : 'Sun', count: 8 },
    { label: lang === 'ar' ? 'الإثنين' : 'Mon', count: 5 },
    { label: lang === 'ar' ? 'الثلاثاء' : 'Tue', count: 9 },
    { label: lang === 'ar' ? 'الأربعاء' : 'Wed', count: 7 },
    { label: lang === 'ar' ? 'الخميس' : 'Thu', count: 10 },
  ];

  const monthlyData = [
    { label: lang === 'ar' ? 'أسبوع 1' : 'W1', count: 28 },
    { label: lang === 'ar' ? 'أسبوع 2' : 'W2', count: 34 },
    { label: lang === 'ar' ? 'أسبوع 3' : 'W3', count: 31 },
    { label: lang === 'ar' ? 'أسبوع 4' : 'W4', count: 40 },
  ];

  const getServiceTitle = (slug: string) => {
    const s = services.find((x) => x.slug === slug);
    return s ? t(s.title) : slug;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text">
            {lang === 'ar' ? 'نظرة عامة على العيادة' : 'Clinic Overview'}
          </h1>
          <p className="text-xs sm:text-sm text-steel-600 dark:text-dark-muted">
            {lang === 'ar'
              ? 'إحصائيات تجريبية فورية مرتبطة بحجوزات وملفات النظام.'
              : 'Live demo metrics connected to system bookings and records.'}
          </p>
        </div>
        <Link
          to="/admin/bookings"
          className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs sm:text-sm font-bold hover:bg-steel-600 transition-colors"
        >
          {lang === 'ar' ? 'إدارة الحجوزات' : 'Manage Bookings'}
        </Link>
      </div>

      {/* KPI Grid */}
      <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <StaggerItem key={idx}>
              <div className="luxury-card h-full rounded-2xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-4 sm:p-5 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5 text-navy-900 dark:text-dark-primary" />
                </div>
                <div className="text-2xl font-extrabold text-navy-900 dark:text-dark-text">
                  {kpi.value}
                </div>
                <div className="text-xs font-semibold text-steel-600 dark:text-dark-muted mt-0.5">
                  {t(kpi.label)}
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerGrid>

      {/* Weekly & Monthly Charts */}
      <RevealSection className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 shadow-xs">
          <h2 className="text-base font-extrabold text-navy-900 dark:text-dark-text mb-1">
            {lang === 'ar' ? 'إحصائيات الحجوزات الأسبوعية (تجريبي)' : 'Weekly Bookings (Demo)'}
          </h2>
          <p className="text-xs text-steel-600 dark:text-dark-muted mb-5">
            {lang === 'ar' ? 'توزيع المواعيد خلال أيام العمل' : 'Appointments across working days'}
          </p>
          <div className="h-44 flex items-end justify-between gap-3 pt-4">
            {weeklyData.map((bar) => (
              <div key={bar.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-xs font-bold text-navy-900 dark:text-dark-text">{bar.count}</span>
                <div
                  className="w-full max-w-[42px] rounded-t-xl bg-navy-900 dark:bg-dark-primary transition-all duration-500"
                  style={{ height: `${(bar.count / 10) * 100}%` }}
                />
                <span className="text-[11px] font-semibold text-steel-600 dark:text-dark-muted">
                  {bar.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 shadow-xs">
          <h2 className="text-base font-extrabold text-navy-900 dark:text-dark-text mb-1">
            {lang === 'ar' ? 'الأداء الشهري للزيارات (تجريبي)' : 'Monthly Visits Trend (Demo)'}
          </h2>
          <p className="text-xs text-steel-600 dark:text-dark-muted mb-5">
            {lang === 'ar' ? 'مقارنة أسابيع الشهر الحالي' : 'Weekly breakdown for current month'}
          </p>
          <div className="h-44 flex items-end justify-between gap-4 pt-4">
            {monthlyData.map((bar) => (
              <div key={bar.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-xs font-bold text-navy-900 dark:text-dark-text">{bar.count}</span>
                <div
                  className="w-full max-w-[54px] rounded-t-xl bg-steel-600 dark:bg-dark-silver transition-all duration-500"
                  style={{ height: `${(bar.count / 40) * 100}%` }}
                />
                <span className="text-[11px] font-semibold text-steel-600 dark:text-dark-muted">
                  {bar.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* Recent Bookings */}
      <RevealSection delay={0.05} className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 shadow-xs overflow-x-auto">
        <h2 className="text-base font-extrabold text-navy-900 dark:text-dark-text mb-4">
          {lang === 'ar' ? 'أحدث الحجوزات' : 'Recent Appointments'}
        </h2>
        <table className="w-full text-sm text-start">
          <thead>
            <tr className="border-b border-silver-200 dark:border-dark-border text-xs text-steel-600 dark:text-dark-muted">
              <th className="py-2.5 text-start">{lang === 'ar' ? 'المريض' : 'Patient'}</th>
              <th className="py-2.5 text-start">{lang === 'ar' ? 'الخدمة' : 'Service'}</th>
              <th className="py-2.5 text-start">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
              <th className="py-2.5 text-start">{lang === 'ar' ? 'الوقت' : 'Time'}</th>
              <th className="py-2.5 text-start">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-silver-200/70 dark:divide-dark-border">
            {appointments.slice(0, 5).map((apt) => (
              <tr key={apt.id}>
                <td className="py-3 font-bold text-navy-900 dark:text-dark-text">{apt.patientName}</td>
                <td className="py-3 text-steel-600 dark:text-dark-muted">{getServiceTitle(apt.serviceSlug)}</td>
                <td className="py-3 text-navy-900 dark:text-dark-text">{apt.date}</td>
                <td className="py-3 text-navy-900 dark:text-dark-text" dir="ltr">{apt.time}</td>
                <td className="py-3">
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-navy-900 dark:text-dark-text">
                    {apt.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </RevealSection>
    </div>
  );
};
