import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Mail,
  MessageCircle,
  MessageSquare,
  RefreshCw,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useClinicData } from '../../context/ClinicDataContext';
import { ContactMessage } from '../../types/clinic';

export const AdminMessagesPage: React.FC = () => {
  const { lang } = useLanguage();
  const {
    contactMessages,
    contactMessagesLoading,
    contactMessagesError,
    refreshContactMessages,
    markContactMessageRead,
    replyContactMessage,
    deleteContactMessage,
  } = useClinicData();

  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'replied'>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [savingReply, setSavingReply] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useEffect(() => {
    document.title = lang === 'ar' ? 'رسائل التواصل | الإدارة' : 'Contact Messages | Admin';
    void refreshContactMessages();
  }, [lang]);

  const unreadCount = contactMessages.filter((m) => !m.read).length;

  const filtered = contactMessages.filter((m) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      m.senderName.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q) ||
      (m.email ?? '').toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q);
    const matchFilter =
      filter === 'all'
        ? true
        : filter === 'unread'
          ? !m.read
          : filter === 'read'
            ? m.read
            : m.replied;
    return matchSearch && matchFilter;
  });

  const buildWhatsAppLink = (m: ContactMessage, customText?: string) => {
    const digits = m.phone.replace(/[^\d]/g, '');
    const waDigits = digits.startsWith('01') ? `2${digits}` : digits;
    const text =
      customText?.trim() ||
      (lang === 'ar'
        ? `مرحبًا ${m.senderName}، نشكرك على تواصلك مع عيادة د. محمد باسم بخصوص رسالتك.`
        : `Hello ${m.senderName}, thank you for contacting Dr. Mohamed Bassem Dental Clinic.`);
    return `https://wa.me/${waDigits}?text=${encodeURIComponent(text)}`;
  };

  const handleOpenMessage = async (m: ContactMessage) => {
    setSelected(m);
    setReplyDraft(m.adminReply ?? '');
    setActionError(null);
    setActionSuccess(null);
    if (!m.read) {
      await markContactMessageRead(m.id, true);
      setSelected((prev) => (prev && prev.id === m.id ? { ...prev, read: true } : prev));
    }
  };

  const handleSaveReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !replyDraft.trim()) return;
    setSavingReply(true);
    setActionError(null);
    const res = await replyContactMessage(selected.id, replyDraft);
    setSavingReply(false);
    if (!res.ok) {
      setActionError(res.error ?? (lang === 'ar' ? 'تعذر حفظ الرد.' : 'Failed to save reply.'));
      return;
    }
    setSelected((prev) =>
      prev
        ? {
            ...prev,
            adminReply: replyDraft.trim(),
            replied: true,
            read: true,
            repliedAt: new Date().toISOString(),
          }
        : null
    );
    setActionSuccess(
      lang === 'ar' ? 'تم حفظ الرد في قاعدة البيانات.' : 'Reply saved to database.'
    );
  };

  const handleDelete = async (id: string) => {
    const res = await deleteContactMessage(id);
    if (res.ok && selected?.id === id) {
      setSelected(null);
    }
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-dark-text flex items-center gap-2.5">
            <MessageSquare className="w-6 h-6 text-steel-600 dark:text-dark-primary" />
            <span>{lang === 'ar' ? 'رسائل التواصل' : 'Contact Messages'}</span>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-xs font-extrabold">
                {unreadCount} {lang === 'ar' ? 'جديد' : 'New'}
              </span>
            )}
          </h1>
          <p className="text-xs sm:text-sm text-steel-600 dark:text-dark-muted mt-0.5">
            {lang === 'ar'
              ? 'جميع الرسائل الواردة من صفحة "تواصل معنا" والمحفوظة فعليًا في قاعدة البيانات.'
              : 'Live visitor messages submitted from the Contact Us page and stored in Supabase.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshContactMessages()}
          disabled={contactMessagesLoading}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-card text-xs font-bold text-navy-900 dark:text-dark-text hover:bg-surface-50 dark:hover:bg-dark-elevated cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${contactMessagesLoading ? 'animate-spin' : ''}`} />
          <span>{lang === 'ar' ? 'تحديث' : 'Refresh'}</span>
        </button>
      </div>

      {contactMessagesError && (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-rose-800 dark:text-rose-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-extrabold">
              {lang === 'ar'
                ? 'تعذر الاتصال بجدول رسائل التواصل في قاعدة البيانات'
                : 'Could not load contact_messages from Supabase'}
            </div>
            <div className="mt-1 opacity-90" dir="ltr">
              {contactMessagesError}
            </div>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: { ar: `الكل (${contactMessages.length})`, en: `All (${contactMessages.length})` } },
              { id: 'unread', label: { ar: `غير مقروءة (${unreadCount})`, en: `Unread (${unreadCount})` } },
              { id: 'read', label: { ar: 'مقروءة', en: 'Read' } },
              { id: 'replied', label: { ar: 'تم الرد', en: 'Replied' } },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                filter === tab.id
                  ? 'bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text border-navy-900'
                  : 'bg-white dark:bg-dark-card text-steel-600 dark:text-dark-muted border-silver-300 dark:border-dark-border'
              }`}
            >
              {tab.label[lang]}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-silver-500 absolute top-1/2 -translate-y-1/2 start-3" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'ar' ? 'بحث في الرسائل...' : 'Search messages...'}
            className="w-full ps-9 pe-3 py-2 rounded-xl border border-silver-300 dark:border-dark-border bg-white dark:bg-dark-card text-xs text-navy-900 dark:text-dark-text"
          />
        </div>
      </div>

      {/* Messages List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-dark-card border border-silver-300/70 dark:border-dark-border p-10 text-center">
            <MessageSquare className="w-10 h-10 text-silver-400 mx-auto mb-3" />
            <p className="text-sm font-bold text-steel-600 dark:text-dark-muted">
              {contactMessagesLoading
                ? lang === 'ar'
                  ? 'جاري تحميل الرسائل...'
                  : 'Loading messages...'
                : lang === 'ar'
                  ? 'لا توجد رسائل تواصل مطابقة حاليًا.'
                  : 'No matching contact messages found.'}
            </p>
          </div>
        ) : (
          filtered.map((m) => (
            <div
              key={m.id}
              onClick={() => void handleOpenMessage(m)}
              className={`rounded-2xl border p-4 sm:p-5 transition-all cursor-pointer ${
                !m.read
                  ? 'bg-sky-50/60 dark:bg-dark-elevated border-navy-900/30 dark:border-dark-primary/50 shadow-xs'
                  : 'bg-white dark:bg-dark-card border-silver-300/70 dark:border-dark-border hover:border-navy-900/40'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {!m.read && <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />}
                    <span className="font-extrabold text-sm text-navy-900 dark:text-dark-text">
                      {m.senderName}
                    </span>
                    <span className="text-xs text-steel-600 dark:text-dark-muted" dir="ltr">
                      {m.phone}
                    </span>
                    {m.email && (
                      <span className="text-xs text-steel-600 dark:text-dark-muted" dir="ltr">
                        • {m.email}
                      </span>
                    )}
                    {m.replied && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-[10px] font-bold">
                        {lang === 'ar' ? 'تم الرد' : 'Replied'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-navy-900 dark:text-dark-text line-clamp-2">
                    {m.message}
                  </p>
                  <div className="text-[11px] text-silver-500">{formatDate(m.createdAt)}</div>
                </div>

                <div
                  className="flex items-center gap-1.5 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  {!m.read && (
                    <button
                      type="button"
                      onClick={() => void markContactMessageRead(m.id, true)}
                      title={lang === 'ar' ? 'تحديد كمقروءة' : 'Mark as Read'}
                      className="p-2 rounded-xl bg-surface-50 dark:bg-dark-elevated border border-silver-300 dark:border-dark-border text-navy-900 dark:text-dark-text hover:bg-silver-200 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  <a
                    href={buildWhatsAppLink(m)}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={lang === 'ar' ? 'تواصل عبر واتساب' : 'WhatsApp'}
                    className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-200 hover:bg-emerald-100"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleDelete(m.id)}
                    title={lang === 'ar' ? 'حذف الرسالة' : 'Delete'}
                    className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 hover:bg-rose-100 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Message Detail & Reply Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/60 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white dark:bg-dark-card border border-silver-300 dark:border-dark-border p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-navy-900 dark:text-dark-text">
                  {selected.senderName}
                </h2>
                <div className="text-xs text-steel-600 dark:text-dark-muted mt-0.5 space-x-2 rtl:space-x-reverse">
                  <span dir="ltr">{selected.phone}</span>
                  {selected.email && <span dir="ltr">• {selected.email}</span>}
                </div>
                <div className="text-[11px] text-silver-500 mt-1">
                  {formatDate(selected.createdAt)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-steel-600 dark:text-dark-muted hover:bg-surface-50 dark:hover:bg-dark-elevated cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-surface-50 dark:bg-dark-elevated border border-silver-200 dark:border-dark-border p-4 text-sm text-navy-900 dark:text-dark-text whitespace-pre-line leading-relaxed">
              {selected.message}
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={buildWhatsAppLink(selected, replyDraft)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{lang === 'ar' ? 'تواصل عبر واتساب' : 'Reply via WhatsApp'}</span>
              </a>
              {selected.email && (
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(
                    lang === 'ar'
                      ? 'رد من عيادة د. محمد باسم'
                      : 'Reply from Dr. Mohamed Bassem Clinic'
                  )}&body=${encodeURIComponent(replyDraft)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-silver-300 dark:border-dark-border text-navy-900 dark:text-dark-text text-xs font-bold hover:bg-surface-50 dark:hover:bg-dark-elevated"
                >
                  <Mail className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'رد عبر البريد' : 'Reply via Email'}</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => void handleDelete(selected.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs font-bold cursor-pointer ms-auto"
              >
                <Trash2 className="w-4 h-4" />
                <span>{lang === 'ar' ? 'حذف' : 'Delete'}</span>
              </button>
            </div>

            <form onSubmit={handleSaveReply} className="space-y-3 pt-2 border-t border-silver-200 dark:border-dark-border">
              <label className="block text-xs font-bold text-navy-900 dark:text-dark-text">
                {lang === 'ar' ? 'تسجيل رد / ملاحظة على الرسالة' : 'Save Admin Reply'}
              </label>
              {actionError && (
                <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 p-2.5 text-xs font-bold text-rose-700 dark:text-rose-200">
                  {actionError}
                </div>
              )}
              {actionSuccess && (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{actionSuccess}</span>
                </div>
              )}
              <textarea
                rows={3}
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
                placeholder={
                  lang === 'ar'
                    ? 'اكتب ردك هنا لحفظه في السجل أو إرساله عبر واتساب...'
                    : 'Write your reply here...'
                }
                className="w-full px-3 py-2.5 rounded-xl border border-silver-300 dark:border-dark-border bg-surface-50 dark:bg-dark-elevated text-xs sm:text-sm text-navy-900 dark:text-dark-text"
              />
              <button
                type="submit"
                disabled={savingReply || !replyDraft.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-dark-primary text-white dark:text-dark-text text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'حفظ الرد' : 'Save Reply'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
