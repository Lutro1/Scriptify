import { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { LogOut, Settings, Filter } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme, type Theme } from '@/hooks/useTheme';
import { useCRM } from '@/hooks/useCRM';
import { useFollowUps } from '@/hooks/useFollowUps';
import { ContactList } from '@/components/crm/ContactList';
import { ContactDetail } from '@/components/crm/ContactDetail';
import { AddContactModal } from '@/components/crm/AddContactModal';
import { FollowUpModal } from '@/components/crm/FollowUpModal';
import { FilterPanel } from '@/components/crm/FilterPanel';
import { CRMContext } from '@/context/crmContext';
import type {
  Contact,
  ContactFormValues,
  CRMFilters,
  FilterRule,
  FollowUp,
  FollowUpFormValues,
  ActivityType,
  ContactStatus,
} from '@/types/crm';
import type { User } from '@supabase/supabase-js';

// ── Filter logic ──────────────────────────────────────────────────────────────

function evaluateRule(contact: Contact, rule: FilterRule): boolean {
  const { field, operator, value } = rule;
  switch (field) {
    case 'status':
      return operator === 'is' ? contact.status === value : contact.status !== value;
    case 'tags': {
      const has = contact.tags.some((t) => t.toLowerCase() === value.toLowerCase());
      return operator === 'contains' ? has : !has;
    }
    case 'company': {
      const comp = (contact.company ?? '').toLowerCase();
      const has = comp.includes(value.toLowerCase());
      return operator === 'contains' ? has : !has;
    }
    case 'do_not_call':
      return contact.doNotCall === (value === 'true');
    default:
      return true;
  }
}

function applyFilters(contacts: Contact[], filters: CRMFilters): Contact[] {
  let result = contacts;

  if (filters.search.trim()) {
    const q = filters.search.toLowerCase();
    result = result.filter((c) =>
      `${c.firstName} ${c.lastName} ${c.company ?? ''} ${c.email ?? ''} ${c.phone ?? ''}`
        .toLowerCase()
        .includes(q)
    );
  }

  for (const rule of filters.rules) {
    if (rule.value) result = result.filter((c) => evaluateRule(c, rule));
  }

  result = [...result].sort((a, b) => {
    let av = '', bv = '';
    if (filters.sortBy === 'created_at') { av = a.createdAt; bv = b.createdAt; }
    else if (filters.sortBy === 'last_name') { av = a.lastName; bv = b.lastName; }
    else if (filters.sortBy === 'status') { av = a.status; bv = b.status; }
    const cmp = av.localeCompare(bv);
    return filters.sortDir === 'asc' ? cmp : -cmp;
  });

  return result;
}

const DEFAULT_FILTERS: CRMFilters = {
  search: '',
  rules: [],
  sortBy: 'created_at',
  sortDir: 'desc',
};

// ── Page ──────────────────────────────────────────────────────────────────────

export default function CRM() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [user, setUser] = useState<User | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Selection
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [followUpModalContactId, setFollowUpModalContactId] = useState<string | null>(null);

  // Filters
  const [filters, setFilters] = useState<CRMFilters>(DEFAULT_FILTERS);

  // Follow-up refresh trigger
  const [followUpsRefreshKey, setFollowUpsRefreshKey] = useState(0);

  // Data hooks
  const crm = useCRM(user?.id ?? null);
  const followUpsHook = useFollowUps(user?.id ?? null);

  // Auth
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) navigate('/auth');
      else setUser(session.user);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) navigate('/auth');
      else setUser(session.user);
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success('Signed out');
  };

  // Derived
  const filteredContacts = useMemo(
    () => applyFilters(crm.contacts, filters),
    [crm.contacts, filters]
  );

  const selectedContact = useMemo(
    () => crm.contacts.find((c) => c.id === selectedContactId) ?? null,
    [crm.contacts, selectedContactId]
  );

  const activeFilterCount = filters.rules.length + (filters.search ? 1 : 0);

  // Selection helpers
  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const selectAll = useCallback(() => {
    setSelectedIds(filteredContacts.map((c) => c.id));
  }, [filteredContacts]);

  const clearSelection = useCallback(() => {
    setSelectedIds([]);
  }, []);

  // Modal helpers
  const openAddModal = useCallback(() => {
    setEditingContact(null);
    setAddModalOpen(true);
  }, []);

  const openEditModal = useCallback((contact: Contact) => {
    setEditingContact(contact);
    setAddModalOpen(true);
  }, []);

  const closeAddModal = useCallback(() => {
    setAddModalOpen(false);
    setEditingContact(null);
  }, []);

  const openFollowUpModal = useCallback((contactId: string) => {
    setFollowUpModalContactId(contactId);
  }, []);

  const closeFollowUpModal = useCallback(() => {
    setFollowUpModalContactId(null);
  }, []);

  // Follow-up wrapper that triggers refresh
  const createFollowUp = useCallback(
    async (contactId: string, values: FollowUpFormValues): Promise<FollowUp | null> => {
      const result = await followUpsHook.createFollowUp(contactId, values);
      if (result) setFollowUpsRefreshKey((k) => k + 1);
      return result;
    },
    [followUpsHook]
  );

  const completeFollowUp = useCallback(
    async (id: string, contactId: string): Promise<void> => {
      await followUpsHook.completeFollowUp(id, contactId);
      setFollowUpsRefreshKey((k) => k + 1);
    },
    [followUpsHook]
  );

  // Follow-up modal contact name
  const followUpContactName = useMemo(() => {
    if (!followUpModalContactId) return '';
    const c = crm.contacts.find((x) => x.id === followUpModalContactId);
    return c ? `${c.firstName} ${c.lastName}`.trim() : '';
  }, [followUpModalContactId, crm.contacts]);

  if (!user) return null;

  const ctx = {
    contacts: crm.contacts,
    loading: crm.loading,
    filteredContacts,
    selectedContactId,
    selectedContact,
    setSelectedContactId,
    filters,
    setFilters,
    selectedIds,
    toggleSelect,
    selectAll,
    clearSelection,
    addModalOpen,
    editingContact,
    openAddModal,
    openEditModal,
    closeAddModal,
    followUpModalContactId,
    openFollowUpModal,
    closeFollowUpModal,
    createContact: crm.createContact,
    updateContact: crm.updateContact,
    deleteContact: crm.deleteContact,
    bulkDelete: crm.bulkDelete,
    updateStatus: crm.updateStatus,
    bulkUpdateStatus: crm.bulkUpdateStatus,
    logActivity: crm.logActivity,
    createFollowUp,
    completeFollowUp,
    fetchPendingForContact: followUpsHook.fetchPendingForContact,
    followUpsRefreshKey,
    userId: user.id,
  };

  return (
    <CRMContext.Provider value={ctx}>
      <div className="flex h-screen bg-[#0d0200] overflow-hidden font-[--font-display] text-[#f5e6d3]">
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

          {/* ── Header ── */}
          <header className="flex items-center justify-between px-6 py-3 border-b border-[#3d1200] bg-[#0d0200] shrink-0">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="h-8 w-8 rounded-lg bg-orange-500 flex items-center justify-center shadow-[0_0_12px_rgba(249,115,22,0.4)] group-hover:bg-orange-600 transition-colors">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span className="font-bold text-white tracking-wide group-hover:text-orange-200 transition-colors">
                Scriptify
              </span>
            </Link>

            <div className="flex items-center gap-1">
              {[
                { label: 'Scripts', to: '/app' },
                { label: 'CRM', to: '/app/crm' },
                { label: 'Scraper', to: '/app/scraper' },
                { label: 'Speed Dial', to: '/app/speed-dial' },
              ].map(({ label, to }) => (
                <Link
                  key={to}
                  to={to}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-widest uppercase transition-colors ${
                    to === '/app/crm'
                      ? 'text-orange-400 bg-orange-900/20'
                      : 'text-[#a87c6b] hover:text-white hover:bg-white/5'
                  }`}
                >
                  {label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setSettingsOpen(true)}
                className="p-1.5 rounded-md text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                <Settings className="h-4 w-4" />
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-xs text-[#a87c6b] hover:text-white transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </header>

          {/* ── Toolbar ── */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#3d1200] shrink-0 bg-[#0d0200]">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold text-white">Contacts</h1>
              <span className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b]">
                {crm.contacts.length > 0 && `${crm.contacts.length} total`}
              </span>
            </div>

            <button
              onClick={() => setFiltersOpen((o) => !o)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                filtersOpen || activeFilterCount > 0
                  ? 'border-orange-600/60 bg-orange-900/20 text-orange-300'
                  : 'border-[#3d1200] text-[#a87c6b] hover:text-white hover:bg-white/5'
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-orange-600 text-white text-[9px] font-bold">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* ── Filter Panel (collapsible) ── */}
          <AnimatePresence>
            {filtersOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="overflow-hidden shrink-0"
              >
                <FilterPanel />
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Two-panel body ── */}
          <div className="flex-1 overflow-hidden flex">
            <ContactList />

            {/* Detail panel or empty state */}
            <AnimatePresence mode="wait">
              {selectedContact ? (
                <motion.div
                  key={selectedContact.id}
                  initial={{ x: 32, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 32, opacity: 0 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="flex-1 overflow-hidden flex flex-col"
                >
                  <ContactDetail />
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 flex items-center justify-center"
                >
                  <div className="text-center">
                    <div className="w-14 h-14 rounded-full bg-[#1a0800] border border-[#3d1200] flex items-center justify-center mx-auto mb-3">
                      <svg className="h-6 w-6 text-[#a87c6b]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Zm6-10.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm1.294 6.336a6.721 6.721 0 0 1-3.17.789 6.721 6.721 0 0 1-3.168-.789 3.376 3.376 0 0 1 6.338 0Z" />
                      </svg>
                    </div>
                    <p className="text-sm text-[#f5e6d3] font-medium">Select a contact</p>
                    <p className="text-xs text-[#a87c6b] mt-1">Choose from the list to view details</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ── Modals ── */}
        <AddContactModal
          open={addModalOpen}
          editingContact={editingContact}
          onClose={closeAddModal}
        />

        {followUpModalContactId && (
          <FollowUpModal
            open={!!followUpModalContactId}
            contactName={followUpContactName}
            onClose={closeFollowUpModal}
            onSubmit={(values) => createFollowUp(followUpModalContactId, values)}
          />
        )}

        {/* ── Settings popup ── */}
        {settingsOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            onClick={() => setSettingsOpen(false)}
          >
            <div
              className="bg-[#1a0800] border border-[#3d1200] rounded-xl p-6 w-80 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-semibold text-base text-white mb-1">Settings</h2>
              <p className="text-xs text-[#a87c6b] mb-5">Customize your Scriptify experience.</p>

              <p className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-3">
                Color Scheme
              </p>
              <div className="grid grid-cols-3 gap-3">
                {([
                  { id: 'original', label: 'Original', bg: '#0d0200', card: '#1a0800', accent: '#f97316' },
                  { id: 'dark',     label: 'Dark',     bg: '#0d1117', card: '#161b22', accent: '#6366f1' },
                  { id: 'light',    label: 'Light',    bg: '#f6f8fa', card: '#ffffff', accent: '#ea580c' },
                ] as { id: Theme; label: string; bg: string; card: string; accent: string }[]).map(
                  ({ id, label, bg, card, accent }) => (
                    <button
                      key={id}
                      onClick={() => setTheme(id)}
                      className={`flex flex-col items-center gap-2 p-3 rounded-lg border transition-all cursor-pointer ${
                        theme === id
                          ? 'border-orange-500 bg-orange-500/10'
                          : 'border-[#3d1200] hover:border-orange-800/60 hover:bg-white/5'
                      }`}
                    >
                      <div
                        className="w-full h-10 rounded-md overflow-hidden border border-white/10"
                        style={{ backgroundColor: bg }}
                      >
                        <div className="m-1.5 h-3 rounded-sm" style={{ backgroundColor: card }} />
                        <div
                          className="mx-1.5 mt-1 h-1.5 w-2/3 rounded-full"
                          style={{ backgroundColor: accent, opacity: 0.8 }}
                        />
                      </div>
                      <span
                        className={`text-[10px] font-semibold tracking-wide ${
                          theme === id ? 'text-orange-400' : 'text-[#a87c6b]'
                        }`}
                      >
                        {label}
                      </span>
                    </button>
                  )
                )}
              </div>

              <button
                onClick={() => setSettingsOpen(false)}
                className="mt-5 w-full py-2 rounded-md text-xs font-semibold text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </CRMContext.Provider>
  );
}
