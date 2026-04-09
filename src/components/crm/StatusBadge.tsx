import type { ContactStatus } from '@/types/crm';

const STATUS_CONFIG: Record<ContactStatus, { label: string; color: string }> = {
  new_lead:       { label: 'New Lead',        color: '#3b82f6' },
  called:         { label: 'Called',           color: '#f59e0b' },
  follow_up:      { label: 'Follow Up',        color: '#f97316' },
  converted:      { label: 'Converted',        color: '#22c55e' },
  not_interested: { label: 'Not Interested',   color: '#a87c6b' },
  do_not_call:    { label: 'Do Not Call',      color: '#ef4444' },
};

interface StatusBadgeProps {
  status: ContactStatus;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border whitespace-nowrap font-medium ${
        size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-[11px] px-2 py-0.5'
      }`}
      style={{
        borderColor: cfg.color + '40',
        backgroundColor: cfg.color + '18',
        color: cfg.color,
      }}
    >
      <span
        className="rounded-full shrink-0"
        style={{ width: 5, height: 5, backgroundColor: cfg.color }}
      />
      {cfg.label}
    </span>
  );
}

export { STATUS_CONFIG };
