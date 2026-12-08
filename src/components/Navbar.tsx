import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bell, CalendarCheck, Globe, LogIn, Menu, User, X } from 'lucide-react';
import { CLINIC_CONFIG } from '../config/clinic';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useClinicData } from '../context/ClinicDataContext';
import { ClinicLogo } from './DentalVisuals';
import { ThemeToggle } from './ThemeToggle';
import { LUXURY_EASE } from './MotionPrimitives';

export const Navbar: React.FC = () => {
  const { lang, dir, toggleLang, t } = useLanguage();
  const { patientUser } = useAuth();
  const { notifications } = useClinicData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const location = useLocation();
  const shouldReduce = useReducedMotion();

  const unreadCount = patientUser
    ? notifications.filter(
        (n) =>
          !n.read &&
          (n.patientEmailOrPhone === patientUser.email ||
            n.patientEmailOrPhone === patientUser.phone)
      ).length
    : 0;

  useEffect(() => {
    setMobileOpen(false);
    setHeaderHidden(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const updateScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 12);

      if (mobileOpen || shouldReduce) {
        setHeaderHidden(false);
      } else if (currentY < 88) {
        setHeaderHidden(false);
      } else if (currentY > lastY + 8) {
        setHeaderHidden(true);
      } else if (currentY < lastY - 6) {
        setHeaderHidden(false);
      }

      lastY = currentY;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScroll);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileOpen, shouldReduce]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navLinks = [
    { to: '/', label: { ar: 'الرئيسية', en: 'Home' }, end: true },
    { to: '/about', label: { ar: 'عن الدكتور', en: 'About' } },
    { to: '/services', label: { ar: 'الخدمات', en: 'Services' } },
    { to: '/gallery', label: { ar: 'معرض الحالات', en: 'Gallery' } },
    { to: '/instructions', label: { ar: 'التعليمات', en: 'Care Guide' } },
    { to: '/faq', label: { ar: 'الأسئلة الشائعة', en: 'FAQ' } },
    { to: '/contact', label: { ar: 'تواصل معنا', en: 'Contact' } },
  ];

  const drawerSlideX = dir === 'rtl' ? '-100%' : '100%';

  return (
    <>
      <header
        onFocusCapture={() => setHeaderHidden(false)}
        className={`sticky top-0 z-50 transition-all duration-380 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          headerHidden ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled
            ? 'bg-navy-900/92 dark:bg-dark-card/92 backdrop-blur-md shadow-lg border-b border-silver-400/30 dark:border-dark-border'
            : 'bg-navy-900 dark:bg-dark-card border-b border-silver-400/20 dark:border-dark-border'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18 sm:h-20 gap-3">
            {/* Brand Logo + Doctor Name */}
            <motion.div
              initial={shouldReduce ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: LUXURY_EASE }}
            >
              <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
                <ClinicLogo size="md" />
                <div className="leading-tight min-w-0">
                  <div className="text-sm sm:text-lg font-extrabold text-white dark:text-dark-text group-hover:text-silver-300 transition-colors whitespace-nowrap">
                    {t(CLINIC_CONFIG.doctorName)}
                  </div>
                  <div className="text-[10px] sm:text-xs text-silver-400 dark:text-dark-muted font-medium truncate max-w-[140px] sm:max-w-none">
                    {t(CLINIC_CONFIG.specialty)}
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* Desktop Navigation with Smooth Sliding Active Pill */}
            <nav className="hidden xl:flex items-center gap-0.5" aria-label="Main navigation">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `relative px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors duration-200 whitespace-nowrap ${
                      isActive
                        ? 'text-white'
                        : 'text-silver-300 dark:text-dark-muted hover:text-white dark:hover:text-dark-text'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="nav-active-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                          className="absolute inset-0 rounded-xl bg-white/14 dark:bg-dark-elevated ring-1 ring-silver-400/40 dark:ring-dark-border -z-10"
                        />
                      )}
                      {t(item.label)}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <ThemeToggle variant="header" />

              <button
                type="button"
                onClick={toggleLang}
                aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-silver-400/40 dark:border-dark-border bg-white/8 dark:bg-dark-elevated text-xs font-bold text-white dark:text-dark-text hover:bg-white/15 transition-all duration-200 cursor-pointer"
              >
                <Globe className="w-4 h-4 text-silver-400 dark:text-dark-primary" />
                <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
              </button>

              {patientUser ? (
                <>
                  <Link
                    to="/portal/notifications"
                    aria-label={lang === 'ar' ? 'الإشعارات' : 'Notifications'}
                    className="relative p-2 rounded-xl border border-silver-400/40 dark:border-dark-border bg-white/8 dark:bg-dark-elevated text-white dark:text-dark-text hover:bg-white/15 transition-colors"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -end-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/portal"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-silver-400/40 dark:border-dark-border bg-white/10 dark:bg-dark-elevated text-white dark:text-dark-text text-xs font-bold hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
                  >
                    <User className="w-4 h-4 text-silver-300 dark:text-dark-primary" />
                    <span>{lang === 'ar' ? 'حسابي' : 'Portal'}</span>
                  </Link>
                </>
              ) : (
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-silver-400/40 dark:border-dark-border bg-white/10 dark:bg-dark-elevated text-white dark:text-dark-text text-xs font-bold hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-4 h-4 text-silver-300 dark:text-dark-primary" />
                  <span>{lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}</span>
                </Link>
              )}

              <Link
                to="/book"
                className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-50 dark:bg-dark-primary text-navy-900 dark:text-dark-text text-xs sm:text-sm font-extrabold hover:bg-white dark:hover:bg-dark-silver shadow-sm ring-1 ring-silver-400/50 transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              >
                <CalendarCheck className="w-4 h-4 text-steel-600 dark:text-dark-text" />
                <span>{lang === 'ar' ? 'احجز موعد' : 'Book'}</span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label={lang === 'ar' ? 'فتح القائمة' : 'Open menu'}
                aria-expanded={mobileOpen}
                className="xl:hidden p-2.5 rounded-xl border border-silver-400/40 dark:border-dark-border text-white dark:text-dark-text hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Smooth Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 xl:hidden">
            <motion.div
              initial={shouldReduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={shouldReduce ? false : { x: drawerSlideX }}
              animate={{ x: 0 }}
              exit={{ x: drawerSlideX }}
              transition={{ duration: 0.35, ease: LUXURY_EASE }}
              className="fixed top-0 bottom-0 end-0 w-80 max-w-[85vw] bg-white dark:bg-dark-card shadow-2xl border-s border-silver-300 dark:border-dark-border flex flex-col justify-between p-6 z-10 overflow-y-auto"
              aria-label="Mobile navigation"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-silver-200 dark:border-dark-border">
                  <div className="flex items-center gap-2.5">
                    <ClinicLogo size="sm" />
                    <span className="font-extrabold text-navy-900 dark:text-dark-text text-base">
                      {t(CLINIC_CONFIG.doctorName)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label={lang === 'ar' ? 'إغلاق القائمة' : 'Close menu'}
                    className="p-2 rounded-lg text-steel-600 dark:text-dark-muted hover:bg-surface-50 dark:hover:bg-dark-elevated cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="mt-5 flex flex-col gap-1">
                  {navLinks.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="px-4 py-2.5 rounded-xl text-sm font-semibold text-navy-900 dark:text-dark-text hover:bg-surface-50 dark:hover:bg-dark-elevated transition-colors"
                    >
                      {t(item.label)}
                    </Link>
                  ))}
                  <div className="my-2 border-t border-silver-200 dark:border-dark-border" />
                  {patientUser ? (
                    <>
                      <Link
                        to="/portal"
                        onClick={() => setMobileOpen(false)}
                        className="px-4 py-2.5 rounded-xl text-sm font-bold text-navy-900 dark:text-dark-primary hover:bg-surface-50 dark:hover:bg-dark-elevated"
                      >
                        {lang === 'ar' ? 'الملف الشخصي' : 'My Profile'}
                      </Link>
                      <Link
                        to="/portal/appointments"
                        onClick={() => setMobileOpen(false)}
                        className="px-4 py-2.5 rounded-xl text-sm font-bold text-navy-900 dark:text-dark-primary hover:bg-surface-50 dark:hover:bg-dark-elevated"
                      >
                        {lang === 'ar' ? 'مواعيدي' : 'My Appointments'}
                      </Link>
                      <Link
                        to="/portal/notifications"
                        onClick={() => setMobileOpen(false)}
                        className="px-4 py-2.5 rounded-xl text-sm font-bold text-navy-900 dark:text-dark-primary hover:bg-surface-50 dark:hover:bg-dark-elevated"
                      >
                        {lang === 'ar' ? `الإشعارات (${unreadCount})` : `Notifications (${unreadCount})`}
                      </Link>
                    </>
                  ) : (
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="px-4 py-2.5 rounded-xl text-sm font-bold text-navy-900 dark:text-dark-primary hover:bg-surface-50 dark:hover:bg-dark-elevated"
                    >
                      {lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
                    </Link>
                  )}
                </nav>
              </div>

              <div className="pt-5 border-t border-silver-200 dark:border-dark-border space-y-2.5">
                <Link
                  to="/book"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold hover:bg-steel-600 transition-colors"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'احجز موعدك الآن' : 'Book Appointment'}</span>
                </Link>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      toggleLang();
                      setMobileOpen(false);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border text-sm font-bold text-navy-900 dark:text-dark-text hover:bg-surface-50 dark:hover:bg-dark-elevated cursor-pointer"
                  >
                    <Globe className="w-4 h-4 text-silver-500" />
                    <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
                  </button>
                  <ThemeToggle variant="surface" />
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
