import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Info,
  Loader2,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useClinicData } from '../context/ClinicDataContext';
import { SectionHeader } from '../components/SectionHeader';
import { LUXURY_EASE, RevealSection } from '../components/MotionPrimitives';

interface BookingFormState {
  patientName: string;
  phone: string;
  email: string;
  serviceSlug: string;
  date: string;
  time: string;
  notes: string;
}

type BookingErrors = Partial<Record<keyof BookingFormState, string>>;

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const BookPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { patientUser } = useAuth();
  const { services, getAvailableSlots, addAppointment, updateAppointment } = useClinicData();
  const [searchParams] = useSearchParams();
  const todayISO = useMemo(() => getTodayISO(), []);
  const shouldReduce = useReducedMotion();

  const visibleServices = useMemo(() => services.filter((s) => s.visible), [services]);

  const initialService = useMemo(() => {
    const param = searchParams.get('service');
    if (param && visibleServices.some((s) => s.slug === param)) {
      return param;
    }
    return '';
  }, [searchParams, visibleServices]);

  const [form, setForm] = useState<BookingFormState>({
    patientName: patientUser?.name ?? '',
    phone: patientUser?.phone ?? '',
    email: patientUser?.email ?? '',
    serviceSlug: initialService,
    date: '',
    time: '',
    notes: '',
  });

  const [errors, setErrors] = useState<BookingErrors>({});
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submittedBooking, setSubmittedBooking] = useState<BookingFormState | null>(null);
  const [cancelledNotice, setCancelledNotice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title =
      lang === 'ar'
        ? 'حجز موعد | عيادة د. محمد باسم'
        : 'Book Appointment | Dr. Mohamed Bassem Clinic';
  }, [lang]);

  useEffect(() => {
    if (initialService) {
      setForm((prev) => ({ ...prev, serviceSlug: initialService }));
    }
  }, [initialService]);

  const availableSlots = useMemo(() => {
    if (!form.date || form.date < todayISO) return [];
    return getAvailableSlots(form.date, submittedId ?? undefined);
  }, [form.date, todayISO, getAvailableSlots, submittedId]);

  const validate = (): BookingErrors => {
    const next: BookingErrors = {};

    if (!form.patientName.trim() || form.patientName.trim().length < 2) {
      next.patientName =
        lang === 'ar'
          ? 'يرجى إدخال اسم المريض بشكل صحيح.'
          : 'Please enter a valid patient name.';
    }

    const cleanPhone = form.phone.replace(/[\s\-()]/g, '');
    if (!cleanPhone) {
      next.phone =
        lang === 'ar' ? 'يرجى إدخال رقم الهاتف.' : 'Please enter your phone number.';
    } else if (!/^\+?\d{8,15}$/.test(cleanPhone)) {
      next.phone =
        lang === 'ar'
          ? 'رقم الهاتف غير صالح (يجب أن يتكون من 8 إلى 15 رقمًا).'
          : 'Invalid phone number (must be 8 to 15 digits).';
    }

    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email =
        lang === 'ar'
          ? 'صيغة البريد الإلكتروني غير صحيحة.'
          : 'Please enter a valid email address.';
    }

    if (!form.serviceSlug) {
      next.serviceSlug =
        lang === 'ar' ? 'يرجى اختيار الخدمة المطلوبة.' : 'Please select a service.';
    }

    if (!form.date) {
      next.date =
        lang === 'ar' ? 'يرجى اختيار التاريخ المناسب.' : 'Please choose a preferred date.';
    } else if (form.date < todayISO) {
      next.date =
        lang === 'ar'
          ? 'لا يمكن اختيار تاريخ سابق. يرجى اختيار تاريخ اليوم أو تاريخ قادم.'
          : 'Past dates cannot be selected. Please pick today or a future date.';
    }

    if (!form.time) {
      next.time =
        lang === 'ar' ? 'يرجى اختيار الوقت المتاح المناسب.' : 'Please select an available time slot.';
    }

    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCancelledNotice(false);
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    setTimeout(() => {
      if (submittedId) {
        const res = updateAppointment(submittedId, {
          patientName: form.patientName,
          phone: form.phone,
          email: form.email || undefined,
          serviceSlug: form.serviceSlug,
          date: form.date,
          time: form.time,
          notes: form.notes || undefined,
        });
        setIsSubmitting(false);
        if (!res.ok) {
          setErrors({
            time:
              lang === 'ar'
                ? 'هذا الموعد لم يعد متاحًا. اختر وقتًا آخر.'
                : 'This slot is no longer available.',
          });
          return;
        }
        setSubmittedBooking({ ...form });
        return;
      }

      const res = addAppointment({
        patientId: patientUser?.id,
        patientName: form.patientName,
        phone: form.phone,
        email: form.email || undefined,
        serviceSlug: form.serviceSlug,
        date: form.date,
        time: form.time,
        notes: form.notes || undefined,
      });
      setIsSubmitting(false);
      if (!res.ok || !res.appointment) {
        setErrors({
          time:
            lang === 'ar'
              ? 'هذا الموعد غير متاح حاليًا. اختر وقتًا آخر.'
              : 'This time slot is unavailable.',
        });
        return;
      }
      setSubmittedId(res.appointment.id);
      setSubmittedBooking({ ...form });
    }, 300);
  };

  const handleEdit = () => {
    if (!submittedBooking) return;
    setForm(submittedBooking);
    setSubmittedBooking(null);
  };

  const handleCancelBooking = () => {
    if (submittedId) {
      updateAppointment(submittedId, { status: 'cancelled' });
    }
    setSubmittedId(null);
    setSubmittedBooking(null);
    setForm({
      patientName: patientUser?.name ?? '',
      phone: patientUser?.phone ?? '',
      email: patientUser?.email ?? '',
      serviceSlug: '',
      date: '',
      time: '',
      notes: '',
    });
    setErrors({});
    setCancelledNotice(true);
  };

  const selectedServiceObj = visibleServices.find(
    (s) => s.slug === (submittedBooking?.serviceSlug ?? form.serviceSlug)
  );

  return (
    <div className="bg-surface-50 dark:bg-dark-bg min-h-[80vh] py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          as="h1"
          eyebrow={lang === 'ar' ? 'نظام الحجز الذكي' : 'Smart Slot Booking'}
          title={lang === 'ar' ? 'احجز موعدك في العيادة' : 'Book Your Clinic Appointment'}
          subtitle={
            lang === 'ar'
              ? 'يعرض النظام المواعيد المتاحة فقط حسب جدول عمل العيادة لمنع أي تعارض.'
              : 'Displays only available time slots based on clinic schedule to prevent double-booking.'
          }
        />

        <RevealSection className="mt-6 rounded-2xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-4 flex items-start gap-3 text-navy-900 dark:text-dark-text text-sm shadow-xs">
          <Info className="w-5 h-5 text-steel-600 dark:text-dark-primary shrink-0 mt-0.5" />
          <p>
            {lang === 'ar'
              ? 'حجز تجريبي (واجهة أمامية): يتم حفظ الموعد محليًا لعرضه في "مواعيدي" ولوحة التحكم التجريبية، ولم يتم إرساله فعليًا للعيادة.'
              : 'Demo Booking (Frontend Only): Saved locally to preview in My Appointments and Admin Dashboard; NOT sent to a live clinic server.'}
          </p>
        </RevealSection>

        <AnimatePresence>
          {cancelledNotice && (
            <motion.div
              initial={shouldReduce ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.3, ease: LUXURY_EASE }}
              className="mt-5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 flex items-center gap-3 text-amber-900 dark:text-amber-200 text-sm font-medium"
            >
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <span>
                {lang === 'ar'
                  ? 'تم إلغاء الحجز التجريبي بنجاح. يمكنك إنشاء حجز جديد في أي وقت.'
                  : 'Your demo booking was cancelled. You can submit a new booking anytime.'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {submittedBooking ? (
            <motion.div
              key="confirmation"
              initial={shouldReduce ? false : { opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: LUXURY_EASE }}
              className="mt-8 rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border shadow-lg p-6 sm:p-10 space-y-6"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-navy-900 dark:bg-dark-primary text-silver-200 dark:text-dark-text flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900 dark:text-dark-text">
                    {lang === 'ar'
                      ? 'تم تسجيل الحجز التجريبي بنجاح!'
                      : 'Demo Appointment Recorded!'}
                  </h2>
                  <p className="mt-1 text-sm text-steel-600 dark:text-dark-muted">
                    {lang === 'ar'
                      ? 'تنبيه: هذا تأكيد تجريبي للواجهة الأمامية فقط ولم يتم إرساله فعليًا للعيادة.'
                      : 'Reminder: This is a frontend demo confirmation only and was not sent to the clinic.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-surface-50 dark:bg-dark-elevated border border-silver-300/70 dark:border-dark-border p-5 text-sm">
                <div>
                  <span className="text-steel-600 dark:text-dark-muted block">
                    {lang === 'ar' ? 'اسم المريض' : 'Patient Name'}
                  </span>
                  <span className="font-bold text-navy-900 dark:text-dark-text">
                    {submittedBooking.patientName}
                  </span>
                </div>
                <div>
                  <span className="text-steel-600 dark:text-dark-muted block">
                    {lang === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
                  </span>
                  <span dir="ltr" className="font-bold text-navy-900 dark:text-dark-text inline-block">
                    {submittedBooking.phone}
                  </span>
                </div>
                {submittedBooking.email && (
                  <div>
                    <span className="text-steel-600 dark:text-dark-muted block">
                      {lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                    </span>
                    <span className="font-bold text-navy-900 dark:text-dark-text">
                      {submittedBooking.email}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-steel-600 dark:text-dark-muted block">
                    {lang === 'ar' ? 'الخدمة المطلوبة' : 'Selected Service'}
                  </span>
                  <span className="font-bold text-navy-900 dark:text-dark-primary">
                    {selectedServiceObj ? t(selectedServiceObj.title) : submittedBooking.serviceSlug}
                  </span>
                </div>
                <div>
                  <span className="text-steel-600 dark:text-dark-muted block">
                    {lang === 'ar' ? 'التاريخ' : 'Date'}
                  </span>
                  <span className="font-bold text-navy-900 dark:text-dark-text">
                    {submittedBooking.date}
                  </span>
                </div>
                <div>
                  <span className="text-steel-600 dark:text-dark-muted block">
                    {lang === 'ar' ? 'الوقت' : 'Time Slot'}
                  </span>
                  <span dir="ltr" className="font-bold text-navy-900 dark:text-dark-text inline-block">
                    {submittedBooking.time}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleEdit}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold text-sm hover:bg-steel-600 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'تعديل بيانات الحجز' : 'Edit Booking'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCancelBooking}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-800 font-bold text-sm hover:bg-rose-100 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'إلغاء الحجز التجريبي' : 'Cancel Demo Booking'}</span>
                </button>
                {patientUser && (
                  <Link
                    to="/portal/appointments"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-silver-300 dark:border-dark-border text-navy-900 dark:text-dark-text font-bold text-sm hover:bg-surface-50 dark:hover:bg-dark-elevated"
                  >
                    <span>{lang === 'ar' ? 'عرض في مواعيدي' : 'View in My Appointments'}</span>
                  </Link>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.form
              key="booking-form"
              initial={shouldReduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: LUXURY_EASE }}
              onSubmit={handleSubmit}
              noValidate
              className="mt-8 rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border shadow-sm p-6 sm:p-10 space-y-6"
            >
              {Object.keys(errors).length > 0 && (
                <div
                  role="alert"
                  className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-4 flex items-center gap-3 text-rose-800 dark:text-rose-200 text-sm font-semibold"
                >
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>
                    {lang === 'ar'
                      ? 'يرجى مراجعة الحقول المحددة باللون الأحمر قبل إتمام الحجز.'
                      : 'Please review the highlighted fields before submitting.'}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="patientName" className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                    {lang === 'ar' ? 'اسم المريض *' : 'Patient Name *'}
                  </label>
                  <input
                    id="patientName"
                    type="text"
                    value={form.patientName}
                    onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                    placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                    className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm transition-colors focus:outline-none focus:ring-2 ${
                      errors.patientName
                        ? 'border-rose-400 focus:ring-rose-200'
                        : 'border-silver-300 dark:border-dark-border focus:border-navy-900 dark:focus:border-dark-primary'
                    }`}
                  />
                  {errors.patientName && (
                    <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium">{errors.patientName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                    {lang === 'ar' ? 'رقم الهاتف *' : 'Phone Number *'}
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    dir="ltr"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+20 100 000 0000"
                    className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm transition-colors focus:outline-none focus:ring-2 ${
                      errors.phone
                        ? 'border-rose-400 focus:ring-rose-200'
                        : 'border-silver-300 dark:border-dark-border focus:border-navy-900 dark:focus:border-dark-primary'
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                    {lang === 'ar' ? 'البريد الإلكتروني (اختياري)' : 'Email (Optional)'}
                  </label>
                  <input
                    id="email"
                    type="email"
                    dir="ltr"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@example.com"
                    className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm transition-colors focus:outline-none focus:ring-2 ${
                      errors.email
                        ? 'border-rose-400 focus:ring-rose-200'
                        : 'border-silver-300 dark:border-dark-border focus:border-navy-900 dark:focus:border-dark-primary'
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="serviceSlug" className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                    {lang === 'ar' ? 'الخدمة المطلوبة *' : 'Required Service *'}
                  </label>
                  <select
                    id="serviceSlug"
                    value={form.serviceSlug}
                    onChange={(e) => setForm({ ...form, serviceSlug: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm transition-colors focus:outline-none focus:ring-2 ${
                      errors.serviceSlug
                        ? 'border-rose-400 focus:ring-rose-200'
                        : 'border-silver-300 dark:border-dark-border focus:border-navy-900 dark:focus:border-dark-primary'
                    }`}
                  >
                    <option value="">
                      {lang === 'ar' ? 'اختر الخدمة...' : 'Select a service...'}
                    </option>
                    {visibleServices.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {t(s.title)}
                      </option>
                    ))}
                  </select>
                  {errors.serviceSlug && (
                    <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium">{errors.serviceSlug}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="date" className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-steel-600 dark:text-dark-primary" />
                      {lang === 'ar' ? 'التاريخ المفضل *' : 'Preferred Date *'}
                    </span>
                  </label>
                  <input
                    id="date"
                    type="date"
                    min={todayISO}
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value, time: '' })}
                    className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm transition-colors focus:outline-none focus:ring-2 ${
                      errors.date
                        ? 'border-rose-400 focus:ring-rose-200'
                        : 'border-silver-300 dark:border-dark-border focus:border-navy-900 dark:focus:border-dark-primary'
                    }`}
                  />
                  {errors.date && (
                    <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium">{errors.date}</p>
                  )}
                </div>

                <div>
                  <span className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-steel-600 dark:text-dark-primary" />
                      {lang === 'ar' ? 'المواعيد المتاحة *' : 'Available Slots *'}
                    </span>
                  </span>
                  {!form.date ? (
                    <div className="rounded-xl border border-dashed border-silver-300 dark:border-dark-border p-3 text-xs text-steel-600 dark:text-dark-muted">
                      {lang === 'ar'
                        ? 'اختر التاريخ أولاً لعرض الأوقات المتاحة.'
                        : 'Select a date first to see available time slots.'}
                    </div>
                  ) : availableSlots.length === 0 ? (
                    <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200 font-medium">
                      {lang === 'ar'
                        ? 'لا توجد مواعيد متاحة في هذا اليوم (إجازة أو مكتمل). اختر يومًا آخر.'
                        : 'No available slots on this date (day off, holiday, or fully booked).'}
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {availableSlots.map((slot) => {
                        const selected = form.time === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            dir="ltr"
                            onClick={() => setForm({ ...form, time: slot })}
                            className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all duration-200 cursor-pointer ${
                              selected
                                ? 'bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text border-navy-900'
                                : 'bg-surface-50 dark:bg-dark-elevated text-navy-900 dark:text-dark-text border-silver-300 dark:border-dark-border hover:border-navy-900 dark:hover:border-dark-primary'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {errors.time && (
                    <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium">{errors.time}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="notes" className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                  {lang === 'ar' ? 'ملاحظات إضافية (اختياري)' : 'Additional Notes (Optional)'}
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder={
                    lang === 'ar'
                      ? 'اكتب أي ملاحظات أو أعراض تود إخبار الطبيب بها...'
                      : 'Share any symptoms or notes for the doctor...'
                  }
                  className="w-full px-4 py-3 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm focus:outline-none focus:border-navy-900 dark:focus:border-dark-primary"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-extrabold text-sm sm:text-base hover:bg-steel-600 dark:hover:bg-dark-silver transition-all duration-300 shadow-md cursor-pointer disabled:opacity-75"
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <UserCheck className="w-5 h-5" />
                )}
                <span>{lang === 'ar' ? 'تأكيد الحجز التجريبي' : 'Confirm Demo Booking'}</span>
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
