'use client';

import * as React from 'react';
import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, BadgeTone } from '@/components/ui/Badge';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import {
  Search,
  UserPlus,
  Users,
  UserCheck,
  Mail,
  Phone,
  Building2,
  ArrowUpRight,
  CheckCircle2,
  Filter,
  CreditCard,
  Wallet,
  Receipt,
  Package,
  MessageSquare,
  FileText,
  Clock,
  AlertTriangle,
  Eye,
  Edit,
  Trash2,
  Download,
  Key,
  ShieldCheck,
  Plus,
  Minus,
  Send,
  Shield,
  Lock,
  Globe,
  User,
  LogOut,
  MoreVertical,
  Activity,
  HardDrive,
  Database,
  Settings,
  BarChart3,
} from 'lucide-react';

interface ClientAccount {
  id: string;
  name: string;
  email: string;
  organization: string;
  tier: 'Starter' | 'Growth' | 'Enterprise' | 'Agency';
  balance: number;
  trustScore: number;
  kycStatus: 'Verified' | 'Pending' | 'Unverified';
  activeServices: number;
  mrr: number;
  status: 'Active' | 'Suspended' | 'Review';
  lastLogin: string;
  supportPin: string;
  address: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  billingEmail: string;
  taxId: string;
  phone: string;
  phoneVerified: boolean;
  emailVerified: boolean;
  createdAt: string;
  notes: string;
  avatar: string;
}

const MOCK_CLIENT: ClientAccount = {
  id: 'AC-8812',
  name: 'David Thorne',
  email: 'd.thorne@oakridge.uk',
  organization: 'Oakridge Financial Ltd',
  tier: 'Enterprise',
  balance: 4250.0,
  trustScore: 96,
  kycStatus: 'Verified',
  activeServices: 14,
  mrr: 1290,
  status: 'Active',
  lastLogin: '12 mins ago',
  supportPin: '489210',
  address: {
    street: '128 Oakridge Boulevard',
    city: 'London',
    state: 'England',
    postalCode: 'SW1A 1AA',
    country: 'GB',
  },
  billingEmail: 'billing@oakridge.uk',
  taxId: 'GB842910441',
  phone: '+44 20 7946 0192',
  phoneVerified: true,
  emailVerified: true,
  createdAt: '2025-03-15T10:30:00Z',
  notes: 'Enterprise client since 2025. Requires custom SLA and multi-region failover.',
  avatar: 'DT',
};

const STATUS_TONE: Record<ClientAccount['status'], BadgeTone> = {
  Active: 'success',
  Suspended: 'danger',
  Review: 'warning',
};

const TIER_TONE: Record<ClientAccount['tier'], BadgeTone> = {
  Enterprise: 'primary',
  Agency: 'lilac',
  Growth: 'neutral',
  Starter: 'neutral',
};

const KYC_TONE: Record<ClientAccount['kycStatus'], BadgeTone> = {
  Verified: 'success',
  Pending: 'warning',
  Unverified: 'neutral',
};

interface InvoiceData {
  id: string;
  number: string;
  status: 'PAID' | 'UNPAID' | 'OVERDUE' | 'CANCELLED' | 'REFUNDED' | 'DRAFT';
  amount: number;
  dueDate: string;
  paidDate?: string;
  items: string;
}

const MOCK_INVOICES: InvoiceData[] = [
  { id: 'inv_1', number: 'INV-2026-0891', status: 'PAID', amount: 1498.00, dueDate: '2026-11-24', paidDate: '2026-11-24', items: 'SEO Growth, Marketing Analytics' },
  { id: 'inv_2', number: 'INV-2026-0890', status: 'PAID', amount: 2499.00, dueDate: '2026-11-30', paidDate: '2026-11-23', items: 'Website Design Enterprise' },
  { id: 'inv_3', number: 'INV-2026-0888', status: 'PAID', amount: 1198.00, dueDate: '2026-11-25', paidDate: '2026-11-18', items: 'Instagram Ads, TikTok Marketing' },
  { id: 'inv_4', number: 'INV-2026-0887', status: 'UNPAID', amount: 399.00, dueDate: '2026-12-02', items: 'Google My Business Standard' },
  { id: 'inv_5', number: 'INV-2026-0881', status: 'OVERDUE', amount: 1620.00, dueDate: '2026-11-15', items: 'Google Search Ads Quarterly' },
];

interface TransactionData {
  id: string;
  type: 'CREDIT' | 'DEBIT';
  amount: number;
  description: string;
  date: string;
  reference: string;
}

const MOCK_TRANSACTIONS: TransactionData[] = [
  { id: 'tx_1', type: 'CREDIT', amount: 300.00, description: 'Wallet top-up via Stripe', date: '2026-11-20', reference: 'DEP-STR-88412' },
  { id: 'tx_2', type: 'DEBIT', amount: 19.50, description: 'SMM Order #7701 — Instagram Followers', date: '2026-11-22', reference: 'SMM-7701' },
  { id: 'tx_3', type: 'DEBIT', amount: 32.00, description: 'SMM Order #7704 — YouTube Views', date: '2026-11-24', reference: 'SMM-7704' },
  { id: 'tx_4', type: 'CREDIT', amount: 500.00, description: 'Invoice payment INV-2026-0890', date: '2026-11-23', reference: 'WISE-8849201' },
  { id: 'tx_5', type: 'CREDIT', amount: 1498.00, description: 'Invoice payment INV-2026-0891', date: '2026-11-24', reference: 'pi_3Qx8L2K9a1' },
];

interface TicketData {
  id: string;
  number: string;
  subject: string;
  status: 'OPEN' | 'AWAITING_REPLY' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  department: string;
  createdAt: string;
  updatedAt: string;
}

const MOCK_TICKETS: TicketData[] = [
  { id: 'tkt_1', number: 'TKT-2026-301', subject: 'Verify Google Search Console property', status: 'AWAITING_REPLY', priority: 'HIGH', department: 'SEO & Analytics', createdAt: '2026-11-23', updatedAt: '2026-11-24' },
  { id: 'tkt_2', number: 'TKT-2026-298', subject: 'Need VAT ID added to future billing invoices', status: 'RESOLVED', priority: 'LOW', department: 'Billing & Accounts', createdAt: '2026-11-11', updatedAt: '2026-11-12' },
  { id: 'tkt_3', number: 'TKT-2026-295', subject: 'Request API key for SEO integration', status: 'IN_PROGRESS', priority: 'MEDIUM', department: 'Technical Support', createdAt: '2026-11-10', updatedAt: '2026-11-11' },
];

interface EmailData {
  id: string;
  subject: string;
  sentAt: string;
  read: boolean;
}

const MOCK_EMAILS: EmailData[] = [
  { id: 'em_1', subject: 'Welcome to WebServicers', sentAt: '2025-03-15T10:30:00Z', read: true },
  { id: 'em_2', subject: 'Invoice INV-2026-0891 paid', sentAt: '2026-11-24T09:22:00Z', read: true },
  { id: 'em_3', subject: 'SMM Order #7704 completed', sentAt: '2026-11-24T10:05:00Z', read: true },
  { id: 'em_4', subject: 'SEO Audit completed for oakridge.uk', sentAt: '2026-11-21T11:00:00Z', read: false },
  { id: 'em_5', subject: 'New feature: AI Visibility tracking', sentAt: '2026-11-20T14:30:00Z', read: true },
];

interface ServiceData {
  id: string;
  name: string;
  tier: string;
  billingCycle: string;
  price: number;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED' | 'EXPIRED' | 'CANCELLED' | 'COMPLETED';
  domain: string;
  nextRenewal: string;
}

const MOCK_SERVICES: ServiceData[] = [
  { id: 'svc_1', name: 'SEO Tool & Managed SEO', tier: 'Growth', billingCycle: 'monthly', price: 999.00, status: 'ACTIVE', domain: 'oakridge.uk', nextRenewal: '2026-12-24' },
  { id: 'svc_2', name: 'Marketing Analytics', tier: 'Standard', billingCycle: 'monthly', price: 499.00, status: 'ACTIVE', domain: 'oakridge.uk', nextRenewal: '2026-12-24' },
  { id: 'svc_3', name: 'Google Search Ads', tier: 'Growth', billingCycle: 'monthly', price: 799.00, status: 'ACTIVE', domain: 'oakridge.uk', nextRenewal: '2026-12-24' },
  { id: 'svc_4', name: 'Instagram Ads', tier: 'Growth', billingCycle: 'monthly', price: 699.00, status: 'ACTIVE', domain: 'oakridge.uk', nextRenewal: '2026-12-18' },
  { id: 'svc_5', name: 'TikTok Marketing', tier: 'Standard', billingCycle: 'monthly', price: 499.00, status: 'ACTIVE', domain: 'oakridge.uk', nextRenewal: '2026-12-18' },
  { id: 'svc_6', name: 'Website Design', tier: 'Enterprise', billingCycle: 'one_time', price: 3999.00, status: 'COMPLETED', domain: 'oakridge.uk', nextRenewal: 'N/A' },
];

interface NoteData {
  id: string;
  content: string;
  author: string;
  createdAt: string;
}

const MOCK_NOTES: NoteData[] = [
  { id: 'note_1', content: 'Client requested custom SLA with 99.99% uptime guarantee. Legal reviewing.', author: 'Sarah Jenkins', createdAt: '2026-11-25T14:20:00Z' },
  { id: 'note_2', content: 'Quarterly business review scheduled for Dec 15. Prepare executive summary.', author: 'Michael Chen', createdAt: '2026-11-20T09:15:00Z' },
  { id: 'note_3', content: 'Migration from legacy hosting to WebServicers infrastructure completed.', author: 'Ops Team', createdAt: '2025-03-20T16:45:00Z' },
];

interface LogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
}

const MOCK_LOGS: LogEntry[] = [
  { id: 'log_1', timestamp: '2026-11-29T09:10:00Z', actor: 'David Thorne', action: 'Login', details: 'Successful login from London, UK (IP: 45.32.187.42)' },
  { id: 'log_2', timestamp: '2026-11-28T14:22:00Z', actor: 'David Thorne', action: 'Login', details: 'Successful login from London, UK (IP: 45.32.187.42)' },
  { id: 'log_3', timestamp: '2026-11-25T16:30:00Z', actor: 'Admin (Sarah Jenkins)', action: 'Impersonation', details: 'Logged in as client for support session' },
  { id: 'log_4', timestamp: '2026-11-24T14:20:00Z', actor: 'Maya Lin (SEO Specialist)', action: 'Ticket Reply', details: 'Replied to TKT-2026-301: Confirmed GSC sync' },
  { id: 'log_5', timestamp: '2026-11-23T15:45:00Z', actor: 'Billing Desk', action: 'Invoice Payment', details: 'Received payment for INV-2026-0890 ($2,499.00)' },
];

const TABS = [
  { id: 'summary', label: 'Summary', icon: BarChart3 },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'contacts', label: 'Contacts', icon: Mail },
  { id: 'products', label: 'Products/Services', icon: Package },
  { id: 'billable', label: 'Billable Items', icon: Receipt },
  { id: 'invoices', label: 'Invoices', icon: FileText },
  { id: 'transactions', label: 'Transactions', icon: Wallet },
  { id: 'tickets', label: 'Tickets', icon: MessageSquare },
  { id: 'emails', label: 'Emails', icon: Send },
  { id: 'notes', label: 'Notes', icon: FileText },
  { id: 'log', label: 'Log', icon: Activity },
];

export default function AdminCustomerDetailPage() {
  const params = useParams();
  const clientId = params.id as string;
  const client = MOCK_CLIENT;

  const [activeTab, setActiveTab] = useState('summary');
  const [toast, setToast] = useState<string | null>(null);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [currentStaffRole, setCurrentStaffRole] = useState<'ADMIN' | 'STAFF'>('ADMIN');
  const [balanceDelta, setBalanceDelta] = useState('100');
  const [showNewNote, setShowNewNote] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newInvoiceAmount, setNewInvoiceAmount] = useState('');
  const [newInvoiceDescription, setNewInvoiceDescription] = useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleInitiateLoginAsClient = () => {
    if (currentStaffRole === 'ADMIN') {
      executeImpersonation();
    } else {
      setEnteredPin('');
      setPinError(null);
      setIsPinModalOpen(true);
    }
  };

  const handleVerifyPinAndLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredPin.trim() !== client.supportPin) {
      setPinError('Invalid Support PIN. Please request the 6-digit Support PIN from the client.');
      return;
    }
    setIsPinModalOpen(false);
    executeImpersonation(enteredPin.trim());
  };

  const executeImpersonation = async (pin?: string) => {
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/impersonate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: client.id,
          customerName: client.name,
          customerEmail: client.email,
          supportPin: pin,
          staffRole: currentStaffRole,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        notify(`Impersonation session established. Redirecting to client portal...`);
        setTimeout(() => { window.location.href = json.redirect || '/dashboard'; }, 800);
      } else {
        notify(json.error || 'Failed to authenticate impersonation session.');
      }
    } catch {
      notify('Network error starting impersonation session.');
    } finally {
      setLoggingIn(false);
    }
  };

  const adjustBalance = (delta: number) => {
    notify(`Wallet balance updated by $${delta.toFixed(2)}`);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;
    notify('Note added successfully');
    setShowNewNote(false);
    setNewNoteContent('');
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInvoiceAmount || !newInvoiceDescription) return;
    notify(`Add Funds Invoice created for $${Number(newInvoiceAmount).toFixed(2)}`);
    setNewInvoiceAmount('');
    setNewInvoiceDescription('');
  };

  const renderSummaryTab = () => (
    <div className="space-y-5">
      {/* Client Information */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[var(--primary-text)]" />
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Client Information</h3>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone={STATUS_TONE[client.status]}>{client.status}</Badge>
            <Badge tone={TIER_TONE[client.tier]}>{client.tier}</Badge>
            <Badge tone={KYC_TONE[client.kycStatus]}>{client.kycStatus}</Badge>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-[var(--muted-foreground)]">Name</p>
            <p className="font-medium text-[var(--foreground)]">{client.name}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--muted-foreground)]">Organization</p>
            <p className="font-medium text-[var(--foreground)]">{client.organization}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--muted-foreground)]">Email</p>
            <p className="font-medium text-[var(--foreground)]">{client.email}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--muted-foreground)]">Phone</p>
            <p className="font-medium text-[var(--foreground)]">{client.phone} {client.phoneVerified && <CheckCircle2 className="h-3 w-3 ml-1 text-[var(--success)] inline" />}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--muted-foreground)]">Support PIN</p>
            <p className="font-mono font-bold text-[var(--foreground)]">{client.supportPin}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--muted-foreground)]">Trust Score</p>
            <p className="font-medium text-[var(--foreground)]">{client.trustScore}/100</p>
          </div>
          <div>
            <p className="text-xs text-[var(--muted-foreground)]">Signup Date</p>
            <p className="font-medium text-[var(--foreground)]">{new Date(client.createdAt).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--muted-foreground)]">Client For</p>
            <p className="font-medium text-[var(--foreground)]">{Math.floor((Date.now() - new Date(client.createdAt).getTime()) / (1000 * 60 * 60 * 24 * 30))} months</p>
          </div>
        </div>
      </Card>

      {/* Invoices/Billing Overview */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[var(--primary-text)]" />
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Invoices & Billing</h3>
          </div>
          <Button variant="outline" size="sm" onClick={() => { setActiveTab('invoices'); setShowNewNote(true); }}>
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            Create Invoice
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <Card className="p-3 bg-[var(--success)]/10 border-[var(--success)]/20">
            <p className="text-xs text-[var(--success)]">Paid</p>
            <p className="font-semibold text-[var(--foreground)]">${MOCK_INVOICES.filter(i => i.status === 'PAID').reduce((s, i) => s + i.amount, 0).toFixed(2)}</p>
          </Card>
          <Card className="p-3 bg-[var(--danger)]/10 border-[var(--danger)]/20">
            <p className="text-xs text-[var(--danger)]">Unpaid</p>
            <p className="font-semibold text-[var(--foreground)]">${MOCK_INVOICES.filter(i => i.status === 'UNPAID').reduce((s, i) => s + i.amount, 0).toFixed(2)}</p>
          </Card>
          <Card className="p-3 bg-[var(--danger)]/10 border-[var(--danger)]/20">
            <p className="text-xs text-[var(--danger)]">Overdue</p>
            <p className="font-semibold text-[var(--foreground)]">${MOCK_INVOICES.filter(i => i.status === 'OVERDUE').reduce((s, i) => s + i.amount, 0).toFixed(2)}</p>
          </Card>
          <Card className="p-3 bg-[var(--warning)]/10 border-[var(--warning)]/20">
            <p className="text-xs text-[var(--warning)]">Canceled</p>
            <p className="font-semibold text-[var(--foreground)]">$0.00</p>
          </Card>
          <Card className="p-3 bg-[var(--accent)]/10 border-[var(--primary)]/20">
            <p className="text-xs text-[var(--primary-text)]">Refunded</p>
            <p className="font-semibold text-[var(--foreground)]">$0.00</p>
          </Card>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleCreateInvoice}>
            <Plus className="h-3.5 w-3.5 mr-1.5" /> Create Add Funds Invoice
          </Button>
          <Button variant="outline" size="sm">
            <FileText className="h-3.5 w-3.5 mr-1.5" /> Generate Due Invoices
          </Button>
          <Button variant="outline" size="sm">
            <Receipt className="h-3.5 w-3.5 mr-1.5" /> Add Billable Item
          </Button>
          <Button variant="outline" size="sm">
            <Wallet className="h-3.5 w-3.5 mr-1.5" /> Manage Balance
          </Button>
        </div>
      </Card>

      {/* Products/Services */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-[var(--primary-text)]" />
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Products & Services</h3>
          </div>
          <Button variant="outline" size="sm">
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            Add New Order
          </Button>
        </div>
        <div className="space-y-2">
          {MOCK_SERVICES.slice(0, 3).map((svc) => (
            <div key={svc.id} className="flex items-center justify-between p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
              <div className="flex items-center gap-3">
                <Package className="h-5 w-5 text-[var(--primary-text)]" />
                <div>
                  <p className="text-sm font-medium text-[var(--foreground)]">{svc.name}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{svc.tier} · {svc.billingCycle} · ${svc.price.toFixed(2)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={svc.status === 'ACTIVE' ? 'success' : 'neutral'} variant="sm">{svc.status}</Badge>
                <Button variant="ghost" size="xs">View Orders</Button>
              </div>
            </div>
          ))}
          <Button variant="ghost" size="sm" className="w-full">
            View All {MOCK_SERVICES.length} Services
          </Button>
        </div>
      </Card>

      {/* Quick Actions */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[var(--primary-text)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Quick Actions</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Button variant="outline" size="sm" className="justify-start gap-2">
            <Send className="h-3.5 w-3.5" />
            Send Email
          </Button>
          <Button variant="outline" size="sm" className="justify-start gap-2">
            <MessageSquare className="h-3.5 w-3.5" />
            Open New Support Ticket
          </Button>
          <Button variant="outline" size="sm" className="justify-start gap-2">
            <FileText className="h-3.5 w-3.5" />
            View All Support Tickets
          </Button>
          <Button variant="outline" size="sm" className="justify-start gap-2">
            <Users className="h-3.5 w-3.5" />
            View Affiliate Details
          </Button>
          <Button variant="outline" size="sm" className="justify-start gap-2">
            <ArrowUpRight className="h-3.5 w-3.5" />
            Merge Client Accounts
          </Button>
          <Button variant="outline" size="sm" className="justify-start gap-2">
            <Lock className="h-3.5 w-3.5" />
            Close Client Account
          </Button>
          <Button variant="outline" size="sm" className="justify-start gap-2 text-[var(--danger)] border-[var(--danger)]/30">
            <Trash2 className="h-3.5 w-3.5" />
            Delete Client Account
          </Button>
          <Button variant="outline" size="sm" className="justify-start gap-2">
            <Download className="h-3.5 w-3.5" />
            Export Client Data
          </Button>
        </div>
      </Card>

      {/* Other Information */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-[var(--primary-text)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Other Information</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
          <div><span className="text-[var(--muted-foreground)]">Status: </span><span className="font-medium">{client.status}</span></div>
          <div><span className="text-[var(--muted-foreground)]">Signup Date: </span><span className="font-medium">{new Date(client.createdAt).toLocaleDateString()}</span></div>
          <div><span className="text-[var(--muted-foreground)]">Client For: </span><span className="font-medium">{Math.floor((Date.now() - new Date(client.createdAt).getTime()) / (1000 * 60 * 60 * 24 * 30))} months</span></div>
          <div><span className="text-[var(--muted-foreground)]">Last Login: </span><span className="font-medium">{client.lastLogin}</span></div>
          <div><span className="text-[var(--muted-foreground)]">Host: </span><span className="font-medium">WebServicers Cloud</span></div>
          <div><span className="text-[var(--muted-foreground)]">IP Address: </span><span className="font-medium font-mono">45.32.187.42</span></div>
        </div>
      </Card>
    </div>
  );

  const renderProfileTab = () => (
    <Card className="p-5 space-y-5">
      <div className="flex items-center gap-2">
        <User className="h-4 w-4 text-[var(--primary-text)]" />
        <h3 className="text-sm font-semibold text-[var(--foreground)]">Profile Details</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <Input label="Full Name" defaultValue={client.name} disabled />
          <Input label="Email" type="email" defaultValue={client.email} disabled />
          <Input label="Organization" defaultValue={client.organization} disabled />
          <Select defaultValue={client.tier} disabled>
            <option value="Starter">Starter</option>
            <option value="Growth">Growth</option>
            <option value="Enterprise">Enterprise</option>
            <option value="Agency">Agency</option>
          </Select>
          <Select defaultValue={client.status} disabled>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
            <option value="Review">Review</option>
          </Select>
          <Select defaultValue={client.kycStatus} disabled>
            <option value="Verified">Verified</option>
            <option value="Pending">Pending</option>
            <option value="Unverified">Unverified</option>
          </Select>
        </div>
        <div className="space-y-3">
          <Input label="Phone" defaultValue={client.phone} disabled />
          <Input label="Billing Email" defaultValue={client.billingEmail} disabled />
          <Input label="Tax ID / VAT" defaultValue={client.taxId} disabled />
          <Input label="Wallet Balance" defaultValue={`$${client.balance.toFixed(2)}`} disabled />
          <Input label="Trust Score" defaultValue={`${client.trustScore}/100`} disabled />
          <Input label="MRR" defaultValue={`$${client.mrr}/mo`} disabled />
        </div>
      </div>
      <div className="pt-4 border-t border-[var(--border)]">
        <p className="text-xs text-[var(--muted-foreground)]">Address</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-2">
          <Input label="Street" defaultValue={client.address.street} disabled />
          <Input label="City" defaultValue={client.address.city} disabled />
          <Input label="State/Province" defaultValue={client.address.state} disabled />
          <Input label="Postal Code" defaultValue={client.address.postalCode} disabled />
          <Select defaultValue={client.address.country} disabled>
            <option value="GB">United Kingdom</option>
            <option value="US">United States</option>
          </Select>
        </div>
      </div>
    </Card>
  );

  const renderUsersTab = () => (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-[var(--primary-text)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Users</h3>
        </div>
        <Button variant="outline" size="sm"><UserPlus className="h-3.5 w-3.5 mr-1.5" />Add User</Button>
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-[10px] font-semibold text-[var(--primary-foreground)]">{client.avatar}</div>
            <div>
              <p className="text-sm font-medium text-[var(--foreground)]">{client.name}</p>
              <p className="text-xs text-[var(--muted-foreground)]">{client.email} · Owner</p>
            </div>
          </div>
          <Badge tone="success" variant="sm">Primary</Badge>
        </div>
        <p className="text-xs text-[var(--muted-foreground)]">No additional users. Add team members to grant access.</p>
      </div>
    </Card>
  );

  const renderContactsTab = () => (
    <Card className="p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Mail className="h-4 w-4 text-[var(--primary-text)]" />
        <h3 className="text-sm font-semibold text-[var(--foreground)]">Contacts</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <p className="text-xs font-medium text-[var(--muted-foreground)]">Primary Email</p>
          <div className="flex items-center justify-between p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
            <span className="text-sm text-[var(--foreground)]">{client.email}</span>
            <Badge tone={client.emailVerified ? 'success' : 'warning'} variant="sm">{client.emailVerified ? 'Verified' : 'Unverified'}</Badge>
          </div>
          <p className="text-xs font-medium text-[var(--muted-foreground)]">Billing Email</p>
          <div className="flex items-center justify-between p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
            <span className="text-sm text-[var(--foreground)]">{client.billingEmail || 'Not set'}</span>
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-xs font-medium text-[var(--muted-foreground)]">Phone</p>
          <div className="flex items-center justify-between p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
            <span className="text-sm text-[var(--foreground)]">{client.phone}</span>
            <Badge tone={client.phoneVerified ? 'success' : 'warning'} variant="sm">{client.phoneVerified ? 'Verified' : 'Unverified'}</Badge>
          </div>
        </div>
      </div>
    </Card>
  );

  const renderProductsTab = () => (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Package className="h-4 w-4 text-[var(--primary-text)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Products & Services</h3>
        </div>
        <Button variant="outline" size="sm"><Plus className="h-3.5 w-3.5 mr-1.5" />Add New Order</Button>
      </div>
      <DataTable
        columns={[
          { key: 'name', header: 'Service', render: (row: ServiceData) => <div><p className="font-medium text-[var(--foreground)]">{row.name}</p><p className="text-xs text-[var(--muted-foreground)]">{row.tier} · {row.billingCycle}</p></div> },
          { key: 'domain', header: 'Domain', render: (row: ServiceData) => <span className="text-sm text-[var(--foreground)]">{row.domain}</span> },
          { key: 'price', header: 'Price', render: (row: ServiceData) => <span className="font-mono text-sm text-[var(--foreground)]">${row.price.toFixed(2)}</span> },
          { key: 'status', header: 'Status', render: (row: ServiceData) => <Badge tone={row.status === 'ACTIVE' ? 'success' : row.status === 'PENDING' ? 'warning' : 'neutral'} variant="sm">{row.status}</Badge> },
          { key: 'nextRenewal', header: 'Next Renewal', render: (row: ServiceData) => <span className="text-sm text-[var(--muted-foreground)]">{row.nextRenewal}</span> },
          { key: 'actions', header: '', cellClassName: 'text-right', render: () => <Button variant="ghost" size="xs">Manage</Button> },
        ]}
        data={MOCK_SERVICES}
        rowKey={(r: ServiceData) => r.id}
      />
    </Card>
  );

  const renderBillableTab = () => (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-[var(--primary-text)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Billable Items</h3>
        </div>
        <Button variant="outline" size="sm"><Plus className="h-3.5 w-3.5 mr-1.5" />Add Billable Item</Button>
      </div>
      <DataTable
        columns={[
          { key: 'description', header: 'Description', render: () => <span className="text-sm text-[var(--foreground)]">Monthly retainer - SEO Growth</span> },
          { key: 'amount', header: 'Amount', render: () => <span className="font-mono text-sm text-[var(--foreground)]">$999.00</span> },
          { key: 'cycle', header: 'Billing Cycle', render: () => <span className="text-sm text-[var(--muted-foreground)]">Monthly</span> },
          { key: 'nextDate', header: 'Next Bill Date', render: () => <span className="text-sm text-[var(--muted-foreground)]">2026-12-24</span> },
          { key: 'status', header: 'Status', render: () => <Badge tone="success" variant="sm">Active</Badge> },
          { key: 'actions', header: '', cellClassName: 'text-right', render: () => <Button variant="ghost" size="xs">Edit</Button> },
        ]}
        data={[{id: '1'}]}
        rowKey={() => '1'}
      />
    </Card>
  );

  const renderInvoicesTab = () => (
    <div className="space-y-4">
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[var(--primary-text)]" />
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Invoices</h3>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowNewNote(true)}>
              <Plus className="h-3.5 w-3.5 mr-1.5" /> Create Invoice
            </Button>
            <Button variant="outline" size="sm">
              <Plus className="h-3.5 w-3.5 mr-1.5" /> Add Funds Invoice
            </Button>
          </div>
        </div>
        {showNewNote && (
          <form onSubmit={handleCreateInvoice} className="space-y-3 p-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input label="Amount ($)" type="number" value={newInvoiceAmount} onChange={(e) => setNewInvoiceAmount(e.target.value)} required placeholder="0.00" />
              <Input label="Description" value={newInvoiceDescription} onChange={(e) => setNewInvoiceDescription(e.target.value)} required placeholder="Service description" />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => { setShowNewNote(false); setNewInvoiceAmount(''); setNewInvoiceDescription(''); }}>Cancel</Button>
              <Button type="submit" size="sm">Create Invoice</Button>
            </div>
          </form>
        )}
        <DataTable
          columns={[
            { key: 'number', header: 'Invoice', render: (row: InvoiceData) => <span className="font-mono text-sm font-medium text-[var(--foreground)]">{row.number}</span> },
            { key: 'status', header: 'Status', render: (row: InvoiceData) => <Badge tone={row.status === 'PAID' ? 'success' : row.status === 'OVERDUE' ? 'danger' : row.status === 'UNPAID' ? 'warning' : 'neutral'} variant="sm">{row.status}</Badge> },
            { key: 'amount', header: 'Amount', render: (row: InvoiceData) => <span className="font-mono text-sm text-[var(--foreground)]">${row.amount.toFixed(2)}</span> },
            { key: 'dueDate', header: 'Due Date', render: (row: InvoiceData) => <span className="text-sm text-[var(--muted-foreground)]">{row.dueDate}</span> },
            { key: 'paidDate', header: 'Paid Date', render: (row: InvoiceData) => <span className="text-sm text-[var(--muted-foreground)]">{row.paidDate || '—'}</span> },
            { key: 'items', header: 'Items', render: (row: InvoiceData) => <span className="text-sm text-[var(--muted-foreground)] truncate max-w-xs">{row.items}</span> },
            { key: 'actions', header: '', cellClassName: 'text-right', render: () => <Button variant="ghost" size="xs">View</Button> },
          ]}
          data={MOCK_INVOICES}
          rowKey={(r: InvoiceData) => r.id}
        />
      </Card>
    </div>
  );

  const renderTransactionsTab = () => (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Wallet className="h-4 w-4 text-[var(--primary-text)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Transactions</h3>
        </div>
      </div>
      <DataTable
        columns={[
          { key: 'date', header: 'Date', render: (row: TransactionData) => <span className="text-sm text-[var(--muted-foreground)]">{row.date}</span> },
          { key: 'type', header: 'Type', render: (row: TransactionData) => <Badge tone={row.type === 'CREDIT' ? 'success' : 'danger'} variant="sm">{row.type}</Badge> },
          { key: 'amount', header: 'Amount', render: (row: TransactionData) => <span className={`font-mono text-sm ${row.type === 'CREDIT' ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>{row.type === 'CREDIT' ? '+' : '-'}$${row.amount.toFixed(2)}</span> },
          { key: 'description', header: 'Description', render: (row: TransactionData) => <span className="text-sm text-[var(--foreground)]">{row.description}</span> },
          { key: 'reference', header: 'Reference', render: (row: TransactionData) => <span className="font-mono text-xs text-[var(--muted-foreground)]">{row.reference}</span> },
        ]}
        data={MOCK_TRANSACTIONS}
        rowKey={(r: TransactionData) => r.id}
      />
    </Card>
  );

  const renderTicketsTab = () => (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-[var(--primary-text)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Support Tickets</h3>
        </div>
        <Button variant="outline" size="sm"><Plus className="h-3.5 w-3.5 mr-1.5" />New Ticket</Button>
      </div>
      <DataTable
        columns={[
          { key: 'number', header: 'Ticket', render: (row: TicketData) => <span className="font-mono text-sm font-medium text-[var(--foreground)]">{row.number}</span> },
          { key: 'subject', header: 'Subject', render: (row: TicketData) => <span className="text-sm text-[var(--foreground)]">{row.subject}</span> },
          { key: 'status', header: 'Status', render: (row: TicketData) => <Badge tone={row.status === 'OPEN' ? 'primary' : row.status === 'RESOLVED' ? 'success' : row.status === 'IN_PROGRESS' ? 'warning' : 'neutral'} variant="sm">{row.status}</Badge> },
          { key: 'priority', header: 'Priority', render: (row: TicketData) => <Badge tone={row.priority === 'URGENT' ? 'danger' : row.priority === 'HIGH' ? 'warning' : 'neutral'} variant="sm">{row.priority}</Badge> },
          { key: 'department', header: 'Department', render: (row: TicketData) => <span className="text-sm text-[var(--muted-foreground)]">{row.department}</span> },
          { key: 'createdAt', header: 'Created', render: (row: TicketData) => <span className="text-sm text-[var(--muted-foreground)]">{row.createdAt}</span> },
          { key: 'actions', header: '', cellClassName: 'text-right', render: () => <Button variant="ghost" size="xs">View</Button> },
        ]}
        data={MOCK_TICKETS}
        rowKey={(r: TicketData) => r.id}
      />
    </Card>
  );

  const renderEmailsTab = () => (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Send className="h-4 w-4 text-[var(--primary-text)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Emails Sent to Client</h3>
        </div>
        <Button variant="outline" size="sm"><Plus className="h-3.5 w-3.5 mr-1.5" />Compose Email</Button>
      </div>
      <DataTable
        columns={[
          { key: 'subject', header: 'Subject', render: (row: EmailData) => <div className={`${row.read ? '' : 'font-semibold'} text-sm text-[var(--foreground)]`}>{row.subject}</div> },
          { key: 'sentAt', header: 'Sent At', render: (row: EmailData) => <span className="text-sm text-[var(--muted-foreground)]">{new Date(row.sentAt).toLocaleDateString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span> },
          { key: 'read', header: 'Status', render: (row: EmailData) => <Badge tone={row.read ? 'success' : 'primary'} variant="sm">{row.read ? 'Read' : 'Unread'}</Badge> },
          { key: 'actions', header: '', cellClassName: 'text-right', render: () => <Button variant="ghost" size="xs"><Eye className="h-3.5 w-3.5" /></Button> },
        ]}
        data={MOCK_EMAILS}
        rowKey={(r: EmailData) => r.id}
      />
    </Card>
  );

  const renderNotesTab = () => (
    <div className="space-y-4">
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[var(--primary-text)]" />
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Notes</h3>
          </div>
          <Button variant="outline" size="sm" onClick={() => setShowNewNote(true)}>
            <Plus className="h-3.5 w-3.5 mr-1.5" /> Add Note
          </Button>
        </div>
        {showNewNote && (
          <form onSubmit={handleAddNote} className="space-y-3 p-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
            <Textarea label="Note Content" value={newNoteContent} onChange={(e) => setNewNoteContent(e.target.value)} rows={3} required placeholder="Enter your note..." />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => { setShowNewNote(false); setNewNoteContent(''); }}>Cancel</Button>
              <Button type="submit" size="sm">Add Note</Button>
            </div>
          </form>
        )}
        <div className="space-y-3">
          {MOCK_NOTES.map((note) => (
            <div key={note.id} className="p-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <p className="text-sm text-[var(--foreground)]">{note.content}</p>
                  <p className="text-xs text-[var(--muted-foreground)] mt-1">By {note.author} · {new Date(note.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                </div>
                <Button variant="ghost" size="xs"><MoreVertical className="h-3.5 w-3.5" /></Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );

  const renderLogTab = () => (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[var(--primary-text)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Activity Log</h3>
        </div>
      </div>
      <DataTable
        columns={[
          { key: 'timestamp', header: 'Timestamp', render: (row: LogEntry) => <span className="font-mono text-xs text-[var(--muted-foreground)]">{new Date(row.timestamp).toLocaleString()}</span> },
          { key: 'actor', header: 'Actor', render: (row: LogEntry) => <span className="text-sm font-medium text-[var(--foreground)]">{row.actor}</span> },
          { key: 'action', header: 'Action', render: (row: LogEntry) => <Badge tone="primary" variant="sm">{row.action}</Badge> },
          { key: 'details', header: 'Details', render: (row: LogEntry) => <span className="text-sm text-[var(--foreground)]">{row.details}</span> },
        ]}
        data={MOCK_LOGS}
        rowKey={(r: LogEntry) => r.id}
      />
    </Card>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'summary': return renderSummaryTab();
      case 'profile': return renderProfileTab();
      case 'users': return renderUsersTab();
      case 'contacts': return renderContactsTab();
      case 'products': return renderProductsTab();
      case 'billable': return renderBillableTab();
      case 'invoices': return renderInvoicesTab();
      case 'transactions': return renderTransactionsTab();
      case 'tickets': return renderTicketsTab();
      case 'emails': return renderEmailsTab();
      case 'notes': return renderNotesTab();
      case 'log': return renderLogTab();
      default: return renderSummaryTab();
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Manage Customer · ${client.organization}`}
        subtitle={client.name}
        actions={
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-[var(--muted)]/50 p-1.5 rounded-lg border border-[var(--border)]">
              <span className="text-[11px] font-semibold text-[var(--muted-foreground)] px-1">Active Role:</span>
              <div className="inline-flex rounded-md p-0.5 bg-[var(--card)] border border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setCurrentStaffRole('ADMIN')}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold transition-all ${
                    currentStaffRole === 'ADMIN' ? 'bg-[var(--primary)] text-white shadow-xs' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                  }`}
                >
                  Super Admin
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStaffRole('STAFF')}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold transition-all ${
                    currentStaffRole === 'STAFF' ? 'bg-[var(--primary)] text-white shadow-xs' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                  }`}
                >
                  Support Staff
                </button>
              </div>
            </div>
            <Button
              size="sm"
              variant="primary"
              onClick={handleInitiateLoginAsClient}
              disabled={loggingIn}
            >
              <User className="w-3.5 h-3.5 mr-1.5" />
              {loggingIn ? 'Connecting...' : 'Login as Client'}
            </Button>
          </div>
        }
      />

      {toast && (
        <div className="cpki-card-insight px-4 py-2.5 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-1">
          {TABS.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="flex items-center justify-center gap-1.5 text-xs">
              <tab.icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab}>
          {renderTabContent()}
        </TabsContent>
      </Tabs>

      {/* Staff Support PIN Verification Modal */}
      <Modal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
        title="Staff Authorization · Customer Support PIN Required"
        maxWidth="460px"
      >
        <form onSubmit={handleVerifyPinAndLogin} className="space-y-4">
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Staff Security Gate
            </div>
            <p>
              Support staff members must enter the customer&apos;s verified 6-digit Support PIN before logging in as client <strong>{client.name}</strong>.
            </p>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--foreground)]">6-Digit Support PIN *</label>
            <Input
              required
              autoFocus
              type="password"
              maxLength={6}
              placeholder="e.g. 489210"
              value={enteredPin}
              onChange={(e) => { setEnteredPin(e.target.value); setPinError(null); }}
              className="text-center font-mono text-base tracking-widest font-bold"
            />
            {pinError && <p className="text-xs text-rose-500 font-semibold">{pinError}</p>}
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border)]">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsPinModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm" disabled={loggingIn}>
              {loggingIn ? 'Authenticating...' : 'Verify PIN & Login'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}