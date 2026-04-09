import { useState } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { MoreHorizontal, Calendar, Pencil, Trash2, Users } from 'lucide-react';
import { useCRMContext } from '@/context/crmContext';
import { StatusBadge, STATUS_CONFIG } from '@/components/crm/StatusBadge';
import type { Contact, ContactStatus } from '@/types/crm';

const AVATAR_COLORS = ['#1d4ed8', '#7c3aed', '#db2777', '#dc2626', '#d97706', '#059669', '#0891b2'];
function avatarColor(name: string) {
  return AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
}

function ContactRow({ contact }: { contact: Contact }) {
  const {
    selectedContactId,
    setSelectedContactId,
    selectedIds,
    toggleSelect,
    updateStatus,
    openEditModal,
    openFollowUpModal,
    deleteContact,
  } = useCRMContext();

  const [confirmDelete, setConfirmDelete] = useState(false);
  const isSelected = selectedContactId === contact.id;
  const isBulkSelected = selectedIds.includes(contact.id);
  const inBulkMode = selectedIds.length > 0;
  const fullName = `${contact.firstName} ${contact.lastName}`.trim();
  const initials = `${contact.firstName[0] ?? ''}${contact.lastName[0] ?? ''}`.toUpperCase();
  const color = avatarColor(contact.firstName);

  const handleDelete = async () => {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    await deleteContact(contact.id);
    if (selectedContactId === contact.id) setSelectedContactId(null);
  };

  return (
    <div
      onClick={() => setSelectedContactId(contact.id)}
      className={`group relative flex items-center gap-3 px-3 py-3 cursor-pointer transition-colors border-b border-[#3d1200]/60 ${
        isSelected
          ? 'bg-orange-900/15 border-l-2 border-l-orange-600'
          : 'hover:bg-white/[0.03] border-l-2 border-l-transparent'
      }`}
    >
      {/* Checkbox */}
      <div
        className={`shrink-0 transition-opacity ${inBulkMode ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
        onClick={(e) => { e.stopPropagation(); toggleSelect(contact.id); }}
      >
        <div
          className={`w-4 h-4 rounded border flex items-center justify-center cursor-pointer transition-all ${
            isBulkSelected
              ? 'bg-orange-600 border-orange-600'
              : 'border-[#3d1200] hover:border-orange-600/60'
          }`}
        >
          {isBulkSelected && (
            <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </div>
      </div>

      {/* Avatar */}
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
        style={{ backgroundColor: color + '25', color }}
      >
        {initials || '?'}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-medium truncate ${isSelected ? 'text-white' : 'text-[#f5e6d3]'}`}>
            {fullName}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          {contact.company && (
            <span className="text-[11px] text-[#a87c6b] truncate">{contact.company}</span>
          )}
          {contact.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="text-[10px] bg-orange-900/20 border border-orange-800/25 rounded-full px-1.5 py-0.5 text-orange-300/70 hidden sm:inline">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Status */}
      <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="cursor-pointer hover:opacity-80 transition-opacity">
              <StatusBadge status={contact.status} size="sm" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="z-50 bg-[#1a0800] border border-[#3d1200] rounded-lg shadow-xl py-1 min-w-[160px]"
              sideOffset={4}
            >
              {(Object.keys(STATUS_CONFIG) as ContactStatus[]).map((s) => (
                <DropdownMenu.Item
                  key={s}
                  onSelect={() => updateStatus(contact.id, s)}
                  className={`px-3 py-1.5 text-xs cursor-pointer outline-none transition-colors hover:bg-white/5 ${
                    contact.status === s ? 'text-orange-400' : 'text-[#f5e6d3]'
                  }`}
                >
                  {STATUS_CONFIG[s].label}
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>

      {/* Context menu */}
      <div
        className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={(e) => e.stopPropagation()}
      >
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="p-1 rounded-md text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer">
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="z-50 bg-[#1a0800] border border-[#3d1200] rounded-lg shadow-xl py-1 min-w-[180px]"
              sideOffset={4}
              align="end"
            >
              <DropdownMenu.Item
                onSelect={() => openEditModal(contact)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs text-[#f5e6d3] cursor-pointer outline-none hover:bg-white/5 transition-colors"
              >
                <Pencil className="h-3.5 w-3.5 text-[#a87c6b]" />
                Edit Contact
              </DropdownMenu.Item>
              <DropdownMenu.Item
                onSelect={() => openFollowUpModal(contact.id)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs text-[#f5e6d3] cursor-pointer outline-none hover:bg-white/5 transition-colors"
              >
                <Calendar className="h-3.5 w-3.5 text-[#a87c6b]" />
                Schedule Follow-Up
              </DropdownMenu.Item>
              <DropdownMenu.Separator className="my-1 border-t border-[#3d1200]" />
              <DropdownMenu.Item
                onSelect={handleDelete}
                className={`flex items-center gap-2.5 px-3 py-2 text-xs cursor-pointer outline-none transition-colors ${
                  confirmDelete
                    ? 'text-red-400 bg-red-900/10 hover:bg-red-900/20'
                    : 'text-[#a87c6b] hover:text-red-400 hover:bg-white/5'
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                {confirmDelete ? 'Confirm Delete' : 'Delete'}
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </div>
  );
}

export function ContactList() {
  const {
    filteredContacts,
    loading,
    selectedIds,
    clearSelection,
    selectAll,
    bulkUpdateStatus,
    bulkDelete,
    filters,
    setFilters,
    openAddModal,
  } = useCRMContext();

  const [bulkStatusOpen, setBulkStatusOpen] = useState(false);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  const handleBulkDelete = async () => {
    if (!confirmBulkDelete) { setConfirmBulkDelete(true); return; }
    await bulkDelete(selectedIds);
    clearSelection();
    setConfirmBulkDelete(false);
  };

  return (
    <div className="w-80 shrink-0 border-r border-[#3d1200] flex flex-col overflow-hidden">

      {/* Search + Add */}
      <div className="px-3 py-2.5 border-b border-[#3d1200] shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#a87c6b] pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search contacts…"
              className="w-full pl-8 pr-3 py-2 rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] placeholder:text-[#a87c6b]/50 text-xs focus:outline-none focus:border-orange-700/50 transition-colors"
            />
          </div>
          <button
            onClick={openAddModal}
            className="p-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white transition-colors cursor-pointer shrink-0"
            title="Add Contact"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>

      {/* Count bar */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#3d1200]/60 shrink-0">
        <span className="text-[10px] text-[#a87c6b]">
          {filteredContacts.length} contact{filteredContacts.length !== 1 ? 's' : ''}
        </span>
        {filteredContacts.length > 0 && (
          <button
            onClick={selectAll}
            className="text-[10px] text-[#a87c6b] hover:text-orange-400 transition-colors cursor-pointer"
          >
            Select all
          </button>
        )}
      </div>

      {/* Bulk action bar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center gap-2 px-3 py-2 border-b border-orange-800/40 bg-orange-900/10 shrink-0">
          <span className="text-xs text-orange-300 font-medium flex-1">
            {selectedIds.length} selected
          </span>

          {/* Bulk status change */}
          <DropdownMenu.Root open={bulkStatusOpen} onOpenChange={setBulkStatusOpen}>
            <DropdownMenu.Trigger asChild>
              <button className="text-[10px] px-2 py-1 rounded border border-[#3d1200] text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer flex items-center gap-1">
                Status
                <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                className="z-50 bg-[#1a0800] border border-[#3d1200] rounded-lg shadow-xl py-1 min-w-[160px]"
                sideOffset={4}
              >
                {(Object.keys(STATUS_CONFIG) as ContactStatus[]).map((s) => (
                  <DropdownMenu.Item
                    key={s}
                    onSelect={() => { bulkUpdateStatus(selectedIds, s); clearSelection(); }}
                    className="px-3 py-1.5 text-xs text-[#f5e6d3] cursor-pointer outline-none hover:bg-white/5 transition-colors"
                  >
                    {STATUS_CONFIG[s].label}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>

          <button
            onClick={handleBulkDelete}
            onBlur={() => setTimeout(() => setConfirmBulkDelete(false), 300)}
            className={`text-[10px] px-2 py-1 rounded border transition-colors cursor-pointer ${
              confirmBulkDelete
                ? 'border-red-600 bg-red-900/20 text-red-400'
                : 'border-[#3d1200] text-[#a87c6b] hover:text-red-400 hover:border-red-800/60 hover:bg-white/5'
            }`}
          >
            {confirmBulkDelete ? 'Confirm' : 'Delete'}
          </button>

          <button
            onClick={() => { clearSelection(); setConfirmBulkDelete(false); }}
            className="text-[10px] text-[#a87c6b] hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex flex-col gap-px">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-3 border-b border-[#3d1200]/60">
                <div className="w-8 h-8 rounded-full bg-[#1a0800] animate-pulse shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 bg-[#1a0800] rounded animate-pulse w-3/4" />
                  <div className="h-2.5 bg-[#1a0800] rounded animate-pulse w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredContacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 py-16 px-4 text-center">
            <div className="w-12 h-12 rounded-full bg-[#1a0800] flex items-center justify-center">
              <Users className="h-5 w-5 text-[#a87c6b]" />
            </div>
            <div>
              <p className="text-sm text-[#f5e6d3] font-medium">
                {filters.search || filters.rules.length > 0 ? 'No contacts match' : 'No contacts yet'}
              </p>
              <p className="text-xs text-[#a87c6b] mt-1">
                {filters.search || filters.rules.length > 0
                  ? 'Try adjusting your search or filters'
                  : 'Add your first contact to get started'}
              </p>
            </div>
            {!filters.search && filters.rules.length === 0 && (
              <button
                onClick={openAddModal}
                className="mt-1 px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors cursor-pointer"
              >
                + Add Contact
              </button>
            )}
          </div>
        ) : (
          filteredContacts.map((contact) => (
            <ContactRow key={contact.id} contact={contact} />
          ))
        )}
      </div>
    </div>
  );
}
