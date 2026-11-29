'use client';

import * as React from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { Plus, Edit, Trash2, Search, CheckCircle2, GripVertical, ArrowUp, ArrowDown } from 'lucide-react';

interface TicketStatus {
  id: string;
  name: string;
  color: string;
  isDefault: boolean;
  isResolved: boolean;
  sortOrder: number;
}

const INITIAL_STATUSES: TicketStatus[] = [
  { id: 'ts_1', name: 'Open', color: '#ef4444', isDefault: true, isResolved: false, sortOrder: 1 },
  { id: 'ts_2', name: 'Awaiting Reply', color: '#f59e0b', isDefault: false, isResolved: false, sortOrder: 2 },
  { id: 'ts_3', name: 'In Progress', color: '#3b82f6', isDefault: false, isResolved: false, sortOrder: 3 },
  { id: 'ts_4', name: 'Resolved', color: '#22c55e', isDefault: false, isResolved: true, sortOrder: 4 },
  { id: 'ts_5', name: 'Closed', color: '#6b7280', isDefault: false, isResolved: true, sortOrder: 5 },
  { id: 'ts_6', name: 'On Hold', color: '#8b5cf6', isDefault: false, isResolved: false, sortOrder: 6 },
  { id: 'ts_7', name: 'Escalated', color: '#ec4899', isDefault: false, isResolved: false, sortOrder: 7 },
];

export default function AdminTicketStatusesPage() {
  const [statuses, setStatuses] = React.useState<TicketStatus[]>(INITIAL_STATUSES);
  const [search, setSearch] = React.useState('');
  const [selected, setSelected] = React.useState<TicketStatus | null>(null);
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);

  const [newName, setNewName] = React.useState('');
  const [newColor, setNewColor] = React.useState('#3b82f6');
  const [newIsResolved, setNewIsResolved] = React.useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = React.useMemo(() => {
    return statuses.filter((s) => {
      const q = search.toLowerCase();
      return !q || s.name.toLowerCase().includes(q);
    });
  }, [statuses, search]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created: TicketStatus = {
      id: `ts_${Date.now()}`,
      name: newName.trim(),
      color: newColor,
      isDefault: false,
      isResolved: newIsResolved,
      sortOrder: statuses.length + 1,
    };
    setStatuses((prev) => [...prev, created]);
    setIsAddOpen(false);
    setNewName('');
    setNewColor('#3b82f6');
    setNewIsResolved(false);
    notify(`Created ticket status "${created.name}"`);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !newName.trim()) return;
    setStatuses((prev) =>
      prev.map((s) =>
        s.id === selected.id ? { ...s, name: newName.trim(), color: newColor, isResolved: newIsResolved } : s
      )
    );
    setSelected(null);
    setNewName('');
    setNewColor('#3b82f6');
    setNewIsResolved(false);
    notify(`Updated ticket status`);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this ticket status? This cannot be undone.')) return;
    setStatuses((prev) => prev.filter((s) => s.id !== id));
    notify('Ticket status deleted');
  };

  const handleReorder = (fromIndex: number, toIndex: number) => {
    const newStatuses = [...statuses];
    const [removed] = newStatuses.splice(fromIndex, 1);
    newStatuses.splice(toIndex, 0, removed);
    setStatuses(newStatuses.map((s, i) => ({ ...s, sortOrder: i + 1 })));
    notify('Status order updated');
  };

  const columns: Column<TicketStatus>[] = [
    {
      key: 'drag',
      header: '',
      cellClassName: 'w-8 text-center',
      render: () => <GripVertical className="w-4 h-4 mx-auto text-[var(--muted-foreground)] cursor-grab" />,
    },
    {
      key: 'name',
      header: 'Status Name',
      render: (s) => (
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }}></span>
          <span className="font-medium text-[var(--foreground)]">{s.name}</span>
          {s.isDefault && <span className="cpki-badge-xs bg-[var(--accent)] text-[var(--primary-text)]">Default</span>}
        </div>
      ),
    },
    {
      key: 'color',
      header: 'Color',
      render: (s) => (
        <div className="flex items-center gap-2">
          <input type="color" value={s.color} readOnly className="w-6 h-6 rounded border border-[var(--border)] cursor-default" />
          <span className="font-mono text-xs text-[var(--muted-foreground)]">{s.color}</span>
        </div>
      ),
    },
    {
      key: 'isResolved',
      header: 'Resolved State',
      render: (s) => (
        <div className="flex items-center gap-2">
          <input type="checkbox" checked={s.isResolved} disabled className="h-4 w-4 accent-[var(--primary)]" />
          <span className="text-sm text-[var(--foreground)]">{s.isResolved ? 'Yes (marks ticket resolved)' : 'No'}</span>
        </div>
      ),
    },
    {
      key: 'sortOrder',
      header: 'Order',
      render: (s) => <span className="font-mono text-[var(--foreground)]">{s.sortOrder}</span>,
    },
    {
      key: 'actions',
      header: '',
      cellClassName: 'text-right',
      render: (s) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Button size="xs" variant="ghost" onClick={() => { setNewName(s.name); setNewColor(s.color); setNewIsResolved(s.isResolved); setSelected(s); setIsAddOpen(true); }} title="Edit">
            <Edit className="w-3 h-3" />
          </Button>
          {!s.isDefault && (
            <Button size="xs" variant="ghost" className="text-[var(--destructive)]" onClick={() => handleDelete(s.id)} title="Delete">
              <Trash2 className="w-3 h-3" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Custom Ticket Statuses"
        subtitle="Define custom workflow statuses for your support tickets. Drag to reorder."
        actions={
          <Button size="sm" onClick={() => { setSelected(null); setNewName(''); setNewColor('#3b82f6'); setNewIsResolved(false); setIsAddOpen(true); }}>
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            New Status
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
          <div className="relative w-72">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
            <Input
              placeholder="Search statuses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>

        <DataTable columns={columns} data={filtered} rowKey={(s) => s.id} emptyMessage="No custom statuses found." />
      </Card>

      <Modal isOpen={isAddOpen} onClose={() => { setIsAddOpen(false); setSelected(null); setNewName(''); setNewColor('#3b82f6'); setNewIsResolved(false); }} title={selected ? 'Edit Ticket Status' : 'New Ticket Status'} maxWidth="500px">
        <form onSubmit={selected ? handleUpdate : handleCreate} className="space-y-4 p-2">
          <Input label="Status Name" value={newName} onChange={(e) => setNewName(e.target.value)} required placeholder="e.g., Waiting on Customer" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Color" type="color" value={newColor} onChange={(e) => setNewColor(e.target.value)} />
            <Select label="Resolved State" value={newIsResolved.toString()} onChange={(e) => setNewIsResolved(e.target.value === 'true')}>
              <option value="false">No (active status)</option>
              <option value="true">Yes (marks ticket resolved)</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border)]">
            <Button variant="outline" size="sm" onClick={() => { setIsAddOpen(false); setSelected(null); setNewName(''); setNewColor('#3b82f6'); setNewIsResolved(false); }}>Cancel</Button>
            <Button type="submit" size="sm">{selected ? 'Update Status' : 'Create Status'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

