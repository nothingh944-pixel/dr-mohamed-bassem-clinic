import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Database, RotateCcw, Shield } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import {
  setDemoAdminPassword,
  useAuth,
  verifyDemoAdminPassword,
} from '../../context/AuthContext';
import { useClinicData } from '../../context/ClinicDataContext';

export const AdminSettingsPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { adminUser, updateAdminAccountEmail } = useAuth();
  const { activityLog, updateStaffEmail, resetDemoData } = useClinicData();

  const [emailInput, setEmailInput] = useState(adminUser?.email ?? 'admin@clinic.demo');
  const [emailSaved, setEmailSaved] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwSaved, setPwSaved] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [twoFactorDemo, setTwoFactorDemo] = useState(false);

  const actor = adminUser ? { name: t(adminUser.name), role: adminUser.role } : undefined;

  useEffect(() => {
    document.title = lang === 'ar' ? 'الإعدادات | الإدارة' : 'Settings | Admin';
  }, [lang]);

  const handleSaveEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = emailInput.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setEmailError(
        lang === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email.'
      );
      return;
    }
    setEmailError(null);
    if (adminUser) {
      updateStaffEmail(adminUser.id, clean, actor);
      updateAdminAccountEmail(clean);
    }
    setEmailSaved(true);
    setTimeout(() => setEmailSaved(false), 3500);
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyDemoAdminPassword(currentPw)) {
      setPwError(
        lang === 'ar'
          ? 'كلمة المرور الحالية غير صحيحة (الافتراضية: Admin@1234).'
          : 'Current password is incorrect (default: Admin@1234).'
      );
      return;
    }
    if (newPw.length < 6) {
      setPwError(
        lang === 'ar'
          ? 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.'
          : 'New password must be at least 6 characters.'
      );
      return;
    }
    setPwError(null);
    setDemoAdminPassword(newPw);
    setCurrentPw('');
    setNewPw('');
    setPwSaved(true);
    setTimeout(() => setPwSaved(false), 3500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text">
        {lang === 'ar' ? 'إعدادات النظام والحساب الإداري' : 'System & Admin Account Settings'}
      </h1>

      {/* Supabase Connection Status */}
      <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border flex items-center justify-center">
            <Database className="w-5 h-5 text-navy-900 dark:text-dark-silver" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-navy-900 dark:text-dark-text">
              {lang === 'ar' ? 'حالة قاعدة البيانات (Supabase)' : 'Database Status (Supabase)'}
            </div>
            <div className="text-xs text-steel-600 dark:text-dark-muted" dir="ltr">
              https://fffavjmjlouvqaypuerx.supabase.co
            </div>
          </div>
        </div>
        <span
          className={`px-3 py-1.5 rounded-full text-xs font-bold ${
            isSupabaseConfigured
              ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
              : 'bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200'
          }`}
        >
          {isSupabaseConfigured
            ? lang === 'ar'
              ? 'متصل بـ Supabase'
              : 'Connected'
            : lang === 'ar'
              ? 'وضع تجريبي محلي (أضف VITE_SUPABASE_ANON_KEY للربط)'
              : 'Local Demo Mode (Set VITE_SUPABASE_ANON_KEY)'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Edit Admin Email */}
        <form
          onSubmit={handleSaveEmail}
          className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 space-y-4"
        >
          <h2 className="text-base font-extrabold text-navy-900 dark:text-dark-text">
            {lang === 'ar' ? 'تغيير البريد الإلكتروني للأدمن' : 'Update Admin Email'}
          </h2>
          {emailError && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 p-2.5 text-xs font-bold text-rose-700 dark:text-rose-200 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{emailError}</span>
            </div>
          )}
          {emailSaved && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'ar'
                  ? 'تم تحديث البريد الإلكتروني بنجاح ويمكنك تسجيل الدخول به.'
                  : 'Admin email updated successfully.'}
              </span>
            </div>
          )}
          <input
            type="email"
            dir="ltr"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="admin@clinic.demo"
            className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
          >
            {lang === 'ar' ? 'حفظ البريد الجديد' : 'Save New Email'}
          </button>
        </form>

        {/* Change Admin Password */}
        <form
          onSubmit={handleSavePassword}
          className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 space-y-4"
        >
          <h2 className="text-base font-extrabold text-navy-900 dark:text-dark-text">
            {lang === 'ar' ? 'تغيير كلمة مرور الأدمن (وضع تجريبي)' : 'Change Admin Password (Demo)'}
          </h2>
          {pwError && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 p-2.5 text-xs font-bold text-rose-700 dark:text-rose-200 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{pwError}</span>
            </div>
          )}
          {pwSaved && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'ar'
                  ? 'تم تحديث كلمة المرور التجريبية بنجاح.'
                  : 'Demo password updated successfully.'}
              </span>
            </div>
          )}
          <input
            type="password"
            dir="ltr"
            value={currentPw}
            onChange={(e) => setCurrentPw(e.target.value)}
            placeholder={lang === 'ar' ? 'كلمة المرور الحالية (Admin@1234)' : 'Current Password'}
            className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
          />
          <input
            type="password"
            dir="ltr"
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
            placeholder={lang === 'ar' ? 'كلمة المرور الجديدة (6+ أحرف)' : 'New Password (6+ chars)'}
            className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
          >
            {lang === 'ar' ? 'تحديث كلمة المرور' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Notifications & Security Toggles */}
      <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 space-y-4">
        <h2 className="text-base font-extrabold text-navy-900 dark:text-dark-text flex items-center gap-2">
          <Shield className="w-4 h-4 text-steel-600 dark:text-dark-primary" />
          <span>{lang === 'ar' ? 'الإشعارات والأمان' : 'Notifications & Security'}</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex items-center justify-between gap-3 text-sm text-navy-900 dark:text-dark-text cursor-pointer">
            <span>{lang === 'ar' ? 'تنبيهات الحجوزات الجديدة' : 'New booking alerts'}</span>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between gap-3 text-sm text-navy-900 dark:text-dark-text cursor-pointer">
            <span>{lang === 'ar' ? 'التحقق الثنائي (تجريبي)' : 'Two-Factor Auth (Demo)'}</span>
            <input
              type="checkbox"
              checked={twoFactorDemo}
              onChange={(e) => setTwoFactorDemo(e.target.checked)}
              className="w-4 h-4"
            />
          </label>
        </div>

        <div className="pt-3 border-t border-silver-200 dark:border-dark-border">
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-silver-300 dark:border-dark-border text-xs font-bold text-navy-900 dark:text-dark-text hover:bg-surface-50 dark:hover:bg-dark-elevated cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'إعادة ضبط البيانات التجريبية' : 'Reset Demo Data'}</span>
          </button>
        </div>
      </div>

      {/* Admin Activity Log */}
      <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 space-y-4">
        <h2 className="text-base font-extrabold text-navy-900 dark:text-dark-text">
          {lang === 'ar' ? 'سجل نشاط الأدمن' : 'Admin Activity Log'}
        </h2>
        <div className="space-y-2 max-h-72 overflow-y-auto">
          {activityLog.map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-200 dark:border-dark-border px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <span className="font-bold text-navy-900 dark:text-dark-text">
                  {entry.actorName} ({entry.actorRole})
                </span>{' '}
                — <span className="text-steel-600 dark:text-dark-muted">{t(entry.action)}</span>
              </div>
              <span className="text-[11px] text-silver-500" dir="ltr">
                {entry.timestamp.slice(0, 19).replace('T', ' ')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
