import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useCRMContext } from '@/context/crmContext';
import { useScriptLibrary } from '@/hooks/useScriptLibrary';
import type { Contact, ContactFormValues, ContactStatus } from '@/types/crm';

const STATUS_OPTIONS: { value: ContactStatus; label: string }[] = [
  { value: 'new_lead',       label: 'New Lead' },
  { value: 'called',         label: 'Called' },
  { value: 'follow_up',      label: 'Follow Up' },
  { value: 'converted',      label: 'Converted' },
  { value: 'not_interested', label: 'Not Interested' },
  { value: 'do_not_call',    label: 'Do Not Call' },
];

const EMPTY_FORM: ContactFormValues = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  company: '',
  address: '',
  notes: '',
  status: 'new_lead',
  tags: [],
  doNotCall: false,
  doNotSms: false,
  doNotEmail: false,
  linkedScriptId: null,
};

function contactToForm(c: Contact): ContactFormValues {
  return {
    firstName: c.firstName,
    lastName: c.lastName,
    phone: c.phone ?? '',
    email: c.email ?? '',
    company: c.company ?? '',
    address: c.address ?? '',
    notes: c.notes ?? '',
    status: c.status,
    tags: c.tags,
    doNotCall: c.doNotCall,
    doNotSms: c.doNotSms,
    doNotEmail: c.doNotEmail,
    linkedScriptId: c.linkedScriptId,
  };
}

interface AddContactModalProps {
  open: boolean;
  editingContact: Contact | null;
  onClose: () => void;
}

export function AddContactModal({ open, editingContact, onClose }: AddContactModalProps) {
  const { createContact, updateContact, userId } = useCRMContext();
  const { scripts } = useScriptLibrary(userId);
  const [form, setForm] = useState<ContactFormValues>(EMPTY_FORM);
  const [tagDraft, setTagDraft] = useState('');
  const [errors, setErrors] = useState<{ firstName?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(editingContact ? contactToForm(editingContact) : EMPTY_FORM);
      setTagDraft('');
      setErrors({});
    }
  }, [open, editingContact]);

  const set = <K extends keyof ContactFormValues>(key: K, value: ContactFormValues[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const addTag = (raw: string) => {
    const tag = raw.trim().replace(/,$/, '');
    if (tag && !form.tags.includes(tag)) {
      set('tags', [...form.tags, tag]);
    }
    setTagDraft('');
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagDraft);
    } else if (e.key === 'Backspace' && !tagDraft && form.tags.length > 0) {
      set('tags', form.tags.slice(0, -1));
    }
  };

  const removeTag = (tag: string) => {
    set('tags', form.tags.filter((t) => t !== tag));
  };

  const validate = () => {
    const errs: typeof errors = {};
    if (!form.firstName.trim()) errs.firstName = 'First name is required';
    return errs;
  };

  const handleSubmit = async () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    if (editingContact) {
      await updateContact(editingContact.id, form);
    } else {
      await createContact(form);
    }
    setSubmitting(false);
    onClose();
  };

  const inputCls = 'w-full rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] placeholder:text-[#a87c6b]/40 px-3 py-2.5 text-sm focus:outline-none focus:border-orange-700/50 transition-colors';

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="bg-[#1a0800] border border-[#3d1200] rounded-xl w-full max-w-lg shadow-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-[#3d1200] shrink-0">
              <Dialog.Title className="text-sm font-semibold text-white">
                {editingContact ? 'Edit Contact' : 'Add Contact'}
              </Dialog.Title>
              <Dialog.Close asChild>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-md text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4">

              {/* Name row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-1.5">
                    First Name <span className="text-orange-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={(e) => { set('firstName', e.target.value); setErrors({}); }}
                    placeholder="Jane"
                    className={`${inputCls} ${errors.firstName ? 'border-red-500/60' : ''}`}
                  />
                  {errors.firstName && (
                    <p className="text-[10px] text-red-400 mt-1">{errors.firstName}</p>
                  )}
                </div>
                <div>
                  <label className="block text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={(e) => set('lastName', e.target.value)}
                    placeholder="Smith"
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Phone + Email */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-1.5">Phone</label>
                  <input type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="0400 000 000" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-1.5">Email</label>
                  <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="jane@example.com" className={inputCls} />
                </div>
              </div>

              {/* Company */}
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-1.5">Company</label>
                <input type="text" value={form.company} onChange={(e) => set('company', e.target.value)} placeholder="Acme Corp" className={inputCls} />
              </div>

              {/* Address */}
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-1.5">Address</label>
                <input type="text" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="123 Main St" className={inputCls} />
              </div>

              {/* Status */}
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-1.5">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => set('status', e.target.value as ContactStatus)}
                  className={`${inputCls} appearance-none cursor-pointer`}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-1.5">
                  Tags
                </label>
                <div className="min-h-[44px] rounded-lg border border-[#3d1200] bg-[#1a0800]/60 px-3 py-2 flex flex-wrap gap-1.5 cursor-text focus-within:border-orange-700/50 transition-colors"
                  onClick={(e) => {
                    const input = (e.currentTarget as HTMLDivElement).querySelector('input');
                    input?.focus();
                  }}
                >
                  {form.tags.map((tag) => (
                    <span key={tag} className="inline-flex items-center gap-1 bg-orange-900/30 border border-orange-800/40 rounded-full text-[11px] text-orange-300 px-2 py-0.5">
                      {tag}
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); removeTag(tag); }}
                        className="text-orange-300/60 hover:text-orange-300 cursor-pointer"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={tagDraft}
                    onChange={(e) => setTagDraft(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    onBlur={() => { if (tagDraft.trim()) addTag(tagDraft); }}
                    placeholder={form.tags.length === 0 ? 'Type a tag and press Enter' : ''}
                    className="flex-1 min-w-[120px] bg-transparent text-sm text-[#f5e6d3] placeholder:text-[#a87c6b]/40 outline-none"
                  />
                </div>
                <p className="text-[10px] text-[#a87c6b]/60 mt-1">Press Enter or comma to add tags</p>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-1.5">Notes</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => set('notes', e.target.value)}
                  placeholder="Any additional notes…"
                  rows={3}
                  className="w-full resize-none rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] placeholder:text-[#a87c6b]/40 px-3 py-2.5 text-sm leading-relaxed focus:outline-none focus:border-orange-700/50 transition-colors"
                />
              </div>

              {/* Link Script */}
              {scripts.length > 0 && (
                <div>
                  <label className="block text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-1.5">
                    Linked Script
                  </label>
                  <select
                    value={form.linkedScriptId ?? ''}
                    onChange={(e) => set('linkedScriptId', e.target.value || null)}
                    className={`${inputCls} appearance-none cursor-pointer`}
                  >
                    <option value="">No script linked</option>
                    {scripts.map((s) => (
                      <option key={s.id} value={s.id}>{s.title}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Opt-outs */}
              <div>
                <p className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-2.5">
                  Communication Preferences
                </p>
                <div className="flex flex-col gap-2">
                  {([
                    { key: 'doNotCall', label: 'Do Not Call' },
                    { key: 'doNotSms',  label: 'Do Not SMS' },
                    { key: 'doNotEmail', label: 'Do Not Email' },
                  ] as const).map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-2.5 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={form[key]}
                        onChange={(e) => set(key, e.target.checked)}
                        className="w-3.5 h-3.5 accent-orange-500 cursor-pointer"
                      />
                      <span className="text-xs text-[#a87c6b] group-hover:text-[#f5e6d3] transition-colors">
                        {label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-[#3d1200] shrink-0">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-5 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed min-w-[72px]"
              >
                {submitting ? 'Saving…' : editingContact ? 'Save Changes' : 'Add Contact'}
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
