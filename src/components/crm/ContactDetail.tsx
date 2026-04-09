import { useState, useEffect, useCallback } from 'react';
import { Phone, FileText, Calendar, Pencil, Trash2, ExternalLink, Check, X, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCRMContext } from '@/context/crmContext';
import { ActivityLog } from '@/components/crm/ActivityLog';
import { StatusBadge, STATUS_CONFIG } from '@/components/crm/StatusBadge';
import type { FollowUp, ContactStatus } from '@/types/crm';

const AVATAR_COLORS = ['#1d4ed8', '#7c3aed', '#db2777', '#dc2626', '#d97706', '#059669', '#0891b2'];
function avatarColor(name: string) {
  return AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
}

function formatDue(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = d.getTime() - now.getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days < 0) return `Overdue ${Math.abs(days)}d`;
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days < 7) return `In ${days}d`;
  return d.toLocaleDateString('en-AU', { month: 'short', day: 'numeric' });
}

export function ContactDetail() {
  const {
    selectedContact,
    updateStatus,
    logActivity,
    deleteContact,
    openEditModal,
    openFollowUpModal,
    setSelectedContactId,
    fetchPendingForContact,
    completeFollowUp,
    followUpsRefreshKey,
  } = useCRMContext();
  const navigate = useNavigate();

  const [pendingFollowUps, setPendingFollowUps] = useState<FollowUp[]>([]);
  const [logCallOpen, setLogCallOpen] = useState(false);
  const [callNote, setCallNote] = useState('');
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [savingCall, setSavingCall] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  const contact = selectedContact;

  const loadFollowUps = useCallback(async () => {
    if (!contact) return;
    const data = await fetchPendingForContact(contact.id);
    setPendingFollowUps(data);
  }, [contact?.id, fetchPendingForContact, followUpsRefreshKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadFollowUps();
  }, [loadFollowUps]);

  if (!contact) return null;

  const fullName = `${contact.firstName} ${contact.lastName}`.trim();
  const initials = `${contact.firstName[0] ?? ''}${contact.lastName[0] ?? ''}`.toUpperCase();
  const color = avatarColor(contact.firstName);

  const handleLogCall = async () => {
    setSavingCall(true);
    await logActivity(contact.id, 'call', callNote.trim() || 'Call logged');
    setSavingCall(false);
    setLogCallOpen(false);
    setCallNote('');
  };

  const handleSaveNote = async () => {
    if (!noteText.trim()) return;
    setSavingNote(true);
    await logActivity(contact.id, 'note', noteText.trim());
    setSavingNote(false);
    setNoteOpen(false);
    setNoteText('');
  };

  const handleDelete = async () => {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    await deleteContact(contact.id);
    setSelectedContactId(null);
  };

  const handleStatusChange = async (status: ContactStatus) => {
    setStatusOpen(false);
    await updateStatus(contact.id, status);
  };

  const handleCompleteFollowUp = async (fu: FollowUp) => {
    await completeFollowUp(fu.id, contact.id);
    setPendingFollowUps((prev) => prev.filter((f) => f.id !== fu.id));
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* Contact header */}
      <div className="px-5 pt-5 pb-4 border-b border-[#3d1200] shrink-0">
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
            style={{ backgroundColor: color + '30', border: `1.5px solid ${color}50`, color }}
          >
            {initials || '?'}
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-base font-semibold text-white leading-tight truncate">{fullName}</h2>
            {contact.company && (
              <p className="text-xs text-[#a87c6b] mt-0.5 truncate">{contact.company}</p>
            )}

            {/* Status badge + dropdown */}
            <div className="relative mt-2 inline-block">
              <button
                onClick={() => setStatusOpen((o) => !o)}
                className="flex items-center gap-1 cursor-pointer group"
              >
                <StatusBadge status={contact.status} size="sm" />
                <ChevronDown className="h-3 w-3 text-[#a87c6b] group-hover:text-[#f5e6d3] transition-colors" />
              </button>

              {statusOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setStatusOpen(false)} />
                  <div className="absolute top-full left-0 mt-1 z-20 bg-[#1a0800] border border-[#3d1200] rounded-lg shadow-xl py-1 min-w-[160px]">
                    {(Object.keys(STATUS_CONFIG) as ContactStatus[]).map((s) => (
                      <button
                        key={s}
                        onClick={() => handleStatusChange(s)}
                        className={`w-full text-left px-3 py-1.5 text-xs transition-colors cursor-pointer hover:bg-white/5 ${
                          contact.status === s ? 'text-orange-400' : 'text-[#f5e6d3]'
                        }`}
                      >
                        {STATUS_CONFIG[s].label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Edit / Delete */}
          <div className="flex items-center gap-1 shrink-0">
            {contact.linkedScriptId && (
              <button
                onClick={() => navigate('/app')}
                title="Open linked script"
                className="p-1.5 rounded-md text-[#a87c6b] hover:text-orange-400 hover:bg-white/5 transition-colors cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              onClick={() => openEditModal(contact)}
              className="p-1.5 rounded-md text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={handleDelete}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                confirmDelete
                  ? 'text-red-400 bg-red-500/10 hover:bg-red-500/20'
                  : 'text-[#a87c6b] hover:text-red-400 hover:bg-white/5'
              }`}
              title={confirmDelete ? 'Click again to confirm delete' : 'Delete contact'}
              onBlur={() => setTimeout(() => setConfirmDelete(false), 200)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Tags */}
        {contact.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {contact.tags.map((tag) => (
              <span key={tag} className="text-[10px] bg-orange-900/20 border border-orange-800/30 rounded-full px-2 py-0.5 text-orange-300/80">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Contact info pills */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2.5">
          {contact.phone && (
            <a href={`tel:${contact.phone}`} className="text-[11px] text-[#a87c6b] hover:text-orange-400 transition-colors">
              {contact.phone}
            </a>
          )}
          {contact.email && (
            <a href={`mailto:${contact.email}`} className="text-[11px] text-[#a87c6b] hover:text-orange-400 transition-colors truncate max-w-[200px]">
              {contact.email}
            </a>
          )}
          {contact.address && (
            <span className="text-[11px] text-[#a87c6b] truncate max-w-full">{contact.address}</span>
          )}
        </div>

        {/* Opt-out badges */}
        {(contact.doNotCall || contact.doNotSms || contact.doNotEmail) && (
          <div className="flex flex-wrap gap-1 mt-2">
            {contact.doNotCall  && <span className="text-[10px] bg-red-900/20 border border-red-800/30 text-red-400 rounded-full px-2 py-0.5">No Call</span>}
            {contact.doNotSms   && <span className="text-[10px] bg-red-900/20 border border-red-800/30 text-red-400 rounded-full px-2 py-0.5">No SMS</span>}
            {contact.doNotEmail && <span className="text-[10px] bg-red-900/20 border border-red-800/30 text-red-400 rounded-full px-2 py-0.5">No Email</span>}
          </div>
        )}
      </div>

      {/* Action bar */}
      <div className="flex items-center gap-1 px-4 py-2.5 border-b border-[#3d1200] shrink-0 bg-[#080100]/40">
        <button
          onClick={() => { setLogCallOpen(!logCallOpen); setNoteOpen(false); }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
            logCallOpen
              ? 'bg-green-900/30 border border-green-800/40 text-green-300'
              : 'border border-[#3d1200] text-[#a87c6b] hover:text-[#f5e6d3] hover:bg-white/5'
          }`}
        >
          <Phone className="h-3 w-3" />
          Log Call
        </button>
        <button
          onClick={() => { setNoteOpen(!noteOpen); setLogCallOpen(false); }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
            noteOpen
              ? 'bg-blue-900/30 border border-blue-800/40 text-blue-300'
              : 'border border-[#3d1200] text-[#a87c6b] hover:text-[#f5e6d3] hover:bg-white/5'
          }`}
        >
          <FileText className="h-3 w-3" />
          Add Note
        </button>
        <button
          onClick={() => openFollowUpModal(contact.id)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#3d1200] text-xs font-medium text-[#a87c6b] hover:text-[#f5e6d3] hover:bg-white/5 transition-colors cursor-pointer"
        >
          <Calendar className="h-3 w-3" />
          Follow Up
        </button>
      </div>

      {/* Inline Log Call */}
      {logCallOpen && (
        <div className="px-4 py-3 border-b border-[#3d1200] bg-[#080100]/30 shrink-0">
          <textarea
            value={callNote}
            onChange={(e) => setCallNote(e.target.value)}
            placeholder="Optional call note…"
            rows={2}
            className="w-full resize-none rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] placeholder:text-[#a87c6b]/40 px-3 py-2 text-xs leading-relaxed focus:outline-none focus:border-green-700/50 transition-colors"
          />
          <div className="flex items-center gap-2 mt-2">
            <button
              onClick={handleLogCall}
              disabled={savingCall}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-900/30 border border-green-800/40 text-green-300 text-xs font-medium hover:bg-green-800/30 transition-colors cursor-pointer disabled:opacity-40"
            >
              <Check className="h-3 w-3" />
              {savingCall ? 'Saving…' : 'Log Call'}
            </button>
            <button
              onClick={() => { setLogCallOpen(false); setCallNote(''); }}
              className="px-3 py-1.5 rounded-lg text-xs text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Inline Add Note */}
      {noteOpen && (
        <div className="px-4 py-3 border-b border-[#3d1200] bg-[#080100]/30 shrink-0">
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Write a note…"
            rows={3}
            autoFocus
            className="w-full resize-none rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] placeholder:text-[#a87c6b]/40 px-3 py-2 text-xs leading-relaxed focus:outline-none focus:border-blue-700/50 transition-colors"
          />
          <div className="flex items-center gap-2 mt-2">
            <button
              onClick={handleSaveNote}
              disabled={savingNote || !noteText.trim()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-900/30 border border-blue-800/40 text-blue-300 text-xs font-medium hover:bg-blue-800/30 transition-colors cursor-pointer disabled:opacity-40"
            >
              <Check className="h-3 w-3" />
              {savingNote ? 'Saving…' : 'Save Note'}
            </button>
            <button
              onClick={() => { setNoteOpen(false); setNoteText(''); }}
              className="px-3 py-1.5 rounded-lg text-xs text-[#a87c6b] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">

        {/* Pending follow-ups */}
        {pendingFollowUps.length > 0 && (
          <div className="px-4 py-3 border-b border-[#3d1200]">
            <p className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-2">
              Pending Follow-Ups ({pendingFollowUps.length})
            </p>
            <div className="flex flex-col gap-1.5">
              {pendingFollowUps.map((fu) => {
                const overdue = new Date(fu.dueAt) < new Date();
                return (
                  <div
                    key={fu.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border ${
                      overdue ? 'border-red-800/40 bg-red-900/10' : 'border-[#3d1200] bg-[#1a0800]/40'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-medium ${overdue ? 'text-red-400' : 'text-[#f5e6d3]'}`}>
                        {formatDue(fu.dueAt)}
                      </p>
                      {fu.note && (
                        <p className="text-[11px] text-[#a87c6b] mt-0.5 leading-relaxed">{fu.note}</p>
                      )}
                    </div>
                    <button
                      onClick={() => handleCompleteFollowUp(fu)}
                      title="Mark as done"
                      className="p-1 rounded-md text-[#a87c6b] hover:text-green-400 hover:bg-green-900/20 transition-colors cursor-pointer shrink-0"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Notes preview */}
        {contact.notes && (
          <div className="px-4 py-3 border-b border-[#3d1200]">
            <p className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] mb-1.5">Notes</p>
            <p className="text-xs text-[#a87c6b] leading-relaxed whitespace-pre-wrap">{contact.notes}</p>
          </div>
        )}

        {/* Activity log */}
        <div>
          <div className="flex items-center justify-between px-4 pt-3 pb-1.5">
            <p className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b]">Activity</p>
          </div>
          <ActivityLog contactId={contact.id} />
        </div>
      </div>
    </div>
  );
}
