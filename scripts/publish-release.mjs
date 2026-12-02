import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const version = process.argv[2] || "1.0.16";
const rootDir = process.cwd();
const src = path.join(rootDir, "dist-release", `v${version}`);
const repo = "https://github.com/jitendraloon/webservicers-claude-releases.git";
const tempDir = path.join(rootDir, "temp-releases-repo");

console.log(`[PublishRelease] Packaging v${version}...`);
execSync(`node scripts/package-release.mjs ${version} stable zip`, { cwd: rootDir, stdio: "inherit" });

console.log(`[PublishRelease] Cloning target repo...`);
// Clean up temp dir if exists
if (fs.existsSync(tempDir)) {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
fs.mkdirSync(tempDir, { recursive: true });

try {
  const githubToken = process.env.GITHUB_TOKEN || process.env.UPDATER_GITHUB_TOKEN || "";
  const releaseRepo = "github.com/jitendraloon/webservicers-claude-releases.git";
  const cloneUrl = githubToken
    ? `https://x-access-token:${githubToken}@${releaseRepo}`
    : `https://${releaseRepo}`;
  execSync(`git clone "${cloneUrl}" "${tempDir}"`, { stdio: "inherit" });
} catch (e) {
  console.log("Repo may already exist or clone failed, trying fresh...");
}

const releasesDir = path.join(tempDir, "releases", `v${version}`);
const manifestsDir = path.join(tempDir, "manifests");

fs.mkdirSync(releasesDir, { recursive: true });
fs.mkdirSync(manifestsDir, { recursive: true });

console.log(`[PublishRelease] Copying release files to ${releasesDir}...`);
for (const file of fs.readdirSync(src)) {
  fs.copyFileSync(path.join(src, file), path.join(releasesDir, file));
}

fs.copyFileSync(path.join(src, "release-manifest.json"), path.join(manifestsDir, "latest.json"));
fs.copyFileSync(path.join(src, "release-manifest.json"), path.join(manifestsDir, "stable.json"));

console.log(`[PublishRelease] Committing and pushing...`);
execSync("git config user.name 'Claude'", { cwd: tempDir, stdio: "inherit" });
execSync("git config user.email 'claude@anthropic.com'", { cwd: tempDir, stdio: "inherit" });
execSync("git add .", { cwd: tempDir, stdio: "inherit" });
try {
  execSync(`git commit -m "release: v${version} - Complete Admin sidebar reorganization, User Dashboard profile dropdown, standalone Manage Customer page, Support Ticket system, App & API Integrations, full backend wiring"`, { cwd: tempDir, stdio: "inherit" });
} catch (e) {
  console.log("Git commit output:", e.message);
}
execSync(`git push origin main`, { cwd: tempDir, stdio: "inherit" });
try {
  execSync(`git tag -a "v${version}" -m "Release v${version}" -f`, { cwd: tempDir, stdio: "inherit" });
  execSync(`git push origin "v${version}" --force`, { cwd: tempDir, stdio: "inherit" });
} catch (tagErr) {
  console.log("Git tag push notice:", tagErr.message);
}
console.log(`SUCCESS: webservicers-claude-releases published v${version}!`);