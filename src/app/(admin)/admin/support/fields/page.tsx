'use client';

import * as React from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { Plus, Edit, Trash2, Search, CheckCircle2, GripVertical } from 'lucide-react';

interface CustomField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'checkbox' | 'date' | 'number' | 'email' | 'url';
  required: boolean;
  options?: string[];
  department?: string;
  sortOrder: number;
}

const INITIAL_FIELDS: CustomField[] = [
  { id: 'cf_1', label: 'Server IP Address', type: 'text', required: true, department: 'Technical', sortOrder: 1 },
  { id: 'cf_2', label: 'Error Logs', type: 'textarea', required: false, department: 'Technical', sortOrder: 2 },
  { id: 'cf_3', label: 'Invoice Number', type: 'text', required: true, department: 'Billing', sortOrder: 1 },
  { id: 'cf_4', label: 'Refund Reason', type: 'select', required: true, options: ['Duplicate charge', 'Service not delivered', 'Wrong amount', 'Other'], department: 'Billing', sortOrder: 2 },
  { id: 'cf_5', label: 'Domain Name', type: 'text', required: true, department: 'SEO', sortOrder: 1 },
  { id: 'cf_6', label: 'Target Keywords', type: 'textarea', required: false, department: 'SEO', sortOrder: 2 },
  { id: 'cf_7', label: 'SMM Service URL', type: 'url', required: true, department: 'SMM Panel', sortOrder: 1 },
  { id: 'cf_8', label: 'Quantity', type: 'number', required: true, department: 'SMM Panel', sortOrder: 2 },
  { id: 'cf_9', label: 'Preferred Contact Time', type: 'date', required: false, department: 'General', sortOrder: 1 },
  { id: 'cf_10', label: 'Attach Screenshot', type: 'checkbox', required: false, department: 'General', sortOrder: 2 },
];

const FIELD_TYPES = ['text', 'textarea', 'select', 'checkbox', 'date', 'number', 'email', 'url'];
const DEPARTMENTS = ['Technical', 'Billing', 'SEO', 'SMM Panel', 'General', 'Sales', 'Abuse & Security'];

export default function AdminCustomFieldsPage() {
  const [fields, setFields] = React.useState<CustomField[]>(INITIAL_FIELDS);
  const [search, setSearch] = React.useState('');
  const [departmentFilter, setDepartmentFilter] = React.useState('ALL');
  const [selected, setSelected] = React.useState<CustomField | null>(null);
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);

  const [newLabel, setNewLabel] = React.useState('');
  const [newType, setNewType] = React.useState<'text' | 'textarea' | 'select' | 'checkbox' | 'date' | 'number' | 'email' | 'url'>('text');
  const [newRequired, setNewRequired] = React.useState(false);
  const [newDepartment, setNewDepartment] = React.useState('General');
  const [newOptions, setNewOptions] = React.useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = React.useMemo(() => {
    return fields.filter((f) => {
      const q = search.toLowerCase();
      const matchesQ = !q || f.label.toLowerCase().includes(q);
      const matchesDept = departmentFilter === 'ALL' || f.department === departmentFilter;
      return matchesQ && matchesDept;
    });
  }, [fields, search, departmentFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    const options = newType === 'select' ? newOptions.split(',').map(o => o.trim()).filter(Boolean) : undefined;
    const created: CustomField = {
      id: `cf_${Date.now()}`,
      label: newLabel.trim(),
      type: newType,
      required: newRequired,
      options,
      department: newDepartment,
      sortOrder: fields.filter(f => f.department === newDepartment).length + 1,
    };
    setFields((prev) => [...prev, created]);
    setIsAddOpen(false);
    setNewLabel('');
    setNewType('text');
    setNewRequired(false);
    setNewDepartment('General');
    setNewOptions('');
    notify(`Created custom field "${created.label}"`);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !newLabel.trim()) return;
    const options = newType === 'select' ? newOptions.split(',').map(o => o.trim()).filter(Boolean) : undefined;
    setFields((prev) =>
      prev.map((f) =>
        f.id === selected.id
          ? { ...f, label: newLabel.trim(), type: newType, required: newRequired, options, department: newDepartment }
          : f
      )
    );
    setSelected(null);
    setNewLabel('');
    setNewType('text');
    setNewRequired(false);
    setNewDepartment('General');
    setNewOptions('');
    notify(`Updated custom field`);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this custom field? This cannot be undone.')) return;
    setFields((prev) => prev.filter((f) => f.id !== id));
    notify('Custom field deleted');
  };

  const handleReorder = (fromIndex: number, toIndex: number) => {
    const newFields = [...fields];
    const [removed] = newFields.splice(fromIndex, 1);
    newFields.splice(toIndex, 0, removed);
    // Update sort orders within departments
    const deptCounts: Record<string, number> = {};
    const updated = newFields.map(f => {
      deptCounts[f.department || 'General'] = (deptCounts[f.department || 'General'] || 0) + 1;
      return { ...f, sortOrder: deptCounts[f.department || 'General'] };
    });
    setFields(updated);
    notify('Field order updated');
  };

  const columns: Column<CustomField>[] = [
    {
      key: 'drag',
      header: '',
      cellClassName: 'w-8 text-center',
      render: () => <GripVertical className="w-4 h-4 mx-auto text-[var(--muted-foreground)] cursor-grab" />,
    },
    {
      key: 'label',
      header: 'Field Label',
      render: (f) => (
        <div>
          <div className="font-medium text-[var(--foreground)]">{f.label}</div>
          <div className="text-[11px] text-[var(--muted-foreground)]">{f.type} {f.required ? '· Required' : ''}</div>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (f) => <Badge tone="primary" variant="sm">{f.type}</Badge>,
    },
    {
      key: 'department',
      header: 'Department',
      render: (f) => <span className="text-sm text-[var(--foreground)]">{f.department || 'General'}</span>,
    },
    {
      key: 'options',
      header: 'Options',
      render: (f) => <span className="text-[12px] text-[var(--muted-foreground)] max-w-xs truncate">{f.options?.join(', ') || '—'}</span>,
    },
    {
      key: 'required',
      header: 'Required',
      render: (f) => (
        <div className="flex items-center justify-center">
          <input type="checkbox" checked={f.required} disabled className="h-4 w-4 accent-[var(--primary)]" />
        </div>
      ),
    },
    {
      key: 'sortOrder',
      header: 'Order',
      render: (f) => <span className="font-mono text-[var(--foreground)]">{f.sortOrder}</span>,
    },
    {
      key: 'actions',
      header: '',
      cellClassName: 'text-right',
      render: (f) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Button size="xs" variant="ghost" onClick={() => { setNewLabel(f.label); setNewType(f.type); setNewRequired(f.required); setNewDepartment(f.department || 'General'); setNewOptions(f.options?.join(', ') || ''); setSelected(f); setIsAddOpen(true); }} title="Edit">
            <Edit className="w-3 h-3" />
          </Button>
          <Button size="xs" variant="ghost" className="text-[var(--destructive)]" onClick={() => handleDelete(f.id)} title="Delete">
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Custom Ticket Fields"
        subtitle="Define custom fields that appear on tickets for specific departments. Drag to reorder within departments."
        actions={
          <Button size="sm" onClick={() => { setSelected(null); setNewLabel(''); setNewType('text'); setNewRequired(false); setNewDepartment('General'); setNewOptions(''); setIsAddOpen(true); }}>
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            New Custom Field
          </Button>
        }
      />

      {toast && (
        <div className="cpki-card-insight px-4 py-2.5 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <Card className="p-4 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <div className="relative w-72">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
              <Input
                placeholder="Search fields..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)} className="w-40">
              <option value="ALL">All Departments</option>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </Select>
          </div>
        </div>

        <DataTable columns={columns} data={filtered} rowKey={(f) => f.id} emptyMessage="No custom fields found." />
      </Card>

      <Modal isOpen={isAddOpen} onClose={() => { setIsAddOpen(false); setSelected(null); setNewLabel(''); setNewType('text'); setNewRequired(false); setNewDepartment('General'); setNewOptions(''); }} title={selected ? 'Edit Custom Field' : 'New Custom Field'} maxWidth="600px">
        <form onSubmit={selected ? handleUpdate : handleCreate} className="space-y-4 p-2">
          <Input label="Field Label" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} required placeholder="e.g., Server IP Address" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Select label="Field Type" value={newType} onChange={(e) => setNewType(e.target.value as any)} required>
              {FIELD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
            <Select label="Department" value={newDepartment} onChange={(e) => setNewDepartment(e.target.value)} required>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </Select>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={newRequired} onChange={(e) => setNewRequired(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
              <span className="text-sm text-[var(--foreground)]">Required</span>
            </label>
          </div>
          {newType === 'select' && (
            <Input
              label="Select Options (comma-separated)"
              value={newOptions}
              onChange={(e) => setNewOptions(e.target.value)}
              placeholder="Option 1, Option 2, Option 3"
            />
          )}
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border)]">
            <Button variant="outline" size="sm" onClick={() => { setIsAddOpen(false); setSelected(null); setNewLabel(''); setNewType('text'); setNewRequired(false); setNewDepartment('General'); setNewOptions(''); }}>Cancel</Button>
            <Button type="submit" size="sm">{selected ? 'Update Field' : 'Create Field'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// Need to import Badge
import { Badge } from '@/components/ui/Badge';