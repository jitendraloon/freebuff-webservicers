'use client';

import * as React from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { Plus, Edit, Trash2, Search, Eye, FileText, CheckCircle2, Globe, Lock } from 'lucide-react';

interface KBArticle {
  id: string;
  title: string;
  category: string;
  slug: string;
  bodyHtml: string;
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  views: number;
}

const INITIAL_ARTICLES: KBArticle[] = [
  {
    id: 'kb_1',
    title: 'Getting Started with WebServicers SEO Suite',
    category: 'SEO',
    slug: 'getting-started-seo-suite',
    bodyHtml: '<h2>Welcome to the SEO Suite</h2><p>This guide covers the basics of setting up your first SEO project, connecting Google Search Console, and running your initial site audit.</p>',
    published: true,
    sortOrder: 1,
    createdAt: '2026-09-15T10:00:00Z',
    updatedAt: '2026-10-20T14:30:00Z',
    views: 1247,
  },
  {
    id: 'kb_2',
    title: 'How to Place an SMM Order',
    category: 'SMM Panel',
    slug: 'how-to-place-smm-order',
    bodyHtml: '<h2>Placing Your First SMM Order</h2><p>Step-by-step guide to ordering social media marketing services including Instagram, YouTube, TikTok, and LinkedIn.</p>',
    published: true,
    sortOrder: 2,
    createdAt: '2026-09-20T11:00:00Z',
    updatedAt: '2026-11-01T09:15:00Z',
    views: 892,
  },
  {
    id: 'kb_3',
    title: 'Understanding Invoice Statuses',
    category: 'Billing',
    slug: 'understanding-invoice-statuses',
    bodyHtml: '<h2>Invoice Status Reference</h2><p>Explanation of all invoice statuses: Draft, Unpaid, Paid, Overdue, Cancelled, Refunded.</p>',
    published: true,
    sortOrder: 1,
    createdAt: '2026-08-10T09:00:00Z',
    updatedAt: '2026-08-10T09:00:00Z',
    views: 2103,
  },
  {
    id: 'kb_4',
    title: 'Configuring Two-Factor Authentication',
    category: 'Security',
    slug: 'configuring-2fa',
    bodyHtml: '<h2>Enable 2FA on Your Account</h2><p>Learn how to set up TOTP-based two-factor authentication using Google Authenticator, Authy, or 1Password.</p>',
    published: false,
    sortOrder: 1,
    createdAt: '2026-11-05T14:00:00Z',
    updatedAt: '2026-11-05T14:00:00Z',
    views: 0,
  },
  {
    id: 'kb_5',
    title: 'API Integration Guide',
    category: 'Developer',
    slug: 'api-integration-guide',
    bodyHtml: '<h2>WebServicers API Documentation</h2><p>Complete guide to integrating with our REST API including authentication, rate limits, and example requests.</p>',
    published: true,
    sortOrder: 1,
    createdAt: '2026-10-01T12:00:00Z',
    updatedAt: '2026-11-15T10:00:00Z',
    views: 567,
  },
];

const CATEGORIES = ['SEO', 'SMM Panel', 'Billing', 'Security', 'Developer', 'General'];

export default function AdminKnowledgeBasePage() {
  const [articles, setArticles] = React.useState<KBArticle[]>(INITIAL_ARTICLES);
  const [search, setSearch] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('ALL');
  const [statusFilter, setStatusFilter] = React.useState('ALL');
  const [selected, setSelected] = React.useState<KBArticle | null>(null);
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);

  const [newTitle, setNewTitle] = React.useState('');
  const [newCategory, setNewCategory] = React.useState('SEO');
  const [newSlug, setNewSlug] = React.useState('');
  const [newBody, setNewBody] = React.useState('');
  const [newPublished, setNewPublished] = React.useState(false);
  const [newSortOrder, setNewSortOrder] = React.useState(0);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = React.useMemo(() => {
    return articles.filter((a) => {
      const q = search.toLowerCase();
      const matchesQ = !q || a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'ALL' || a.category === categoryFilter;
      const matchesStatus = statusFilter === 'ALL' || (statusFilter === 'published' ? a.published : !a.published);
      return matchesQ && matchesCat && matchesStatus;
    });
  }, [articles, search, categoryFilter, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    const slug = newSlug.trim() || newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const created: KBArticle = {
      id: `kb_${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      slug,
      bodyHtml: newBody.trim(),
      published: newPublished,
      sortOrder: newSortOrder,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      views: 0,
    };
    setArticles((prev) => [created, ...prev]);
    setIsAddOpen(false);
    setNewTitle('');
    setNewCategory('SEO');
    setNewSlug('');
    setNewBody('');
    setNewPublished(false);
    setNewSortOrder(0);
    notify(`Created knowledge base article "${created.title}"`);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !newTitle.trim() || !newBody.trim()) return;
    const slug = newSlug.trim() || newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    setArticles((prev) =>
      prev.map((a) =>
        a.id === selected.id
          ? { ...a, title: newTitle.trim(), category: newCategory, slug, bodyHtml: newBody.trim(), published: newPublished, sortOrder: newSortOrder, updatedAt: new Date().toISOString() }
          : a
      )
    );
    setSelected(null);
    setNewTitle('');
    setNewCategory('SEO');
    setNewSlug('');
    setNewBody('');
    setNewPublished(false);
    setNewSortOrder(0);
    notify(`Updated knowledge base article`);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this article? This cannot be undone.')) return;
    setArticles((prev) => prev.filter((a) => a.id !== id));
    notify('Article deleted');
  };

  const handleTogglePublish = (id: string) => {
    setArticles((prev) => prev.map((a) => (a.id === id ? { ...a, published: !a.published, updatedAt: new Date().toISOString() } : a)));
    notify('Article publish status updated');
  };

  const columns: Column<KBArticle>[] = [
    {
      key: 'title',
      header: 'Title',
      render: (a) => (
        <div className="max-w-xs">
          <div className="font-medium text-[var(--foreground)] truncate">{a.title}</div>
          <div className="text-[11px] text-[var(--muted-foreground)]">{a.category} · {a.slug}</div>
        </div>
      ),
    },
    {
      key: 'published',
      header: 'Status',
      render: (a) => (
        <div className="flex items-center gap-2">
          <Badge tone={a.published ? 'success' : 'neutral'} variant="sm">
            {a.published ? <> <Globe className="w-3 h-3 mr-1" /> Published </> : <> <Lock className="w-3 h-3 mr-1" /> Draft </>}
          </Badge>
        </div>
      ),
    },
    {
      key: 'views',
      header: 'Views',
      render: (a) => <span className="font-mono text-[var(--foreground)]">{a.views.toLocaleString()}</span>,
    },
    {
      key: 'sortOrder',
      header: 'Order',
      render: (a) => <span className="font-mono text-[var(--foreground)]">{a.sortOrder}</span>,
    },
    {
      key: 'updatedAt',
      header: 'Last Updated',
      render: (a) => <span className="text-[12px] text-[var(--muted-foreground)]">{new Date(a.updatedAt).toLocaleDateString()}</span>,
    },
    {
      key: 'actions',
      header: '',
      cellClassName: 'text-right',
      render: (a) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Button size="xs" variant="ghost" onClick={() => handleTogglePublish(a.id)} title={a.published ? 'Unpublish' : 'Publish'}>
            {a.published ? <Lock className="w-3 h-3" /> : <Globe className="w-3 h-3" />}
          </Button>
          <Button size="xs" variant="ghost" onClick={() => { setNewTitle(a.title); setNewCategory(a.category); setNewSlug(a.slug); setNewBody(a.bodyHtml); setNewPublished(a.published); setNewSortOrder(a.sortOrder); setSelected(a); setIsAddOpen(true); }} title="Edit">
            <Edit className="w-3 h-3" />
          </Button>
          <Button size="xs" variant="ghost" className="text-[var(--destructive)]" onClick={() => handleDelete(a.id)} title="Delete">
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Knowledge Base"
        subtitle="Create and manage help articles, FAQs, and documentation for customers and staff."
        actions={
          <Button size="sm" onClick={() => { setSelected(null); setNewTitle(''); setNewCategory('SEO'); setNewSlug(''); setNewBody(''); setNewPublished(false); setNewSortOrder(0); setIsAddOpen(true); }}>
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            New Article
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
                placeholder="Search articles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="w-40">
              <option value="ALL">All Categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-36">
              <option value="ALL">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </Select>
          </div>
        </div>

        <DataTable columns={columns} data={filtered} rowKey={(a) => a.id} emptyMessage="No articles match your filter." />
      </Card>

      <Modal isOpen={isAddOpen} onClose={() => { setIsAddOpen(false); setSelected(null); setNewTitle(''); setNewCategory('SEO'); setNewSlug(''); setNewBody(''); setNewPublished(false); setNewSortOrder(0); }} title={selected ? 'Edit Article' : 'New Article'} maxWidth="800px">
        <form onSubmit={selected ? handleUpdate : handleCreate} className="space-y-4 p-2 max-h-[70vh] overflow-y-auto">
          <Input label="Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required placeholder="e.g., Getting Started with SEO Suite" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Select label="Category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} required>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Input label="Slug (URL)" value={newSlug} onChange={(e) => setNewSlug(e.target.value)} placeholder="auto-generated from title" />
            <Input label="Sort Order" type="number" value={newSortOrder} onChange={(e) => setNewSortOrder(Number(e.target.value))} />
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={newPublished} onChange={(e) => setNewPublished(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
              <span className="text-sm text-[var(--foreground)]">Published</span>
            </label>
          </div>
          <Textarea label="Article Content (HTML)" value={newBody} onChange={(e) => setNewBody(e.target.value)} required rows={12} placeholder="Enter article content in HTML format..." />
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border)]">
            <Button variant="outline" size="sm" onClick={() => { setIsAddOpen(false); setSelected(null); setNewTitle(''); setNewCategory('SEO'); setNewSlug(''); setNewBody(''); setNewPublished(false); setNewSortOrder(0); }}>Cancel</Button>
            <Button type="submit" size="sm">{selected ? 'Update Article' : 'Create Article'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

