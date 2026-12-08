import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { PageTransition } from '../../components/MotionPrimitives';
import {
  BarChart3,
  Bell,
  BriefcaseMedical,
  CalendarDays,
  CheckCheck,
  Clock,
  ExternalLink,
  FileEdit,
  Globe,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Shield,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicData } from '../../context/ClinicDataContext';
import { StaffPermission } from '../../types/clinic';
import { ClinicLogo } from '../../components/DentalVisuals';
import { ThemeToggle } from '../../components/ThemeToggle';

interface AdminNavItem {
  to: string;
  end?: boolean;
  icon: React.FC<{ className?: string }>;
  label: { ar: string; en: string };
  permission: StaffPermission;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    to: '/admin/dashboard',
    end: true,
    icon: LayoutDashboard,
    label: { ar: 'لوحة المؤشرات', en: 'Dashboard' },
    permission: 'view_dashboard',
  },
  {
    to: '/admin/notifications',
    icon: Bell,
    label: { ar: 'الإشعارات', en: 'Notifications' },
    permission: 'manage_bookings',
  },
  {
    to: '/admin/messages',
    icon: MessageSquare,
    label: { ar: 'رسائل التواصل', en: 'Contact Messages' },
    permission: 'manage_bookings',
  },
  {
    to: '/admin/bookings',
    icon: CalendarDays,
    label: { ar: 'إدارة الحجوزات', en: 'Bookings' },
    permission: 'manage_bookings',
  },
  {
    to: '/admin/patients',
    icon: Users,
    label: { ar: 'إدارة المرضى', en: 'Patients' },
    permission: 'manage_patients',
  },
  {
    to: '/admin/services',
    icon: BriefcaseMedical,
    label: { ar: 'إدارة الخدمات', en: 'Services' },
    permission: 'manage_services',
  },
  {
    to: '/admin/schedule',
    icon: Clock,
    label: { ar: 'جدول العمل', en: 'Work Schedule' },
    permission: 'manage_schedule',
  },
  {
    to: '/admin/content',
    icon: FileEdit,
    label: { ar: 'محتوى الموقع', en: 'Site Content' },
    permission: 'manage_content',
  },
  {
    to: '/admin/gallery',
    icon: Images,
    label: { ar: 'معرض الحالات', en: 'Cases Gallery' },
    permission: 'manage_content',
  },
  {
    to: '/admin/reports',
    icon: BarChart3,
    label: { ar: 'التقارير', en: 'Reports' },
    permission: 'view_reports',
  },
  {
    to: '/admin/users',
    icon: Shield,
    label: { ar: 'المستخدمون والصلاحيات', en: 'Users & Roles' },
    permission: 'manage_users',
  },
  {
    to: '/admin/settings',
    icon: Settings,
    label: { ar: 'الإعدادات', en: 'Settings' },
    permission: 'manage_settings',
  },
];

export const AdminLayout: React.FC = () => {
  const { lang, toggleLang, t } = useLanguage();
  const { adminUser, authLoading, logoutAdmin, hasPermission } = useAuth();
  const {
    adminNotifications,
    adminSoundEnabled,
    contactMessages,
    services,
    markAdminNotificationRead,
    markAllAdminNotificationsRead,
    toggleAdminSound,
  } = useClinicData();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-surface-50 dark:bg-dark-bg flex items-center justify-center text-sm font-bold text-navy-900 dark:text-dark-text">
        {lang === 'ar' ? 'جاري التحقق من الجلسة...' : 'Verifying session...'}
      </div>
    );
  }

  if (!adminUser) {
    return <Navigate to="/admin/login" replace />;
  }

  const permittedItems = ADMIN_NAV_ITEMS.filter((item) => hasPermission(item.permission));
  const unreadCount = adminNotifications.filter((n) => !n.read).length;
  const unreadMessagesCount = contactMessages.filter((m) => !m.read).length;

  const getServiceTitle = (slug: string) => {
    const s = services.find((x) => x.slug === slug);
    return s ? t(s.title) : slug;
  };

  const formatTimestamp = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const handleOpenNotification = (notifId: string, appointmentId: string) => {
    markAdminNotificationRead(notifId);
    setBellOpen(false);
    navigate(`/admin/bookings?highlight=${encodeURIComponent(appointmentId)}`);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between p-4 bg-navy-900 dark:bg-dark-card text-white border-e border-silver-400/20 dark:border-dark-border overflow-y-auto">
      <div>
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-silver-400/20 dark:border-dark-border">
          <div className="flex items-center gap-2.5">
            <ClinicLogo size="sm" />
            <div>
              <div className="font-extrabold text-sm">
                {lang === 'ar' ? 'إدارة العيادة' : 'Clinic Admin'}
              </div>
              <div className="text-[11px] text-silver-400 dark:text-dark-muted">
                {t(adminUser.name)}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-silver-300 hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {permittedItems.map((item) => {
            const Icon = item.icon;
            const isNotif = item.to === '/admin/notifications';
            const isMsg = item.to === '/admin/messages';
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-white dark:bg-dark-primary text-navy-900 dark:text-dark-text shadow-sm'
                      : 'text-silver-300 dark:text-dark-muted hover:bg-white/10 dark:hover:bg-dark-elevated hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{t(item.label)}</span>
                </span>
                {isNotif && unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">
                    {unreadCount}
                  </span>
                )}
                {isMsg && unreadMessagesCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">
                    {unreadMessagesCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 mt-4 border-t border-silver-400/20 dark:border-dark-border space-y-2">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 dark:bg-dark-elevated text-xs font-bold text-silver-200 hover:bg-white/20 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>{lang === 'ar' ? 'معاينة واجهة المريض' : 'View Patient Site'}</span>
        </Link>
        <button
          type="button"
          onClick={logoutAdmin}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 text-xs font-bold transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-dark-bg flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/90 dark:bg-dark-card/90 backdrop-blur-md border-b border-silver-300/70 dark:border-dark-border px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-xl border border-silver-300 dark:border-dark-border text-navy-900 dark:text-dark-text cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs sm:text-sm font-bold text-navy-900 dark:text-dark-text">
              {lang === 'ar' ? 'لوحة التحكم الإدارية' : 'Clinic Admin Dashboard'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Admin Contact Messages Icon + Unread Badge */}
            {hasPermission('manage_bookings') && (
              <Link
                to="/admin/messages"
                aria-label={lang === 'ar' ? 'رسائل التواصل' : 'Contact messages'}
                title={lang === 'ar' ? 'رسائل التواصل' : 'Contact messages'}
                className="relative p-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text hover:bg-surface-50 dark:hover:bg-dark-card transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                {unreadMessagesCount > 0 && (
                  <span className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white dark:ring-dark-card">
                    {unreadMessagesCount}
                  </span>
                )}
              </Link>
            )}

            {/* Admin Notification Bell + Dropdown */}
            {hasPermission('manage_bookings') && (
              <div className="relative" ref={bellRef}>
                <button
                  type="button"
                  onClick={() => setBellOpen((o) => !o)}
                  aria-label={lang === 'ar' ? 'إشعارات الحجوزات' : 'Booking notifications'}
                  aria-expanded={bellOpen}
                  className="relative p-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-navy-900 dark:text-dark-text hover:bg-surface-50 dark:hover:bg-dark-card transition-colors cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white dark:ring-dark-card">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {bellOpen && (
                  <div className="absolute end-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border shadow-2xl z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-silver-200 dark:border-dark-border flex items-center justify-between gap-2 bg-surface-50 dark:bg-dark-elevated">
                      <span className="text-xs font-extrabold text-navy-900 dark:text-dark-text">
                        {lang === 'ar'
                          ? `إشعارات الحجوزات (${unreadCount} جديد)`
                          : `Booking Alerts (${unreadCount} new)`}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={toggleAdminSound}
                          title={
                            adminSoundEnabled
                              ? lang === 'ar'
                                ? 'إيقاف صوت التنبيه'
                                : 'Mute alert sound'
                              : lang === 'ar'
                                ? 'تشغيل صوت التنبيه'
                                : 'Enable alert sound'
                          }
                          className="p-1.5 rounded-lg border border-silver-300 dark:border-dark-border text-steel-600 dark:text-dark-silver hover:bg-white dark:hover:bg-dark-card cursor-pointer"
                        >
                          {adminSoundEnabled ? (
                            <Volume2 className="w-3.5 h-3.5 text-navy-900 dark:text-dark-text" />
                          ) : (
                            <VolumeX className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllAdminNotificationsRead}
                            title={lang === 'ar' ? 'تحديد الكل كمقروء' : 'Mark all read'}
                            className="p-1.5 rounded-lg border border-silver-300 dark:border-dark-border text-navy-900 dark:text-dark-text hover:bg-white dark:hover:bg-dark-card cursor-pointer"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-silver-200/70 dark:divide-dark-border">
                      {adminNotifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-steel-600 dark:text-dark-muted">
                          {lang === 'ar' ? 'لا توجد إشعارات حاليًا.' : 'No notifications yet.'}
                        </div>
                      ) : (
                        adminNotifications.slice(0, 6).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => handleOpenNotification(n.id, n.appointmentId)}
                            className={`w-full text-start p-3.5 hover:bg-surface-50 dark:hover:bg-dark-elevated transition-colors cursor-pointer ${
                              !n.read ? 'bg-surface-50/70 dark:bg-dark-elevated/60' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-extrabold text-navy-900 dark:text-dark-text flex items-center gap-1.5">
                                {!n.read && (
                                  <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                                )}
                                {n.patientName}
                              </span>
                              <span className="text-[10px] text-steel-600 dark:text-dark-muted">
                                {formatTimestamp(n.submittedAt)}
                              </span>
                            </div>
                            <div className="mt-1 text-[11px] text-steel-600 dark:text-dark-muted">
                              {getServiceTitle(n.serviceSlug)} •{' '}
                              <span dir="ltr">{n.phone}</span>
                            </div>
                            <div className="mt-0.5 text-[11px] font-semibold text-navy-900 dark:text-dark-silver">
                              {n.appointmentDate} • <span dir="ltr">{n.appointmentTime}</span>
                            </div>
                          </button>
                        ))
                      )}
                    </div>

                    <Link
                      to="/admin/notifications"
                      onClick={() => setBellOpen(false)}
                      className="block text-center py-2.5 text-xs font-bold text-navy-900 dark:text-dark-text bg-surface-50 dark:bg-dark-elevated border-t border-silver-200 dark:border-dark-border hover:underline"
                    >
                      {lang === 'ar' ? 'عرض جميع الإشعارات' : 'View All Notifications'}
                    </Link>
                  </div>
                )}
              </div>
            )}

            <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-xs font-bold text-steel-600 dark:text-dark-silver">
              {adminUser.role.toUpperCase()}
            </span>
            <ThemeToggle variant="surface" />
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-xs font-bold text-navy-900 dark:text-dark-text cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-steel-600 dark:text-dark-silver" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <PageTransition key={useLocation().pathname}>
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
