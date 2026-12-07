import React, { useEffect, useState } from 'react';
import { Eye, Lock, Plus, Search } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicData } from '../../context/ClinicDataContext';
import { PatientRecord } from '../../types/clinic';

export const AdminPatientsPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { adminUser, hasPermission } = useAuth();
  const { patients, addPatient, updatePatient } = useClinicData();

  const [search, setSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<PatientRecord | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [medicalNoteDraft, setMedicalNoteDraft] = useState('');

  const canViewMedical = hasPermission('view_medical_notes');
  const actor = adminUser ? { name: t(adminUser.name), role: adminUser.role } : undefined;

  useEffect(() => {
    document.title = lang === 'ar' ? 'إدارة المرضى | الإدارة' : 'Patients | Admin';
  }, [lang]);

  const filtered = patients.filter((p) => {
    const q = search.trim().toLowerCase();
    return !q || p.name.toLowerCase().includes(q) || p.phone.toLowerCase().includes(q);
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    addPatient({ name: newName, phone: newPhone, email: newEmail || undefined }, actor);
    setNewName('');
    setNewPhone('');
    setNewEmail('');
    setAddOpen(false);
  };

  const handleSaveMedicalNote = () => {
    if (!selectedPatient || !canViewMedical) return;
    updatePatient(selectedPatient.id, { medicalNotes: medicalNoteDraft }, actor);
    setSelectedPatient({ ...selectedPatient, medicalNotes: medicalNoteDraft });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text">
          {lang === 'ar' ? 'إدارة ملفات المرضى' : 'Patients Management'}
        </h1>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة مريض' : 'Add Patient'}</span>
        </button>
      </div>

      {!canViewMedical && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 flex items-center gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200 font-medium">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            {lang === 'ar'
              ? 'صلاحية الخصوصية: دور موظف الاستقبال يتيح البيانات الأساسية والزيارات فقط، وتُخفى الملاحظات الطبية وسجل العلاجات الحساس.'
              : 'Privacy RBAC: Receptionist role restricts access to protected Medical Notes, Files, and Clinical Treatments.'}
          </span>
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-silver-500 absolute top-1/2 -translate-y-1/2 start-3.5" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={lang === 'ar' ? 'بحث عن مريض...' : 'Search patients...'}
          className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-card text-sm text-navy-900 dark:text-dark-text"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-5 space-y-3"
          >
            <div>
              <h3 className="font-bold text-navy-900 dark:text-dark-text">{p.name}</h3>
              <p className="text-xs text-steel-600 dark:text-dark-muted mt-0.5" dir="ltr">
                {p.phone}
              </p>
              {p.email && (
                <p className="text-xs text-steel-600 dark:text-dark-muted">{p.email}</p>
              )}
            </div>
            <div className="text-xs text-steel-600 dark:text-dark-muted">
              {lang === 'ar' ? `الزيارات المسجلة: ${p.visits.length}` : `Visits: ${p.visits.length}`}
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedPatient(p);
                setMedicalNoteDraft(p.medicalNotes ?? '');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-xs font-bold text-navy-900 dark:text-dark-text hover:bg-navy-900 hover:text-white cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'عرض الملف' : 'View Profile'}</span>
            </button>
          </div>
        ))}
      </div>

      {/* Patient Profile Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 bg-navy-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-6 space-y-5">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-extrabold text-navy-900 dark:text-dark-text">
                  {selectedPatient.name}
                </h2>
                <p className="text-xs text-steel-600 dark:text-dark-muted" dir="ltr">
                  {selectedPatient.phone} {selectedPatient.email ? `• ${selectedPatient.email}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                className="px-3 py-1 rounded-lg border border-silver-300 dark:border-dark-border text-xs font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'إغلاق' : 'Close'}
              </button>
            </div>

            <div>
              <h3 className="text-sm font-bold text-navy-900 dark:text-dark-text mb-2">
                {lang === 'ar' ? 'سجل الزيارات' : 'Visit History'}
              </h3>
              {selectedPatient.visits.length === 0 ? (
                <p className="text-xs text-steel-600 dark:text-dark-muted">
                  {lang === 'ar' ? 'لا توجد زيارات سابقة.' : 'No visits recorded.'}
                </p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {selectedPatient.visits.map((v) => (
                    <li
                      key={v.id}
                      className="rounded-xl bg-surface-50 dark:bg-dark-elevated p-3 border border-silver-200 dark:border-dark-border"
                    >
                      <div className="font-bold text-navy-900 dark:text-dark-text">{v.date}</div>
                      <div className="text-steel-600 dark:text-dark-muted">{v.summary}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {canViewMedical ? (
              <div className="space-y-4 pt-3 border-t border-silver-200 dark:border-dark-border">
                <div>
                  <h3 className="text-sm font-bold text-navy-900 dark:text-dark-text mb-1">
                    {lang === 'ar' ? 'الملاحظات الطبية المحمية' : 'Protected Medical Notes'}
                  </h3>
                  <textarea
                    rows={3}
                    value={medicalNoteDraft}
                    onChange={(e) => setMedicalNoteDraft(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-xs text-navy-900 dark:text-dark-text"
                  />
                  <button
                    type="button"
                    onClick={handleSaveMedicalNote}
                    className="mt-2 px-4 py-1.5 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
                  >
                    {lang === 'ar' ? 'حفظ الملاحظة الطبية' : 'Save Medical Note'}
                  </button>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-navy-900 dark:text-dark-text mb-1">
                    {lang === 'ar' ? 'سجل العلاجات والملفات' : 'Treatments & Clinical Files'}
                  </h3>
                  <p className="text-xs text-steel-600 dark:text-dark-muted">
                    {lang === 'ar'
                      ? `العلاجات: ${selectedPatient.treatments.length} • الملفات: ${selectedPatient.files?.length ?? 0}`
                      : `Treatments: ${selectedPatient.treatments.length} • Files: ${selectedPatient.files?.length ?? 0}`}
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border p-4 flex items-center gap-2 text-xs text-steel-600 dark:text-dark-muted">
                <Lock className="w-4 h-4 shrink-0" />
                <span>
                  {lang === 'ar'
                    ? 'الملاحظات الطبية وسجل العلاجات والملفات محمية ولا تظهر لصلاحية الاستقبال.'
                    : 'Medical notes, treatments, and files are locked for Receptionist role.'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Patient Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleAdd}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-6 space-y-4"
          >
            <h3 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
              {lang === 'ar' ? 'إضافة مريض جديد' : 'Add New Patient'}
            </h3>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={lang === 'ar' ? 'اسم المريض' : 'Patient Name'}
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
            <input
              type="tel"
              required
              dir="ltr"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="+20 100 000 0000"
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
            <input
              type="email"
              dir="ltr"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="email@example.com"
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="px-4 py-2 rounded-xl border border-silver-300 dark:border-dark-border text-xs font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'حفظ' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
