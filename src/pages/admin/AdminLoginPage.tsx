import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
} from 'lucide-react';
import { CLINIC_CONFIG } from '../../config/clinic';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { ClinicLogo } from '../../components/DentalVisuals';
import { ThemeToggle } from '../../components/ThemeToggle';

export const AdminLoginPage: React.FC = () => {
  const { lang, toggleLang, t } = useLanguage();
  const { adminUser, patientUser, authLoading, loginAdminWithCredentials } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  useEffect(() => {
    document.title =
      lang === 'ar'
        ? 'تسجيل دخول الإدارة | عيادة د. محمد باسم'
        : 'Admin Sign In | Dr. Mohamed Bassem Clinic';
  }, [lang]);

  if (!authLoading && adminUser) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await loginAdminWithCredentials(email, password, rememberMe);
    setSubmitting(false);

    if (!res.ok) {
      if (res.error === 'invalid_email') {
        setError(
          lang === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.'
        );
      } else if (res.error === 'short_password') {
        setError(
          lang === 'ar'
            ? 'كلمة المرور مطلوبة ويجب أن تكون 6 أحرف على الأقل.'
            : 'Password is required (minimum 6 characters).'
        );
      } else if (res.error === 'wrong_password') {
        setError(
          lang === 'ar'
            ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
            : 'Invalid email or password.'
        );
      } else if (res.error === 'disabled') {
        setError(
          lang === 'ar'
            ? 'هذا الحساب الإداري معطّل حاليًا. تواصل مع مدير النظام.'
            : 'This staff account is currently disabled.'
        );
      } else {
        setError(
          lang === 'ar'
            ? 'هذا الحساب غير مسجل ضمن طاقم الإدارة.'
            : 'This account is not registered as clinic staff.'
        );
      }
      return;
    }
    navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-dark-bg flex flex-col justify-center py-12 px-4 medical-grid-bg">
      <div className="max-w-lg w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-steel-600 dark:text-dark-muted hover:text-navy-900 dark:hover:text-dark-primary transition-colors"
          >
            <BackIcon className="w-4 h-4" />
            <span>{lang === 'ar' ? 'العودة لموقع العيادة' : 'Back to Public Site'}</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle variant="surface" />
            <button
              type="button"
              onClick={toggleLang}
              className="px-3 py-1.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-card text-xs font-bold text-navy-900 dark:text-dark-text cursor-pointer"
            >
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>
          </div>
        </div>

        <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border border-t-4 border-t-navy-900 dark:border-t-dark-primary p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <ClinicLogo size="lg" />
            <div>
              <div className="text-xs font-bold text-steel-600 dark:text-dark-primary">
                {t(CLINIC_CONFIG.clinicTitle)}
              </div>
              <h1 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text mt-1 flex items-center justify-center gap-2">
                <Lock className="w-5 h-5 text-steel-600 dark:text-dark-primary" />
                <span>{lang === 'ar' ? 'تسجيل دخول الإدارة' : 'Admin Sign In'}</span>
              </h1>
              <p className="text-xs text-steel-600 dark:text-dark-muted mt-1">
                {lang === 'ar'
                  ? 'بوابة مستقلة لإدارة العيادة — مصادقة محمية عبر Supabase Auth'
                  : 'Restricted clinic administration portal — secured with Supabase Auth'}
              </p>
            </div>
          </div>

          {patientUser && (
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3.5 text-xs text-amber-900 dark:text-amber-200 font-medium">
              {lang === 'ar'
                ? 'تنبيه: أنت مسجل حاليًا كـ "مريض". لا يُسمح لحسابات المرضى بدخول لوحة الإدارة.'
                : 'Notice: You are currently signed in as a Patient. Patient accounts cannot access Admin routes.'}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-200 font-semibold"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1.5"
              >
                {lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
              </label>
              <input
                id="admin-email"
                type="email"
                dir="ltr"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@drbassemclinic.com"
                className="w-full px-4 py-3 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm focus:outline-none focus:border-navy-900 dark:focus:border-dark-primary"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1.5"
              >
                {lang === 'ar' ? 'كلمة المرور' : 'Password'}
              </label>
              <div className="relative" dir="ltr">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-4 pr-11 py-3 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm focus:outline-none focus:border-navy-900 dark:focus:border-dark-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? lang === 'ar'
                        ? 'إخفاء كلمة المرور'
                        : 'Hide password'
                      : lang === 'ar'
                        ? 'إظهار كلمة المرور'
                        : 'Show password'
                  }
                  className="absolute top-1/2 -translate-y-1/2 right-3 p-1.5 rounded-lg text-steel-600 dark:text-dark-muted hover:text-navy-900 dark:hover:text-dark-text cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs font-semibold text-steel-600 dark:text-dark-muted cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-silver-300 text-navy-900"
              />
              <span>
                {lang === 'ar'
                  ? 'تذكر تسجيل الدخول على هذا الجهاز'
                  : 'Remember me on this device'}
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-extrabold text-sm hover:bg-steel-600 dark:hover:bg-dark-silver transition-colors shadow-md cursor-pointer disabled:opacity-70 inline-flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
