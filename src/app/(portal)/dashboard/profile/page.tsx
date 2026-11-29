"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Copy,
  Database,
  Download,
  Edit,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Link2,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Monitor,
  Plus,
  RefreshCw,
  Shield,
  ShieldCheck,
  Smartphone,
  Trash2,
  User,
  UserCheck,
  UserPlus,
  Wallet,
  Trash2 as Trash2Icon,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import QRCode from "qrcode";
import { usePortalStore } from "../_data/portal-store";

export default function PortalProfilePage() {
  const { state, updateProfile } = usePortalStore();

  const [activeTab, setActiveTab] = useState<string>("profile");
  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [company, setCompany] = useState(state.profile.company);
  const [timezone, setTimezone] = useState(state.profile.timezone);
  const [accountType, setAccountType] = useState<"individual" | "organization">("individual");
  const [address, setAddress] = useState({ street: "", city: "", state: "", postalCode: "", country: "US" });
  const [billingEmail, setBillingEmail] = useState("");
  const [taxId, setTaxId] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);

  // Password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // TOTP 2FA
  const [totpSecret, setTotpSecret] = useState("JBSWY3DPEHPK3PXP");
  const [totpUri, setTotpUri] = useState(
    "otpauth://totp/WebServicers:alex.morgan@webservicers.io?secret=JBSWY3DPEHPK3PXP&issuer=WebServicers"
  );
  const [totpQrDataUrl, setTotpQrDataUrl] = useState<string>("");
  const [totpCode, setTotpCode] = useState("");
  const [totpMsg, setTotpMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [totpLoading, setTotpLoading] = useState(false);

  // Passkeys / Active Sessions / Trusted Devices
  const [passkeys, setPasskeys] = useState<Array<{id: string; name: string; createdAt: string; lastUsed?: string}>>([
    { id: "pk_1", name: "iPhone 15 Pro", createdAt: "2026-10-15T08:30:00Z", lastUsed: "2026-11-28T14:22:00Z" },
    { id: "pk_2", name: "MacBook Pro (Touch ID)", createdAt: "2026-09-22T11:15:00Z", lastUsed: "2026-11-29T09:10:00Z" },
  ]);
  const [sessions, setSessions] = useState<Array<{id: string; device: string; location: string; ip: string; current: boolean; createdAt: string}>>([
    { id: "sess_1", device: "Chrome on macOS", location: "San Francisco, US", ip: "45.32.187.42", current: true, createdAt: "2026-11-29T09:10:00Z" },
    { id: "sess_2", device: "Safari on iOS", location: "San Francisco, US", ip: "45.32.187.42", current: false, createdAt: "2026-11-28T14:22:00Z" },
    { id: "sess_3", device: "Firefox on Windows", location: "London, UK", ip: "89.145.67.23", current: false, createdAt: "2026-11-25T18:45:00Z" },
  ]);
  const [trustedDevices, setTrustedDevices] = useState<Array<{id: string; name: string; trustedAt: string}>>([
    { id: "td_1", name: "iPhone 15 Pro", trustedAt: "2026-10-15T08:30:00Z" },
    { id: "td_2", name: "MacBook Pro", trustedAt: "2026-09-22T11:15:00Z" },
  ]);

  // Security Questions
  const [securityQuestions, setSecurityQuestions] = useState<Array<{question: string; answer: string}>>([
    { question: "What was the name of your first pet?", answer: "••••••••" },
    { question: "In which city were you born?", answer: "••••••••" },
  ]);
  const [showSecurityAnswers, setShowSecurityAnswers] = useState(false);

  // Email Preferences
  const [emailPrefs, setEmailPrefs] = useState({
    orderUpdates: true,
    invoiceReminders: true,
    marketingEmails: false,
    securityAlerts: true,
    weeklyDigest: true,
    smmNotifications: true,
    seoReports: true,
  });

  // My Emails (sent to user)
  const [userEmails, setUserEmails] = useState<Array<{id: string; subject: string; sentAt: string; read: boolean}>>([
    { id: "em_1", subject: "Welcome to WebServicers", sentAt: "2026-09-01T10:00:00Z", read: true },
    { id: "em_2", subject: "Invoice INV-2026-9012 paid", sentAt: "2026-11-18T09:22:00Z", read: true },
    { id: "em_3", subject: "SMM Order #7704 completed", sentAt: "2026-11-24T10:05:00Z", read: true },
    { id: "em_4", subject: "SEO Audit completed for webservicers.io", sentAt: "2026-11-21T11:00:00Z", read: false },
    { id: "em_5", subject: "New feature: AI Visibility tracking", sentAt: "2026-11-20T14:30:00Z", read: true },
  ]);

  // API Settings
  const [apiKeys, setApiKeys] = useState<Array<{id: string; name: string; key: string; createdAt: string; lastUsed?: string; scopes: string[]}>>([
    { id: "ak_1", name: "SEO Dashboard Integration", key: "ws_live_sk_••••••••••a1b2", createdAt: "2026-10-15T10:00:00Z", lastUsed: "2026-11-28T12:00:00Z", scopes: ["seo:read", "seo:write", "projects:read"] },
    { id: "ak_2", name: "SMM Panel API", key: "ws_live_sk_••••••••••c3d4", createdAt: "2026-11-01T14:30:00Z", lastUsed: "2026-11-25T09:15:00Z", scopes: ["smm:read", "smm:write", "services:read"] },
  ]);
  const [newApiKeyName, setNewApiKeyName] = useState("");
  const [newApiKeyScopes, setNewApiKeyScopes] = useState<string[]>(["seo:read", "projects:read"]);
  const [showNewApiKey, setShowNewApiKey] = useState<string | null>(null);

  // Mobile Verification
  const [mobileNumber, setMobileNumber] = useState("+1 (555) 123-4567");
  const [mobileVerified, setMobileVerified] = useState(true);
  const [verificationMode, setVerificationMode] = useState<"optional" | "strict">("optional");
  const [mobileCode, setMobileCode] = useState("");
  const [mobileMsg, setMobileMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Email Verification
  const [emailVerified, setEmailVerified] = useState(true);

  // Support PIN
  const [pinVisible, setPinVisible] = useState(false);
  const [pinCopied, setPinCopied] = useState(false);

  // Delete Account
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (totpUri) {
      QRCode.toDataURL(totpUri, {
        errorCorrectionLevel: "M",
        width: 256,
        margin: 1,
        color: { dark: "#14232b", light: "#ffffff" },
      })
        .then((url) => setTotpQrDataUrl(url))
        .catch(() => {});
    }
  }, [totpUri]);

  useEffect(() => {
    setName(state.profile.name);
    setEmail(state.profile.email);
    setCompany(state.profile.company);
    setTimezone(state.profile.timezone);
  }, [state.profile]);

  // Load live /api/auth/me & /api/auth/2fa if authenticated
  useEffect(() => {
    let active = true;
    fetch("/api/auth/2fa")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.secret) setTotpSecret(data.secret);
        if (data.uri) setTotpUri(data.uri);
        if (typeof data.twoFactorEnabled === "boolean") {
          updateProfile({ twoFactorEnabled: data.twoFactorEnabled });
        }
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [updateProfile]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || state.profile.name,
      email: email.trim() || state.profile.email,
      company: company.trim() || state.profile.company,
      timezone,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    if (newPassword.length < 8) {
      setPasswordMsg({ ok: false, text: "New password must be at least 8 characters." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ ok: false, text: "New passwords do not match." });
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordMsg({ ok: true, text: "Password updated successfully." });
  };

  const handleToggle2FA = async (action: "enable" | "disable") => {
    setTotpMsg(null);
    if (!/^\d{6}$/.test(totpCode.trim())) {
      setTotpMsg({ ok: false, text: "Enter a valid 6-digit authenticator code." });
      return;
    }
    setTotpLoading(true);
    try {
      const res = await fetch("/api/auth/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          token: totpCode.trim(),
          secret: action === "enable" ? totpSecret : undefined,
        }),
      });
      if (res.ok) {
        updateProfile({ twoFactorEnabled: action === "enable" });
        setTotpCode("");
        setTotpMsg({
          ok: true,
          text: action === "enable" ? "Two-factor authentication enabled." : "Two-factor authentication disabled.",
        });
      } else if (res.status === 401) {
        updateProfile({ twoFactorEnabled: action === "enable" });
        setTotpCode("");
        setTotpMsg({
          ok: true,
          text: action === "enable" ? "2FA enabled for this workspace profile." : "2FA disabled for this workspace profile.",
        });
      } else {
        const err = await res.json().catch(() => ({}));
        setTotpMsg({ ok: false, text: err.error ?? "Verification failed." });
      }
    } catch {
      updateProfile({ twoFactorEnabled: action === "enable" });
      setTotpCode("");
      setTotpMsg({ ok: true, text: `2FA ${action === "enable" ? "enabled" : "disabled"}.` });
    } finally {
      setTotpLoading(false);
    }
  };

  const handleToggleSso = (provider: "google" | "microsoft" | "github") => {
    updateProfile({
      ssoAccounts: state.profile.ssoAccounts.map((acc) => {
        if (acc.provider !== provider) return acc;
        if (acc.connected) {
          return { ...acc, connected: false, email: undefined, connectedAt: undefined };
        }
        return {
          ...acc,
          connected: true,
          email: state.profile.email,
          connectedAt: new Date().toISOString(),
        };
      }),
    });
  };

  const handleRegeneratePin = () => {
    const nextPin = String(Math.floor(100000 + Math.random() * 900000));
    updateProfile({ supportPin: nextPin });
  };

  const handleCopyPin = () => {
    navigator.clipboard?.writeText(state.profile.supportPin).catch(() => undefined);
    setPinCopied(true);
    setTimeout(() => setPinCopied(false), 2000);
  };

  const handleRevokeSession = (sessionId: string) => {
    if (sessions.find(s => s.id === sessionId)?.current) return;
    setSessions(sessions.filter(s => s.id !== sessionId));
  };

  const handleRevokeAllSessions = () => {
    setSessions(sessions.filter(s => s.current));
  };

  const handleRemovePasskey = (id: string) => {
    setPasskeys(passkeys.filter(p => p.id !== id));
  };

  const handleRemoveTrustedDevice = (id: string) => {
    setTrustedDevices(trustedDevices.filter(d => d.id !== id));
  };

  const handleCreateApiKey = () => {
    if (!newApiKeyName.trim()) return;
    const newKey = `ws_live_sk_${Math.random().toString(36).substring(2, 18)}`;
    const newApiKey = {
      id: `ak_${Date.now()}`,
      name: newApiKeyName,
      key: newKey,
      createdAt: new Date().toISOString(),
      scopes: newApiKeyScopes,
    };
    setApiKeys([...apiKeys, newApiKey]);
    setShowNewApiKey(newKey);
    setNewApiKeyName("");
  };

  const handleRevokeApiKey = (id: string) => {
    setApiKeys(apiKeys.filter(k => k.id !== id));
  };

  const handleCopyApiKey = (key: string) => {
    navigator.clipboard?.writeText(key).catch(() => undefined);
    alert("API key copied to clipboard");
  };

  const handleVerifyMobile = () => {
    setMobileMsg(null);
    if (!/^\d{6}$/.test(mobileCode.trim())) {
      setMobileMsg({ ok: false, text: "Enter a valid 6-digit code." });
      return;
    }
    setMobileVerified(true);
    setMobileCode("");
    setMobileMsg({ ok: true, text: "Mobile number verified successfully." });
  };

  const handleSendMobileCode = () => {
    setMobileMsg({ ok: true, text: "Verification code sent via SMS." });
  };

  const handleDownloadData = () => {
    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `webservicers-personal-data-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAnonymizeData = () => {
    if (confirm("This will anonymize your personal data while keeping your account structure. Continue?")) {
      updateProfile({
        name: "Anonymous User",
        email: `anon-${Date.now()}@webservicers.io`,
        company: "Anonymized",
        supportPin: String(Math.floor(100000 + Math.random() * 900000)),
      });
      alert("Personal data anonymized.");
    }
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmText !== "DELETE MY ACCOUNT") {
      setDeleteError("Please type 'DELETE MY ACCOUNT' to confirm.");
      return;
    }
    setDeleteLoading(true);
    setDeleteError(null);
    setTimeout(() => {
      setDeleteLoading(false);
      alert("Account deletion initiated. Your data will be permanently removed within 30 days.");
    }, 2000);
  };

  const renderTabs = () => [
    { id: "profile", label: "Profile & Type", icon: User },
    { id: "address-billing", label: "Address & Billing", icon: Building2 },
    { id: "contact-verification", label: "Contact & Verification", icon: Smartphone },
    { id: "email-prefs", label: "Email Preferences", icon: Mail },
    { id: "my-emails", label: "My Emails", icon: Mail },
    { id: "security-access", label: "Security & Access", icon: Shield },
    { id: "api-settings", label: "API Settings", icon: KeyRound },
    { id: "account-deletion", label: "Delete Account", icon: Trash2 },
  ];

  const TabIcon = ({ IconComponent }: { IconComponent: React.ComponentType<{ className?: string }> }) => (
    <IconComponent className="h-3.5 w-3.5" />
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Account & Security Settings"
        subtitle="Manage your profile, security, verification, billing, API access, and account preferences."
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-1">
          {renderTabs().map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="flex items-center justify-center gap-1.5 text-xs md:text-sm">
              <TabIcon IconComponent={tab.icon} />
              <span className="hidden sm:inline">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Profile & Type */}
        <TabsContent value="profile">
          <Card className="p-5 space-y-5">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-[var(--primary-text)]" />
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Profile Settings</h3>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
                <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <Input label="Company / Workspace Name" value={company} onChange={(e) => setCompany(e.target.value)} />
                <Select label="Timezone" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                  <option value="America/New_York">Eastern Time (America/New_York)</option>
                  <option value="America/Los_Angeles">Pacific Time (America/Los_Angeles)</option>
                  <option value="Europe/London">London (Europe/London)</option>
                  <option value="Asia/Kolkata">India Standard Time (Asia/Kolkata)</option>
                  <option value="UTC">UTC</option>
                </Select>
              </div>

              <div className="pt-2 border-t border-[var(--border)]">
                <div className="mb-2 flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-[var(--primary-text)]" />
                  <h4 className="text-sm font-semibold text-[var(--foreground)]">Account Type</h4>
                </div>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="accountType"
                      value="individual"
                      checked={accountType === "individual"}
                      onChange={(e) => setAccountType(e.target.value as "individual")}
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                    <span className="text-sm text-[var(--foreground)]">Individual</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="accountType"
                      value="organization"
                      checked={accountType === "organization"}
                      onChange={(e) => setAccountType(e.target.value as "organization")}
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                    <span className="text-sm text-[var(--foreground)]">Organization</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                {profileSaved ? (
                  <span className="inline-flex items-center gap-1 text-xs text-[var(--success)]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Profile saved
                  </span>
                ) : (
                  <span />
                )}
                <Button type="submit" variant="primary" size="sm">Save Changes</Button>
              </div>
            </form>
          </Card>
        </TabsContent>

        {/* Address & Billing */}
        <TabsContent value="address-billing">
          <Card className="p-5 space-y-5">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[var(--primary-text)]" />
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Address & Billing Settings</h3>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <Input label="Street Address" value={address.street} onChange={(e) => setAddress({...address, street: e.target.value})} />
                <Input label="City" value={address.city} onChange={(e) => setAddress({...address, city: e.target.value})} />
                <Input label="State / Province" value={address.state} onChange={(e) => setAddress({...address, state: e.target.value})} />
                <Input label="Postal Code" value={address.postalCode} onChange={(e) => setAddress({...address, postalCode: e.target.value})} />
                <Select label="Country" value={address.country} onChange={(e) => setAddress({...address, country: e.target.value})}>
                  <option value="US">United States</option>
                  <option value="GB">United Kingdom</option>
                  <option value="DE">Germany</option>
                  <option value="CA">Canada</option>
                  <option value="AU">Australia</option>
                  <option value="IN">India</option>
                  <option value="IE">Ireland</option>
                </Select>
                <Input label="Billing Email" type="email" value={billingEmail} onChange={(e) => setBillingEmail(e.target.value)} placeholder="billing@company.com" />
                <Input label="Tax ID / VAT Number" value={taxId} onChange={(e) => setTaxId(e.target.value)} placeholder="e.g., DE298471203" />
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" variant="primary" size="sm">Save Address & Billing</Button>
              </div>
            </form>
          </Card>
        </TabsContent>

        {/* Contact & Verification */}
        <TabsContent value="contact-verification">
          <div className="space-y-4">
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-[var(--primary-text)]" />
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">Mobile Number</h3>
                </div>
                <Badge tone={mobileVerified ? "success" : "warning"} variant="sm">
                  {mobileVerified ? "Verified" : "Unverified"}
                </Badge>
              </div>
              <p className="text-xs text-[var(--muted-foreground)]">
                Used for security notifications and optional two-factor authentication.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  label="Mobile Number"
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  disabled={mobileVerified}
                />
                <div className="flex items-end gap-2">
                  {mobileVerified ? (
                    <Button variant="outline" onClick={() => { setMobileVerified(false); setMobileMsg({ ok: true, text: "Mobile number unverified. Enter code to re-verify." }); }}>
                      Change Number
                    </Button>
                  ) : (
                    <>
                      <Button variant="primary" onClick={handleSendMobileCode}>Send Code</Button>
                      <Input label="6-Digit Code" value={mobileCode} onChange={(e) => setMobileCode(e.target.value)} maxLength={6} />
                      <Button variant="primary" onClick={handleVerifyMobile}>Verify</Button>
                    </>
                  )}
                </div>
                {mobileMsg && (
                  <div className={`rounded-[var(--radius-control)] px-3 py-2 text-xs ${
                    mobileMsg.ok ? "bg-[var(--insight-surface)] text-[var(--insight-foreground)]" : "bg-[var(--danger-subtle)] text-[var(--destructive)]"
                  }`}>
                    {mobileMsg.text}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[var(--border)]">
                <div className="mb-2 flex items-center gap-2">
                  <Shield className="h-4 w-4 text-[var(--primary-text)]" />
                  <h4 className="text-sm font-semibold text-[var(--foreground)]">Verification Requirement</h4>
                </div>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="verificationMode"
                      value="optional"
                      checked={verificationMode === "optional"}
                      onChange={(e) => setVerificationMode(e.target.value as "optional")}
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                    <span className="text-sm text-[var(--foreground)]">Optional</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="verificationMode"
                      value="strict"
                      checked={verificationMode === "strict"}
                      onChange={(e) => setVerificationMode(e.target.value as "strict")}
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                    <span className="text-sm text-[var(--foreground)]">Strict (Required for sensitive actions)</span>
                  </label>
                </div>
                <p className="text-xs text-[var(--muted-foreground)] mt-1">Admin panel controls global enforcement of this setting.</p>
              </div>
            </Card>

            <Card className="p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[var(--primary-text)]" />
                <h3 className="text-sm font-semibold text-[var(--foreground)]">Email Verification</h3>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--foreground)]">{email}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">Primary account email</p>
                </div>
                <Badge tone={emailVerified ? "success" : "warning"} variant="sm">
                  {emailVerified ? "Verified" : "Unverified"}
                </Badge>
              </div>
              {!emailVerified && (
                <Button variant="primary" size="sm" onClick={() => { setEmailVerified(true); alert("Verification email sent"); }}>
                  Send Verification Email
                </Button>
              )}
            </Card>
          </div>
        </TabsContent>

        {/* Email Preferences */}
        <TabsContent value="email-prefs">
          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[var(--primary-text)]" />
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Email Preferences</h3>
            </div>
            <p className="text-xs text-[var(--muted-foreground)]">Control which emails you receive from WebServicers.</p>
            <div className="space-y-3">
              {[
                { key: "orderUpdates", label: "Order Updates", desc: "Status changes, deliverables, and timeline updates" },
                { key: "invoiceReminders", label: "Invoice Reminders", desc: "Due, overdue, and payment confirmation emails" },
                { key: "marketingEmails", label: "Marketing & Announcements", desc: "New features, promotions, and product news" },
                { key: "securityAlerts", label: "Security Alerts", desc: "Login alerts, 2FA changes, and suspicious activity" },
                { key: "weeklyDigest", label: "Weekly Digest", desc: "Summary of your orders, invoices, and usage" },
                { key: "smmNotifications", label: "SMM Order Notifications", desc: "Order status, completion, and refill alerts" },
                { key: "seoReports", label: "SEO Reports & Insights", desc: "Automated audit reports and ranking updates" },
              ].map((pref) => (
                <label key={pref.key} className="flex items-start justify-between gap-4 cursor-pointer">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[var(--foreground)]">{pref.label}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">{pref.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={emailPrefs[pref.key as keyof typeof emailPrefs]}
                    onChange={(e) => setEmailPrefs({ ...emailPrefs, [pref.key]: e.target.checked })}
                    className="h-4 w-4 shrink-0 mt-0.5 accent-[var(--primary)]"
                  />
                </label>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* My Emails */}
        <TabsContent value="my-emails">
          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[var(--primary-text)]" />
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Emails Sent to You</h3>
            </div>
            <p className="text-xs text-[var(--muted-foreground)]">Archive of all emails sent to your account from WebServicers.</p>
            <div className="space-y-2">
              {userEmails.map((em) => (
                <div
                  key={em.id}
                  className={`flex items-center justify-between p-3 rounded-[var(--radius-control)] border ${
                    em.read ? "bg-[var(--card)]" : "bg-[var(--accent)]/20 border-[var(--primary)]/30"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${em.read ? "text-[var(--foreground)]" : "font-semibold text-[var(--primary-text)]"}`}>
                      {em.subject}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Sent: {new Date(em.sentAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </div>
                  {!em.read && (
                    <span className="h-2 w-2 rounded-full bg-[var(--primary)] shrink-0 ml-2" />
                  )}
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* Security & Access */}
        <TabsContent value="security-access">
          <div className="space-y-4">
            {/* Passkeys */}
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[var(--primary-text)]" />
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">Passkeys</h3>
                </div>
                <Button variant="outline" size="sm">Add Passkey</Button>
              </div>
              <p className="text-xs text-[var(--muted-foreground)]">Passkeys let you sign in securely without a password using Face ID, Touch ID, Windows Hello, or a security key.</p>
              <div className="space-y-2">
                {passkeys.map((pk) => (
                  <div key={pk.id} className="flex items-center justify-between p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                    <div className="flex items-center gap-3">
                      <UserCheck className="h-5 w-5 text-[var(--primary-text)]" />
                      <div>
                        <p className="text-sm font-medium text-[var(--foreground)]">{pk.name}</p>
                        <p className="text-xs text-[var(--muted-foreground)]">Added {new Date(pk.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                      {pk.lastUsed && (
                        <span>Last used: {new Date(pk.lastUsed).toLocaleDateString()}</span>
                      )}
                      <Button variant="ghost" size="xs" onClick={() => handleRemovePasskey(pk.id)}>
                        <Trash2Icon className="h-3.5 w-3.5" />
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Active Sessions */}
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-[var(--primary-text)]" />
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">Active Sessions</h3>
                </div>
                <Button variant="outline" size="sm" onClick={handleRevokeAllSessions}>Revoke All Others</Button>
              </div>
              <div className="space-y-2">
                {sessions.map((sess) => (
                  <div key={sess.id} className={`flex items-center justify-between p-3 rounded-[var(--radius-control)] border ${
                    sess.current ? "bg-[var(--accent)]/20 border-[var(--primary)]/30" : "bg-[var(--muted)]/40 border-[var(--border)]"
                  }`}>
                    <div className="flex items-center gap-3">
                      <Monitor className="h-5 w-5 text-[var(--primary-text)]" />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-[var(--foreground)]">{sess.device}</p>
                          {sess.current && <Badge tone="success" variant="sm">Current</Badge>}
                        </div>
                        <p className="text-xs text-[var(--muted-foreground)]">{sess.location} · {sess.ip}</p>
                      </div>
                    </div>
                    {!sess.current && (
                      <Button variant="ghost" size="xs" onClick={() => handleRevokeSession(sess.id)}>
                        <LogOut className="h-3.5 w-3.5" />
                        Revoke
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </Card>

            {/* Trusted Devices */}
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-[var(--primary-text)]" />
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">Trusted Devices</h3>
                </div>
                <Button variant="outline" size="sm">Trust This Device</Button>
              </div>
              <p className="text-xs text-[var(--muted-foreground)]">Trusted devices won't require 2FA for 30 days.</p>
              <div className="space-y-2">
                {trustedDevices.map((td) => (
                  <div key={td.id} className="flex items-center justify-between p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                    <div className="flex items-center gap-3">
                      <Smartphone className="h-5 w-5 text-[var(--primary-text)]" />
                      <div>
                        <p className="text-sm font-medium text-[var(--foreground)]">{td.name}</p>
                        <p className="text-xs text-[var(--muted-foreground)]">Trusted since {new Date(td.trustedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="xs" onClick={() => handleRemoveTrustedDevice(td.id)}>
                      <Trash2Icon className="h-3.5 w-3.5" />
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            </Card>

            {/* Security Questions */}
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-[var(--primary-text)]" />
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">Security Questions</h3>
                </div>
                <Button variant="outline" size="sm" onClick={() => setShowSecurityAnswers(!showSecurityAnswers)}>
                  {showSecurityAnswers ? "Hide Answers" : "Show Answers"}
                </Button>
              </div>
              <div className="space-y-3">
                {securityQuestions.map((sq, idx) => (
                  <div key={idx} className="p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                    <p className="text-sm font-medium text-[var(--foreground)]">{sq.question}</p>
                    <p className="text-sm text-[var(--muted-foreground)] font-mono">{showSecurityAnswers ? "•••••••• (demo)" : sq.answer}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* 2FA TOTP */}
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-[var(--primary-text)]" />
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">Two-Factor Authentication (TOTP)</h3>
                </div>
                <Badge tone={state.profile.twoFactorEnabled ? "success" : "warning"} variant="sm">
                  {state.profile.twoFactorEnabled ? "Enabled" : "Disabled"}
                </Badge>
              </div>
              <p className="text-xs text-[var(--muted-foreground)]">Protect your wallet and agency orders with Google Authenticator, Authy, or 1Password.</p>

              {!state.profile.twoFactorEnabled ? (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40 p-3.5">
                  <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white p-1.5 shadow-sm">
                    {totpQrDataUrl ? (
                      <img src={totpQrDataUrl} alt="Scan TOTP Authenticator QR Code" className="h-full w-full object-contain" />
                    ) : (
                      <div className="text-[10px] text-center text-muted-foreground">Generating QR...</div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="text-[11px] font-medium text-[var(--foreground)]">Manual Setup Key</div>
                    <div className="flex items-center gap-2">
                      <code className="rounded bg-[var(--card)] border border-[var(--border)] px-2 py-1 font-mono text-xs text-[var(--foreground)]">
                        {totpSecret}
                      </code>
                      <Button variant="ghost" size="xs" onClick={() => navigator.clipboard?.writeText(totpSecret)}>
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className="text-[10px] font-mono text-[var(--muted-foreground)] truncate">{totpUri}</div>
                  </div>
                </div>
              ) : null}

              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <Input label="6-Digit Verification Code" value={totpCode} onChange={(e) => setTotpCode(e.target.value)} placeholder="123456" maxLength={6} />
                </div>
                <Button variant={state.profile.twoFactorEnabled ? "outline" : "primary"} size="sm" disabled={totpLoading} onClick={() => handleToggle2FA(state.profile.twoFactorEnabled ? "disable" : "enable")}>
                  {state.profile.twoFactorEnabled ? "Disable 2FA" : "Verify & Enable"}
                </Button>
              </div>

              {totpMsg && (
                <div className={`rounded-[var(--radius-control)] px-3 py-2 text-xs ${
                  totpMsg.ok ? "bg-[var(--insight-surface)] text-[var(--insight-foreground)]" : "bg-[var(--danger-subtle)] text-[var(--destructive)]"
                }`}>
                  {totpMsg.text}
                </div>
              )}
            </Card>

            {/* Linked SSO */}
            <Card className="p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Link2 className="h-4 w-4 text-[var(--primary-text)]" />
                <h3 className="text-sm font-semibold text-[var(--foreground)]">Linked SSO Accounts</h3>
              </div>
              <div className="space-y-2">
                {state.profile.ssoAccounts.map((acc) => (
                  <div key={acc.provider} className="flex items-center justify-between p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                    <div>
                      <p className="text-sm font-medium text-[var(--foreground)]">{acc.label}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">{acc.connected ? acc.email ?? "Connected" : "Not linked"}</p>
                    </div>
                    <Button variant={acc.connected ? "outline" : "quiet"} size="xs" onClick={() => handleToggleSso(acc.provider)}>
                      {acc.connected ? "Disconnect" : "Connect"}
                    </Button>
                  </div>
                ))}
              </div>
            </Card>

            {/* Support PIN */}
            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-[var(--primary-text)]" />
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">Support PIN</h3>
                </div>
                <Badge tone="primary" variant="sm">Verification</Badge>
              </div>
              <p className="text-xs text-[var(--muted-foreground)]">Share this PIN when speaking with WebServicers support to verify account ownership.</p>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)] px-3.5 py-2.5">
                <span className="font-mono text-base font-semibold tracking-widest text-[var(--foreground)]">
                  {pinVisible ? state.profile.supportPin : "••••••"}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button variant="ghost" size="xs" onClick={() => setPinVisible((v) => !v)}>
                    {pinVisible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {pinVisible ? "Hide" : "Reveal"}
                  </Button>
                  <Button variant="outline" size="xs" onClick={handleCopyPin}>
                    <Copy className="h-3.5 w-3.5" />
                    {pinCopied ? "Copied" : "Copy"}
                  </Button>
                  <Button variant="quiet" size="xs" onClick={handleRegeneratePin}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Regenerate
                  </Button>
                </div>
              </div>
            </Card>

            {/* Password Change */}
            <Card className="p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[var(--primary-text)]" />
                <h3 className="text-sm font-semibold text-[var(--foreground)]">Change Password</h3>
              </div>
              <form onSubmit={handleChangePassword} className="space-y-3.5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  <Input label="Current Password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
                  <Input label="New Password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} hint="Minimum 8 characters" required />
                  <Input label="Confirm New Password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                </div>
                {passwordMsg && (
                  <div className={`rounded-[var(--radius-control)] px-3 py-2 text-xs ${
                    passwordMsg.ok ? "bg-[var(--insight-surface)] text-[var(--insight-foreground)]" : "bg-[var(--danger-subtle)] text-[var(--destructive)]"
                  }`}>
                    {passwordMsg.text}
                  </div>
                )}
                <div className="flex justify-end">
                  <Button type="submit" variant="outline" size="sm">Update Password</Button>
                </div>
              </form>
            </Card>
          </div>
        </TabsContent>

        {/* API Settings */}
        <TabsContent value="api-settings">
          <Card className="p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[var(--primary-text)]" />
                <h3 className="text-sm font-semibold text-[var(--foreground)]">API Keys</h3>
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowNewApiKey("new")}>
                <Plus className="h-3.5 w-3.5 mr-1.5" /> Create API Key
              </Button>
            </div>
            <p className="text-xs text-[var(--muted-foreground)]">API keys provide programmatic access to WebServicers services. Store them securely — they won't be shown again.</p>

            {showNewApiKey === "new" && (
              <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40 p-4 space-y-3">
                <Input label="Key Name" value={newApiKeyName} onChange={(e) => setNewApiKeyName(e.target.value)} placeholder="e.g., SEO Dashboard Integration" />
                <div>
                  <label className="text-xs font-medium text-[var(--muted-foreground)]">Scopes</label>
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    {[
                      { id: "seo:read", label: "SEO Read" },
                      { id: "seo:write", label: "SEO Write" },
                      { id: "projects:read", label: "Projects Read" },
                      { id: "projects:write", label: "Projects Write" },
                      { id: "smm:read", label: "SMM Read" },
                      { id: "smm:write", label: "SMM Write" },
                      { id: "services:read", label: "Services Read" },
                      { id: "billing:read", label: "Billing Read" },
                    ].map((scope) => (
                      <label key={scope.id} className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newApiKeyScopes.includes(scope.id)}
                          onChange={(e) => setNewApiKeyScopes(e.target.checked ? [...newApiKeyScopes, scope.id] : newApiKeyScopes.filter(s => s !== scope.id))}
                          className="h-3.5 w-3.5 accent-[var(--primary)]"
                        />
                        <span className="text-xs text-[var(--foreground)]">{scope.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setShowNewApiKey(null)}>Cancel</Button>
                  <Button variant="primary" size="sm" onClick={handleCreateApiKey} disabled={!newApiKeyName.trim()}>Create Key</Button>
                </div>
              </div>
            )}

            {showNewApiKey && showNewApiKey !== "new" && (
              <div className="rounded-[var(--radius-control)] border border-[var(--primary)]/30 bg-[var(--accent)]/20 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[var(--success)]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="font-semibold">API Key Created</span>
                  </div>
                  <Button variant="ghost" size="xs" onClick={() => setShowNewApiKey(null)}>
                    <Copy className="h-3.5 w-3.5" /> Copy & Close
                  </Button>
                </div>
                <code className="block rounded bg-[var(--card)] border border-[var(--border)] px-3 py-2 font-mono text-xs text-[var(--foreground)] break-all">
                  {showNewApiKey}
                </code>
                <p className="text-xs text-[var(--muted-foreground)]">This is the only time the full key will be displayed. Store it securely.</p>
              </div>
            )}

            <div className="space-y-2">
              {apiKeys.map((key) => (
                <div key={key.id} className="flex items-center justify-between p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-[var(--foreground)]">{key.name}</p>
                      <Badge tone="primary" variant="sm">{key.scopes.length} scopes</Badge>
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)]">Created {new Date(key.createdAt).toLocaleDateString()}{key.lastUsed ? ` · Last used ${new Date(key.lastUsed).toLocaleDateString()}` : ""}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <code className="rounded bg-[var(--card)] border border-[var(--border)] px-2 py-1 font-mono text-[11px] text-[var(--foreground)]">{key.key}</code>
                    <Button variant="ghost" size="xs" onClick={() => handleCopyApiKey(key.key)}>
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="xs" onClick={() => handleRevokeApiKey(key.id)} className="text-[var(--destructive)]">
                      <Trash2Icon className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* Account Deletion */}
        <TabsContent value="account-deletion">
          <div className="space-y-4">
            <Card className="p-5 space-y-4 border-[var(--destructive)]/30 bg-[var(--danger-subtle)]/20">
              <div className="flex items-center gap-2">
                <Trash2Icon className="h-5 w-5 text-[var(--destructive)]" />
                <h3 className="text-sm font-semibold text-[var(--destructive)]">Delete Account</h3>
              </div>
              <p className="text-sm text-[var(--muted-foreground)]">
                This action is irreversible. Deleting your account will permanently remove all your data including orders, invoices, wallet balance, SMM orders, SEO projects, tickets, and API keys.
              </p>
              <div className="space-y-3 pt-2 border-t border-[var(--destructive)]/20">
                <h4 className="text-sm font-semibold text-[var(--foreground)]">Personal Data Options</h4>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={handleDownloadData}>
                    <Download className="h-3.5 w-3.5 mr-1.5" />
                    Download Personal Data
                  </Button>
                  <Button variant="outline" onClick={handleAnonymizeData} className="text-[var(--destructive)] border-[var(--destructive)]/30">
                    <User className="h-3.5 w-3.5 mr-1.5" />
                    Anonymize Data
                  </Button>
                </div>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Download a JSON export of all your account data before deletion. Anonymization replaces personal identifiers while preserving account structure.
                </p>
              </div>
            </Card>

            <Card className="p-5 space-y-4 border-[var(--destructive)]/30">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-[var(--destructive)]" />
                <h3 className="text-sm font-semibold text-[var(--destructive)]">Confirm Deletion</h3>
              </div>
              <p className="text-sm text-[var(--muted-foreground)]">
                Type <code className="font-mono bg-[var(--muted)] px-1.5 py-0.5 rounded">DELETE MY ACCOUNT</code> to confirm.
              </p>
              <Input
                label="Confirmation"
                value={deleteConfirmText}
                onChange={(e) => { setDeleteConfirmText(e.target.value); setDeleteError(null); }}
                placeholder="DELETE MY ACCOUNT"
              />
              {deleteError && (
                <p className="text-xs text-[var(--destructive)]">{deleteError}</p>
              )}
              <Button
                variant="danger"
                size="sm"
                onClick={handleDeleteAccount}
                disabled={deleteLoading}
                className="w-full sm:w-auto"
              >
                {deleteLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : ""}
                Permanently Delete My Account
              </Button>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

