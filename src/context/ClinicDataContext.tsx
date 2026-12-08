import React, { createContext, useContext, useEffect, useState } from 'react';
import { CLINIC_CONFIG, BilingualText } from '../config/clinic';
import { DENTAL_SERVICES } from '../data/services';
import { GALLERY_ITEMS, GalleryItem } from '../data/gallery';
import { DOCTOR_PROFILE, GENERAL_FAQS, SAMPLE_TESTIMONIALS } from '../data/homeData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { playNotificationChime } from '../lib/notificationSound';
import {
  deleteAdminNotificationFromSupabase,
  deleteContactMessageInSupabase,
  deleteGalleryItemFromSupabase,
  deleteServiceFromSupabase,
  fetchContactMessagesFromSupabase,
  fetchReviewsFromSupabase,
  fetchSupabaseClinicData,
  markAdminNotificationReadInSupabase,
  markAllAdminNotificationsReadInSupabase,
  markContactMessageReadInSupabase,
  replyContactMessageInSupabase,
  submitReviewToSupabase,
  syncActivityLogToSupabase,
  syncAdminNotificationToSupabase,
  syncAppointmentToSupabase,
  syncConfigToSupabase,
  syncGalleryItemToSupabase,
  syncPatientToSupabase,
  syncServiceToSupabase,
} from '../lib/supabaseSync';
import {
  ActivityLogEntry,
  AdminNotification,
  Appointment,
  AppointmentStatus,
  ContactMessage,
  EditableSiteContent,
  ManagedService,
  PatientNotification,
  PatientRecord,
  PatientReview,
  StaffRole,
  StaffUser,
  WorkSchedule,
} from '../types/clinic';
import { DEMO_STAFF_ACCOUNTS } from './AuthContext';

const DATA_STORAGE_KEY = 'dr_bassem_clinic_data_v5';

function offsetDateISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatTime12(hour: number, minute: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${String(h12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${period}`;
}

const INITIAL_SCHEDULE: WorkSchedule = {
  workingDays: [0, 1, 2, 3, 4, 6], // Sat–Thu (Fri=5 off)
  startHour: 12,
  endHour: 21,
  slotDurationMinutes: 60,
  breakStartHour: 16,
  breakEndHour: 17,
  holidays: [offsetDateISO(10)],
};

const INITIAL_SERVICES: ManagedService[] = DENTAL_SERVICES.map((s, idx) => ({
  ...s,
  visible: true,
  price: {
    ar: `سعر تجريبي (${500 + idx * 150} ج.م)`,
    en: `Demo Price (${500 + idx * 150} EGP)`,
  },
}));

const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-101',
    patientId: 'pat-demo-1',
    patientName: 'أحمد محمود (حساب تجريبي)',
    phone: '+201001234567',
    email: 'patient@clinic.demo',
    serviceSlug: 'teeth-whitening',
    date: offsetDateISO(0),
    time: '01:00 PM',
    notes: 'حجز تجريبي للعرض — تبييض الأسنان',
    status: 'confirmed',
    createdAt: offsetDateISO(-2),
  },
  {
    id: 'apt-102',
    patientId: 'pat-demo-2',
    patientName: 'سارة علي (مريض تجريبي)',
    phone: '+201012223334',
    email: 'sara@example.demo',
    serviceSlug: 'cosmetic-dentistry',
    date: offsetDateISO(0),
    time: '03:00 PM',
    notes: 'استشارة تجميل الأسنان (بيانات عرض)',
    status: 'new',
    createdAt: offsetDateISO(-1),
  },
  {
    id: 'apt-103',
    patientId: 'pat-demo-1',
    patientName: 'أحمد محمود (حساب تجريبي)',
    phone: '+201001234567',
    email: 'patient@clinic.demo',
    serviceSlug: 'teeth-cleaning',
    date: offsetDateISO(-5),
    time: '02:00 PM',
    notes: 'جلسة تنظيف دوري (بيانات عرض)',
    status: 'completed',
    createdAt: offsetDateISO(-10),
    rating: 5,
    reviewComment: 'تجربة ممتازة وتعقيم رائع (تقييم تجريبي).',
  },
  {
    id: 'apt-104',
    patientId: 'pat-demo-3',
    patientName: 'كريم حسن (مريض تجريبي)',
    phone: '+201098765432',
    serviceSlug: 'root-canal',
    date: offsetDateISO(1),
    time: '05:00 PM',
    status: 'reviewing',
    createdAt: offsetDateISO(-1),
  },
  {
    id: 'apt-105',
    patientId: 'pat-demo-4',
    patientName: 'منى طارق (مريضة تجريبية)',
    phone: '+201122334455',
    serviceSlug: 'orthodontics',
    date: offsetDateISO(-2),
    time: '06:00 PM',
    status: 'cancelled',
    createdAt: offsetDateISO(-6),
  },
];

const INITIAL_PATIENTS: PatientRecord[] = [
  {
    id: 'pat-demo-1',
    name: 'أحمد محمود (حساب تجريبي)',
    phone: '+201001234567',
    email: 'patient@clinic.demo',
    dateOfBirth: '1994-05-14',
    gender: 'male',
    allergies: 'لا يوجد (بيانات عرض)',
    medicalNotes: 'ملاحظة طبية تجريبية محمية — لا تظهر لموظف الاستقبال.',
    files: [{ id: 'f1', name: 'Panoramic-XRay-Sample.pdf', type: 'PDF', date: offsetDateISO(-5) }],
    visits: [
      {
        id: 'v1',
        date: offsetDateISO(-5),
        serviceSlug: 'teeth-cleaning',
        summary: 'تنظيف وإزالة جير دوري — الحالة مستقرة (بيانات تجريبية).',
      },
    ],
    treatments: [
      {
        id: 'tr1',
        date: offsetDateISO(-5),
        procedure: 'Ultrasonic Scaling & Polishing',
        toothOrArea: 'Full Arch',
        notes: 'ملاحظة علاجية تجريبية محمية.',
      },
    ],
    createdAt: offsetDateISO(-30),
  },
  {
    id: 'pat-demo-2',
    name: 'سارة علي (مريض تجريبي)',
    phone: '+201012223334',
    email: 'sara@example.demo',
    dateOfBirth: '1997-08-22',
    gender: 'female',
    allergies: 'حساسية خفيفة من البنسلين (تجريبي)',
    medicalNotes: 'تقييم أولي لعدسات تجميلية — ملف تجريبي محمي.',
    files: [],
    visits: [],
    treatments: [],
    createdAt: offsetDateISO(-10),
  },
  {
    id: 'pat-demo-3',
    name: 'كريم حسن (مريض تجريبي)',
    phone: '+201098765432',
    dateOfBirth: '1989-11-03',
    gender: 'male',
    allergies: 'لا يوجد (تجريبي)',
    medicalNotes: 'اشتباه التهاب عصب بالضرس السفلي الأيمن — بيانات عرض.',
    files: [],
    visits: [],
    treatments: [],
    createdAt: offsetDateISO(-7),
  },
];

const INITIAL_NOTIFICATIONS: PatientNotification[] = [
  {
    id: 'n1',
    patientEmailOrPhone: 'patient@clinic.demo',
    title: { ar: 'تم تأكيد موعدك (تجريبي)', en: 'Appointment Confirmed (Demo)' },
    message: {
      ar: 'تم تأكيد موعد تبييض الأسنان اليوم الساعة 01:00 PM.',
      en: 'Your Teeth Whitening appointment today at 01:00 PM is confirmed.',
    },
    read: false,
    createdAt: offsetDateISO(0),
  },
  {
    id: 'n2',
    patientEmailOrPhone: 'patient@clinic.demo',
    title: { ar: 'تعليمات ما قبل الزيارة', en: 'Pre-Visit Instructions' },
    message: {
      ar: 'يرجى مراجعة صفحة التعليمات قبل الحضور للجلسة.',
      en: 'Please review the Pre-Treatment Instructions page before your visit.',
    },
    read: true,
    createdAt: offsetDateISO(-1),
  },
];

const INITIAL_CONTENT: EditableSiteContent = {
  doctorBio: DOCTOR_PROFILE.bio,
  doctorPhilosophy: DOCTOR_PROFILE.philosophy,
  contactPhone: CLINIC_CONFIG.contact.phoneDisplay,
  contactEmail: CLINIC_CONFIG.contact.email,
  contactAddress: CLINIC_CONFIG.contact.address,
  workingHoursText: CLINIC_CONFIG.contact.workingHours,
  gallery: GALLERY_ITEMS,
  testimonials: SAMPLE_TESTIMONIALS,
  faqs: GENERAL_FAQS,
};

const INITIAL_ACTIVITY: ActivityLogEntry[] = [
  {
    id: 'act-1',
    actorName: 'مدير النظام (تجريبي)',
    actorRole: 'admin',
    action: {
      ar: 'تهيئة بيانات العرض التجريبية للوحة التحكم',
      en: 'Initialized demo dashboard dataset',
    },
    timestamp: new Date().toISOString(),
  },
];

const INITIAL_ADMIN_NOTIFICATIONS: AdminNotification[] = [
  {
    id: 'adm-n1',
    appointmentId: 'apt-102',
    patientName: 'سارة علي (مريض تجريبي)',
    phone: '+201012223334',
    serviceSlug: 'cosmetic-dentistry',
    appointmentDate: offsetDateISO(0),
    appointmentTime: '03:00 PM',
    submittedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    read: false,
    isDemo: true,
  },
  {
    id: 'adm-n2',
    appointmentId: 'apt-104',
    patientName: 'كريم حسن (مريض تجريبي)',
    phone: '+201098765432',
    serviceSlug: 'root-canal',
    appointmentDate: offsetDateISO(1),
    appointmentTime: '05:00 PM',
    submittedAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    read: true,
    isDemo: true,
  },
];

interface PersistedClinicState {
  appointments: Appointment[];
  patients: PatientRecord[];
  services: ManagedService[];
  schedule: WorkSchedule;
  notifications: PatientNotification[];
  adminNotifications: AdminNotification[];
  adminSoundEnabled: boolean;
  content: EditableSiteContent;
  staffUsers: StaffUser[];
  activityLog: ActivityLogEntry[];
}

function loadInitialState(): PersistedClinicState {
  try {
    const raw = localStorage.getItem(DATA_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as PersistedClinicState;
  } catch {
    // ignore
  }
  return {
    appointments: INITIAL_APPOINTMENTS,
    patients: INITIAL_PATIENTS,
    services: INITIAL_SERVICES,
    schedule: INITIAL_SCHEDULE,
    notifications: INITIAL_NOTIFICATIONS,
    adminNotifications: INITIAL_ADMIN_NOTIFICATIONS,
    adminSoundEnabled: true,
    content: INITIAL_CONTENT,
    staffUsers: DEMO_STAFF_ACCOUNTS,
    activityLog: INITIAL_ACTIVITY,
  };
}

interface ClinicDataContextValue extends PersistedClinicState {
  getAvailableSlots: (dateISO: string, ignoreAppointmentId?: string) => string[];
  addAppointment: (
    apt: Omit<Appointment, 'id' | 'createdAt' | 'status'>,
    initialStatus?: AppointmentStatus,
    actor?: { name: string; role: StaffRole }
  ) => { ok: boolean; appointment?: Appointment; error?: string };
  updateAppointment: (
    id: string,
    updates: Partial<Appointment>,
    actor?: { name: string; role: StaffRole }
  ) => { ok: boolean; error?: string };
  addPatient: (
    patient: Omit<PatientRecord, 'id' | 'createdAt' | 'visits' | 'treatments'>,
    actor?: { name: string; role: StaffRole }
  ) => PatientRecord;
  updatePatient: (
    id: string,
    updates: Partial<PatientRecord>,
    actor?: { name: string; role: StaffRole }
  ) => void;
  addService: (service: ManagedService, actor?: { name: string; role: StaffRole }) => void;
  updateService: (
    slug: string,
    updates: Partial<ManagedService>,
    actor?: { name: string; role: StaffRole }
  ) => void;
  deleteService: (slug: string, actor?: { name: string; role: StaffRole }) => void;
  updateSchedule: (schedule: WorkSchedule, actor?: { name: string; role: StaffRole }) => void;
  updateContent: (
    updates: Partial<EditableSiteContent>,
    actor?: { name: string; role: StaffRole }
  ) => void;
  addGalleryItem: (item: GalleryItem, actor?: { name: string; role: StaffRole }) => void;
  updateGalleryItem: (
    id: string,
    updates: Partial<GalleryItem>,
    actor?: { name: string; role: StaffRole }
  ) => void;
  deleteGalleryItem: (id: string, actor?: { name: string; role: StaffRole }) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (emailOrPhone: string) => void;
  markAdminNotificationRead: (id: string) => void;
  markAllAdminNotificationsRead: () => void;
  deleteAdminNotification: (id: string) => void;
  toggleAdminSound: () => void;
  toggleStaffActive: (id: string, actor?: { name: string; role: StaffRole }) => void;
  updateStaffRole: (id: string, role: StaffRole, actor?: { name: string; role: StaffRole }) => void;
  updateStaffEmail: (id: string, newEmail: string, actor?: { name: string; role: StaffRole }) => void;
  addStaffUser: (
    user: Omit<StaffUser, 'id'>,
    actor?: { name: string; role: StaffRole }
  ) => void;
  contactMessages: ContactMessage[];
  contactMessagesLoading: boolean;
  contactMessagesError: string | null;
  refreshContactMessages: () => Promise<void>;
  markContactMessageRead: (id: string, read?: boolean) => Promise<void>;
  replyContactMessage: (id: string, reply: string) => Promise<{ ok: boolean; error?: string }>;
  deleteContactMessage: (id: string) => Promise<{ ok: boolean; error?: string }>;
  reviews: PatientReview[];
  reviewsLoading: boolean;
  submitReview: (payload: {
    patientName: string;
    serviceSlug?: string;
    rating: number;
    comment: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  resetDemoData: () => void;
}

const ClinicDataContext = createContext<ClinicDataContextValue | undefined>(undefined);

export const ClinicDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedClinicState>(loadInitialState);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [contactMessagesLoading, setContactMessagesLoading] = useState(false);
  const [contactMessagesError, setContactMessagesError] = useState<string | null>(null);
  const [reviews, setReviews] = useState<PatientReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  // Cross-tab synchronization: updates in /admin/gallery reflect immediately in /gallery tabs
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === DATA_STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue) as PersistedClinicState);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Load live data from Supabase when configured (VITE_SUPABASE_ANON_KEY set)
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    fetchSupabaseClinicData().then((remote) => {
      if (!active || !remote) return;
      setState((prev) => {
        const nextAppointments = remote.appointments ?? prev.appointments;
        const baseNotifs = remote.appointments
          ? prev.adminNotifications.filter((n) => !n.isDemo)
          : prev.adminNotifications;

        const existingAptIds = new Set(baseNotifs.map((n) => n.appointmentId));
        const missingNewNotifs: AdminNotification[] = nextAppointments
          .filter((apt) => apt.status === 'new' && !existingAptIds.has(apt.id))
          .map((apt) => ({
            id: `adm-sync-${apt.id}`,
            appointmentId: apt.id,
            patientName: apt.patientName,
            phone: apt.phone,
            serviceSlug: apt.serviceSlug,
            appointmentDate: apt.date,
            appointmentTime: apt.time,
            submittedAt: apt.createdAt || new Date().toISOString(),
            read: false,
            isDemo: false,
          }));

        return {
          ...prev,
          appointments: nextAppointments,
          adminNotifications: [...missingNewNotifs, ...baseNotifs],
          services: remote.services ?? prev.services,
          patients: remote.patients ?? prev.patients,
          schedule: remote.schedule ?? prev.schedule,
          content: {
            ...prev.content,
            ...(remote.content ?? {}),
            gallery: remote.gallery ?? prev.content.gallery,
          },
        };
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const appendLog = (
    prevLog: ActivityLogEntry[],
    actor: { name: string; role: StaffRole } | undefined,
    action: BilingualText
  ): ActivityLogEntry[] => {
    if (!actor) return prevLog;
    const entry: ActivityLogEntry = {
      id: `act-${Date.now()}`,
      actorName: actor.name,
      actorRole: actor.role,
      action,
      timestamp: new Date().toISOString(),
    };
    void syncActivityLogToSupabase(entry);
    return [entry, ...prevLog.slice(0, 49)];
  };

  const getAvailableSlots = (dateISO: string, ignoreAppointmentId?: string): string[] => {
    if (!dateISO) return [];
    const { schedule, appointments } = state;
    if (schedule.holidays.includes(dateISO)) return [];

    const [y, m, d] = dateISO.split('-').map(Number);
    const dayOfWeek = new Date(y, m - 1, d).getDay();
    if (!schedule.workingDays.includes(dayOfWeek)) return [];

    const slots: string[] = [];
    const startMins = schedule.startHour * 60;
    const endMins = schedule.endHour * 60;
    const breakStartMins = schedule.breakStartHour * 60;
    const breakEndMins = schedule.breakEndHour * 60;

    for (let mins = startMins; mins + schedule.slotDurationMinutes <= endMins; mins += schedule.slotDurationMinutes) {
      if (mins >= breakStartMins && mins < breakEndMins) continue;
      const h = Math.floor(mins / 60);
      const min = mins % 60;
      const label = formatTime12(h, min);

      const isBooked = appointments.some(
        (a) =>
          a.id !== ignoreAppointmentId &&
          a.date === dateISO &&
          a.time === label &&
          a.status !== 'cancelled'
      );
      if (!isBooked) {
        slots.push(label);
      }
    }
    return slots;
  };

  const addAppointment: ClinicDataContextValue['addAppointment'] = (
    apt,
    initialStatus = 'new',
    actor
  ) => {
    const available = getAvailableSlots(apt.date);
    if (!available.includes(apt.time)) {
      return { ok: false, error: 'slot_unavailable' };
    }
    const created: Appointment = {
      ...apt,
      id: `apt-${Date.now()}`,
      status: initialStatus,
      createdAt: offsetDateISO(0),
    };
    const notif: PatientNotification = {
      id: `n-${Date.now()}`,
      patientEmailOrPhone: apt.email || apt.phone,
      title: { ar: 'تم استلام طلب الموعد (تجريبي)', en: 'Appointment Request Received (Demo)' },
      message: {
        ar: `موعدك بتاريخ ${apt.date} الساعة ${apt.time} قيد المتابعة.`,
        en: `Your appointment on ${apt.date} at ${apt.time} is recorded.`,
      },
      read: false,
      createdAt: offsetDateISO(0),
    };
    const adminNotif: AdminNotification = {
      id: `adm-${Date.now()}`,
      appointmentId: created.id,
      patientName: apt.patientName,
      phone: apt.phone,
      serviceSlug: apt.serviceSlug,
      appointmentDate: apt.date,
      appointmentTime: apt.time,
      submittedAt: new Date().toISOString(),
      read: false,
      isDemo: !isSupabaseConfigured,
    };
    if (state.adminSoundEnabled) {
      playNotificationChime();
    }
    setState((prev) => ({
      ...prev,
      appointments: [created, ...prev.appointments],
      notifications: [notif, ...prev.notifications],
      adminNotifications: [adminNotif, ...prev.adminNotifications],
      activityLog: appendLog(prev.activityLog, actor, {
        ar: `إضافة حجز جديد للمريض ${apt.patientName}`,
        en: `Added booking for ${apt.patientName}`,
      }),
    }));
    void syncAppointmentToSupabase(created);
    void syncAdminNotificationToSupabase(adminNotif);
    return { ok: true, appointment: created };
  };

  const updateAppointment: ClinicDataContextValue['updateAppointment'] = (id, updates, actor) => {
    const existing = state.appointments.find((a) => a.id === id);
    if (!existing) return { ok: false, error: 'not_found' };

    if ((updates.date && updates.date !== existing.date) || (updates.time && updates.time !== existing.time)) {
      const targetDate = updates.date ?? existing.date;
      const targetTime = updates.time ?? existing.time;
      const available = getAvailableSlots(targetDate, id);
      if (!available.includes(targetTime)) {
        return { ok: false, error: 'slot_unavailable' };
      }
    }

    setState((prev) => {
      const nextNotifs = [...prev.notifications];
      if (updates.status && updates.status !== existing.status) {
        nextNotifs.unshift({
          id: `n-${Date.now()}`,
          patientEmailOrPhone: existing.email || existing.phone,
          title: { ar: 'تحديث حالة الموعد', en: 'Appointment Status Updated' },
          message: {
            ar: `تم تحديث حالة موعدك (${existing.date}) إلى: ${updates.status}.`,
            en: `Your appointment (${existing.date}) status is now: ${updates.status}.`,
          },
          read: false,
          createdAt: offsetDateISO(0),
        });
      }
      return {
        ...prev,
        appointments: prev.appointments.map((a) => (a.id === id ? { ...a, ...updates } : a)),
        notifications: nextNotifs,
        activityLog: appendLog(prev.activityLog, actor, {
          ar: `تحديث الحجز #${id} للمريض ${existing.patientName}`,
          en: `Updated booking #${id} for ${existing.patientName}`,
        }),
      };
    });
    void syncAppointmentToSupabase({ ...existing, ...updates });
    return { ok: true };
  };

  const addPatient: ClinicDataContextValue['addPatient'] = (patient, actor) => {
    const created: PatientRecord = {
      ...patient,
      id: `pat-${Date.now()}`,
      visits: [],
      treatments: [],
      createdAt: offsetDateISO(0),
    };
    setState((prev) => ({
      ...prev,
      patients: [created, ...prev.patients],
      activityLog: appendLog(prev.activityLog, actor, {
        ar: `إضافة ملف مريض جديد: ${patient.name}`,
        en: `Added patient record: ${patient.name}`,
      }),
    }));
    void syncPatientToSupabase(created);
    return created;
  };

  const updatePatient: ClinicDataContextValue['updatePatient'] = (id, updates, actor) => {
    const existing = state.patients.find((p) => p.id === id);
    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      activityLog: appendLog(prev.activityLog, actor, {
        ar: `تحديث بيانات ملف المريض #${id}`,
        en: `Updated patient record #${id}`,
      }),
    }));
    if (existing) void syncPatientToSupabase({ ...existing, ...updates });
  };

  const addService: ClinicDataContextValue['addService'] = (service, actor) => {
    setState((prev) => ({
      ...prev,
      services: [service, ...prev.services],
      activityLog: appendLog(prev.activityLog, actor, {
        ar: `إضافة خدمة جديدة: ${service.title.ar}`,
        en: `Added service: ${service.title.en}`,
      }),
    }));
    void syncServiceToSupabase(service);
  };

  const updateService: ClinicDataContextValue['updateService'] = (slug, updates, actor) => {
    const existing = state.services.find((s) => s.slug === slug);
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.slug === slug ? { ...s, ...updates } : s)),
      activityLog: appendLog(prev.activityLog, actor, {
        ar: `تحديث خدمة: ${slug}`,
        en: `Updated service: ${slug}`,
      }),
    }));
    if (existing) void syncServiceToSupabase({ ...existing, ...updates });
  };

  const deleteService: ClinicDataContextValue['deleteService'] = (slug, actor) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.slug !== slug),
      activityLog: appendLog(prev.activityLog, actor, {
        ar: `حذف خدمة: ${slug}`,
        en: `Deleted service: ${slug}`,
      }),
    }));
    void deleteServiceFromSupabase(slug);
  };

  const updateSchedule: ClinicDataContextValue['updateSchedule'] = (schedule, actor) => {
    setState((prev) => ({
      ...prev,
      schedule,
      activityLog: appendLog(prev.activityLog, actor, {
        ar: 'تحديث جدول العمل وأوقات المواعيد',
        en: 'Updated clinic work schedule',
      }),
    }));
    void syncConfigToSupabase(schedule, state.content);
  };

  const updateContent: ClinicDataContextValue['updateContent'] = (updates, actor) => {
    const nextContent = { ...state.content, ...updates };
    setState((prev) => ({
      ...prev,
      content: { ...prev.content, ...updates },
      activityLog: appendLog(prev.activityLog, actor, {
        ar: 'تحديث محتوى الموقع العام',
        en: 'Updated public website content',
      }),
    }));
    void syncConfigToSupabase(state.schedule, nextContent);
  };

  const addGalleryItem: ClinicDataContextValue['addGalleryItem'] = (item, actor) => {
    setState((prev) => ({
      ...prev,
      content: { ...prev.content, gallery: [item, ...prev.content.gallery] },
      activityLog: appendLog(prev.activityLog, actor, {
        ar: `إضافة حالة جديدة للمعرض: ${item.title.ar}`,
        en: `Added gallery case: ${item.title.en}`,
      }),
    }));
    void syncGalleryItemToSupabase(item);
  };

  const updateGalleryItem: ClinicDataContextValue['updateGalleryItem'] = (id, updates, actor) => {
    const existing = state.content.gallery.find((g) => g.id === id);
    setState((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        gallery: prev.content.gallery.map((g) => (g.id === id ? { ...g, ...updates } : g)),
      },
      activityLog: appendLog(prev.activityLog, actor, {
        ar: `تحديث حالة المعرض #${id}`,
        en: `Updated gallery case #${id}`,
      }),
    }));
    if (existing) void syncGalleryItemToSupabase({ ...existing, ...updates });
  };

  const deleteGalleryItem: ClinicDataContextValue['deleteGalleryItem'] = (id, actor) => {
    setState((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        gallery: prev.content.gallery.filter((g) => g.id !== id),
      },
      activityLog: appendLog(prev.activityLog, actor, {
        ar: `حذف حالة من المعرض #${id}`,
        en: `Deleted gallery case #${id}`,
      }),
    }));
    void deleteGalleryItemFromSupabase(id);
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = (emailOrPhone: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.patientEmailOrPhone === emailOrPhone ? { ...n, read: true } : n
      ),
    }));
  };

  const markAdminNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      adminNotifications: prev.adminNotifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
    void markAdminNotificationReadInSupabase(id, true);
  };

  const markAllAdminNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      adminNotifications: prev.adminNotifications.map((n) => ({ ...n, read: true })),
    }));
    void markAllAdminNotificationsReadInSupabase();
  };

  const deleteAdminNotification = (id: string) => {
    setState((prev) => ({
      ...prev,
      adminNotifications: prev.adminNotifications.filter((n) => n.id !== id),
    }));
    void deleteAdminNotificationFromSupabase(id);
  };

  const toggleAdminSound = () => {
    setState((prev) => ({
      ...prev,
      adminSoundEnabled: !prev.adminSoundEnabled,
    }));
  };

  // Real-time cross-device booking notifications via Supabase Realtime (when enabled)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const channel = supabase
      .channel('admin-appointments-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'appointments' },
        (payload) => {
          const r = payload.new as {
            id: string;
            patient_name: string;
            phone: string;
            service_slug: string;
            date: string;
            time: string;
            created_at?: string;
          };
          setState((prev) => {
            if (prev.adminNotifications.some((n) => n.appointmentId === r.id)) {
              return prev;
            }
            if (prev.adminSoundEnabled) {
              playNotificationChime();
            }
            const incoming: AdminNotification = {
              id: `adm-rt-${r.id}`,
              appointmentId: r.id,
              patientName: r.patient_name,
              phone: r.phone,
              serviceSlug: r.service_slug,
              appointmentDate: r.date,
              appointmentTime: r.time,
              submittedAt: r.created_at ?? new Date().toISOString(),
              read: false,
              isDemo: false,
            };
            return {
              ...prev,
              adminNotifications: [incoming, ...prev.adminNotifications],
            };
          });
        }
      )
      .subscribe();

    return () => {
      void supabase?.removeChannel(channel);
    };
  }, []);

  const refreshContactMessages = async () => {
    if (!isSupabaseConfigured) {
      setContactMessages([]);
      setContactMessagesError('SUPABASE_NOT_CONFIGURED');
      return;
    }
    setContactMessagesLoading(true);
    const res = await fetchContactMessagesFromSupabase();
    setContactMessagesLoading(false);
    if (res.ok) {
      setContactMessages(res.data);
      setContactMessagesError(null);
    } else {
      setContactMessagesError(res.error ?? 'FETCH_ERROR');
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    void refreshContactMessages();

    const msgChannel = supabase
      .channel('admin-contact-messages-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'contact_messages' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const r = payload.new as Record<string, unknown>;
            const incoming: ContactMessage = {
              id: String(r.id),
              senderName: String(r.sender_name ?? ''),
              phone: String(r.phone ?? ''),
              email: r.email ? String(r.email) : undefined,
              message: String(r.message ?? ''),
              read: Boolean(r.read),
              replied: Boolean(r.replied),
              adminReply: r.admin_reply ? String(r.admin_reply) : undefined,
              repliedAt: r.replied_at ? String(r.replied_at) : undefined,
              createdAt: String(r.created_at ?? new Date().toISOString()),
            };
            setContactMessages((prev) => {
              if (prev.some((m) => m.id === incoming.id)) return prev;
              if (state.adminSoundEnabled) {
                playNotificationChime();
              }
              return [incoming, ...prev];
            });
          } else if (payload.eventType === 'UPDATE') {
            const r = payload.new as Record<string, unknown>;
            const id = String(r.id);
            setContactMessages((prev) =>
              prev.map((m) =>
                m.id === id
                  ? {
                      ...m,
                      read: Boolean(r.read),
                      replied: Boolean(r.replied),
                      adminReply: r.admin_reply ? String(r.admin_reply) : undefined,
                      repliedAt: r.replied_at ? String(r.replied_at) : undefined,
                    }
                  : m
              )
            );
          } else if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as Record<string, unknown>;
            const id = String(oldRow.id ?? '');
            setContactMessages((prev) => prev.filter((m) => m.id !== id));
          }
        }
      )
      .subscribe();

    return () => {
      void supabase?.removeChannel(msgChannel);
    };
  }, []);

  const markContactMessageRead = async (id: string, read = true) => {
    const res = await markContactMessageReadInSupabase(id, read);
    if (res.ok) {
      setContactMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read } : m)));
    }
  };

  const replyContactMessage = async (id: string, reply: string) => {
    const res = await replyContactMessageInSupabase(id, reply);
    if (res.ok) {
      const now = new Date().toISOString();
      setContactMessages((prev) =>
        prev.map((m) =>
          m.id === id
            ? { ...m, adminReply: reply.trim(), replied: true, repliedAt: now, read: true }
            : m
        )
      );
    }
    return res;
  };

  const deleteContactMessage = async (id: string) => {
    const res = await deleteContactMessageInSupabase(id);
    if (res.ok) {
      setContactMessages((prev) => prev.filter((m) => m.id !== id));
    }
    return res;
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;
    setReviewsLoading(true);
    fetchReviewsFromSupabase().then((list) => {
      if (active) {
        setReviews(list);
        setReviewsLoading(false);
      }
    });

    const revChannel = supabase
      .channel('public-reviews-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reviews' },
        () => {
          void fetchReviewsFromSupabase().then((list) => {
            if (active) setReviews(list);
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      void supabase?.removeChannel(revChannel);
    };
  }, []);

  const submitReview: ClinicDataContextValue['submitReview'] = async (payload) => {
    const res = await submitReviewToSupabase(payload);
    if (res.ok) {
      setReviews((prev) => [res.data, ...prev.filter((r) => r.id !== res.data.id)]);
      return { ok: true };
    }
    return { ok: false, error: res.error };
  };

  const toggleStaffActive = (id: string, actor?: { name: string; role: StaffRole }) => {
    setState((prev) => ({
      ...prev,
      staffUsers: prev.staffUsers.map((u) => (u.id === id ? { ...u, active: !u.active } : u)),
      activityLog: appendLog(prev.activityLog, actor, {
        ar: `تغيير حالة تفعيل المستخدم #${id}`,
        en: `Toggled staff active status #${id}`,
      }),
    }));
  };

  const updateStaffRole = (id: string, role: StaffRole, actor?: { name: string; role: StaffRole }) => {
    setState((prev) => ({
      ...prev,
      staffUsers: prev.staffUsers.map((u) => (u.id === id ? { ...u, role } : u)),
      activityLog: appendLog(prev.activityLog, actor, {
        ar: `تعديل صلاحية المستخدم #${id} إلى ${role}`,
        en: `Updated staff #${id} role to ${role}`,
      }),
    }));
  };

  const updateStaffEmail = (id: string, newEmail: string, actor?: { name: string; role: StaffRole }) => {
    const clean = newEmail.trim().toLowerCase();
    setState((prev) => ({
      ...prev,
      staffUsers: prev.staffUsers.map((u) => (u.id === id ? { ...u, email: clean } : u)),
      activityLog: appendLog(prev.activityLog, actor, {
        ar: `تحديث البريد الإلكتروني لحساب الإدارة إلى ${clean}`,
        en: `Updated staff email to ${clean}`,
      }),
    }));
  };

  const addStaffUser = (
    user: Omit<StaffUser, 'id'>,
    actor?: { name: string; role: StaffRole }
  ) => {
    const created: StaffUser = {
      ...user,
      id: `staff-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      staffUsers: [created, ...prev.staffUsers],
      activityLog: appendLog(prev.activityLog, actor, {
        ar: `إنشاء حساب إداري جديد: ${user.email} (${user.role})`,
        en: `Created new staff account: ${user.email} (${user.role})`,
      }),
    }));
  };

  const resetDemoData = () => {
    const fresh: PersistedClinicState = {
      appointments: INITIAL_APPOINTMENTS,
      patients: INITIAL_PATIENTS,
      services: INITIAL_SERVICES,
      schedule: INITIAL_SCHEDULE,
      notifications: INITIAL_NOTIFICATIONS,
      adminNotifications: INITIAL_ADMIN_NOTIFICATIONS,
      adminSoundEnabled: true,
      content: INITIAL_CONTENT,
      staffUsers: DEMO_STAFF_ACCOUNTS,
      activityLog: INITIAL_ACTIVITY,
    };
    setState(fresh);
  };

  return (
    <ClinicDataContext.Provider
      value={{
        ...state,
        getAvailableSlots,
        addAppointment,
        updateAppointment,
        addPatient,
        updatePatient,
        addService,
        updateService,
        deleteService,
        updateSchedule,
        updateContent,
        addGalleryItem,
        updateGalleryItem,
        deleteGalleryItem,
        markNotificationRead,
        markAllNotificationsRead,
        markAdminNotificationRead,
        markAllAdminNotificationsRead,
        deleteAdminNotification,
        toggleAdminSound,
        toggleStaffActive,
        updateStaffRole,
        updateStaffEmail,
        addStaffUser,
        contactMessages,
        contactMessagesLoading,
        contactMessagesError,
        refreshContactMessages,
        markContactMessageRead,
        replyContactMessage,
        deleteContactMessage,
        reviews,
        reviewsLoading,
        submitReview,
        resetDemoData,
      }}
    >
      {children}
    </ClinicDataContext.Provider>
  );
};

export function useClinicData(): ClinicDataContextValue {
  const ctx = useContext(ClinicDataContext);
  if (!ctx) throw new Error('useClinicData must be used within ClinicDataProvider');
  return ctx;
}
