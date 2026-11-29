'use client';

import * as React from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { Plus, Edit, Trash2, Search, Copy, FileText, CheckCircle2 } from 'lucide-react';

interface CannedReply {
  id: string;
  name: string;
  department: string;
  body: string;
  createdAt: string;
  updatedAt: string;
  usageCount: number;
}

const INITIAL_REPLIES: CannedReply[] = [
  {
    id: 'cr_1',
    name: 'DNS Propagation Check',
    department: 'Technical',
    body: 'We have verified your DNS records. Please allow up to 30 minutes for global edge propagation and let us know if the issue persists.',
    createdAt: '2026-10-15T10:30:00Z',
    updatedAt: '2026-10-15T10:30:00Z',
    usageCount: 47,
  },
  {
    id: 'cr_2',
    name: 'Billing Invoice Re-issued',
    department: 'Billing',
    body: 'Your updated invoice with corrected tax details has been generated and sent to your billing email.',
    createdAt: '2026-09-22T14:15:00Z',
    updatedAt: '2026-11-10T09:20:00Z',
    usageCount: 23,
  },
  {
    id: 'cr_3',
    name: 'Escalated to L3 Infra',
    department: 'Technical',
    body: 'We have escalated this ticket to our L3 Infrastructure team for deeper packet-level inspection. We will update you shortly.',
    createdAt: '2026-08-05T11:45:00Z',
    updatedAt: '2026-08-05T11:45:00Z',
    usageCount: 12,
  },
  {
    id: 'cr_4',
    name: 'SMM Order Refund Processed',
    department: 'Billing',
    body: 'Your SMM order refund has been processed. The amount has been credited back to your wallet balance and will be available immediately.',
    createdAt: '2026-11-01T16:30:00Z',
    updatedAt: '2026-11-15T10:00:00Z',
    usageCount: 31,
  },
  {
    id: 'cr_5',
    name: 'SEO Audit Delivery Notice',
    department: 'Technical',
    body: 'Your SEO audit is complete and available in your dashboard. You can view the full report, recommendations, and priority fixes under the Site Audit section.',
    createdAt: '2026-10-20T09:00:00Z',
    updatedAt: '2026-10-20T09:00:00Z',
    usageCount: 56,
  },
  {
    id: 'cr_6',
    name: 'API Key Generation Confirmation',
    department: 'Technical',
    body: 'Your new API key has been generated. Please store it securely as it will not be displayed again. You can manage scopes and revoke keys in the API Settings page.',
    createdAt: '2026-11-10T12:00:00Z',
    updatedAt: '2026-11-10T12:00:00Z',
    usageCount: 18,
  },
];

const DEPARTMENTS = ['Technical', 'Billing', 'Abuse & Security', 'Sales', 'General'];

export default function AdminCannedRepliesPage() {
  const [replies, setReplies] = React.useState<CannedReply[]>(INITIAL_REPLIES);
  const [search, setSearch] = React.useState('');
  const [departmentFilter, setDepartmentFilter] = React.useState('ALL');
  const [selected, setSelected] = React.useState<CannedReply | null>(null);
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);

  const [newName, setNewName] = React.useState('');
  const [newDepartment, setNewDepartment] = React.useState('Technical');
  const [newBody, setNewBody] = React.useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = React.useMemo(() => {
    return replies.filter((r) => {
      const q = search.toLowerCase();
      const matchesQ = !q || r.name.toLowerCase().includes(q) || r.body.toLowerCase().includes(q);
      const matchesDept = departmentFilter === 'ALL' || r.department === departmentFilter;
      return matchesQ && matchesDept;
    });
  }, [replies, search, departmentFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newBody.trim()) return;
    const created: CannedReply = {
      id: `cr_${Date.now()}`,
      name: newName.trim(),
      department: newDepartment,
      body: newBody.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageCount: 0,
    };
    setReplies((prev) => [created, ...prev]);
    setIsAddOpen(false);
    setNewName('');
    setNewBody('');
    notify(`Created predefined reply "${created.name}"`);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !newName.trim() || !newBody.trim()) return;
    setReplies((prev) =>
      prev.map((r) =>
        r.id === selected.id ? { ...r, name: newName.trim(), department: newDepartment, body: newBody.trim(), updatedAt: new Date().toISOString() } : r
      )
    );
    setSelected(null);
    setNewName('');
    setNewDepartment('Technical');
    setNewBody('');
    notify(`Updated predefined reply`);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this predefined reply? This cannot be undone.')) return;
    setReplies((prev) => prev.filter((r) => r.id !== id));
    notify('Predefined reply deleted');
  };

  const handleCopy = (body: string) => {
    navigator.clipboard.writeText(body);
    notify('Reply copied to clipboard');
  };

  const columns: Column<CannedReply>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (r) => (
        <div className="max-w-xs">
          <div className="font-medium text-[var(--foreground)] truncate">{r.name}</div>
          <div className="text-[11px] text-[var(--muted-foreground)]">{r.department}</div>
        </div>
      ),
    },
    {
      key: 'body',
      header: 'Content Preview',
      render: (r) => (
        <div className="max-w-md text-[12px] text-[var(--muted-foreground)] truncate">{r.body}</div>
      ),
    },
    {
      key: 'usageCount',
      header: 'Usage',
      render: (r) => <span className="font-mono text-[var(--foreground)]">{r.usageCount}</span>,
    },
    {
      key: 'updatedAt',
      header: 'Last Updated',
      render: (r) => <span className="text-[12px] text-[var(--muted-foreground)]">{new Date(r.updatedAt).toLocaleDateString()}</span>,
    },
    {
      key: 'actions',
      header: '',
      cellClassName: 'text-right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Button size="xs" variant="ghost" onClick={() => handleCopy(r.body)} title="Copy body">
            <Copy className="w-3 h-3" />
          </Button>
          <Button size="xs" variant="ghost" onClick={() => { setNewName(r.name); setNewDepartment(r.department); setNewBody(r.body); setSelected(r); setIsAddOpen(true); }} title="Edit">
            <Edit className="w-3 h-3" />
          </Button>
          <Button size="xs" variant="ghost" className="text-[var(--destructive)]" onClick={() => handleDelete(r.id)} title="Delete">
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Predefined Replies"
        subtitle="Manage canned responses for common support scenarios. Insert into tickets with one click."
        actions={
          <Button size="sm" onClick={() => { setSelected(null); setNewName(''); setNewDepartment('Technical'); setNewBody(''); setIsAddOpen(true); }}>
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            New Predefined Reply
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
                placeholder="Search replies..."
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

        <DataTable columns={columns} data={filtered} rowKey={(r) => r.id} emptyMessage="No predefined replies match your filter." />
      </Card>

      <Modal isOpen={isAddOpen} onClose={() => { setIsAddOpen(false); setSelected(null); setNewName(''); setNewBody(''); }} title={selected ? 'Edit Predefined Reply' : 'New Predefined Reply'} maxWidth="600px">
        <form onSubmit={selected ? handleUpdate : handleCreate} className="space-y-4 p-2">
          <Input label="Reply Name" value={newName} onChange={(e) => setNewName(e.target.value)} required placeholder="e.g., DNS Propagation Check" />
          <Select label="Department" value={newDepartment} onChange={(e) => setNewDepartment(e.target.value)} required>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </Select>
          <Textarea label="Reply Body" value={newBody} onChange={(e) => setNewBody(e.target.value)} required rows={6} placeholder="Enter the canned response text..." />
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border)]">
            <Button variant="outline" size="sm" onClick={() => { setIsAddOpen(false); setSelected(null); setNewName(''); setNewBody(''); }}>Cancel</Button>
            <Button type="submit" size="sm">{selected ? 'Update Reply' : 'Create Reply'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

