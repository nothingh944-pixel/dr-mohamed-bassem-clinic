import React from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ClinicDataProvider } from './context/ClinicDataContext';
import { StaffPermission } from './types/clinic';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ScrollToTop } from './components/ScrollToTop';
import { PageTransition } from './components/MotionPrimitives';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { GalleryPage } from './pages/GalleryPage';
import { BookPage } from './pages/BookPage';
import { ContactPage } from './pages/ContactPage';
import { InstructionsPage } from './pages/InstructionsPage';
import { FaqPage } from './pages/FaqPage';
import { PatientAuthPage } from './pages/PatientAuthPage';
import { PatientPortalPage } from './pages/PatientPortalPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminNotificationsPage } from './pages/admin/AdminNotificationsPage';
import { AdminMessagesPage } from './pages/admin/AdminMessagesPage';
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage';
import { AdminPatientsPage } from './pages/admin/AdminPatientsPage';
import { AdminServicesPage } from './pages/admin/AdminServicesPage';
import { AdminSchedulePage } from './pages/admin/AdminSchedulePage';
import { AdminContentPage } from './pages/admin/AdminContentPage';
import { AdminGalleryPage } from './pages/admin/AdminGalleryPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

const PublicLayout: React.FC = () => (
  <div className="min-h-screen flex flex-col bg-white dark:bg-dark-bg text-navy-900 dark:text-dark-text">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

const PermissionGuard: React.FC<{
  permission: StaffPermission;
  children: React.ReactNode;
}> = ({ permission, children }) => {
  const { hasPermission } = useAuth();
  if (!hasPermission(permission)) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <>{children}</>;
};

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <Routes location={location}>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route
            path="notifications"
            element={
              <PermissionGuard permission="manage_bookings">
                <AdminNotificationsPage />
              </PermissionGuard>
            }
          />
          <Route
            path="messages"
            element={
              <PermissionGuard permission="manage_bookings">
                <AdminMessagesPage />
              </PermissionGuard>
            }
          />
          <Route
            path="bookings"
            element={
              <PermissionGuard permission="manage_bookings">
                <AdminBookingsPage />
              </PermissionGuard>
            }
          />
          <Route
            path="patients"
            element={
              <PermissionGuard permission="manage_patients">
                <AdminPatientsPage />
              </PermissionGuard>
            }
          />
          <Route
            path="services"
            element={
              <PermissionGuard permission="manage_services">
                <AdminServicesPage />
              </PermissionGuard>
            }
          />
          <Route
            path="schedule"
            element={
              <PermissionGuard permission="manage_schedule">
                <AdminSchedulePage />
              </PermissionGuard>
            }
          />
          <Route
            path="content"
            element={
              <PermissionGuard permission="manage_content">
                <AdminContentPage />
              </PermissionGuard>
            }
          />
          <Route
            path="gallery"
            element={
              <PermissionGuard permission="manage_content">
                <AdminGalleryPage />
              </PermissionGuard>
            }
          />
          <Route
            path="reports"
            element={
              <PermissionGuard permission="view_reports">
                <AdminReportsPage />
              </PermissionGuard>
            }
          />
          <Route
            path="users"
            element={
              <PermissionGuard permission="manage_users">
                <AdminUsersPage />
              </PermissionGuard>
            }
          />
          <Route
            path="settings"
            element={
              <PermissionGuard permission="manage_settings">
                <AdminSettingsPage />
              </PermissionGuard>
            }
          />
        </Route>
      </Routes>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<PageTransition><HomePage /></PageTransition>} />
          <Route path="/about" element={<PageTransition><AboutPage /></PageTransition>} />
          <Route path="/services" element={<PageTransition><ServicesPage /></PageTransition>} />
          <Route path="/services/:slug" element={<PageTransition><ServiceDetailPage /></PageTransition>} />
          <Route path="/gallery" element={<PageTransition><GalleryPage /></PageTransition>} />
          <Route path="/instructions" element={<PageTransition><InstructionsPage /></PageTransition>} />
          <Route path="/faq" element={<PageTransition><FaqPage /></PageTransition>} />
          <Route path="/book" element={<PageTransition><BookPage /></PageTransition>} />
          <Route path="/contact" element={<PageTransition><ContactPage /></PageTransition>} />
          <Route path="/login" element={<PageTransition><PatientAuthPage mode="login" /></PageTransition>} />
          <Route path="/register" element={<PageTransition><PatientAuthPage mode="register" /></PageTransition>} />
          <Route path="/portal" element={<PageTransition><PatientPortalPage /></PageTransition>} />
          <Route path="/portal/appointments" element={<PageTransition><PatientPortalPage /></PageTransition>} />
          <Route path="/portal/notifications" element={<PageTransition><PatientPortalPage /></PageTransition>} />
          <Route path="*" element={<PageTransition><NotFoundPage /></PageTransition>} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <ClinicDataProvider>
              <BrowserRouter>
                <ScrollToTop />
                <AnimatedRoutes />
              </BrowserRouter>
            </ClinicDataProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </MotionConfig>
  );
};

export default App;
