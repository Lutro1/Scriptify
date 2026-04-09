import { useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Contact, ContactStatus, ContactFormValues, ActivityType } from '@/types/crm';

function mapRow(row: any): Contact {
  return {
    id: row.id,
    userId: row.user_id,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: row.phone ?? null,
    email: row.email ?? null,
    company: row.company ?? null,
    address: row.address ?? null,
    notes: row.notes ?? null,
    status: row.status as ContactStatus,
    linkedScriptId: row.linked_script_id ?? null,
    doNotCall: row.do_not_call ?? false,
    doNotSms: row.do_not_sms ?? false,
    doNotEmail: row.do_not_email ?? false,
    tags: (row.contact_tags ?? []).map((t: any) => t.tag_name),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function useCRM(userId: string | null) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const fetchContacts = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('contacts')
        .select('*, contact_tags(tag_name)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setContacts((data ?? []).map(mapRow));
    } catch (err: any) {
      console.error('fetchContacts:', err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const createContact = useCallback(
    async (values: ContactFormValues): Promise<Contact | null> => {
      if (!userId) return null;
      const { data, error } = await supabase
        .from('contacts')
        .insert({
          user_id: userId,
          first_name: values.firstName,
          last_name: values.lastName,
          phone: values.phone || null,
          email: values.email || null,
          company: values.company || null,
          address: values.address || null,
          notes: values.notes || null,
          status: values.status,
          do_not_call: values.doNotCall,
          do_not_sms: values.doNotSms,
          do_not_email: values.doNotEmail,
          linked_script_id: values.linkedScriptId || null,
        })
        .select()
        .single();
      if (error) { toast.error(error.message); return null; }

      if (values.tags.length > 0) {
        const tagRows = values.tags.map((tag) => ({
          user_id: userId,
          contact_id: data.id,
          tag_name: tag,
        }));
        await supabase.from('contact_tags').insert(tagRows);
      }

      const contact = mapRow({
        ...data,
        contact_tags: values.tags.map((t) => ({ tag_name: t })),
      });
      setContacts((prev) => [contact, ...prev]);
      toast.success('Contact added');
      return contact;
    },
    [userId]
  );

  const updateContact = useCallback(
    async (id: string, values: ContactFormValues): Promise<void> => {
      if (!userId) return;
      const { error } = await supabase
        .from('contacts')
        .update({
          first_name: values.firstName,
          last_name: values.lastName,
          phone: values.phone || null,
          email: values.email || null,
          company: values.company || null,
          address: values.address || null,
          notes: values.notes || null,
          status: values.status,
          do_not_call: values.doNotCall,
          do_not_sms: values.doNotSms,
          do_not_email: values.doNotEmail,
          linked_script_id: values.linkedScriptId || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);
      if (error) { toast.error(error.message); return; }

      await supabase.from('contact_tags').delete().eq('contact_id', id);
      if (values.tags.length > 0) {
        const tagRows = values.tags.map((tag) => ({
          user_id: userId,
          contact_id: id,
          tag_name: tag,
        }));
        await supabase.from('contact_tags').insert(tagRows);
      }

      setContacts((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          return {
            ...c,
            firstName: values.firstName,
            lastName: values.lastName,
            phone: values.phone || null,
            email: values.email || null,
            company: values.company || null,
            address: values.address || null,
            notes: values.notes || null,
            status: values.status,
            tags: values.tags,
            doNotCall: values.doNotCall,
            doNotSms: values.doNotSms,
            doNotEmail: values.doNotEmail,
            linkedScriptId: values.linkedScriptId,
            updatedAt: new Date().toISOString(),
          };
        })
      );
      toast.success('Contact updated');
    },
    [userId]
  );

  const deleteContact = useCallback(async (id: string): Promise<void> => {
    const { error } = await supabase.from('contacts').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    setContacts((prev) => prev.filter((c) => c.id !== id));
    toast.success('Contact deleted');
  }, []);

  const bulkDelete = useCallback(async (ids: string[]): Promise<void> => {
    const { error } = await supabase.from('contacts').delete().in('id', ids);
    if (error) { toast.error(error.message); return; }
    setContacts((prev) => prev.filter((c) => !ids.includes(c.id)));
    toast.success(`${ids.length} contacts deleted`);
  }, []);

  const updateStatus = useCallback(
    async (id: string, status: ContactStatus): Promise<void> => {
      if (!userId) return;
      const { error } = await supabase
        .from('contacts')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) { toast.error(error.message); return; }

      await supabase.from('contact_activities').insert({
        user_id: userId,
        contact_id: id,
        type: 'status_change',
        content: `Status changed to ${status.replace(/_/g, ' ')}`,
      });

      queryClient.invalidateQueries({ queryKey: ['activities', id] });
      setContacts((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status } : c))
      );
    },
    [userId, queryClient]
  );

  const bulkUpdateStatus = useCallback(
    async (ids: string[], status: ContactStatus): Promise<void> => {
      if (!userId) return;
      const { error } = await supabase
        .from('contacts')
        .update({ status, updated_at: new Date().toISOString() })
        .in('id', ids);
      if (error) { toast.error(error.message); return; }
      setContacts((prev) =>
        prev.map((c) => (ids.includes(c.id) ? { ...c, status } : c))
      );
      toast.success(`Status updated for ${ids.length} contacts`);
    },
    [userId]
  );

  const logActivity = useCallback(
    async (contactId: string, type: ActivityType, content: string): Promise<void> => {
      if (!userId) return;
      const { error } = await supabase.from('contact_activities').insert({
        user_id: userId,
        contact_id: contactId,
        type,
        content: content || null,
      });
      if (error) { toast.error(error.message); return; }
      queryClient.invalidateQueries({ queryKey: ['activities', contactId] });
    },
    [userId, queryClient]
  );

  return {
    contacts,
    loading,
    fetchContacts,
    createContact,
    updateContact,
    deleteContact,
    bulkDelete,
    updateStatus,
    bulkUpdateStatus,
    logActivity,
  };
}
