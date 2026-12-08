import React, { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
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
    name: { ar: 'د. محمد باسم — مدير النظام', en: 'Dr. Mohamed Bassem — Super Admin' },
    email: 'admin@drbassemclinic.com',
    role: 'admin',
    active: true,
  },
];

const STAFF_ROLES: StaffRole[] = ['admin', 'doctor', 'receptionist', 'content_manager'];

interface AuthContextValue {
  patientUser: PatientAccount | null;
  adminUser: StaffUser | null;
  authLoading: boolean;
  loginPatient: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerPatient: (data: {
    name: string;
    phone: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; needsEmailConfirm?: boolean; error?: string }>;
  updatePatientProfile: (updates: Partial<PatientAccount>) => Promise<void>;
  logoutPatient: () => Promise<void>;
  loginAdminWithCredentials: (
    email: string,
    password: string,
    rememberMe: boolean
  ) => Promise<{
    ok: boolean;
    error?:
      | 'invalid_email'
      | 'short_password'
      | 'wrong_password'
      | 'not_found'
      | 'disabled'
      | 'server_error';
  }>;
  updateAdminAccountEmail: (newEmail: string) => Promise<{ ok: boolean; error?: string }>;
  updateAdminPassword: (newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
  hasPermission: (perm: StaffPermission) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function fetchProfileForUser(userId: string, email?: string) {
  if (!supabase) return null;
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('auth_user_id', userId)
    .maybeSingle();

  if (data) return data;
  if (email) {
    const byEmail = await supabase
      .from('profiles')
      .select('*')
      .eq('email', email.toLowerCase())
      .maybeSingle();
    return byEmail.data ?? null;
  }
  return null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [patientUser, setPatientUser] = useState<PatientAccount | null>(null);
  const [adminUser, setAdminUser] = useState<StaffUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);

  const applySupabaseSession = async (
    user: { id: string; email?: string; user_metadata?: Record<string, unknown>; created_at?: string } | null
  ) => {
    if (!user) {
      setAdminUser(null);
      setPatientUser(null);
      setAuthLoading(false);
      return;
    }

    const profile = await fetchProfileForUser(user.id, user.email);
    const role = profile?.role as string | undefined;

    if (role && STAFF_ROLES.includes(role as StaffRole)) {
      if (profile?.active === false) {
        await supabase?.auth.signOut();
        setAdminUser(null);
        setPatientUser(null);
      } else {
        setAdminUser({
          id: String(profile.id),
          name: {
            ar: String(profile.name_ar || user.email || 'مدير النظام'),
            en: String(profile.name_en || user.email || 'Clinic Staff'),
          },
          email: String(profile.email || user.email || ''),
          role: role as StaffRole,
          active: Boolean(profile.active ?? true),
        });
        setPatientUser(null);
      }
    } else {
      const meta = user.user_metadata ?? {};
      setPatientUser({
        id: String(profile?.id ?? user.id),
        name: String(profile?.name_ar || meta.name || user.email?.split('@')[0] || 'Patient'),
        phone: String(profile?.phone || meta.phone || ''),
        email: String(profile?.email || user.email || ''),
        createdAt: String(profile?.created_at ?? user.created_at ?? new Date().toISOString()).slice(0, 10),
      });
      setAdminUser(null);
    }
    setAuthLoading(false);
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        void applySupabaseSession(data.session?.user ?? null);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        void applySupabaseSession(session?.user ?? null);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const loginPatient: AuthContextValue['loginPatient'] = async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'SUPABASE_NOT_CONFIGURED' };
    }
    const cleanEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error || !data.user) {
      return { ok: false, error: error?.message || 'INVALID_CREDENTIALS' };
    }
    await applySupabaseSession(data.user);
    return { ok: true };
  };

  const registerPatient: AuthContextValue['registerPatient'] = async ({
    name,
    phone,
    email,
    password,
  }) => {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'SUPABASE_NOT_CONFIGURED' };
    }
    const cleanEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { name: name.trim(), phone: phone.trim() },
      },
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    if (data.user) {
      await supabase.from('profiles').upsert(
        {
          auth_user_id: data.user.id,
          name_ar: name.trim(),
          name_en: name.trim(),
          email: cleanEmail,
          phone: phone.trim(),
          role: 'patient',
          active: true,
        },
        { onConflict: 'email' }
      );
      if (data.session) {
        await applySupabaseSession(data.user);
        return { ok: true };
      }
      return { ok: true, needsEmailConfirm: true };
    }
    return { ok: false, error: 'SIGNUP_FAILED' };
  };

  const updatePatientProfile: AuthContextValue['updatePatientProfile'] = async (updates) => {
    if (!patientUser) return;
    const updated = { ...patientUser, ...updates };
    setPatientUser(updated);
    if (supabase) {
      await supabase
        .from('profiles')
        .update({
          name_ar: updated.name,
          name_en: updated.name,
          phone: updated.phone,
        })
        .eq('id', updated.id);
    }
  };

  const logoutPatient = async () => {
    await supabase?.auth.signOut();
    setPatientUser(null);
  };

  const loginAdminWithCredentials: AuthContextValue['loginAdminWithCredentials'] = async (
    email,
    password
  ) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'invalid_email' };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: 'short_password' };
    }
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'server_error' };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error || !data.user) {
      return { ok: false, error: 'wrong_password' };
    }

    const profile = await fetchProfileForUser(data.user.id, cleanEmail);
    if (!profile || !STAFF_ROLES.includes(profile.role as StaffRole)) {
      await supabase.auth.signOut();
      return { ok: false, error: 'not_found' };
    }
    if (profile.active === false) {
      await supabase.auth.signOut();
      return { ok: false, error: 'disabled' };
    }

    await applySupabaseSession(data.user);
    return { ok: true };
  };

  const updateAdminAccountEmail: AuthContextValue['updateAdminAccountEmail'] = async (newEmail) => {
    if (!adminUser || !supabase) return { ok: false, error: 'NOT_AUTHENTICATED' };
    const clean = newEmail.trim().toLowerCase();
    const { error } = await supabase.auth.updateUser({ email: clean });
    if (error) return { ok: false, error: error.message };
    await supabase.from('profiles').update({ email: clean }).eq('id', adminUser.id);
    setAdminUser({ ...adminUser, email: clean });
    return { ok: true };
  };

  const updateAdminPassword: AuthContextValue['updateAdminPassword'] = async (newPassword) => {
    if (!adminUser || !supabase) return { ok: false, error: 'NOT_AUTHENTICATED' };
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    return error ? { ok: false, error: error.message } : { ok: true };
  };

  const logoutAdmin = async () => {
    await supabase?.auth.signOut();
    setAdminUser(null);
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
        authLoading,
        loginPatient,
        registerPatient,
        updatePatientProfile,
        logoutPatient,
        loginAdminWithCredentials,
        updateAdminAccountEmail,
        updateAdminPassword,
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
