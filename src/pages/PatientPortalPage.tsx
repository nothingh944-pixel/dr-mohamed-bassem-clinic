import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import {
  Bell,
  Calendar,
  CalendarCheck,
  CheckCheck,
  Edit3,
  LogOut,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useClinicData } from '../context/ClinicDataContext';
import { Appointment, AppointmentStatus } from '../types/clinic';
import { QuickContactBar } from '../components/QuickContactBar';

const STATUS_LABELS: Record<AppointmentStatus, { ar: string; en: string; cls: string }> = {
  new: {
    ar: 'جديد',
    en: 'New',
    cls: 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200 border-sky-200 dark:border-sky-800',
  },
  reviewing: {
    ar: 'قيد المراجعة',
    en: 'Reviewing',
    cls: 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 border-amber-200 dark:border-amber-800',
  },
  confirmed: {
    ar: 'مؤكد',
    en: 'Confirmed',
    cls: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800',
  },
  completed: {
    ar: 'مكتمل',
    en: 'Completed',
    cls: 'bg-navy-900 text-white dark:bg-dark-primary dark:text-dark-text border-navy-900',
  },
  cancelled: {
    ar: 'ملغي',
    en: 'Cancelled',
    cls: 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200 border-rose-200 dark:border-rose-800',
  },
};

export const PatientPortalPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { patientUser, updatePatientProfile, logoutPatient } = useAuth();
  const {
    appointments,
    services,
    notifications,
    getAvailableSlots,
    updateAppointment,
    markNotificationRead,
    markAllNotificationsRead,
  } = useClinicData();
  const location = useLocation();

  const activeTab: 'profile' | 'appointments' | 'notifications' =
    location.pathname.includes('/appointments')
      ? 'appointments'
      : location.pathname.includes('/notifications')
        ? 'notifications'
        : 'profile';

  const [profileName, setProfileName] = useState(patientUser?.name ?? '');
  const [profilePhone, setProfilePhone] = useState(patientUser?.phone ?? '');
  const [profileDob, setProfileDob] = useState(patientUser?.dateOfBirth ?? '');
  const [profileSaved, setProfileSaved] = useState(false);

  const [editingApt, setEditingApt] = useState<Appointment | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const [reviewingApt, setReviewingApt] = useState<Appointment | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    document.title =
      lang === 'ar'
        ? 'بوابة المريض | عيادة د. محمد باسم'
        : 'Patient Portal | Dr. Mohamed Bassem';
  }, [lang]);

  if (!patientUser) {
    return <Navigate to="/login" replace />;
  }

  const myAppointments = appointments.filter(
    (a) =>
      a.patientId === patientUser.id ||
      a.email?.toLowerCase() === patientUser.email.toLowerCase() ||
      a.phone.replace(/\s+/g, '') === patientUser.phone.replace(/\s+/g, '')
  );

  const todayISO = new Date().toISOString().slice(0, 10);
  const upcomingApts = myAppointments.filter(
    (a) => a.date >= todayISO && a.status !== 'completed' && a.status !== 'cancelled'
  );
  const pastApts = myAppointments.filter(
    (a) => a.date < todayISO || a.status === 'completed' || a.status === 'cancelled'
  );

  const myNotifications = notifications.filter(
    (n) =>
      n.patientEmailOrPhone === patientUser.email ||
      n.patientEmailOrPhone === patientUser.phone
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updatePatientProfile({
      name: profileName,
      phone: profilePhone,
      dateOfBirth: profileDob,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleSaveReschedule = () => {
    if (!editingApt) return;
    if (!editDate || !editTime) {
      setEditError(lang === 'ar' ? 'اختر التاريخ والوقت المتاح.' : 'Select date and available time.');
      return;
    }
    const res = updateAppointment(editingApt.id, { date: editDate, time: editTime });
    if (!res.ok) {
      setEditError(
        lang === 'ar'
          ? 'هذا الموعد غير متاح حاليًا. اختر وقتًا آخر.'
          : 'This slot is no longer available. Choose another.'
      );
      return;
    }
    setEditingApt(null);
    setEditError(null);
  };

  const handleSaveReview = () => {
    if (!reviewingApt) return;
    updateAppointment(reviewingApt.id, { rating, reviewComment });
    setReviewingApt(null);
    setReviewComment('');
  };

  const getServiceTitle = (slug: string) => {
    const found = services.find((s) => s.slug === slug);
    return found ? t(found.title) : slug;
  };

  const renderAppointmentCard = (apt: Appointment) => {
    const badge = STATUS_LABELS[apt.status];
    const canModify = apt.status !== 'completed' && apt.status !== 'cancelled';
    const canReview = apt.status === 'completed' && !apt.rating;

    return (
      <div
        key={apt.id}
        className="luxury-card rounded-2xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-5 space-y-3 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-navy-900 dark:text-dark-text text-base">
              {getServiceTitle(apt.serviceSlug)}
            </h3>
            <div className="text-xs text-steel-600 dark:text-dark-muted mt-0.5 flex items-center gap-3">
              <span>{apt.date}</span>
              <span dir="ltr">{apt.time}</span>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${badge.cls}`}>
            {lang === 'ar' ? badge.ar : badge.en}
          </span>
        </div>

        {apt.notes && (
          <p className="text-xs text-steel-600 dark:text-dark-muted bg-surface-50 dark:bg-dark-elevated rounded-xl px-3 py-2">
            {apt.notes}
          </p>
        )}

        {apt.rating && (
          <div className="text-xs bg-surface-50 dark:bg-dark-elevated rounded-xl p-3 border border-silver-200 dark:border-dark-border">
            <div className="flex items-center gap-1 mb-1">
              {Array.from({ length: apt.rating }).map((_, i) => (
                <Star
                  key={i}
                  className="w-3.5 h-3.5 fill-navy-900 text-navy-900 dark:fill-dark-primary dark:text-dark-primary"
                />
              ))}
            </div>
            {apt.reviewComment && (
              <p className="text-steel-600 dark:text-dark-muted">{apt.reviewComment}</p>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          {canModify && (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditingApt(apt);
                  setEditDate(apt.date);
                  setEditTime(apt.time);
                  setEditError(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-silver-300 dark:border-dark-border text-xs font-bold text-navy-900 dark:text-dark-text hover:bg-surface-50 dark:hover:bg-dark-elevated cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'تعديل الموعد' : 'Reschedule'}</span>
              </button>
              <button
                type="button"
                onClick={() => updateAppointment(apt.id, { status: 'cancelled' })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-800 text-xs font-bold hover:bg-rose-100 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'إلغاء الموعد' : 'Cancel'}</span>
              </button>
            </>
          )}

          {canReview && (
            <button
              type="button"
              onClick={() => {
                setReviewingApt(apt);
                setRating(5);
                setReviewComment('');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold hover:bg-steel-600 cursor-pointer"
            >
              <Star className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'تقييم الزيارة' : 'Rate Visit'}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-surface-50 dark:bg-dark-bg min-h-[80vh] py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Portal Banner */}
        <div className="rounded-3xl bg-navy-900 dark:bg-dark-card text-white dark:text-dark-text p-6 sm:p-8 border border-silver-400/20 dark:border-dark-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md">
          <div>
            <span className="text-xs font-bold text-silver-300 dark:text-dark-primary">
              {lang === 'ar' ? 'بوابة المريض (حساب تجريبي)' : 'Patient Portal (Demo Account)'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">{patientUser.name}</h1>
            <p className="text-xs sm:text-sm text-silver-300 dark:text-dark-muted mt-1">
              {patientUser.email} • <span dir="ltr">{patientUser.phone}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-dark-primary text-navy-900 dark:text-dark-text text-xs sm:text-sm font-bold hover:bg-surface-50 transition-colors"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{lang === 'ar' ? 'حجز موعد جديد' : 'New Appointment'}</span>
            </Link>
            <button
              type="button"
              onClick={logoutPatient}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 dark:bg-dark-elevated text-white dark:text-dark-text border border-silver-400/30 dark:border-dark-border text-xs sm:text-sm font-bold hover:bg-white/20 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            {
              key: 'profile',
              to: '/portal',
              icon: User,
              label: { ar: 'الملف الشخصي', en: 'My Profile' },
            },
            {
              key: 'appointments',
              to: '/portal/appointments',
              icon: Calendar,
              label: { ar: `مواعيدي (${myAppointments.length})`, en: `My Appointments (${myAppointments.length})` },
            },
            {
              key: 'notifications',
              to: '/portal/notifications',
              icon: Bell,
              label: {
                ar: `الإشعارات (${myNotifications.filter((n) => !n.read).length})`,
                en: `Notifications (${myNotifications.filter((n) => !n.read).length})`,
              },
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <Link
                key={tab.key}
                to={tab.to}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  active
                    ? 'bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text shadow-sm'
                    : 'bg-white dark:bg-dark-card text-steel-600 dark:text-dark-muted border border-silver-300 dark:border-dark-border hover:border-navy-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t(tab.label)}</span>
              </Link>
            );
          })}
        </div>

        {/* Tab 1: Profile */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveProfile}
              className="lg:col-span-7 rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-8 space-y-5"
            >
              <h2 className="text-xl font-extrabold text-navy-900 dark:text-dark-text">
                {lang === 'ar' ? 'البيانات الشخصية' : 'Personal Information'}
              </h2>
              {profileSaved && (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3 text-xs font-bold text-emerald-800 dark:text-emerald-200">
                  {lang === 'ar' ? 'تم حفظ البيانات التجريبية بنجاح.' : 'Demo profile updated.'}
                </div>
              )}
              <div>
                <label className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                  {lang === 'ar' ? 'الاسم' : 'Name'}
                </label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                    {lang === 'ar' ? 'رقم الهاتف' : 'Phone'}
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                    {lang === 'ar' ? 'تاريخ الميلاد' : 'Date of Birth'}
                  </label>
                  <input
                    type="date"
                    value={profileDob}
                    onChange={(e) => setProfileDob(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold text-sm hover:bg-steel-600 transition-colors cursor-pointer"
              >
                {lang === 'ar' ? 'حفظ التغييرات' : 'Save Changes'}
              </button>
            </form>

            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
                  {lang === 'ar' ? 'تواصل سريع مع العيادة' : 'Quick Clinic Contact'}
                </h2>
                <QuickContactBar />
              </div>
              <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6">
                <h3 className="font-bold text-navy-900 dark:text-dark-text mb-2">
                  {lang === 'ar' ? 'تعليمات العلاج' : 'Care Instructions'}
                </h3>
                <p className="text-xs sm:text-sm text-steel-600 dark:text-dark-muted mb-3">
                  {lang === 'ar'
                    ? 'راجع إرشادات ما قبل وبعد الجلسات لضمان أفضل تعافٍ.'
                    : 'Review pre and post-treatment guidelines for optimal recovery.'}
                </p>
                <Link
                  to="/instructions"
                  className="text-sm font-bold text-navy-900 dark:text-dark-primary hover:underline"
                >
                  {lang === 'ar' ? 'فتح صفحة التعليمات ←' : 'Open Care Guide →'}
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: My Appointments */}
        {activeTab === 'appointments' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-navy-900 dark:text-dark-text">
                {lang === 'ar' ? 'المواعيد القادمة' : 'Upcoming Appointments'}
              </h2>
              {upcomingApts.length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-6 text-sm text-steel-600 dark:text-dark-muted">
                  {lang === 'ar' ? 'لا توجد مواعيد قادمة حاليًا.' : 'No upcoming appointments.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {upcomingApts.map(renderAppointmentCard)}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-navy-900 dark:text-dark-text">
                {lang === 'ar' ? 'المواعيد السابقة والملغاة' : 'Past & Cancelled Appointments'}
              </h2>
              {pastApts.length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-6 text-sm text-steel-600 dark:text-dark-muted">
                  {lang === 'ar' ? 'لا توجد زيارات سابقة.' : 'No past appointments.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pastApts.map(renderAppointmentCard)}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Notifications */}
        {activeTab === 'notifications' && (
          <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold text-navy-900 dark:text-dark-text">
                {lang === 'ar' ? 'إشعارات المريض' : 'Patient Notifications'}
              </h2>
              <button
                type="button"
                onClick={() => markAllNotificationsRead(patientUser.email)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-900 dark:text-dark-primary hover:underline cursor-pointer"
              >
                <CheckCheck className="w-4 h-4" />
                <span>{lang === 'ar' ? 'تحديد الكل كمقروء' : 'Mark all read'}</span>
              </button>
            </div>

            {myNotifications.length === 0 ? (
              <p className="text-sm text-steel-600 dark:text-dark-muted">
                {lang === 'ar' ? 'لا توجد إشعارات حاليًا.' : 'No notifications yet.'}
              </p>
            ) : (
              <div className="space-y-3">
                {myNotifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => markNotificationRead(n.id)}
                    className={`rounded-2xl p-4 border cursor-pointer transition-colors ${
                      n.read
                        ? 'bg-surface-50 dark:bg-dark-elevated/50 border-silver-200 dark:border-dark-border'
                        : 'bg-white dark:bg-dark-elevated border-navy-900/40 dark:border-dark-primary/60 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-navy-900 dark:text-dark-text text-sm">
                        {t(n.title)}
                      </span>
                      <span className="text-[11px] text-steel-600 dark:text-dark-muted">
                        {n.createdAt}
                      </span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-steel-600 dark:text-dark-muted">
                      {t(n.message)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Reschedule Modal */}
      {editingApt && (
        <div className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
              {lang === 'ar' ? 'تعديل موعد الحجز' : 'Reschedule Appointment'}
            </h3>
            {editError && (
              <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold">{editError}</p>
            )}
            <div>
              <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1">
                {lang === 'ar' ? 'التاريخ الجديد' : 'New Date'}
              </label>
              <input
                type="date"
                min={todayISO}
                value={editDate}
                onChange={(e) => {
                  setEditDate(e.target.value);
                  setEditTime('');
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1.5">
                {lang === 'ar' ? 'الأوقات المتاحة' : 'Available Slots'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {getAvailableSlots(editDate, editingApt.id).map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    dir="ltr"
                    onClick={() => setEditTime(slot)}
                    className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      editTime === slot
                        ? 'bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text border-navy-900'
                        : 'bg-surface-50 dark:bg-dark-elevated text-navy-900 dark:text-dark-text border-silver-300 dark:border-dark-border'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingApt(null)}
                className="px-4 py-2 rounded-xl border border-silver-300 dark:border-dark-border text-xs font-bold text-navy-900 dark:text-dark-text cursor-pointer"
              >
                {lang === 'ar' ? 'إلغاء' : 'Close'}
              </button>
              <button
                type="button"
                onClick={handleSaveReschedule}
                className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'حفظ الموعد' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post-Visit Review Modal */}
      {reviewingApt && (
        <div className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
              {lang === 'ar' ? 'تقييم تجربتك بعد الزيارة' : 'Rate Your Visit'}
            </h3>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`w-7 h-7 ${
                      star <= rating
                        ? 'fill-navy-900 text-navy-900 dark:fill-dark-primary dark:text-dark-primary'
                        : 'text-silver-400'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder={
                lang === 'ar' ? 'شاركنا رأيك في الخدمة...' : 'Share your feedback...'
              }
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewingApt(null)}
                className="px-4 py-2 rounded-xl border border-silver-300 dark:border-dark-border text-xs font-bold text-navy-900 dark:text-dark-text cursor-pointer"
              >
                {lang === 'ar' ? 'إغلاق' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleSaveReview}
                className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'إرسال التقييم' : 'Submit Review'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
