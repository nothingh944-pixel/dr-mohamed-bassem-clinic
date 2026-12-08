import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, LogIn, UserPlus } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { SectionHeader } from '../components/SectionHeader';
import { RevealSection } from '../components/MotionPrimitives';

export const PatientAuthPage: React.FC<{ mode: 'login' | 'register' }> = ({ mode }) => {
  const { lang } = useLanguage();
  const { patientUser, authLoading, loginPatient, registerPatient } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && patientUser) {
      navigate('/portal', { replace: true });
    }
  }, [patientUser, authLoading, navigate]);

  useEffect(() => {
    document.title =
      mode === 'login'
        ? lang === 'ar'
          ? 'تسجيل دخول المريض | د. محمد باسم'
          : 'Patient Login | Dr. Mohamed Bassem'
        : lang === 'ar'
          ? 'إنشاء حساب مريض | د. محمد باسم'
          : 'Create Patient Account | Dr. Mohamed Bassem';
  }, [mode, lang]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(lang === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email.');
      return;
    }
    if (password.length < 6) {
      setError(
        lang === 'ar'
          ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.'
          : 'Password must be at least 6 characters.'
      );
      return;
    }
    setSubmitting(true);
    const res = await loginPatient(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(
        lang === 'ar'
          ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
          : 'Invalid email or password.'
      );
      return;
    }
    navigate('/portal');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const cleanPhone = phone.replace(/[\s\-()]/g, '');
    if (!name.trim() || name.trim().length < 2) {
      setError(lang === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.');
      return;
    }
    if (!/^\+?\d{8,15}$/.test(cleanPhone)) {
      setError(lang === 'ar' ? 'يرجى إدخال رقم هاتف صحيح.' : 'Please enter a valid phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(lang === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email.');
      return;
    }
    if (password.length < 6) {
      setError(
        lang === 'ar'
          ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.'
          : 'Password must be at least 6 characters.'
      );
      return;
    }

    setSubmitting(true);
    const res = await registerPatient({ name, phone, email, password });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || (lang === 'ar' ? 'تعذر إنشاء الحساب.' : 'Could not create account.'));
      return;
    }
    if (res.needsEmailConfirm) {
      setNotice(
        lang === 'ar'
          ? 'تم إنشاء حسابك! يرجى تأكيد بريدك الإلكتروني عبر الرابط المرسل ثم تسجيل الدخول.'
          : 'Account created! Please confirm your email via the link sent, then sign in.'
      );
      return;
    }
    navigate('/portal');
  };

  return (
    <div className="bg-surface-50 dark:bg-dark-bg min-h-[78vh] py-12 sm:py-16">
      <div className="max-w-md mx-auto px-4">
        <SectionHeader
          as="h1"
          eyebrow={lang === 'ar' ? 'بوابة المريض' : 'Patient Portal'}
          title={
            mode === 'login'
              ? lang === 'ar'
                ? 'تسجيل دخول المريض'
                : 'Patient Sign In'
              : lang === 'ar'
                ? 'إنشاء حساب مريض جديد'
                : 'Create Patient Account'
          }
        />

        <RevealSection
          delay={0.05}
          className="mt-6 luxury-card rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-8 shadow-sm"
        >
          {error && (
            <div className="mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-200 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="mb-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-200 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                  {lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm focus:outline-none focus:border-navy-900 dark:focus:border-dark-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                  {lang === 'ar' ? 'كلمة المرور' : 'Password'}
                </label>
                <input
                  type="password"
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm focus:outline-none focus:border-navy-900 dark:focus:border-dark-primary"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold text-sm hover:bg-steel-600 transition-colors cursor-pointer disabled:opacity-70"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                <span>{lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}</span>
              </button>

              <p className="text-center text-xs text-steel-600 dark:text-dark-muted pt-2">
                {lang === 'ar' ? 'ليس لديك حساب؟ ' : 'New patient? '}
                <Link to="/register" className="font-bold text-navy-900 dark:text-dark-primary hover:underline">
                  {lang === 'ar' ? 'إنشاء حساب جديد' : 'Create Account'}
                </Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                  {lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                  {lang === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+20 100 000 0000"
                  className="w-full px-4 py-3 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                  {lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                  {lang === 'ar' ? 'كلمة المرور' : 'Password'}
                </label>
                <input
                  type="password"
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold text-sm hover:bg-steel-600 transition-colors cursor-pointer disabled:opacity-70"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                <span>{lang === 'ar' ? 'إنشاء الحساب' : 'Create Account'}</span>
              </button>
              <p className="text-center text-xs text-steel-600 dark:text-dark-muted pt-2">
                {lang === 'ar' ? 'لديك حساب بالفعل؟ ' : 'Already have an account? '}
                <Link to="/login" className="font-bold text-navy-900 dark:text-dark-primary hover:underline">
                  {lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
                </Link>
              </p>
            </form>
          )}
        </RevealSection>
      </div>
    </div>
  );
};
