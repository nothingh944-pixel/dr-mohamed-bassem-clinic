import React, { useEffect } from 'react';
import { Download } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinicData } from '../../context/ClinicDataContext';

export const AdminReportsPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { appointments, patients, services } = useClinicData();

  useEffect(() => {
    document.title = lang === 'ar' ? 'التقارير | الإدارة' : 'Reports | Admin';
  }, [lang]);

  const serviceCounts = services.map((s) => ({
    slug: s.slug,
    title: t(s.title),
    count: appointments.filter((a) => a.serviceSlug === s.slug).length,
  })).sort((a, b) => b.count - a.count);

  const exportCSV = () => {
    const header = 'ID,Patient,Phone,Service,Date,Time,Status\n';
    const rows = appointments
      .map(
        (a) =>
          `"${a.id}","${a.patientName}","${a.phone}","${a.serviceSlug}","${a.date}","${a.time}","${a.status}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'clinic-bookings-demo-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportJSON = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      note: 'Frontend Demo Export',
      summary: {
        totalPatients: patients.length,
        totalAppointments: appointments.length,
        completed: appointments.filter((a) => a.status === 'completed').length,
        cancelled: appointments.filter((a) => a.status === 'cancelled').length,
      },
      appointments,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'clinic-demo-report.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text">
          {lang === 'ar' ? 'التقارير والإحصائيات' : 'Reports & Analytics'}
        </h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{lang === 'ar' ? 'تصدير CSV' : 'Export CSV'}</span>
          </button>
          <button
            type="button"
            onClick={exportJSON}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-card text-navy-900 dark:text-dark-text text-xs font-bold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{lang === 'ar' ? 'تصدير JSON' : 'Export JSON'}</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-5">
          <div className="text-xs font-bold text-steel-600 dark:text-dark-muted">
            {lang === 'ar' ? 'تقرير الحجوزات' : 'Bookings Report'}
          </div>
          <div className="text-2xl font-extrabold text-navy-900 dark:text-dark-text mt-1">
            {appointments.length}
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-5">
          <div className="text-xs font-bold text-steel-600 dark:text-dark-muted">
            {lang === 'ar' ? 'تقرير المرضى' : 'Patients Report'}
          </div>
          <div className="text-2xl font-extrabold text-navy-900 dark:text-dark-text mt-1">
            {patients.length}
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-5">
          <div className="text-xs font-bold text-steel-600 dark:text-dark-muted">
            {lang === 'ar' ? 'الزيارات المكتملة' : 'Completed Visits'}
          </div>
          <div className="text-2xl font-extrabold text-navy-900 dark:text-dark-text mt-1">
            {appointments.filter((a) => a.status === 'completed').length}
          </div>
        </div>
      </div>

      {/* Most Requested Services */}
      <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
          {lang === 'ar' ? 'أكثر الخدمات طلبًا' : 'Most Requested Services'}
        </h2>
        <div className="space-y-3">
          {serviceCounts.map((item) => (
            <div key={item.slug} className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-navy-900 dark:text-dark-text">
                <span>{item.title}</span>
                <span>{item.count}</span>
              </div>
              <div className="h-2.5 rounded-full bg-surface-50 dark:bg-dark-elevated overflow-hidden">
                <div
                  className="h-full rounded-full bg-navy-900 dark:bg-dark-primary"
                  style={{
                    width: `${Math.max(8, (item.count / Math.max(1, appointments.length)) * 100)}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
