export type ContactStatus =
  | 'new_lead'
  | 'called'
  | 'follow_up'
  | 'converted'
  | 'not_interested'
  | 'do_not_call';

export type ActivityType =
  | 'call'
  | 'note'
  | 'follow_up_created'
  | 'follow_up_completed'
  | 'status_change';

export interface Contact {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  email: string | null;
  company: string | null;
  address: string | null;
  notes: string | null;
  status: ContactStatus;
  linkedScriptId: string | null;
  doNotCall: boolean;
  doNotSms: boolean;
  doNotEmail: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ContactActivity {
  id: string;
  userId: string;
  contactId: string;
  type: ActivityType;
  content: string | null;
  createdAt: string;
}

export interface FollowUp {
  id: string;
  userId: string;
  contactId: string;
  dueAt: string;
  note: string | null;
  completed: boolean;
  createdAt: string;
}

export interface ContactFormValues {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  company: string;
  address: string;
  notes: string;
  status: ContactStatus;
  tags: string[];
  doNotCall: boolean;
  doNotSms: boolean;
  doNotEmail: boolean;
  linkedScriptId: string | null;
}

export type FollowUpQuickOption =
  | 'asap'
  | 'today'
  | 'tomorrow'
  | 'in_a_week'
  | 'in_a_month'
  | 'custom';

export interface FollowUpFormValues {
  quickOption: FollowUpQuickOption;
  customDate: string;
  note: string;
}

export type FilterOperator = 'is' | 'is_not' | 'contains' | 'not_contains';

export interface FilterRule {
  id: string;
  field: 'status' | 'tags' | 'company' | 'do_not_call';
  operator: FilterOperator;
  value: string;
}

export interface CRMFilters {
  search: string;
  rules: FilterRule[];
  sortBy: 'created_at' | 'last_name' | 'status';
  sortDir: 'asc' | 'desc';
}
