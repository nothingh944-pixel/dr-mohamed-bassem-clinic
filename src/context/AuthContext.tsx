import React, { createContext, useContext, useState } from 'react';
import { PatientAccount, StaffPermission, StaffRole, StaffUser } from '../types/clinic';

export const ROLE_PERMISSIONS: Record<StaffRole, StaffPermission[]> = {
  admin: [
    'view_dashboard',
    'manage_bookings',
    'manage_patients',
    'view_medical_notes',
    'manage_services',
    'manage_schedule',
    'manage_content',
    'view_reports',
    'manage_users',
    'manage_settings',
  ],
  doctor: [
    'view_dashboard',
    'manage_bookings',
    'manage_patients',
    'view_medical_notes',
    'manage_schedule',
    'view_reports',
  ],
  receptionist: [
    'view_dashboard',
    'manage_bookings',
    'manage_patients', // Basic info only — NO view_medical_notes
    'manage_schedule',
  ],
  content_manager: [
    'view_dashboard',
    'manage_services',
    'manage_content',
  ],
};

export const DEMO_STAFF_ACCOUNTS: StaffUser[] = [
  {
    id: 'staff-admin',
    name: { ar: 'Super Admin (تجريبي)', en: 'Super Admin (Demo)' },
    email: 'admin@clinic.demo',
    role: 'admin',
    active: true,
  },
  {
    id: 'staff-doctor',
    name: { ar: 'د. محمد باسم — Doctor (تجريبي)', en: 'Dr. Mohamed Bassem — Doctor (Demo)' },
    email: 'doctor@clinic.demo',
    role: 'doctor',
    active: true,
  },
  {
    id: 'staff-reception',
    name: { ar: 'موظف الاستقبال — Receptionist (تجريبي)', en: 'Receptionist (Demo)' },
    email: 'reception@clinic.demo',
    role: 'receptionist',
    active: true,
  },
  {
    id: 'staff-content',
    name: { ar: 'مدير المحتوى — Content Manager (تجريبي)', en: 'Content Manager (Demo)' },
    email: 'content@clinic.demo',
    role: 'content_manager',
    active: true,
  },
];

const PATIENT_KEY = 'dr_bassem_patient_session';
const PATIENT_REGISTRY_KEY = 'dr_bassem_patient_registry';
const ADMIN_KEY = 'dr_bassem_admin_session';
const ADMIN_DEMO_PASS_KEY = 'dr_bassem_admin_demo_pass_hash';
export const DEFAULT_DEMO_ADMIN_PASSWORD = 'Admin@1234';

function simpleDemoHash(value: string): string {
  // Lightweight non-plaintext encoding for frontend demo only (Backend must use bcrypt/argon2)
  return btoa(unescape(encodeURIComponent(`demo_salt_${value}`)));
}

export function verifyDemoAdminPassword(input: string): boolean {
  try {
    const savedHash = localStorage.getItem(ADMIN_DEMO_PASS_KEY);
    if (savedHash) {
      return simpleDemoHash(input) === savedHash;
    }
  } catch {
    // ignore
  }
  return input === DEFAULT_DEMO_ADMIN_PASSWORD || input === '123456';
}

export function setDemoAdminPassword(newPassword: string): void {
  try {
    localStorage.setItem(ADMIN_DEMO_PASS_KEY, simpleDemoHash(newPassword));
  } catch {
    // ignore
  }
}

const DEFAULT_DEMO_PATIENT: PatientAccount = {
  id: 'pat-demo-1',
  name: 'أحمد محمود (حساب تجريبي)',
  phone: '+201001234567',
  email: 'patient@clinic.demo',
  dateOfBirth: '1994-05-14',
  createdAt: '2026-12-01',
};

function loadAdminSession(): StaffUser | null {
  try {
    const rawSession = sessionStorage.getItem(ADMIN_KEY);
    if (rawSession) return JSON.parse(rawSession) as StaffUser;
    const rawLocal = localStorage.getItem(ADMIN_KEY);
    if (rawLocal) return JSON.parse(rawLocal) as StaffUser;
  } catch {
    // ignore
  }
  return null;
}

function persistAdminSession(staff: StaffUser, rememberMe: boolean) {
  try {
    localStorage.removeItem(ADMIN_KEY);
    sessionStorage.removeItem(ADMIN_KEY);
    if (rememberMe) {
      localStorage.setItem(ADMIN_KEY, JSON.stringify(staff));
    } else {
      sessionStorage.setItem(ADMIN_KEY, JSON.stringify(staff));
    }
  } catch {
    // ignore
  }
}

interface AuthContextValue {
  patientUser: PatientAccount | null;
  adminUser: StaffUser | null;
  loginPatient: (emailOrPhone: string) => { ok: boolean; error?: string };
  registerPatient: (data: { name: string; phone: string; email: string }) => PatientAccount;
  updatePatientProfile: (updates: Partial<PatientAccount>) => void;
  logoutPatient: () => void;
  loginAdminAsRole: (role: StaffRole, rememberMe?: boolean) => void;
  loginAdminWithCredentials: (
    email: string,
    password: string,
    rememberMe: boolean,
    staffList?: StaffUser[]
  ) => { ok: boolean; error?: 'invalid_email' | 'short_password' | 'wrong_password' | 'not_found' | 'disabled' };
  updateAdminAccountEmail: (newEmail: string) => void;
  logoutAdmin: () => void;
  hasPermission: (perm: StaffPermission) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [patientUser, setPatientUser] = useState<PatientAccount | null>(() => {
    try {
      const raw = localStorage.getItem(PATIENT_KEY);
      return raw ? (JSON.parse(raw) as PatientAccount) : null;
    } catch {
      return null;
    }
  });

  const [adminUser, setAdminUser] = useState<StaffUser | null>(loadAdminSession);

  const getRegistry = (): PatientAccount[] => {
    try {
      const raw = localStorage.getItem(PATIENT_REGISTRY_KEY);
      if (raw) return JSON.parse(raw) as PatientAccount[];
    } catch {
      // ignore
    }
    return [DEFAULT_DEMO_PATIENT];
  };

  const saveRegistry = (list: PatientAccount[]) => {
    try {
      localStorage.setItem(PATIENT_REGISTRY_KEY, JSON.stringify(list));
    } catch {
      // ignore
    }
  };

  const loginPatient = (emailOrPhone: string): { ok: boolean; error?: string } => {
    const clean = emailOrPhone.trim().toLowerCase();
    const list = getRegistry();
    const found =
      list.find(
        (p) =>
          p.email.toLowerCase() === clean ||
          p.phone.replace(/\s+/g, '') === clean.replace(/\s+/g, '')
      ) || (clean === 'demo' ? DEFAULT_DEMO_PATIENT : undefined);

    if (!found) {
      return { ok: false, error: 'not_found' };
    }
    setPatientUser(found);
    try {
      localStorage.setItem(PATIENT_KEY, JSON.stringify(found));
    } catch {
      // ignore
    }
    return { ok: true };
  };

  const registerPatient = (data: { name: string; phone: string; email: string }): PatientAccount => {
    const newAccount: PatientAccount = {
      id: `pat-${Date.now()}`,
      name: data.name.trim(),
      phone: data.phone.trim(),
      email: data.email.trim().toLowerCase(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const list = getRegistry();
    saveRegistry([newAccount, ...list.filter((p) => p.email !== newAccount.email)]);
    setPatientUser(newAccount);
    try {
      localStorage.setItem(PATIENT_KEY, JSON.stringify(newAccount));
    } catch {
      // ignore
    }
    return newAccount;
  };

  const updatePatientProfile = (updates: Partial<PatientAccount>) => {
    if (!patientUser) return;
    const updated = { ...patientUser, ...updates };
    setPatientUser(updated);
    const list = getRegistry().map((p) => (p.id === updated.id ? updated : p));
    saveRegistry(list);
    try {
      localStorage.setItem(PATIENT_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const logoutPatient = () => {
    setPatientUser(null);
    try {
      localStorage.removeItem(PATIENT_KEY);
    } catch {
      // ignore
    }
  };

  const loginAdminAsRole = (role: StaffRole, rememberMe = false) => {
    const staff = DEMO_STAFF_ACCOUNTS.find((s) => s.role === role) ?? DEMO_STAFF_ACCOUNTS[0];
    setAdminUser(staff);
    persistAdminSession(staff, rememberMe);
  };

  const loginAdminWithCredentials: AuthContextValue['loginAdminWithCredentials'] = (
    email,
    password,
    rememberMe,
    staffList
  ) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'invalid_email' };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: 'short_password' };
    }
    const directory = staffList ?? DEMO_STAFF_ACCOUNTS;
    const staff = directory.find((s) => s.email.toLowerCase() === cleanEmail);
    if (!staff) {
      return { ok: false, error: 'not_found' };
    }
    if (!staff.active) {
      return { ok: false, error: 'disabled' };
    }
    if (!verifyDemoAdminPassword(password)) {
      return { ok: false, error: 'wrong_password' };
    }
    setAdminUser(staff);
    persistAdminSession(staff, rememberMe);
    return { ok: true };
  };

  const updateAdminAccountEmail = (newEmail: string) => {
    if (!adminUser) return;
    const updated: StaffUser = { ...adminUser, email: newEmail.trim().toLowerCase() };
    setAdminUser(updated);
    const remembered = Boolean(localStorage.getItem(ADMIN_KEY));
    persistAdminSession(updated, remembered);
  };

  const logoutAdmin = () => {
    setAdminUser(null);
    try {
      localStorage.removeItem(ADMIN_KEY);
      sessionStorage.removeItem(ADMIN_KEY);
    } catch {
      // ignore
    }
  };

  const hasPermission = (perm: StaffPermission): boolean => {
    if (!adminUser) return false;
    return ROLE_PERMISSIONS[adminUser.role].includes(perm);
  };

  return (
    <AuthContext.Provider
      value={{
        patientUser,
        adminUser,
        loginPatient,
        registerPatient,
        updatePatientProfile,
        logoutPatient,
        loginAdminAsRole,
        loginAdminWithCredentials,
        updateAdminAccountEmail,
        logoutAdmin,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
