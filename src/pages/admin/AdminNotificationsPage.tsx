import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Calendar,
  Check,
  CheckCheck,
  Clock,
  Info,
  Phone,
  Stethoscope,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinicData } from '../../context/ClinicDataContext';
import { playNotificationChime } from '../../lib/notificationSound';

export const AdminNotificationsPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const {
    adminNotifications,
    adminSoundEnabled,
    services,
    markAdminNotificationRead,
    markAllAdminNotificationsRead,
    deleteAdminNotification,
    toggleAdminSound,
  } = useClinicData();
  const navigate = useNavigate();

  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  useEffect(() => {
    document.title = lang === 'ar' ? 'إشعارات الحجوزات | الإدارة' : 'Notifications | Admin';
  }, [lang]);

  const unreadCount = adminNotifications.filter((n) => !n.read).length;

  const filtered = adminNotifications.filter((n) => {
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return true;
  });

  const getServiceTitle = (slug: string) => {
    const s = services.find((x) => x.slug === slug);
    return s ? t(s.title) : slug;
  };

  const formatTimestamp = (iso: string) => {
    try {
      return new Date(iso).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const openBookingDetails = (notifId: string, appointmentId: string) => {
    markAdminNotificationRead(notifId);
    navigate(`/admin/bookings?highlight=${encodeURIComponent(appointmentId)}`);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-steel-600 dark:text-dark-silver" />
            <span>{lang === 'ar' ? 'إشعارات طلبات الحجز' : 'Booking Request Notifications'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-steel-600 dark:text-dark-muted mt-0.5">
            {lang === 'ar'
              ? `إجمالي غير المقروء: ${unreadCount}`
              : `Total unread: ${unreadCount}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const nextEnabled = !adminSoundEnabled;
              toggleAdminSound();
              if (nextEnabled) playNotificationChime();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-card text-xs font-bold text-navy-900 dark:text-dark-text hover:bg-surface-50 dark:hover:bg-dark-elevated cursor-pointer"
          >
            {adminSoundEnabled ? (
              <Volume2 className="w-4 h-4 text-navy-900 dark:text-dark-silver" />
            ) : (
              <VolumeX className="w-4 h-4 text-steel-600 dark:text-dark-muted" />
            )}
            <span>
              {adminSoundEnabled
                ? lang === 'ar'
                  ? 'صوت التنبيه: مفعّل'
                  : 'Alert Sound: On'
                : lang === 'ar'
                  ? 'صوت التنبيه: صامت'
                  : 'Alert Sound: Off'}
            </span>
          </button>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAdminNotificationsRead}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold hover:bg-steel-600 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              <span>{lang === 'ar' ? 'تحديد الكل كمقروء' : 'Mark All Read'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Architecture & Demo Notice */}
      <div className="rounded-2xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-4 flex items-start gap-3 text-xs sm:text-sm text-steel-600 dark:text-dark-muted">
        <Info className="w-4 h-4 text-navy-900 dark:text-dark-silver shrink-0 mt-0.5" />
        <span>
          {lang === 'ar'
            ? 'تنبيه معماري: الإشعارات التجريبية المعروضة هي للعرض فقط. النظام مهيأ بالربط الفوري (Supabase Realtime) لتصل الإشعارات فورًا من أي جهاز بمجرد تفعيل Backend الحجوزات الفعلي.'
            : 'Architecture Note: Sample items shown are for preview. Realtime cross-device delivery activates automatically via Supabase Realtime when live Backend bookings are enabled.'}
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all' as const, label: { ar: `الكل (${adminNotifications.length})`, en: `All (${adminNotifications.length})` } },
          { id: 'unread' as const, label: { ar: `الجديدة (${unreadCount})`, en: `Unread (${unreadCount})` } },
          {
            id: 'read' as const,
            label: {
              ar: `المقروءة (${adminNotifications.length - unreadCount})`,
              en: `Read (${adminNotifications.length - unreadCount})`,
            },
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              filter === tab.id
                ? 'bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text border-navy-900'
                : 'bg-white dark:bg-dark-card text-steel-600 dark:text-dark-muted border-silver-300 dark:border-dark-border hover:border-navy-900'
            }`}
          >
            {t(tab.label)}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-10 text-center text-sm text-steel-600 dark:text-dark-muted">
          {lang === 'ar' ? 'لا توجد إشعارات في هذا التصنيف.' : 'No notifications in this filter.'}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-4 sm:p-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                !n.read
                  ? 'bg-white dark:bg-dark-card border-navy-900/40 dark:border-dark-silver/50 shadow-sm'
                  : 'bg-surface-50/80 dark:bg-dark-section border-silver-300/60 dark:border-dark-border'
              }`}
            >
              <button
                type="button"
                onClick={() => openBookingDetails(n.id, n.appointmentId)}
                className="text-start flex-1 space-y-2 cursor-pointer"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {!n.read && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                      {lang === 'ar' ? 'جديد' : 'New'}
                    </span>
                  )}
                  <span className="font-extrabold text-navy-900 dark:text-dark-text text-sm sm:text-base">
                    {n.patientName}
                  </span>
                  {n.isDemo && (
                    <span className="px-2 py-0.5 rounded-full bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-[10px] font-semibold text-steel-600 dark:text-dark-muted">
                      {lang === 'ar' ? 'بيانات تجريبية' : 'Demo'}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-steel-600 dark:text-dark-muted">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" />
                    <span dir="ltr">{n.phone}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Stethoscope className="w-3.5 h-3.5" />
                    <span>{getServiceTitle(n.serviceSlug)}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-navy-900 dark:text-dark-silver">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{n.appointmentDate}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-navy-900 dark:text-dark-silver">
                    <Clock className="w-3.5 h-3.5" />
                    <span dir="ltr">{n.appointmentTime}</span>
                  </span>
                </div>

                <div className="text-[11px] text-silver-500 dark:text-dark-muted">
                  {lang === 'ar' ? 'تاريخ ووقت الطلب: ' : 'Submitted: '}
                  {formatTimestamp(n.submittedAt)}
                </div>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openBookingDetails(n.id, n.appointmentId)}
                  className="px-3 py-1.5 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold hover:bg-steel-600 cursor-pointer"
                >
                  {lang === 'ar' ? 'تفاصيل الحجز' : 'View Booking'}
                </button>
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markAdminNotificationRead(n.id)}
                    title={lang === 'ar' ? 'تحديد كمقروء' : 'Mark as read'}
                    className="p-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text hover:bg-surface-50 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteAdminNotification(n.id)}
                  title={lang === 'ar' ? 'حذف الإشعار' : 'Delete notification'}
                  className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
