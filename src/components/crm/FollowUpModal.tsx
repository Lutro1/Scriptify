import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { FollowUpFormValues, FollowUpQuickOption } from '@/types/crm';

const QUICK_OPTIONS: { value: FollowUpQuickOption; label: string }[] = [
  { value: 'asap',       label: 'ASAP' },
  { value: 'today',      label: 'Today' },
  { value: 'tomorrow',   label: 'Tomorrow' },
  { value: 'in_a_week',  label: 'In a Week' },
  { value: 'in_a_month', label: 'In a Month' },
  { value: 'custom',     label: 'Custom Date' },
];

interface FollowUpModalProps {
  open: boolean;
  contactName: string;
  onClose: () => void;
  onSubmit: (values: FollowUpFormValues) => Promise<void>;
}

const DEFAULT: FollowUpFormValues = {
  quickOption: 'tomorrow',
  customDate: '',
  note: '',
};

export function FollowUpModal({ open, contactName, onClose, onSubmit }: FollowUpModalProps) {
  const [values, setValues] = useState<FollowUpFormValues>(DEFAULT);
  const [submitting, setSubmitting] = useState(false);

  const handleClose = () => {
    setValues(DEFAULT);
    onClose();
  };

  const handleSubmit = async () => {
    if (values.quickOption === 'custom' && !values.customDate) return;
    setSubmitting(true);
    await onSubmit(values);
    setSubmitting(false);
    handleClose();
  };

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && handleClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-0">
          <div
            className="bg-[#1a0800] border border-[#3d1200] rounded-xl w-full max-w-md shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-[#3d1200]">
              <div>
                <Dialog.Title className="text-sm font-semibold text-white">
                  Schedule Follow-Up
                </Dialog.Title>
                <p className="text-xs text-[#a87c6b] mt-0.5">{contactName}</p>
              </div>
              <Dialog.Close asChild>
                <button
                  onClick={handleClose}
                  className="p-1.5 rounded-md text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <div className="px-5 py-4 space-y-4">
              {/* Quick options */}
              <div>
                <p className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-2.5">
                  When
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {QUICK_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setValues((v) => ({ ...v, quickOption: opt.value }))}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                        values.quickOption === opt.value
                          ? 'border-orange-600 bg-orange-900/30 text-orange-300'
                          : 'border-[#3d1200] text-[#a87c6b] hover:border-[#5c2000] hover:text-[#f5e6d3] hover:bg-white/5'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Custom date picker */}
                {values.quickOption === 'custom' && (
                  <input
                    type="date"
                    value={values.customDate}
                    onChange={(e) => setValues((v) => ({ ...v, customDate: e.target.value }))}
                    className="mt-3 w-full rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] px-3 py-2.5 text-sm focus:outline-none focus:border-orange-700/50 transition-colors"
                  />
                )}
              </div>

              {/* Note */}
              <div>
                <p className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-2">
                  Note (optional)
                </p>
                <textarea
                  value={values.note}
                  onChange={(e) => setValues((v) => ({ ...v, note: e.target.value }))}
                  placeholder="What do you want to follow up about?"
                  rows={3}
                  className="w-full resize-none rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] placeholder:text-[#a87c6b]/40 px-3 py-2.5 text-sm leading-relaxed focus:outline-none focus:border-orange-700/50 transition-colors"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 px-5 pb-5">
              <button
                onClick={handleClose}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting || (values.quickOption === 'custom' && !values.customDate)}
                className="px-5 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting ? 'Scheduling…' : 'Schedule'}
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
