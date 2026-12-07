export interface BilingualText {
  ar: string;
  en: string;
}

export const CLINIC_CONFIG = {
  doctorName: {
    ar: 'د. محمد باسم',
    en: 'Dr. Mohamed Bassem',
  },
  clinicTitle: {
    ar: 'عيادة د. محمد باسم لطب وتجميل الأسنان',
    en: 'Dr. Mohamed Bassem Dental Clinic',
  },
  specialty: {
    ar: 'طب وجراحة وتجميل الأسنان',
    en: 'Cosmetic & Restorative Dentistry',
  },
  // Editable placeholder contact details — replace with real clinic info before launch
  contact: {
    phoneDisplay: '+20 100 000 0000',
    phonePlaceholderNote: {
      ar: 'رقم هاتف مؤقت قابل للتعديل',
      en: 'Editable placeholder phone number',
    },
    whatsappNumber: '201000000000', // Ready for future WhatsApp deep-link integration
    email: 'clinic@drmohamedbassem.example',
    address: {
      ar: 'عنوان العيادة المؤقت — [المدينة، الشارع، رقم المبنى]',
      en: 'Temporary Clinic Address — [City, Street, Building No.]',
    },
    workingHours: {
      ar: 'السبت – الخميس: 12:00 ظهرًا – 9:00 مساءً (مواعيد تجريبية قابلة للتعديل)',
      en: 'Sat – Thu: 12:00 PM – 9:00 PM (Editable placeholder hours)',
    },
    emergencyNote: {
      ar: 'الجمعة: إجازة أسبوعية',
      en: 'Friday: Closed',
    },
  },
  social: {
    facebook: '#contact-social-facebook',
    instagram: '#contact-social-instagram',
    whatsapp: '#contact-social-whatsapp',
  },
  // Future integration hooks (ready for backend / Supabase / REST API)
  integrations: {
    bookingApiEndpoint: null as string | null,
    enableWhatsappRedirect: false,
  },
};
