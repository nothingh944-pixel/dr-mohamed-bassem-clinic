import React, { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicData } from '../../context/ClinicDataContext';
import { WorkSchedule } from '../../types/clinic';

const WEEKDAYS = [
  { id: 6, ar: 'السبت', en: 'Saturday' },
  { id: 0, ar: 'الأحد', en: 'Sunday' },
  { id: 1, ar: 'الإثنين', en: 'Monday' },
  { id: 2, ar: 'الثلاثاء', en: 'Tuesday' },
  { id: 3, ar: 'الأربعاء', en: 'Wednesday' },
  { id: 4, ar: 'الخميس', en: 'Thursday' },
  { id: 5, ar: 'الجمعة', en: 'Friday' },
];

export const AdminSchedulePage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { adminUser } = useAuth();
  const { schedule, updateSchedule } = useClinicData();

  const [draft, setDraft] = useState<WorkSchedule>(schedule);
  const [newHoliday, setNewHoliday] = useState('');
  const [saved, setSaved] = useState(false);

  const actor = adminUser ? { name: t(adminUser.name), role: adminUser.role } : undefined;

  useEffect(() => {
    document.title = lang === 'ar' ? 'جدول العمل | الإدارة' : 'Schedule | Admin';
  }, [lang]);

  const toggleDay = (dayId: number) => {
    setDraft((prev) => ({
      ...prev,
      workingDays: prev.workingDays.includes(dayId)
        ? prev.workingDays.filter((d) => d !== dayId)
        : [...prev.workingDays, dayId],
    }));
  };

  const addHoliday = () => {
    if (!newHoliday || draft.holidays.includes(newHoliday)) return;
    setDraft((prev) => ({ ...prev, holidays: [...prev.holidays, newHoliday] }));
    setNewHoliday('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchedule(draft, actor);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text">
        {lang === 'ar' ? 'إدارة جدول العمل والمواعيد' : 'Work Schedule & Slot Rules'}
      </h1>

      {saved && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5 flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {lang === 'ar'
              ? 'تم تحديث جدول العمل ومنع تعارض المواعيد بنجاح.'
              : 'Work schedule updated; booking slots recalculated.'}
          </span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-6 sm:p-8 space-y-6"
      >
        {/* Working Days */}
        <div>
          <h2 className="text-sm font-bold text-navy-900 dark:text-dark-text mb-3">
            {lang === 'ar' ? 'أيام العمل الأسبوعية' : 'Working Days'}
          </h2>
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map((day) => {
              const active = draft.workingDays.includes(day.id);
              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => toggleDay(day.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text border-navy-900'
                      : 'bg-surface-50 dark:bg-dark-elevated text-steel-600 dark:text-dark-muted border-silver-300 dark:border-dark-border'
                  }`}
                >
                  {lang === 'ar' ? day.ar : day.en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hours & Slot Duration */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1">
              {lang === 'ar' ? 'بداية العمل (ساعة)' : 'Start Hour (24h)'}
            </label>
            <input
              type="number"
              min={6}
              max={20}
              value={draft.startHour}
              onChange={(e) => setDraft({ ...draft, startHour: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1">
              {lang === 'ar' ? 'نهاية العمل (ساعة)' : 'End Hour (24h)'}
            </label>
            <input
              type="number"
              min={12}
              max={23}
              value={draft.endHour}
              onChange={(e) => setDraft({ ...draft, endHour: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1">
              {lang === 'ar' ? 'مدة الموعد (دقيقة)' : 'Slot Duration (min)'}
            </label>
            <select
              value={draft.slotDurationMinutes}
              onChange={(e) =>
                setDraft({ ...draft, slotDurationMinutes: Number(e.target.value) as 30 | 45 | 60 })
              }
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            >
              <option value={30}>30</option>
              <option value={45}>45</option>
              <option value={60}>60</option>
            </select>
          </div>
        </div>

        {/* Break Period */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1">
              {lang === 'ar' ? 'بداية فترة الراحة (ساعة)' : 'Break Start Hour'}
            </label>
            <input
              type="number"
              min={10}
              max={22}
              value={draft.breakStartHour}
              onChange={(e) => setDraft({ ...draft, breakStartHour: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 dark:text-dark-text mb-1">
              {lang === 'ar' ? 'نهاية فترة الراحة (ساعة)' : 'Break End Hour'}
            </label>
            <input
              type="number"
              min={10}
              max={22}
              value={draft.breakEndHour}
              onChange={(e) => setDraft({ ...draft, breakEndHour: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
          </div>
        </div>

        {/* Holidays */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-navy-900 dark:text-dark-text">
            {lang === 'ar' ? 'أيام الإجازات والعطلات' : 'Clinic Holidays'}
          </h2>
          <div className="flex gap-2 max-w-sm">
            <input
              type="date"
              value={newHoliday}
              onChange={(e) => setNewHoliday(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-elevated text-sm text-navy-900 dark:text-dark-text"
            />
            <button
              type="button"
              onClick={addHoliday}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-xs font-bold text-navy-900 dark:text-dark-text cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إضافة' : 'Add'}</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {draft.holidays.map((h) => (
              <span
                key={h}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-xs font-bold text-navy-900 dark:text-dark-text"
              >
                <span>{h}</span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      holidays: prev.holidays.filter((d) => d !== h),
                    }))
                  }
                  className="text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text font-bold text-sm hover:bg-steel-600 transition-colors cursor-pointer"
        >
          {lang === 'ar' ? 'حفظ جدول العمل' : 'Save Work Schedule'}
        </button>
      </form>
    </div>
  );
};
