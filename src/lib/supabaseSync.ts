import { supabase, isSupabaseConfigured } from './supabase';
import {
  ActivityLogEntry,
  AdminNotification,
  Appointment,
  ContactMessage,
  EditableSiteContent,
  ManagedService,
  PatientRecord,
  PatientReview,
  WorkSchedule,
} from '../types/clinic';
import { GalleryItem } from '../data/gallery';
import { inferServiceCategory, ServiceCategory } from '../data/services';

export async function fetchSupabaseClinicData(): Promise<{
  appointments?: Appointment[];
  gallery?: GalleryItem[];
  services?: ManagedService[];
  patients?: PatientRecord[];
  schedule?: WorkSchedule;
  content?: Partial<EditableSiteContent>;
} | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  try {
    const [aptRes, galRes, svcRes, patRes, cfgRes] = await Promise.all([
      supabase.from('appointments').select('*').order('created_at', { ascending: false }),
      supabase.from('gallery_cases').select('*').order('created_at', { ascending: false }),
      supabase.from('services').select('*'),
      supabase.from('patients').select('*').order('created_at', { ascending: false }),
      supabase.from('clinic_config').select('*').eq('id', 1).maybeSingle(),
    ]);

    const out: {
      appointments?: Appointment[];
      gallery?: GalleryItem[];
      services?: ManagedService[];
      patients?: PatientRecord[];
      schedule?: WorkSchedule;
      content?: Partial<EditableSiteContent>;
    } = {};

    if (aptRes.data && aptRes.data.length > 0) {
      out.appointments = aptRes.data.map((r) => ({
        id: r.id,
        patientId: r.patient_id ?? undefined,
        patientName: r.patient_name,
        phone: r.phone,
        email: r.email ?? undefined,
        serviceSlug: r.service_slug,
        date: r.date,
        time: r.time,
        notes: r.notes ?? undefined,
        status: r.status,
        rating: r.rating ?? undefined,
        reviewComment: r.review_comment ?? undefined,
        createdAt: String(r.created_at).slice(0, 10),
      }));
    }

    if (galRes.data && galRes.data.length > 0) {
      out.gallery = galRes.data.map((r) => ({
        id: r.id,
        category: r.category,
        title: { ar: r.title_ar, en: r.title_en },
        description: { ar: r.description_ar, en: r.description_en },
        treatmentType: { ar: r.treatment_type_ar, en: r.treatment_type_en },
        duration: { ar: r.duration_ar, en: r.duration_en },
        badge: { ar: r.badge_ar, en: r.badge_en },
        imageUrl: r.image_url,
        beforeImageUrl: r.before_image_url ?? undefined,
        isBeforeAfter: r.is_before_after,
        status: r.status,
        visible: r.visible,
      }));
    }

    if (svcRes.data && svcRes.data.length > 0) {
      out.services = svcRes.data.map((r) => ({
        slug: r.slug,
        category: (r.category as ServiceCategory) || inferServiceCategory(r.slug),
        icon: r.icon,
        accentGradient: r.accent_gradient,
        title: { ar: r.title_ar, en: r.title_en },
        shortDesc: { ar: r.short_desc_ar, en: r.short_desc_en },
        fullDesc: { ar: r.full_desc_ar, en: r.full_desc_en },
        duration: { ar: r.duration_ar, en: r.duration_en },
        sessionsCount:
          r.sessions_ar || r.sessions_en
            ? { ar: r.sessions_ar ?? '', en: r.sessions_en ?? r.sessions_ar ?? '' }
            : undefined,
        heroImageUrl: r.hero_image_url ?? undefined,
        galleryImages: Array.isArray(r.gallery_images) ? r.gallery_images : [],
        preCare: Array.isArray(r.pre_care) ? r.pre_care : [],
        postCare: Array.isArray(r.post_care) ? r.post_care : [],
        price: { ar: r.price_ar, en: r.price_en },
        benefits: r.benefits ?? [],
        steps: r.steps ?? [],
        faqs: r.faqs ?? [],
        featured: r.featured,
        visible: r.visible,
      }));
    }

    if (patRes.data && patRes.data.length > 0) {
      out.patients = patRes.data.map((r) => ({
        id: r.id,
        name: r.name,
        phone: r.phone,
        email: r.email ?? undefined,
        dateOfBirth: r.date_of_birth ?? undefined,
        gender: r.gender ?? undefined,
        allergies: r.allergies ?? undefined,
        medicalNotes: r.medical_notes ?? undefined,
        files: r.files ?? [],
        visits: r.visits ?? [],
        treatments: r.treatments ?? [],
        createdAt: String(r.created_at).slice(0, 10),
      }));
    }

    if (cfgRes.data) {
      if (cfgRes.data.schedule && Object.keys(cfgRes.data.schedule).length > 0) {
        out.schedule = cfgRes.data.schedule as WorkSchedule;
      }
      if (cfgRes.data.content && Object.keys(cfgRes.data.content).length > 0) {
        out.content = cfgRes.data.content as Partial<EditableSiteContent>;
      }
    }

    return out;
  } catch {
    return null;
  }
}

export async function syncAppointmentToSupabase(apt: Appointment) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('appointments').upsert({
    id: apt.id,
    patient_id: apt.patientId ?? null,
    patient_name: apt.patientName,
    phone: apt.phone,
    email: apt.email ?? null,
    service_slug: apt.serviceSlug,
    date: apt.date,
    time: apt.time,
    notes: apt.notes ?? null,
    status: apt.status,
    rating: apt.rating ?? null,
    review_comment: apt.reviewComment ?? null,
  });
}

export async function syncGalleryItemToSupabase(item: GalleryItem) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('gallery_cases').upsert({
    id: item.id,
    category: item.category,
    title_ar: item.title.ar,
    title_en: item.title.en,
    description_ar: item.description.ar,
    description_en: item.description.en,
    treatment_type_ar: item.treatmentType.ar,
    treatment_type_en: item.treatmentType.en,
    duration_ar: item.duration.ar,
    duration_en: item.duration.en,
    badge_ar: item.badge.ar,
    badge_en: item.badge.en,
    image_url: item.imageUrl,
    before_image_url: item.beforeImageUrl ?? null,
    is_before_after: Boolean(item.isBeforeAfter),
    status: item.status,
    visible: item.visible,
  });
}

export async function deleteGalleryItemFromSupabase(id: string) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('gallery_cases').delete().eq('id', id);
}

export async function syncPatientToSupabase(p: PatientRecord) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('patients').upsert({
    id: p.id,
    name: p.name,
    phone: p.phone,
    email: p.email ?? null,
    date_of_birth: p.dateOfBirth ?? null,
    gender: p.gender ?? null,
    allergies: p.allergies ?? null,
    medical_notes: p.medicalNotes ?? null,
    files: p.files ?? [],
    visits: p.visits ?? [],
    treatments: p.treatments ?? [],
  });
}

export async function syncServiceToSupabase(s: ManagedService) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('services').upsert({
    slug: s.slug,
    category: s.category ?? inferServiceCategory(s.slug),
    icon: s.icon,
    accent_gradient: s.accentGradient,
    title_ar: s.title.ar,
    title_en: s.title.en,
    short_desc_ar: s.shortDesc.ar,
    short_desc_en: s.shortDesc.en,
    full_desc_ar: s.fullDesc.ar,
    full_desc_en: s.fullDesc.en,
    duration_ar: s.duration.ar,
    duration_en: s.duration.en,
    sessions_ar: s.sessionsCount?.ar ?? null,
    sessions_en: s.sessionsCount?.en ?? null,
    hero_image_url: s.heroImageUrl ?? null,
    gallery_images: s.galleryImages ?? [],
    pre_care: s.preCare ?? [],
    post_care: s.postCare ?? [],
    price_ar: s.price.ar,
    price_en: s.price.en,
    benefits: s.benefits,
    steps: s.steps,
    faqs: s.faqs,
    featured: Boolean(s.featured),
    visible: s.visible,
  });
}

export async function deleteServiceFromSupabase(slug: string) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('services').delete().eq('slug', slug);
}

export async function syncConfigToSupabase(schedule: WorkSchedule, content: EditableSiteContent) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('clinic_config').upsert({
    id: 1,
    schedule,
    content,
  });
}

function mapContactRow(r: Record<string, unknown>): ContactMessage {
  return {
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
}

export async function submitContactMessageToSupabase(payload: {
  senderName: string;
  phone: string;
  email?: string;
  message: string;
}): Promise<{ ok: true; data: ContactMessage } | { ok: false; error: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'SUPABASE_NOT_CONFIGURED' };
  }
  const { data, error } = await supabase
    .from('contact_messages')
    .insert({
      sender_name: payload.senderName.trim(),
      phone: payload.phone.trim(),
      email: payload.email?.trim() || null,
      message: payload.message.trim(),
    })
    .select()
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error?.message || 'DATABASE_INSERT_FAILED',
    };
  }
  return { ok: true, data: mapContactRow(data as Record<string, unknown>) };
}

export async function fetchContactMessagesFromSupabase(): Promise<{
  ok: boolean;
  data: ContactMessage[];
  error?: string;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, data: [], error: 'SUPABASE_NOT_CONFIGURED' };
  }
  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return { ok: false, data: [], error: error.message };
  }
  return {
    ok: true,
    data: (data ?? []).map((r) => mapContactRow(r as Record<string, unknown>)),
  };
}

export async function markContactMessageReadInSupabase(
  id: string,
  read = true
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'SUPABASE_NOT_CONFIGURED' };
  }
  const { error } = await supabase
    .from('contact_messages')
    .update({ read })
    .eq('id', id);

  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function replyContactMessageInSupabase(
  id: string,
  adminReply: string
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'SUPABASE_NOT_CONFIGURED' };
  }
  const { error } = await supabase
    .from('contact_messages')
    .update({
      admin_reply: adminReply.trim(),
      replied: true,
      replied_at: new Date().toISOString(),
      read: true,
    })
    .eq('id', id);

  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function deleteContactMessageInSupabase(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'SUPABASE_NOT_CONFIGURED' };
  }
  const { error } = await supabase.from('contact_messages').delete().eq('id', id);
  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function sendAutomatedWhatsAppConfirmation(payload: {
  phone: string;
  patientName: string;
  serviceTitle: string;
  date: string;
  time: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'SUPABASE_NOT_CONFIGURED' };
  }
  try {
    const { data, error } = await supabase.functions.invoke('send-whatsapp-confirmation', {
      body: payload,
    });
    if (error) {
      try {
        const ctx = (error as { context?: Response }).context;
        if (ctx && typeof ctx.json === 'function') {
          const errBody = (await ctx.json()) as { error?: string };
          if (errBody?.error) {
            return { ok: false, error: errBody.error };
          }
        }
      } catch {
        // ignore parse error
      }
      return { ok: false, error: error.message || 'EDGE_FUNCTION_UNAVAILABLE' };
    }
    const parsed = data as { ok?: boolean; error?: string } | null;
    if (parsed?.ok) {
      return { ok: true };
    }
    return { ok: false, error: parsed?.error || 'WHATSAPP_API_NOT_CONFIGURED' };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

export async function uploadClinicImageToSupabase(
  file: File,
  folder: 'brand' | 'gallery' = 'brand'
): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeExt = ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext) ? ext : 'jpg';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  const { error } = await supabase.storage.from('clinic-media').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) return null;
  const { data } = supabase.storage.from('clinic-media').getPublicUrl(path);
  return data?.publicUrl ?? null;
}

export async function fetchAdminNotificationsFromSupabase(): Promise<AdminNotification[] | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase
    .from('admin_notifications')
    .select('*')
    .order('submitted_at', { ascending: false });

  if (error || !data) return null;
  return data.map((r) => ({
    id: String(r.id),
    appointmentId: String(r.appointment_id),
    patientName: String(r.patient_name),
    phone: String(r.phone),
    serviceSlug: String(r.service_slug),
    appointmentDate: String(r.appointment_date),
    appointmentTime: String(r.appointment_time),
    submittedAt: String(r.submitted_at),
    read: Boolean(r.read),
    isDemo: false,
  }));
}

export async function syncAdminNotificationToSupabase(n: AdminNotification) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('admin_notifications').upsert({
    id: n.id,
    appointment_id: n.appointmentId,
    patient_name: n.patientName,
    phone: n.phone,
    service_slug: n.serviceSlug,
    appointment_date: n.appointmentDate,
    appointment_time: n.appointmentTime,
    submitted_at: n.submittedAt,
    read: n.read,
  });
}

export async function markAdminNotificationReadInSupabase(id: string, read = true) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('admin_notifications').update({ read }).eq('id', id);
}

export async function markAllAdminNotificationsReadInSupabase() {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('admin_notifications').update({ read: true }).eq('read', false);
}

export async function deleteAdminNotificationFromSupabase(id: string) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('admin_notifications').delete().eq('id', id);
}

export async function syncActivityLogToSupabase(entry: ActivityLogEntry) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('admin_activity_log').insert({
    id: entry.id,
    actor_name: entry.actorName,
    actor_role: entry.actorRole,
    action_ar: entry.action.ar,
    action_en: entry.action.en,
  });
}

function mapReviewRow(r: Record<string, unknown>): PatientReview {
  return {
    id: String(r.id),
    patientName: String(r.patient_name ?? ''),
    serviceSlug: r.service_slug ? String(r.service_slug) : undefined,
    rating: Number(r.rating ?? 5),
    comment: String(r.comment ?? ''),
    approved: Boolean(r.approved ?? true),
    createdAt: String(r.created_at ?? new Date().toISOString()),
  };
}

export async function fetchReviewsFromSupabase(): Promise<PatientReview[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('approved', true)
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data.map((r) => mapReviewRow(r as Record<string, unknown>));
}

export async function submitReviewToSupabase(payload: {
  patientName: string;
  serviceSlug?: string;
  rating: number;
  comment: string;
}): Promise<{ ok: true; data: PatientReview } | { ok: false; error: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'SUPABASE_NOT_CONFIGURED' };
  }
  const { data, error } = await supabase
    .from('reviews')
    .insert({
      patient_name: payload.patientName.trim(),
      service_slug: payload.serviceSlug || null,
      rating: payload.rating,
      comment: payload.comment.trim(),
      approved: true,
    })
    .select()
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message || 'REVIEW_INSERT_FAILED' };
  }
  return { ok: true, data: mapReviewRow(data as Record<string, unknown>) };
}
