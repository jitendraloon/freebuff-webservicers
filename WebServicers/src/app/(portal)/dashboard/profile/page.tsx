import crypto from "node:crypto";
import { cookies } from "next/headers";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate } from "@/lib/formatters";
import { SESSION_COOKIE_NAME } from "@/lib/constants";
import { requireUser, getProfileData } from "@/server/dashboard/data";
import { ProfileEditor } from "./_components/ProfileEditor";
import { SecuritySettings } from "./_components/SecuritySettings";
import { ActiveSessions } from "./_components/ActiveSessions";

export const dynamic = "force-dynamic";

const PROVIDER_LABELS: Record<string, string> = {
  google: "Google",
  github: "GitHub",
};

export default async function PortalProfilePage() {
  const user = await requireUser();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const currentTokenHash = token ? crypto.createHash("sha256").update(token, "utf8").digest("hex") : undefined;

  const profile = await getProfileData(user.id, currentTokenHash);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile Settings"
        subtitle="Manage your profile information, linked identity providers, active sessions, and account security."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          <ProfileEditor name={profile.name} email={profile.email} />

          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Account Details</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-[var(--muted-foreground)]">Role</div>
                <div className="mt-0.5 font-medium text-[var(--foreground)]">{profile.role}</div>
              </div>
              <div>
                <div className="text-[var(--muted-foreground)]">Status</div>
                <div className="mt-0.5 font-medium text-[var(--foreground)]">{profile.status}</div>
              </div>
              <div>
                <div className="text-[var(--muted-foreground)]">Member Since</div>
                <div className="mt-0.5 font-medium text-[var(--foreground)]">
                  {formatDate(profile.createdAt)}
                </div>
              </div>
              <div>
                <div className="text-[var(--muted-foreground)]">Email</div>
                <div className="mt-0.5">
                  <Badge tone={profile.emailVerified ? "success" : "warning"} variant="sm">
                    {profile.emailVerified ? "Verified" : "Unverified"}
                  </Badge>
                </div>
              </div>
            </div>
          </Card>

          <SecuritySettings twoFactorEnabled={profile.twoFactorEnabled} />
        </div>

        <div className="space-y-5">
          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Linked Identity Providers</h3>
            <p className="text-xs text-[var(--muted-foreground)]">
              Sign-in is handled securely through these SSO providers.
            </p>
            <div className="space-y-2">
              {profile.linkedProviders.length === 0 ? (
                <p className="text-xs text-[var(--muted-foreground)]">No linked providers.</p>
              ) : (
                profile.linkedProviders.map((p) => (
                  <div
                    key={p.provider}
                    className="flex items-center justify-between p-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--muted)]/40"
                  >
                    <div>
                      <p className="text-sm font-medium text-[var(--foreground)]">
                        {PROVIDER_LABELS[p.provider] ?? p.provider}
                      </p>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        Linked {formatDate(p.createdAt)}
                      </p>
                    </div>
                    <Badge tone="success" variant="sm">
                      Connected
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </Card>

          <ActiveSessions sessions={profile.sessions} />
        </div>
      </div>
    </div>
  );
}