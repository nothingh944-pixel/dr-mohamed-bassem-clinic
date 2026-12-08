import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Info, LogIn, UserPlus } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { SectionHeader } from '../components/SectionHeader';
import { RevealSection } from '../components/MotionPrimitives';

export const PatientAuthPage: React.FC<{ mode: 'login' | 'register' }> = ({ mode }) => {
  const { lang } = useLanguage();
  const { patientUser, loginPatient, registerPatient } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (patientUser) {
      navigate('/portal', { replace: true });
    }
  }, [patientUser, navigate]);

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

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError(
        lang === 'ar'
          ? 'يرجى إدخال البريد الإلكتروني أو رقم الهاتف.'
          : 'Please enter your email or phone.'
      );
      return;
    }
    const res = loginPatient(identifier);
    if (!res.ok) {
      setError(
        lang === 'ar'
          ? 'لم يتم العثور على هذا الحساب التجريبي. يمكنك استخدام زر "دخول سريع بحساب تجريبي" أو إنشاء حساب جديد.'
          : 'Demo account not found. Use Quick Demo Login or create a new account.'
      );
      return;
    }
    navigate('/portal');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/[\s\-()]/g, '');
    if (!name.trim() || name.trim().length < 2) {
      setError(lang === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.');
      return;
    }
    if (!/^\+?\d{8,15}$/.test(cleanPhone)) {
      setError(
        lang === 'ar' ? 'يرجى إدخال رقم هاتف صحيح.' : 'Please enter a valid phone number.'
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(
        lang === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email.'
      );
      return;
    }
    registerPatient({ name, phone, email });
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

        <RevealSection className="mt-6 rounded-2xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-4 flex items-start gap-2.5 text-xs sm:text-sm text-steel-600 dark:text-dark-muted">
          <Info className="w-4 h-4 text-navy-900 dark:text-dark-primary shrink-0 mt-0.5" />
          <span>
            {lang === 'ar'
              ? 'حساب تجريبي للواجهة الأمامية: لا يتم حفظ كلمات مرور حقيقية، والبيانات مخزنة محليًا بالمتصفح فقط.'
              : 'Frontend demo auth: no real passwords are stored; session data is local to your browser.'}
          </span>
        </RevealSection>

        <RevealSection delay={0.05} className="mt-6 luxury-card rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-8 shadow-sm">
          {error && (
            <div className="mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-200 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-navy-900 dark:text-dark-text mb-1.5">
                  {lang === 'ar' ? 'البريد الإلكتروني أو رقم الهاتف' : 'Email or Phone'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="patient@clinic.demo"
                  className="w-full px-4 py-3 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text text-sm focus:outline-none focus:border-navy-900 dark:focus:border-dark-primary"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold text-sm hover:bg-steel-600 transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  loginPatient('patient@clinic.demo');
                  navigate('/portal');
                }}
                className="w-full px-5 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-surface-50 dark:bg-dark-elevated text-navy-900 dark:text-dark-text font-bold text-xs hover:bg-silver-200/40 transition-colors cursor-pointer"
              >
                {lang === 'ar'
                  ? 'دخول سريع بحساب المريض التجريبي (patient@clinic.demo)'
                  : 'Quick Demo Patient Login (patient@clinic.demo)'}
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
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold text-sm hover:bg-steel-600 transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إنشاء الحساب التجريبي' : 'Create Demo Account'}</span>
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
