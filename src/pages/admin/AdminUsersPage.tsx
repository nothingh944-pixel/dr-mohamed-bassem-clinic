import React, { useEffect, useState } from 'react';
import { Plus, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ROLE_PERMISSIONS, useAuth } from '../../context/AuthContext';
import { useClinicData } from '../../context/ClinicDataContext';
import { StaffRole } from '../../types/clinic';

export const AdminUsersPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { adminUser } = useAuth();
  const { staffUsers, toggleStaffActive, updateStaffRole, addStaffUser } = useClinicData();

  const [createOpen, setCreateOpen] = useState(false);
  const [nameAr, setNameAr] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<StaffRole>('receptionist');

  const actor = adminUser ? { name: t(adminUser.name), role: adminUser.role } : undefined;

  useEffect(() => {
    document.title = lang === 'ar' ? 'المستخدمون والصلاحيات | الإدارة' : 'Users & Roles | Admin';
  }, [lang]);

  const roles: { key: StaffRole; label: { ar: string; en: string } }[] = [
    { key: 'admin', label: { ar: 'Super Admin — تحكم كامل', en: 'Super Admin — Full Control' } },
    { key: 'doctor', label: { ar: 'Doctor — المرضى والعلاجات والمواعيد', en: 'Doctor — Patients & Appointments' } },
    { key: 'receptionist', label: { ar: 'Receptionist — الحجوزات والاستقبال', en: 'Receptionist — Front Desk' } },
    { key: 'content_manager', label: { ar: 'Content Manager — محتوى الموقع', en: 'Content Manager — Site Content' } },
  ];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr.trim() || !email.trim()) return;
    addStaffUser(
      {
        name: { ar: nameAr, en: nameAr },
        email: email.trim().toLowerCase(),
        role,
        active: true,
      },
      actor
    );
    setNameAr('');
    setEmail('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text">
            {lang === 'ar' ? 'المستخدمون والصلاحيات (RBAC)' : 'Users & Role Permissions'}
          </h1>
          <p className="text-xs text-steel-600 dark:text-dark-muted mt-0.5">
            {lang === 'ar'
              ? 'حسابات الإدارة ينشئها Super Admin فقط ولا توجد صفحة تسجيل للعامة.'
              : 'Admin accounts are created by Super Admin only (no public admin signup).'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إنشاء حساب إداري' : 'Create Staff Account'}</span>
        </button>
      </div>

      <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 overflow-x-auto">
        <table className="w-full text-xs sm:text-sm text-start">
          <thead>
            <tr className="border-b border-silver-200 dark:border-dark-border text-steel-600 dark:text-dark-muted">
              <th className="py-3 text-start">{lang === 'ar' ? 'الاسم' : 'Name'}</th>
              <th className="py-3 text-start">{lang === 'ar' ? 'البريد' : 'Email'}</th>
              <th className="py-3 text-start">{lang === 'ar' ? 'الدور' : 'Role'}</th>
              <th className="py-3 text-start">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-silver-200/70 dark:divide-dark-border">
            {staffUsers.map((u) => (
              <tr key={u.id}>
                <td className="py-3 font-bold text-navy-900 dark:text-dark-text">{t(u.name)}</td>
                <td className="py-3 text-steel-600 dark:text-dark-muted" dir="ltr">{u.email}</td>
                <td className="py-3">
                  <select
                    value={u.role}
                    onChange={(e) => updateStaffRole(u.id, e.target.value as StaffRole, actor)}
                    className="px-2.5 py-1 rounded-lg border border-silver-300 dark:border-dark-border bg-surface-50 dark:bg-dark-elevated text-xs font-bold text-navy-900 dark:text-dark-text"
                  >
                    {roles.map((r) => (
                      <option key={r.key} value={r.key}>{t(r.label)}</option>
                    ))}
                  </select>
                </td>
                <td className="py-3">
                  <button
                    type="button"
                    onClick={() => toggleStaffActive(u.id, actor)}
                    className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                      u.active
                        ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'bg-rose-100 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
                    }`}
                  >
                    {u.active ? (lang === 'ar' ? 'نشط' : 'Active') : lang === 'ar' ? 'معطل' : 'Disabled'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 space-y-4">
        <div className="flex items-center gap-2 font-extrabold text-navy-900 dark:text-dark-text">
          <ShieldCheck className="w-5 h-5 text-steel-600 dark:text-dark-primary" />
          <span>{lang === 'ar' ? 'مصفوفة صلاحيات الأدوار' : 'Role Permissions Matrix'}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roles.map((r) => (
            <div
              key={r.key}
              className="rounded-2xl bg-surface-50 dark:bg-dark-elevated border border-silver-300/70 dark:border-dark-border p-4"
            >
              <div className="font-bold text-navy-900 dark:text-dark-text text-sm mb-2">
                {t(r.label)}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ROLE_PERMISSIONS[r.key].map((perm) => (
                  <span
                    key={perm}
                    className="px-2 py-0.5 rounded-md bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border text-[11px] font-medium text-steel-600 dark:text-dark-muted"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {createOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-6 space-y-4"
          >
            <h3 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
              {lang === 'ar' ? 'إنشاء حساب إداري جديد' : 'Create Staff Account'}
            </h3>
            <input
              type="text"
              required
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@clinic.demo"
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRole)}
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            >
              {roles.map((r) => (
                <option key={r.key} value={r.key}>{t(r.label)}</option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 rounded-xl border border-silver-300 dark:border-dark-border text-xs font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'إنشاء الحساب' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
