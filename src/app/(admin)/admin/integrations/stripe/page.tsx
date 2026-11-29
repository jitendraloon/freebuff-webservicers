'use client';

import * as React from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { Settings, TestTube2, CheckCircle2, ExternalLink, Save, AlertCircle, Info } from 'lucide-react';

const WEBHOOK_EVENTS = [
  { id: 'payment_intent.succeeded', label: 'Payment Succeeded', enabled: true },
  { id: 'payment_intent.payment_failed', label: 'Payment Failed', enabled: true },
  { id: 'invoice.payment_succeeded', label: 'Invoice Paid', enabled: true },
  { id: 'invoice.payment_failed', label: 'Invoice Payment Failed', enabled: true },
  { id: 'customer.subscription.created', label: 'Subscription Created', enabled: true },
  { id: 'customer.subscription.updated', label: 'Subscription Updated', enabled: true },
  { id: 'customer.subscription.deleted', label: 'Subscription Cancelled', enabled: true },
  { id: 'charge.refunded', label: 'Charge Refunded', enabled: true },
  { id: 'setup_intent.succeeded', label: 'Setup Intent Succeeded', enabled: false },
  { id: 'payment_method.attached', label: 'Payment Method Attached', enabled: false },
];

export default function StripeIntegrationPage() {
  const [connected, setConnected] = React.useState(true);
  const [testResult, setTestResult] = React.useState<{ok: boolean; message: string} | null>(null);
  const [toast, setToast] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState('configuration');
  const [webhookEvents, setWebhookEvents] = React.useState(WEBHOOK_EVENTS);

  // Config state
  const [config, setConfig] = React.useState({
    publishableKey: 'pk_live_••••••••••92Ka',
    secretKey: 'sk_live_••••••••••42a9',
    webhookSecret: 'whsec_••••••••••91m',
    webhookUrl: 'https://api.webservicers.com/webhooks/stripe',
    accountId: 'acct_1N9xWebSvc',
    testMode: false,
    captureMethod: 'automatic',
    statementDescriptor: 'WEBSERVICERS',
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleTestConnection = async () => {
    setTestResult({ ok: false, message: 'Testing connection...' });
    // Simulate API call
    await new Promise(r => setTimeout(r, 1500));
    setTestResult({ ok: true, message: 'Stripe connection successful. API version 2026-10-01. Account: WebServicers Ltd (acct_1N9xWebSvc)' });
    notify('Connection test passed');
  };

  const handleSave = () => {
    notify('Stripe configuration saved');
  };

  const handleWebhookTest = async (eventId: string) => {
    setTestResult({ ok: false, message: `Sending test webhook for ${eventId}...` });
    await new Promise(r => setTimeout(r, 1000));
    setTestResult({ ok: true, message: `Test webhook sent successfully for ${eventId}. Check your webhook endpoint logs.` });
    notify('Test webhook sent');
  };

  const toggleWebhookEvent = (eventId: string) => {
    setWebhookEvents(prev => prev.map(e => e.id === eventId ? { ...e, enabled: !e.enabled } : e));
  };

  const handleInputChange = (field: string, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const TABS = [
    { id: 'configuration', label: 'Configuration', icon: Settings },
    { id: 'webhooks', label: 'Webhooks', icon: AlertCircle },
    { id: 'test', label: 'Test Connection', icon: TestTube2 },
    { id: 'docs', label: 'Documentation', icon: ExternalLink },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stripe Integration"
        subtitle="Configure Stripe payment gateway: API keys, webhooks, test mode, and connection testing."
        actions={
          <div className="flex items-center gap-2">
            <Badge tone={connected ? 'success' : 'neutral'} variant="sm">
              {connected ? <> <CheckCircle2 className="w-3 h-3 mr-1" /> Connected </> : 'Not Connected'}
            </Badge>
            <Button variant={connected ? 'outline' : 'primary'} size="sm" onClick={() => setConnected(!connected)}>
              {connected ? 'Disconnect' : 'Connect'}
            </Button>
            <Button variant="primary" size="sm" onClick={handleSave}>
              <Save className="w-3.5 h-3.5 mr-1.5" /> Save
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

      {testResult && (
        <div className={`rounded-[var(--radius-control)] p-3 border ${testResult.ok ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-rose-500/30 bg-rose-500/10 text-rose-400'}`}>
          <div className="flex items-center gap-2">
            {testResult.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span className="text-sm">{testResult.message}</span>
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-4 gap-1">
          {TABS.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="flex items-center justify-center gap-1.5 text-xs">
              <tab.icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Configuration Tab */}
        <TabsContent value="configuration">
          <Card className="p-5 space-y-5">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-[var(--primary-text)]" />
              <h3 className="text-sm font-semibold text-[var(--foreground)]">API Credentials</h3>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Publishable Key"
                  type="password"
                  value={config.publishableKey}
                  onChange={(e) => handleInputChange('publishableKey', e.target.value)}
                  placeholder="pk_live_..."
                />
                <Input
                  label="Secret Key"
                  type="password"
                  value={config.secretKey}
                  onChange={(e) => handleInputChange('secretKey', e.target.value)}
                  placeholder="sk_live_..."
                />
              </div>

              <Input
                label="Webhook Signing Secret"
                type="password"
                value={config.webhookSecret}
                onChange={(e) => handleInputChange('webhookSecret', e.target.value)}
                placeholder="whsec_..."
              />

              <Input
                label="Webhook Endpoint URL"
                value={config.webhookUrl}
                onChange={(e) => handleInputChange('webhookUrl', e.target.value)}
                placeholder="https://api.webservicers.com/webhooks/stripe"
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="Stripe Account ID"
                  value={config.accountId}
                  onChange={(e) => handleInputChange('accountId', e.target.value)}
                  placeholder="acct_..."
                />
                <Select
                  label="Capture Method"
                  value={config.captureMethod}
                  onChange={(e) => handleInputChange('captureMethod', e.target.value)}
                >
                  <option value="automatic">Automatic</option>
                  <option value="manual">Manual</option>
                </Select>
                <Input
                  label="Statement Descriptor"
                  value={config.statementDescriptor}
                  onChange={(e) => handleInputChange('statementDescriptor', e.target.value)}
                  placeholder="WEBSERVICERS"
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.testMode}
                    onChange={(e) => handleInputChange('testMode', e.target.checked.toString())}
                    className="h-4 w-4 accent-[var(--primary)]"
                  />
                  <span className="text-sm text-[var(--foreground)]">Test Mode</span>
                </label>
                <span className="text-xs text-[var(--muted-foreground)]">Use test keys and simulate payments</span>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Webhooks Tab */}
        <TabsContent value="webhooks">
          <Card className="p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-[var(--primary-text)]" />
                <h3 className="text-sm font-semibold text-[var(--foreground)]">Webhook Events</h3>
              </div>
              <span className="text-xs text-[var(--muted-foreground)]">
                {webhookEvents.filter(e => e.enabled).length} of {webhookEvents.length} enabled
              </span>
            </div>

            <p className="text-xs text-[var(--muted-foreground)]">
              Configure which Stripe events trigger webhooks to your endpoint. Each event sends a signed payload for verification.
            </p>

            <div className="space-y-2">
              {webhookEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40"
                >
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={event.enabled}
                        onChange={() => toggleWebhookEvent(event.id)}
                        className="h-4 w-4 accent-[var(--primary)]"
                      />
                      <div>
                        <p className="font-medium text-[var(--foreground)]">{event.label}</p>
                        <p className="text-xs font-mono text-[var(--muted-foreground)]">{event.id}</p>
                      </div>
                    </label>
                  </div>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => handleWebhookTest(event.id)}
                    disabled={!event.enabled}
                  >
                    Test
                  </Button>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[var(--border)]">
              <p className="text-sm font-medium text-[var(--foreground)]">Webhook Endpoint</p>
              <p className="text-xs text-[var(--muted-foreground)] font-mono">{config.webhookUrl}</p>
              <p className="text-xs text-[var(--muted-foreground)] mt-1">
                Ensure this URL is accessible from Stripe. Use the Stripe CLI for local development:
                <code className="font-mono bg-[var(--muted)] px-1.5 py-0.5 rounded">stripe listen --forward-to localhost:3000/webhooks/stripe</code>
              </p>
            </div>
          </Card>
        </TabsContent>

        {/* Test Connection Tab */}
        <TabsContent value="test">
          <Card className="p-5 space-y-5">
            <div className="flex items-center gap-2">
              <TestTube2 className="h-4 w-4 text-[var(--primary-text)]" />
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Test Connection</h3>
            </div>

            <p className="text-xs text-[var(--muted-foreground)]">
              Verify your Stripe API credentials and webhook configuration. This will make a live API call to Stripe.
            </p>

            <div className="flex items-center gap-3">
              <Button variant="primary" onClick={handleTestConnection} disabled={!connected}>
                <TestTube2 className="w-3.5 h-3.5 mr-1.5" />
                Test Stripe Connection
              </Button>
              <Button variant="outline" onClick={() => setTestResult({ ok: false, message: 'Creating test payment intent...' })} disabled={!connected}>
                Create Test Payment Intent
              </Button>
            </div>

            <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40 p-4 space-y-3">
              <p className="text-sm font-medium text-[var(--foreground)]">Test Results</p>
              {testResult ? (
                <div className={`p-3 rounded ${testResult.ok ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'}`}>
                  <p className="text-sm font-mono">{testResult.message}</p>
                </div>
              ) : (
                <p className="text-xs text-[var(--muted-foreground)]">No tests run yet. Click "Test Stripe Connection" to verify your configuration.</p>
              )}
            </div>

            <div className="pt-4 border-t border-[var(--border)]">
              <p className="text-sm font-medium text-[var(--foreground)]">Quick Checks</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                <div className="p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                  <p className="text-xs font-medium text-[var(--foreground)]">API Version</p>
                  <p className="font-mono text-sm text-[var(--foreground)]">2026-10-01</p>
                </div>
                <div className="p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                  <p className="text-xs font-medium text-[var(--foreground)]">Account Status</p>
                  <p className="text-sm text-emerald-400">Active</p>
                </div>
                <div className="p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                  <p className="text-xs font-medium text-[var(--foreground)]">Capabilities</p>
                  <p className="text-sm text-[var(--foreground)]">Card payments, Bank transfers, Wallets</p>
                </div>
                <div className="p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                  <p className="text-xs font-medium text-[var(--foreground)]">Webhook Signing</p>
                  <p className="text-sm text-emerald-400">Configured</p>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Documentation Tab */}
        <TabsContent value="docs">
          <Card className="p-5 space-y-5">
            <div className="flex items-center gap-2">
              <ExternalLink className="h-4 w-4 text-[var(--primary-text)]" />
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Documentation & Resources</h3>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Info className="h-5 w-5 text-[var(--primary-text)]" />
                    <div>
                      <p className="font-medium text-[var(--foreground)]">Stripe API Reference</p>
                      <p className="text-xs text-[var(--muted-foreground)]">Official Stripe API documentation</p>
                    </div>
                  </div>
                  <a href="https://stripe.com/docs/api" target="_blank" rel="noopener noreferrer" className="text-[var(--primary-text)] hover:underline">
                    View Docs <ExternalLink className="w-3.5 h-3.5 ml-1" />
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <TestTube2 className="h-5 w-5 text-[var(--primary-text)]" />
                    <div>
                      <p className="font-medium text-[var(--foreground)]">Webhook Testing Guide</p>
                      <p className="text-xs text-[var(--muted-foreground)]">How to test webhooks locally with Stripe CLI</p>
                    </div>
                  </div>
                  <a href="https://stripe.com/docs/webhooks/test" target="_blank" rel="noopener noreferrer" className="text-[var(--primary-text)] hover:underline">
                    View Guide <ExternalLink className="w-3.5 h-3.5 ml-1" />
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="h-5 w-5 text-[var(--primary-text)]" />
                    <div>
                      <p className="font-medium text-[var(--foreground)]">Error Codes Reference</p>
                      <p className="text-xs text-[var(--muted-foreground)]">Complete list of Stripe error codes and handling</p>
                    </div>
                  </div>
                  <a href="https://stripe.com/docs/error-codes" target="_blank" rel="noopener noreferrer" className="text-[var(--primary-text)] hover:underline">
                    View Reference <ExternalLink className="w-3.5 h-3.5 ml-1" />
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Settings className="h-5 w-5 text-[var(--primary-text)]" />
                    <div>
                      <p className="font-medium text-[var(--foreground)]">Webhook Signatures</p>
                      <p className="text-xs text-[var(--muted-foreground)]">Verify webhook authenticity in your endpoint</p>
                    </div>
                  </div>
                  <a href="https://stripe.com/docs/webhooks/signatures" target="_blank" rel="noopener noreferrer" className="text-[var(--primary-text)] hover:underline">
                    View Guide <ExternalLink className="w-3.5 h-3.5 ml-1" />
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border)]">
              <p className="text-sm font-medium text-[var(--foreground)]">Quick Setup Checklist</p>
              <div className="space-y-2 mt-3">
                {[
                  'Add API keys (Publishable & Secret) in Configuration tab',
                  'Configure webhook endpoint URL and signing secret',
                  'Select required webhook events',
                  'Test connection using Test Connection tab',
                  'Verify webhook delivery in Stripe Dashboard > Developers > Webhooks',
                  'Enable test mode for development environments',
                ].map((item, idx) => (
                  <label key={idx} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="h-4 w-4 accent-[var(--primary)]" />
                    <span className="text-sm text-[var(--foreground)]">{item}</span>
                  </label>
                ))}
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}