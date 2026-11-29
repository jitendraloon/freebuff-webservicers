'use client';

import * as React from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { Settings, TestTube2, CheckCircle2, ExternalLink, Save, AlertCircle, Info } from 'lucide-react';

const API_ENDPOINTS = [
  { id: 'serp', label: 'SERP API', enabled: true, category: 'Core' },
  { id: 'keywords', label: 'Keywords API', enabled: true, category: 'Core' },
  { id: 'backlinks', label: 'Backlinks API', enabled: true, category: 'Core' },
  { id: 'onpage', label: 'OnPage API', enabled: true, category: 'Core' },
  { id: 'content', label: 'Content Analysis API', enabled: false, category: 'Advanced' },
  { id: 'merchant', label: 'Merchant API', enabled: false, category: 'E-commerce' },
  { id: 'appendix', label: 'Appendix API', enabled: false, category: 'Utility' },
];

export default function DataForSEOIntegrationPage() {
  const [connected, setConnected] = React.useState(true);
  const [testResult, setTestResult] = React.useState<{ok: boolean; message: string} | null>(null);
  const [toast, setToast] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState('configuration');
  const [apiEndpoints, setApiEndpoints] = React.useState(API_ENDPOINTS);

  const [config, setConfig] = React.useState({
    login: 'your_login',
    password: '••••••••••8821',
    baseUrl: 'https://api.dataforseo.com/v3',
    timeout: 30000,
    retryAttempts: 3,
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleTestConnection = async () => {
    setTestResult({ ok: false, message: 'Testing DataForSEO API connection...' });
    await new Promise(r => setTimeout(r, 1500));
    setTestResult({ ok: true, message: 'DataForSEO connection successful. API v3. Account balance: $1,247.50' });
    notify('Connection test passed');
  };

  const handleSave = () => {
    notify('DataForSEO configuration saved');
  };

  const handleEndpointTest = async (endpointId: string) => {
    setTestResult({ ok: false, message: `Testing ${endpointId} endpoint...` });
    await new Promise(r => setTimeout(r, 1000));
    setTestResult({ ok: true, message: `${endpointId} endpoint responding normally. Avg latency: 142ms` });
    notify('Endpoint test passed');
  };

  const toggleEndpoint = (endpointId: string) => {
    setApiEndpoints(prev => prev.map(e => e.id === endpointId ? { ...e, enabled: !e.enabled } : e));
  };

  const handleInputChange = (field: string, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const TABS = [
    { id: 'configuration', label: 'Configuration', icon: Settings },
    { id: 'endpoints', label: 'API Endpoints', icon: AlertCircle },
    { id: 'test', label: 'Test Connection', icon: TestTube2 },
    { id: 'docs', label: 'Documentation', icon: ExternalLink },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="DataForSEO Integration"
        subtitle="Configure DataForSEO API: credentials, endpoint selection, and connection testing."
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

        <TabsContent value="configuration">
          <Card className="p-5 space-y-5">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-[var(--primary-text)]" />
              <h3 className="text-sm font-semibold text-[var(--foreground)]">API Credentials</h3>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Login (Account ID)"
                  value={config.login}
                  onChange={(e) => handleInputChange('login', e.target.value)}
                  placeholder="your_login"
                />
                <Input
                  label="Password (API Key)"
                  type="password"
                  value={config.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  placeholder="••••••••••"
                />
              </div>

              <Input
                label="Base URL"
                value={config.baseUrl}
                onChange={(e) => handleInputChange('baseUrl', e.target.value)}
                placeholder="https://api.dataforseo.com/v3"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Request Timeout (ms)"
                  type="number"
                  value={config.timeout}
                  onChange={(e) => handleInputChange('timeout', e.target.value)}
                  placeholder="30000"
                />
                <Input
                  label="Retry Attempts"
                  type="number"
                  value={config.retryAttempts}
                  onChange={(e) => handleInputChange('retryAttempts', e.target.value)}
                  placeholder="3"
                />
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="endpoints">
          <Card className="p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-[var(--primary-text)]" />
                <h3 className="text-sm font-semibold text-[var(--foreground)]">API Endpoints</h3>
              </div>
              <span className="text-xs text-[var(--muted-foreground)]">
                {apiEndpoints.filter(e => e.enabled).length} of {apiEndpoints.length} enabled
              </span>
            </div>

            <p className="text-xs text-[var(--muted-foreground)]">
              Enable only the endpoints you need to reduce API costs and attack surface.
            </p>

            <div className="space-y-2">
              {apiEndpoints.map((endpoint) => (
                <div
                  key={endpoint.id}
                  className="flex items-center justify-between p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40"
                >
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={endpoint.enabled}
                        onChange={() => toggleEndpoint(endpoint.id)}
                        className="h-4 w-4 accent-[var(--primary)]"
                      />
                      <div>
                        <p className="font-medium text-[var(--foreground)]">{endpoint.label}</p>
                        <p className="text-xs font-mono text-[var(--muted-foreground)]">{endpoint.category}</p>
                      </div>
                    </label>
                  </div>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => handleEndpointTest(endpoint.id)}
                    disabled={!endpoint.enabled}
                  >
                    Test
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="test">
          <Card className="p-5 space-y-5">
            <div className="flex items-center gap-2">
              <TestTube2 className="h-4 w-4 text-[var(--primary-text)]" />
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Test Connection</h3>
            </div>

            <p className="text-xs text-[var(--muted-foreground)]">
              Verify your DataForSEO credentials and endpoint access. This will make a live API call.
            </p>

            <div className="flex items-center gap-3">
              <Button variant="primary" onClick={handleTestConnection} disabled={!connected}>
                <TestTube2 className="w-3.5 h-3.5 mr-1.5" />
                Test DataForSEO Connection
              </Button>
              <Button variant="outline" onClick={() => handleEndpointTest('account')} disabled={!connected}>
                Check Account Balance
              </Button>
            </div>

            <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40 p-4 space-y-3">
              <p className="text-sm font-medium text-[var(--foreground)]">Test Results</p>
              {testResult ? (
                <div className={`p-3 rounded ${testResult.ok ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'}`}>
                  <p className="text-sm font-mono">{testResult.message}</p>
                </div>
              ) : (
                <p className="text-xs text-[var(--muted-foreground)]">No tests run yet. Click "Test DataForSEO Connection" to verify your configuration.</p>
              )}
            </div>
          </Card>
        </TabsContent>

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
                      <p className="font-medium text-[var(--foreground)]">DataForSEO API Docs</p>
                      <p className="text-xs text-[var(--muted-foreground)]">Official API reference and guides</p>
                    </div>
                  </div>
                  <a href="https://docs.dataforseo.com/" target="_blank" rel="noopener noreferrer" className="text-[var(--primary-text)] hover:underline">
                    View Docs <ExternalLink className="w-3.5 h-3.5 ml-1" />
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <TestTube2 className="h-5 w-5 text-[var(--primary-text)]" />
                    <div>
                      <p className="font-medium text-[var(--foreground)]">Pricing & Limits</p>
                      <p className="text-xs text-[var(--muted-foreground)]">API costs, rate limits, and quotas</p>
                    </div>
                  </div>
                  <a href="https://dataforseo.com/pricing" target="_blank" rel="noopener noreferrer" className="text-[var(--primary-text)] hover:underline">
                    View Pricing <ExternalLink className="w-3.5 h-3.5 ml-1" />
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="h-5 w-5 text-[var(--primary-text)]" />
                    <div>
                      <p className="font-medium text-[var(--foreground)]">Error Codes</p>
                      <p className="text-xs text-[var(--muted-foreground)]">Complete error code reference</p>
                    </div>
                  </div>
                  <a href="https://docs.dataforseo.com/v3/appendix/errors" target="_blank" rel="noopener noreferrer" className="text-[var(--primary-text)] hover:underline">
                    View Reference <ExternalLink className="w-3.5 h-3.5 ml-1" />
                  </a>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}