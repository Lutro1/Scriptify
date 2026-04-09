import { createContext, useContext } from 'react';
import type {
  Contact,
  ContactStatus,
  ContactFormValues,
  CRMFilters,
  FollowUp,
  FollowUpFormValues,
  ActivityType,
} from '@/types/crm';

export interface CRMContextValue {
  contacts: Contact[];
  loading: boolean;
  filteredContacts: Contact[];
  selectedContactId: string | null;
  selectedContact: Contact | null;
  setSelectedContactId: (id: string | null) => void;
  filters: CRMFilters;
  setFilters: (f: CRMFilters) => void;
  selectedIds: string[];
  toggleSelect: (id: string) => void;
  selectAll: () => void;
  clearSelection: () => void;
  addModalOpen: boolean;
  editingContact: Contact | null;
  openAddModal: () => void;
  openEditModal: (contact: Contact) => void;
  closeAddModal: () => void;
  followUpModalContactId: string | null;
  openFollowUpModal: (contactId: string) => void;
  closeFollowUpModal: () => void;
  createContact: (values: ContactFormValues) => Promise<Contact | null>;
  updateContact: (id: string, values: ContactFormValues) => Promise<void>;
  deleteContact: (id: string) => Promise<void>;
  bulkDelete: (ids: string[]) => Promise<void>;
  updateStatus: (id: string, status: ContactStatus) => Promise<void>;
  bulkUpdateStatus: (ids: string[], status: ContactStatus) => Promise<void>;
  logActivity: (contactId: string, type: ActivityType, content: string) => Promise<void>;
  createFollowUp: (contactId: string, values: FollowUpFormValues) => Promise<FollowUp | null>;
  completeFollowUp: (id: string, contactId: string) => Promise<void>;
  fetchPendingForContact: (contactId: string) => Promise<FollowUp[]>;
  followUpsRefreshKey: number;
  userId: string;
}

export const CRMContext = createContext<CRMContextValue | null>(null);

export function useCRMContext(): CRMContextValue {
  const ctx = useContext(CRMContext);
  if (!ctx) throw new Error('useCRMContext must be used within the CRM page');
  return ctx;
}
