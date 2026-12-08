import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Check,
  Copy,
  Eye,
  MessageCircle,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicData } from '../../context/ClinicDataContext';
import { Appointment, AppointmentStatus } from '../../types/clinic';
import { sendAutomatedWhatsAppConfirmation } from '../../lib/supabaseSync';

export const AdminBookingsPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { adminUser } = useAuth();
  const { appointments, services, getAvailableSlots, addAppointment, updateAppointment } =
    useClinicData();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'daily' | 'weekly' | 'monthly'>('list');

  const [detailApt, setDetailApt] = useState<Appointment | null>(null);
  const [whatsappConfirmApt, setWhatsappConfirmApt] = useState<Appointment | null>(null);
  const [waAutoState, setWaAutoState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [waAutoError, setWaAutoError] = useState<string | null>(null);
  const [waCopied, setWaCopied] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [manualOpen, setManualOpen] = useState(false);
  const [mName, setMName] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mService, setMService] = useState(services[0]?.slug ?? '');
  const [mDate, setMDate] = useState(new Date().toISOString().slice(0, 10));
  const [mTime, setMTime] = useState('');
  const [mError, setMError] = useState<string | null>(null);

  useEffect(() => {
    document.title = lang === 'ar' ? 'إدارة الحجوزات | الإدارة' : 'Bookings | Admin';
  }, [lang]);

  useEffect(() => {
    const highlightId = searchParams.get('highlight');
    if (highlightId) {
      const found = appointments.find((a) => a.id === highlightId);
      if (found) {
        setDetailApt(found);
      }
    }
  }, [searchParams, appointments]);

  const actor = adminUser
    ? { name: t(adminUser.name), role: adminUser.role }
    : undefined;

  const filtered = appointments.filter((a) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      a.patientName.toLowerCase().includes(q) ||
      a.phone.toLowerCase().includes(q) ||
      a.id.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    const matchService = serviceFilter === 'all' || a.serviceSlug === serviceFilter;
    const matchDate = !dateFilter || a.date === dateFilter;
    return matchSearch && matchStatus && matchService && matchDate;
  });

  const getServiceTitle = (slug: string) => {
    const s = services.find((x) => x.slug === slug);
    return s ? t(s.title) : slug;
  };

  const buildWhatsAppConfirm = (apt: Appointment) => {
    const rawDigits = apt.phone.replace(/[^\d]/g, '');
    const waDigits = rawDigits.startsWith('01') ? `2${rawDigits}` : rawDigits;
    const svc = getServiceTitle(apt.serviceSlug);
    const msg =
      lang === 'ar'
        ? `مرحبًا ${apt.patientName}، تم تأكيد حجز موعدك في عيادة د. محمد باسم.\nالخدمة: ${svc}\nالتاريخ: ${apt.date}\nالوقت: ${apt.time}\nيسعدنا استقبالكم!`
        : `Hello ${apt.patientName}, your appointment at Dr. Mohamed Bassem Dental Clinic has been confirmed.\nService: ${svc}\nDate: ${apt.date}\nTime: ${apt.time}\nWe look forward to seeing you!`;
    return {
      url: `https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}`,
      msg,
    };
  };

  const handleStatusChange = async (apt: Appointment, nextStatus: AppointmentStatus) => {
    updateAppointment(apt.id, { status: nextStatus }, actor);
    if (nextStatus === 'confirmed') {
      setWhatsappConfirmApt({ ...apt, status: 'confirmed' });
      setWaCopied(false);
      setWaAutoState('sending');
      setWaAutoError(null);
      const res = await sendAutomatedWhatsAppConfirmation({
        phone: apt.phone,
        patientName: apt.patientName,
        serviceTitle: getServiceTitle(apt.serviceSlug),
        date: apt.date,
        time: apt.time,
      });
      if (res.ok) {
        setWaAutoState('sent');
      } else {
        setWaAutoState('failed');
        setWaAutoError(res.error ?? 'WHATSAPP_API_NOT_CONFIGURED');
      }
    }
  };

  const handleCreateManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mName.trim() || !mPhone.trim() || !mDate || !mTime) {
      setMError(lang === 'ar' ? 'يرجى إكمال كافة الحقول.' : 'Please complete all fields.');
      return;
    }
    const res = addAppointment(
      {
        patientName: mName,
        phone: mPhone,
        serviceSlug: mService,
        date: mDate,
        time: mTime,
      },
      'confirmed',
      actor
    );
    if (!res.ok) {
      setMError(lang === 'ar' ? 'هذا الموعد غير متاح.' : 'Slot unavailable.');
      return;
    }
    setManualOpen(false);
    setMName('');
    setMPhone('');
    setMTime('');
    setMError(null);
  };

  const todayISO = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text">
          {lang === 'ar' ? 'إدارة الحجوزات والمواعيد' : 'Bookings Management'}
        </h1>
        <div className="flex flex-wrap gap-2">
          {(['list', 'daily', 'weekly', 'monthly'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                viewMode === mode
                  ? 'bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text border-navy-900'
                  : 'bg-white dark:bg-dark-card text-steel-600 dark:text-dark-muted border-silver-300 dark:border-dark-border'
              }`}
            >
              {mode === 'list'
                ? lang === 'ar'
                  ? 'القائمة'
                  : 'List'
                : mode === 'daily'
                  ? lang === 'ar'
                    ? 'تقويم يومي'
                    : 'Daily'
                  : mode === 'weekly'
                    ? lang === 'ar'
                      ? 'أسبوعي'
                      : 'Weekly'
                    : lang === 'ar'
                      ? 'شهري'
                      : 'Monthly'}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setManualOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'ar' ? 'إضافة حجز يدوي' : 'Add Manual Booking'}</span>
          </button>
        </div>
      </div>

      {/* WhatsApp Confirmation Banner */}
      {whatsappConfirmApt && (() => {
        const wa = buildWhatsAppConfirm(whatsappConfirmApt);
        return (
          <div className="rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-5 space-y-3 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-emerald-950 dark:text-emerald-100">
                    {waAutoState === 'sending'
                      ? lang === 'ar'
                        ? `تم تأكيد حجز ${whatsappConfirmApt.patientName} — جاري إرسال رسالة واتساب تلقائيًا...`
                        : `Confirmed ${whatsappConfirmApt.patientName} — sending WhatsApp automatically...`
                      : waAutoState === 'sent'
                        ? lang === 'ar'
                          ? `تم تأكيد الحجز وإرسال رسالة واتساب تلقائيًا إلى ${whatsappConfirmApt.patientName}`
                          : `Confirmed & WhatsApp sent automatically to ${whatsappConfirmApt.patientName}`
                        : waAutoError === 'WHATSAPP_API_NOT_CONFIGURED'
                          ? lang === 'ar'
                            ? `تم تأكيد حجز ${whatsappConfirmApt.patientName} — دالة السيرفر جاهزة وبانتظار مفاتيح WhatsApp Business API للإرسال التلقائي`
                            : `Confirmed ${whatsappConfirmApt.patientName} — Server function active; awaiting WhatsApp Business API keys`
                          : lang === 'ar'
                            ? `تم تأكيد حجز ${whatsappConfirmApt.patientName} — تعذر الإرسال التلقائي (${waAutoError ?? 'غير مربوط'})`
                            : `Confirmed ${whatsappConfirmApt.patientName} — auto-send unavailable (${waAutoError ?? 'Not configured'})`}
                  </h2>
                  <p className="text-xs text-emerald-800 dark:text-emerald-200 mt-1 whitespace-pre-line">
                    {wa.msg}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWhatsappConfirmApt(null)}
                className="p-1.5 rounded-lg text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={wa.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {lang === 'ar'
                    ? 'إرسال تأكيد الحجز على واتساب المريض'
                    : 'Send WhatsApp Confirmation to Patient'}
                </span>
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(wa.msg);
                  setWaCopied(true);
                  setTimeout(() => setWaCopied(false), 2500);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-dark-card border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100 text-xs font-bold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>
                  {waCopied
                    ? lang === 'ar'
                      ? 'تم النسخ!'
                      : 'Copied!'
                    : lang === 'ar'
                      ? 'نسخ نص الرسالة'
                      : 'Copy Message'}
                </span>
              </button>
              <span className="text-[11px] text-emerald-800/80 dark:text-emerald-200/80">
                {lang === 'ar'
                  ? 'ملاحظة: الإرسال التلقائي في الخلفية من رقم المنصة يتطلب ربط WhatsApp Business API في مرحلة الـ Backend.'
                  : 'Note: Automated background sending from the platform number requires WhatsApp Business API in the Backend phase.'}
              </span>
            </div>
          </div>
        );
      })()}

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-4">
        <div className="relative">
          <Search className="w-4 h-4 text-silver-500 absolute top-1/2 -translate-y-1/2 start-3" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'ar' ? 'بحث بالاسم أو الهاتف...' : 'Search name or phone...'}
            className="w-full ps-9 pe-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-surface-50 dark:bg-dark-elevated text-xs text-navy-900 dark:text-dark-text"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | AppointmentStatus)}
          className="px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-surface-50 dark:bg-dark-elevated text-xs text-navy-900 dark:text-dark-text"
        >
          <option value="all">{lang === 'ar' ? 'كل الحالات' : 'All Statuses'}</option>
          <option value="new">{lang === 'ar' ? 'جديد' : 'New'}</option>
          <option value="reviewing">{lang === 'ar' ? 'قيد المراجعة' : 'Reviewing'}</option>
          <option value="confirmed">{lang === 'ar' ? 'مؤكد' : 'Confirmed'}</option>
          <option value="completed">{lang === 'ar' ? 'مكتمل' : 'Completed'}</option>
          <option value="cancelled">{lang === 'ar' ? 'ملغي' : 'Cancelled'}</option>
        </select>
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-surface-50 dark:bg-dark-elevated text-xs text-navy-900 dark:text-dark-text"
        >
          <option value="all">{lang === 'ar' ? 'كل الخدمات' : 'All Services'}</option>
          {services.map((s) => (
            <option key={s.slug} value={s.slug}>
              {t(s.title)}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-surface-50 dark:bg-dark-elevated text-xs text-navy-900 dark:text-dark-text"
        />
      </div>

      {viewMode === 'list' ? (
        <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-4 sm:p-6 overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-start">
            <thead>
              <tr className="border-b border-silver-200 dark:border-dark-border text-steel-600 dark:text-dark-muted">
                <th className="py-3 text-start">{lang === 'ar' ? 'المريض' : 'Patient'}</th>
                <th className="py-3 text-start">{lang === 'ar' ? 'الهاتف' : 'Phone'}</th>
                <th className="py-3 text-start">{lang === 'ar' ? 'الخدمة' : 'Service'}</th>
                <th className="py-3 text-start">{lang === 'ar' ? 'التاريخ والوقت' : 'Date & Time'}</th>
                <th className="py-3 text-start">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th className="py-3 text-start">{lang === 'ar' ? 'الإجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-silver-200/70 dark:divide-dark-border">
              {filtered.map((apt) => (
                <tr key={apt.id}>
                  <td className="py-3 font-bold text-navy-900 dark:text-dark-text">{apt.patientName}</td>
                  <td className="py-3 text-steel-600 dark:text-dark-muted" dir="ltr">{apt.phone}</td>
                  <td className="py-3 text-steel-600 dark:text-dark-muted">{getServiceTitle(apt.serviceSlug)}</td>
                  <td className="py-3 text-navy-900 dark:text-dark-text">
                    {apt.date} • <span dir="ltr">{apt.time}</span>
                  </td>
                  <td className="py-3">
                    <select
                      value={apt.status}
                      onChange={(e) =>
                        handleStatusChange(apt, e.target.value as AppointmentStatus)
                      }
                      className="px-2.5 py-1 rounded-lg border border-silver-300 dark:border-dark-border bg-surface-50 dark:bg-dark-elevated text-xs font-bold text-navy-900 dark:text-dark-text"
                    >
                      <option value="new">{lang === 'ar' ? 'جديد' : 'New'}</option>
                      <option value="reviewing">{lang === 'ar' ? 'قيد المراجعة' : 'Reviewing'}</option>
                      <option value="confirmed">{lang === 'ar' ? 'مؤكد' : 'Confirmed'}</option>
                      <option value="completed">{lang === 'ar' ? 'مكتمل' : 'Completed'}</option>
                      <option value="cancelled">{lang === 'ar' ? 'ملغي' : 'Cancelled'}</option>
                    </select>
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStatusChange(apt, 'confirmed')}
                        title={lang === 'ar' ? 'تأكيد الحجز وإرسال واتساب' : 'Confirm & WhatsApp'}
                        className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateAppointment(apt.id, { status: 'cancelled' }, actor)}
                        title={lang === 'ar' ? 'رفض / إلغاء' : 'Cancel'}
                        className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetailApt(apt)}
                        title={lang === 'ar' ? 'التفاصيل' : 'Details'}
                        className="p-1.5 rounded-lg bg-surface-50 dark:bg-dark-elevated text-navy-900 dark:text-dark-text hover:bg-silver-200 cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Calendar View (Daily / Weekly / Monthly) */
        <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-navy-900 dark:text-dark-text">
            <Calendar className="w-5 h-5 text-steel-600 dark:text-dark-primary" />
            <span>
              {viewMode === 'daily'
                ? `${lang === 'ar' ? 'جدول اليوم' : 'Daily View'} (${dateFilter || todayISO})`
                : viewMode === 'weekly'
                  ? lang === 'ar'
                    ? 'العرض الأسبوعي للمواعيد'
                    : 'Weekly Schedule View'
                  : lang === 'ar'
                    ? 'العرض الشهري للمواعيد'
                    : 'Monthly Schedule View'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(viewMode === 'daily'
              ? filtered.filter((a) => a.date === (dateFilter || todayISO))
              : filtered
            ).map((apt) => (
              <div
                key={apt.id}
                onClick={() => setDetailApt(apt)}
                className="rounded-2xl p-4 bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border cursor-pointer hover:border-navy-900 dark:hover:border-dark-primary"
              >
                <div className="flex justify-between text-xs font-bold text-steel-600 dark:text-dark-primary">
                  <span>{apt.date}</span>
                  <span dir="ltr">{apt.time}</span>
                </div>
                <div className="font-bold text-navy-900 dark:text-dark-text mt-1">{apt.patientName}</div>
                <div className="text-xs text-steel-600 dark:text-dark-muted mt-0.5">
                  {getServiceTitle(apt.serviceSlug)} • {apt.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailApt && (
        <div className="fixed inset-0 z-50 bg-navy-950/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
              {lang === 'ar' ? 'تفاصيل الحجز' : 'Booking Details'}
            </h3>
            <div className="text-sm space-y-2 text-navy-900 dark:text-dark-text">
              <p><strong>{lang === 'ar' ? 'المريض:' : 'Patient:'}</strong> {detailApt.patientName}</p>
              <p><strong>{lang === 'ar' ? 'الهاتف:' : 'Phone:'}</strong> <span dir="ltr">{detailApt.phone}</span></p>
              <p><strong>{lang === 'ar' ? 'الخدمة:' : 'Service:'}</strong> {getServiceTitle(detailApt.serviceSlug)}</p>
              <p><strong>{lang === 'ar' ? 'الموعد:' : 'Slot:'}</strong> {detailApt.date} • {detailApt.time}</p>
              <p><strong>{lang === 'ar' ? 'الحالة:' : 'Status:'}</strong> {detailApt.status}</p>
              {detailApt.notes && <p><strong>{lang === 'ar' ? 'ملاحظات:' : 'Notes:'}</strong> {detailApt.notes}</p>}
            </div>
            {detailApt.status === 'confirmed' && (
              <a
                href={buildWhatsAppConfirm(detailApt).url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {lang === 'ar'
                    ? 'إرسال تأكيد الحجز على واتساب المريض'
                    : 'Send WhatsApp Confirmation'}
                </span>
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setDetailApt(null);
                if (searchParams.get('highlight')) {
                  searchParams.delete('highlight');
                  setSearchParams(searchParams, { replace: true });
                }
              }}
              className="w-full py-2.5 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold text-xs cursor-pointer"
            >
              {lang === 'ar' ? 'إغلاق' : 'Close'}
            </button>
          </div>
        </div>
      )}

      {/* Manual Booking Modal */}
      {manualOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateManual}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-6 space-y-4"
          >
            <h3 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
              {lang === 'ar' ? 'إضافة حجز يدوي' : 'Add Manual Booking'}
            </h3>
            {mError && <p className="text-xs text-rose-600 font-bold">{mError}</p>}
            <input
              type="text"
              value={mName}
              onChange={(e) => setMName(e.target.value)}
              placeholder={lang === 'ar' ? 'اسم المريض' : 'Patient Name'}
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
            <input
              type="tel"
              dir="ltr"
              value={mPhone}
              onChange={(e) => setMPhone(e.target.value)}
              placeholder="+20 100 000 0000"
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
            <select
              value={mService}
              onChange={(e) => setMService(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            >
              {services.map((s) => (
                <option key={s.slug} value={s.slug}>{t(s.title)}</option>
              ))}
            </select>
            <input
              type="date"
              min={todayISO}
              value={mDate}
              onChange={(e) => {
                setMDate(e.target.value);
                setMTime('');
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
            <div className="grid grid-cols-3 gap-2">
              {getAvailableSlots(mDate).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  dir="ltr"
                  onClick={() => setMTime(slot)}
                  className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    mTime === slot
                      ? 'bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text'
                      : 'bg-surface-50 dark:bg-dark-elevated text-navy-900 dark:text-dark-text border-silver-300 dark:border-dark-border'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setManualOpen(false)}
                className="px-4 py-2 rounded-xl border border-silver-300 dark:border-dark-border text-xs font-bold text-navy-900 dark:text-dark-text cursor-pointer"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'حفظ الحجز' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
