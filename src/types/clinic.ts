import { BilingualText } from '../config/clinic';
import { DentalService } from '../data/services';
import { GalleryItem } from '../data/gallery';
import { GeneralFaq, TestimonialItem } from '../data/homeData';

export type AppointmentStatus = 'new' | 'reviewing' | 'confirmed' | 'completed' | 'cancelled';

export interface Appointment {
  id: string;
  patientId?: string;
  patientName: string;
  phone: string;
  email?: string;
  serviceSlug: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "01:00 PM"
  notes?: string;
  status: AppointmentStatus;
  createdAt: string;
  rating?: number;
  reviewComment?: string;
}

export interface PatientVisit {
  id: string;
  date: string;
  serviceSlug: string;
  summary: string;
}

export interface PatientTreatment {
  id: string;
  date: string;
  procedure: string;
  toothOrArea: string;
  notes: string;
}

export interface PatientRecord {
  id: string;
  name: string;
  phone: string;
  email?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female';
  allergies?: string;
  medicalNotes?: string; // Protected: hidden from Receptionist
  files?: { id: string; name: string; type: string; date: string }[]; // Protected
  visits: PatientVisit[];
  treatments: PatientTreatment[]; // Protected
  createdAt: string;
}

export interface ManagedService extends DentalService {
  price: BilingualText;
  visible: boolean;
}

export interface WorkSchedule {
  workingDays: number[]; // 0=Sun..6=Sat
  startHour: number; // 12
  endHour: number; // 21
  slotDurationMinutes: 30 | 45 | 60;
  breakStartHour: number; // 16
  breakEndHour: number; // 17
  holidays: string[]; // YYYY-MM-DD
}

export interface PatientNotification {
  id: string;
  patientEmailOrPhone: string;
  title: BilingualText;
  message: BilingualText;
  read: boolean;
  createdAt: string;
}

export interface AdminNotification {
  id: string;
  appointmentId: string;
  patientName: string;
  phone: string;
  serviceSlug: string;
  appointmentDate: string;
  appointmentTime: string;
  submittedAt: string; // ISO timestamp of request creation
  read: boolean;
  isDemo?: boolean;
}

export interface ContactMessage {
  id: string;
  senderName: string;
  phone: string;
  email?: string;
  message: string;
  read: boolean;
  replied: boolean;
  adminReply?: string;
  repliedAt?: string;
  createdAt: string;
}

export interface PatientReview {
  id: string;
  patientName: string;
  serviceSlug?: string;
  rating: number;
  comment: string;
  approved: boolean;
  createdAt: string;
}

export type StaffRole = 'admin' | 'doctor' | 'receptionist' | 'content_manager';

export type StaffPermission =
  | 'view_dashboard'
  | 'manage_bookings'
  | 'manage_patients'
  | 'view_medical_notes'
  | 'manage_services'
  | 'manage_schedule'
  | 'manage_content'
  | 'view_reports'
  | 'manage_users'
  | 'manage_settings';

export interface StaffUser {
  id: string;
  name: BilingualText;
  email: string;
  role: StaffRole;
  active: boolean;
}

export interface PatientAccount {
  id: string;
  name: string;
  phone: string;
  email: string;
  dateOfBirth?: string;
  createdAt: string;
}

export interface ActivityLogEntry {
  id: string;
  actorName: string;
  actorRole: StaffRole;
  action: BilingualText;
  timestamp: string;
}

export interface EditableSiteContent {
  logoUrl?: string;
  heroImageUrl?: string;
  doctorImageUrl?: string;
  doctorBio: BilingualText;
  doctorPhilosophy: BilingualText;
  contactPhone: string;
  contactEmail: string;
  contactAddress: BilingualText;
  workingHoursText: BilingualText;
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
  faqs: GeneralFaq[];
}
