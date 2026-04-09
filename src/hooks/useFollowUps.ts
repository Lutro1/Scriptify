import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { FollowUp, FollowUpFormValues, FollowUpQuickOption } from '@/types/crm';

function resolveQuickOption(option: FollowUpQuickOption, customDate: string): Date {
  const now = new Date();
  switch (option) {
    case 'asap':
      return now;
    case 'today': {
      const d = new Date(now);
      d.setHours(17, 0, 0, 0);
      return d;
    }
    case 'tomorrow': {
      const d = new Date(now);
      d.setDate(d.getDate() + 1);
      d.setHours(9, 0, 0, 0);
      return d;
    }
    case 'in_a_week': {
      const d = new Date(now);
      d.setDate(d.getDate() + 7);
      d.setHours(9, 0, 0, 0);
      return d;
    }
    case 'in_a_month': {
      const d = new Date(now);
      d.setMonth(d.getMonth() + 1);
      d.setHours(9, 0, 0, 0);
      return d;
    }
    case 'custom':
      return customDate ? new Date(customDate + 'T09:00:00') : now;
    default:
      return now;
  }
}

function mapFollowUp(r: any): FollowUp {
  return {
    id: r.id,
    userId: r.user_id,
    contactId: r.contact_id,
    dueAt: r.due_at,
    note: r.note ?? null,
    completed: r.completed,
    createdAt: r.created_at,
  };
}

export function useFollowUps(userId: string | null) {
  const queryClient = useQueryClient();

  const fetchPendingForContact = useCallback(
    async (contactId: string): Promise<FollowUp[]> => {
      const { data, error } = await supabase
        .from('follow_ups')
        .select('*')
        .eq('contact_id', contactId)
        .eq('completed', false)
        .order('due_at', { ascending: true });
      if (error) return [];
      return (data ?? []).map(mapFollowUp);
    },
    []
  );

  const createFollowUp = useCallback(
    async (contactId: string, values: FollowUpFormValues): Promise<FollowUp | null> => {
      if (!userId) return null;
      const dueAt = resolveQuickOption(values.quickOption, values.customDate);
      const { data, error } = await supabase
        .from('follow_ups')
        .insert({
          user_id: userId,
          contact_id: contactId,
          due_at: dueAt.toISOString(),
          note: values.note || null,
          completed: false,
        })
        .select()
        .single();
      if (error) { toast.error(error.message); return null; }

      await supabase.from('contact_activities').insert({
        user_id: userId,
        contact_id: contactId,
        type: 'follow_up_created',
        content: `Follow-up scheduled for ${dueAt.toLocaleDateString('en-AU', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        })}`,
      });
      queryClient.invalidateQueries({ queryKey: ['activities', contactId] });

      toast.success('Follow-up scheduled');
      return mapFollowUp(data);
    },
    [userId, queryClient]
  );

  const completeFollowUp = useCallback(
    async (id: string, contactId: string): Promise<void> => {
      if (!userId) return;
      const { error } = await supabase
        .from('follow_ups')
        .update({ completed: true })
        .eq('id', id);
      if (error) { toast.error(error.message); return; }

      await supabase.from('contact_activities').insert({
        user_id: userId,
        contact_id: contactId,
        type: 'follow_up_completed',
        content: 'Follow-up marked as done',
      });
      queryClient.invalidateQueries({ queryKey: ['activities', contactId] });
      toast.success('Follow-up completed');
    },
    [userId, queryClient]
  );

  return { fetchPendingForContact, createFollowUp, completeFollowUp };
}
