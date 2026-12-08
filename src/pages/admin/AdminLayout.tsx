import React, { useState } from 'react';
import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import {
  BarChart3,
  BriefcaseMedical,
  CalendarDays,
  Clock,
  ExternalLink,
  FileEdit,
  Globe,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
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
  const { adminUser, logoutAdmin, hasPermission } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!adminUser) {
    return <Navigate to="/admin/login" replace />;
  }

  const permittedItems = ADMIN_NAV_ITEMS.filter((item) => hasPermission(item.permission));

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between p-4 bg-navy-900 dark:bg-dark-card text-white border-e border-silver-400/20 dark:border-dark-border">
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
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-white dark:bg-dark-primary text-navy-900 dark:text-dark-text shadow-sm'
                      : 'text-silver-300 dark:text-dark-muted hover:bg-white/10 dark:hover:bg-dark-elevated hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t(item.label)}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-silver-400/20 dark:border-dark-border space-y-2">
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
              {lang === 'ar' ? 'لوحة التحكم الإدارية (بيانات تجريبية)' : 'Admin Dashboard (Demo)'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-xs font-bold text-steel-600 dark:text-dark-primary">
              {adminUser.role.toUpperCase()}
            </span>
            <ThemeToggle variant="surface" />
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-xs font-bold text-navy-900 dark:text-dark-text cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-steel-600 dark:text-dark-primary" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
