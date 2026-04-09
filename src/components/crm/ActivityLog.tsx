import type { ReactNode } from 'react';
import { Phone, FileText, Calendar, Check, RefreshCw } from 'lucide-react';
import { useActivities } from '@/hooks/useActivities';
import type { ActivityType } from '@/types/crm';

const ACTIVITY_CONFIG: Record<ActivityType, { icon: ReactNode; color: string; label: string }> = {
  call:                 { icon: <Phone className="h-3 w-3" />,       color: '#22c55e', label: 'Call logged' },
  note:                 { icon: <FileText className="h-3 w-3" />,    color: '#3b82f6', label: 'Note added' },
  follow_up_created:    { icon: <Calendar className="h-3 w-3" />,    color: '#f97316', label: 'Follow-up scheduled' },
  follow_up_completed:  { icon: <Check className="h-3 w-3" />,       color: '#22c55e', label: 'Follow-up completed' },
  status_change:        { icon: <RefreshCw className="h-3 w-3" />,   color: '#a87c6b', label: 'Status changed' },
};

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

interface ActivityLogProps {
  contactId: string;
}

export function ActivityLog({ contactId }: ActivityLogProps) {
  const { data: activities, isLoading } = useActivities(contactId);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2 px-4 py-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-[#1a0800] shrink-0 animate-pulse" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 bg-[#1a0800] rounded animate-pulse w-2/3" />
              <div className="h-2.5 bg-[#1a0800] rounded animate-pulse w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!activities || activities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-2">
        <span className="text-xs text-[#a87c6b]">No activity yet</span>
        <span className="text-[10px] text-[#a87c6b]/60">Log a call or add a note to get started</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {activities.map((activity, idx) => {
        const cfg = ACTIVITY_CONFIG[activity.type];
        return (
          <div key={activity.id} className="flex items-start gap-3 px-4 py-2.5 group hover:bg-white/[0.02] transition-colors">
            {/* Timeline line */}
            <div className="flex flex-col items-center shrink-0">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center"
                style={{ backgroundColor: cfg.color + '18', color: cfg.color }}
              >
                {cfg.icon}
              </div>
              {idx < activities.length - 1 && (
                <div className="w-px flex-1 mt-1 min-h-[12px]" style={{ backgroundColor: '#3d1200' }} />
              )}
            </div>
            {/* Content */}
            <div className="flex-1 min-w-0 pb-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#f5e6d3]">{cfg.label}</span>
                <span className="text-[10px] text-[#a87c6b] shrink-0">{formatRelative(activity.createdAt)}</span>
              </div>
              {activity.content && (
                <p className="text-[11px] text-[#a87c6b] mt-0.5 leading-relaxed break-words">
                  {activity.content}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
