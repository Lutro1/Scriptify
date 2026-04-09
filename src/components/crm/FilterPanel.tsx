import { Plus, X } from 'lucide-react';
import { useCRMContext } from '@/context/crmContext';
import type { FilterRule, FilterOperator, ContactStatus } from '@/types/crm';
import { STATUS_CONFIG } from '@/components/crm/StatusBadge';

const FIELD_OPTIONS: { value: FilterRule['field']; label: string }[] = [
  { value: 'status',      label: 'Status' },
  { value: 'tags',        label: 'Tag' },
  { value: 'company',     label: 'Company' },
  { value: 'do_not_call', label: 'Do Not Call' },
];

const OPERATOR_MAP: Record<FilterRule['field'], { value: FilterOperator; label: string }[]> = {
  status:      [{ value: 'is', label: 'is' }, { value: 'is_not', label: 'is not' }],
  tags:        [{ value: 'contains', label: 'includes' }, { value: 'not_contains', label: 'excludes' }],
  company:     [{ value: 'contains', label: 'contains' }, { value: 'not_contains', label: 'does not contain' }],
  do_not_call: [{ value: 'is', label: 'is' }],
};

const STATUS_VALUES = Object.entries(STATUS_CONFIG).map(([value, cfg]) => ({
  value,
  label: cfg.label,
}));

function ValueInput({ rule, onChange }: { rule: FilterRule; onChange: (v: string) => void }) {
  if (rule.field === 'status') {
    return (
      <select
        value={rule.value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 min-w-0 rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] px-2.5 py-1.5 text-xs focus:outline-none focus:border-orange-700/50 transition-colors cursor-pointer appearance-none"
      >
        {STATUS_VALUES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    );
  }

  if (rule.field === 'do_not_call') {
    return (
      <select
        value={rule.value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 min-w-0 rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] px-2.5 py-1.5 text-xs focus:outline-none focus:border-orange-700/50 transition-colors cursor-pointer appearance-none"
      >
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
    );
  }

  return (
    <input
      type="text"
      value={rule.value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={rule.field === 'tags' ? 'tag name' : 'value'}
      className="flex-1 min-w-0 rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] placeholder:text-[#a87c6b]/40 px-2.5 py-1.5 text-xs focus:outline-none focus:border-orange-700/50 transition-colors"
    />
  );
}

export function FilterPanel() {
  const { filters, setFilters } = useCRMContext();

  const addRule = () => {
    const newRule: FilterRule = {
      id: Date.now().toString(),
      field: 'status',
      operator: 'is',
      value: 'new_lead',
    };
    setFilters({ ...filters, rules: [...filters.rules, newRule] });
  };

  const removeRule = (id: string) => {
    setFilters({ ...filters, rules: filters.rules.filter((r) => r.id !== id) });
  };

  const updateRule = (id: string, patch: Partial<FilterRule>) => {
    setFilters({
      ...filters,
      rules: filters.rules.map((r) => {
        if (r.id !== id) return r;
        const updated = { ...r, ...patch };
        // Reset value when field changes
        if (patch.field && patch.field !== r.field) {
          const operators = OPERATOR_MAP[patch.field];
          updated.operator = operators[0].value;
          updated.value = patch.field === 'status' ? 'new_lead' : patch.field === 'do_not_call' ? 'true' : '';
        }
        return updated;
      }),
    });
  };

  const clearAll = () => {
    setFilters({ ...filters, rules: [] });
  };

  return (
    <div className="px-4 py-3 border-b border-[#3d1200] bg-[#080100]/60">
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b]">
          Filters
        </span>
        {filters.rules.length > 0 && (
          <button
            onClick={clearAll}
            className="text-[10px] text-orange-400 hover:text-orange-300 transition-colors cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2">
        {filters.rules.map((rule) => (
          <div key={rule.id} className="flex items-center gap-2">
            {/* Field */}
            <select
              value={rule.field}
              onChange={(e) => updateRule(rule.id, { field: e.target.value as FilterRule['field'] })}
              className="rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] px-2.5 py-1.5 text-xs focus:outline-none focus:border-orange-700/50 transition-colors cursor-pointer appearance-none"
            >
              {FIELD_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>

            {/* Operator */}
            <select
              value={rule.operator}
              onChange={(e) => updateRule(rule.id, { operator: e.target.value as FilterOperator })}
              className="rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] px-2.5 py-1.5 text-xs focus:outline-none focus:border-orange-700/50 transition-colors cursor-pointer appearance-none"
            >
              {OPERATOR_MAP[rule.field].map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>

            {/* Value */}
            <ValueInput rule={rule} onChange={(v) => updateRule(rule.id, { value: v })} />

            {/* Remove */}
            <button
              onClick={() => removeRule(rule.id)}
              className="p-1 rounded text-[#a87c6b] hover:text-[#ef4444] hover:bg-white/5 transition-colors cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        <button
          onClick={addRule}
          className="flex items-center gap-1.5 text-xs text-[#a87c6b] hover:text-orange-400 transition-colors cursor-pointer w-fit py-0.5"
        >
          <Plus className="h-3.5 w-3.5" />
          Add filter
        </button>
      </div>

      {/* Sort row */}
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#3d1200]/60">
        <span className="text-[10px] font-bold tracking-widest uppercase text-[#a87c6b] shrink-0">
          Sort
        </span>
        <select
          value={filters.sortBy}
          onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as typeof filters.sortBy })}
          className="rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] px-2.5 py-1.5 text-xs focus:outline-none focus:border-orange-700/50 transition-colors cursor-pointer appearance-none"
        >
          <option value="created_at">Date Added</option>
          <option value="last_name">Last Name</option>
          <option value="status">Status</option>
        </select>
        <select
          value={filters.sortDir}
          onChange={(e) => setFilters({ ...filters, sortDir: e.target.value as 'asc' | 'desc' })}
          className="rounded-lg border border-[#3d1200] bg-[#1a0800]/60 text-[#f5e6d3] px-2.5 py-1.5 text-xs focus:outline-none focus:border-orange-700/50 transition-colors cursor-pointer appearance-none"
        >
          <option value="desc">Newest first</option>
          <option value="asc">Oldest first</option>
        </select>
      </div>
    </div>
  );
}
