import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { ContactActivity } from '@/types/crm';

export function useActivities(contactId: string | null) {
  return useQuery({
    queryKey: ['activities', contactId],
    queryFn: async (): Promise<ContactActivity[]> => {
      if (!contactId) return [];
      const { data, error } = await supabase
        .from('contact_activities')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []).map((r) => ({
        id: r.id,
        userId: r.user_id,
        contactId: r.contact_id,
        type: r.type,
        content: r.content ?? null,
        createdAt: r.created_at,
      }));
    },
    enabled: !!contactId,
    staleTime: 30_000,
  });
}
