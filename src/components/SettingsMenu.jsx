import { useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { downloadZipArchive } from "../lib/exportProjects";
import { buildExportEntries, countAllFiles, readLocalTree } from "../lib/pythonProjects";
import { BorderGlow } from "./reactbits/BorderGlow";
import { GlideSelect } from "./reactbits/GlideSelect";
import { SpecularButton } from "./reactbits/SpecularButton";
import { pushToast } from "./reactbits/SwipeToast";

const NAV_TABS = [
  { id: "account", label: "Account" },
  { id: "workspace", label: "Workspace & Data" },
  { id: "appearance", label: "Appearance" },
  { id: "session", label: "Session & Legal" },
];

const CODE_SIZES = [
  { id: "sm", label: "Small" },
  { id: "md", label: "Medium" },
  { id: "lg", label: "Large" },
];

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};

const providerLabel = (provider) => {
  if (!provider || provider === "email") return "Email & password";
  if (provider === "google") return "Google";
  if (provider === "guest") return "Test session";
  return provider.charAt(0).toUpperCase() + provider.slice(1);
};

export default function SettingsMenu({
  user,
  onSignOut,
  onOpenLegal,
  onReplayWalkthrough,
  backdropEnabled,
  onToggleBackdrop,
  codeSize,
  onChangeCodeSize,
}) {
  const [tab, setTab] = useState("account");
  const isGuest = user.app_metadata?.provider === "guest";
  const meta = user.user_metadata || {};

  const [firstName, setFirstName] = useState(meta.first_name || "");
  const [fullName, setFullName] = useState(meta.full_name || "");
  const [username, setUsername] = useState(meta.username || "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const storageId = user?.id || "guest";
  const localFilesCount = useMemo(
    () => countAllFiles(readLocalTree(storageId)),
    [storageId],
  );

  const displayName =
    meta.full_name || meta.first_name || meta.username || user.email || "Account";
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "X";

  const saveProfile = async (event) => {
    event.preventDefault();
    if (isGuest) return;
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          first_name: firstName.trim(),
          full_name: fullName.trim(),
          username: username.trim(),
        },
      });
      if (error) throw error;
      setFeedback({ type: "ok", text: "Profile updated." });
      pushToast({ title: "Profile updated", subtitle: "Account changes saved.", status: "done" });
    } catch (err) {
      setFeedback({ type: "err", text: err?.message || "Could not update profile." });
    } finally {
      setSaving(false);
    }
  };

  const handleExportAll = () => {
    const tree = readLocalTree(storageId);
    const entries = buildExportEntries(tree, storageId);
    if (!entries.length) return;
    downloadZipArchive("xenon-python-projects.zip", entries);
    pushToast({
      title: "Exported Python projects",
      subtitle: "Downloaded xenon-python-projects.zip",
      status: "done",
    });
  };

  const handleResetProgress = () => {
    try {
      window.localStorage.removeItem(`xenon.theory.${storageId}`);
      window.localStorage.removeItem(`xenon.activity.${storageId}`);
    } catch {
      /* storage unavailable */
    }
    setConfirmReset(false);
    setResetDone(true);
    pushToast({
      title: "Local progress cleared",
      subtitle: "Theory completion and heatmap reset.",
      status: "info",
    });
  };

  return (
    <div className="settings-shell">
      <nav className="settings-nav" aria-label="Settings sections">
        {NAV_TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`settings-nav__item${tab === item.id ? " is-active" : ""}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="settings-panel">
        {tab === "account" && (
          <>
            <BorderGlow className="setting-card" animated>
              <div className="setting-profile">
                <span className="setting-profile__avatar">{initials}</span>
                <div className="setting-profile__meta">
                  <p className="setting-profile__name">{displayName}</p>
                  <p className="setting-profile__sub">
                    {meta.username ? `@${meta.username} · ` : ""}
                    {user.email || "No email"}
                  </p>
                </div>
                <span className="setting-badge">
                  {providerLabel(user.app_metadata?.provider)}
                </span>
              </div>

              <form className="setting-form" onSubmit={saveProfile}>
                <label className="setting-field">
                  <span>First name</span>
                  <input
                    className="auth-input"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    disabled={isGuest}
                  />
                </label>

                <label className="setting-field">
                  <span>Username</span>
                  <input
                    className="auth-input"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    disabled={isGuest}
                  />
                </label>

                <label className="setting-field setting-field--full">
                  <span>Full name</span>
                  <input
                    className="auth-input"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    disabled={isGuest}
                  />
                </label>

                <div className="setting-form__foot">
                  <p
                    className={`setting-feedback${
                      feedback.type === "err" ? " setting-feedback--err" : ""
                    }`}
                  >
                    {isGuest
                      ? "Sign in with a full account to save profile changes."
                      : feedback.text}
                  </p>
                  <SpecularButton
                    size="sm"
                    type="submit"
                    baseColor="#38bdf8"
                    lineColor="#ffffff"
                    tint="#38bdf8"
                    tintOpacity={0.14}
                    textColor="#f8fafc"
                    radius={999}
                    disabled={isGuest || saving}
                  >
                    {saving ? "Saving…" : "Save changes"}
                  </SpecularButton>
                </div>
              </form>
            </BorderGlow>

            <BorderGlow className="setting-card" animated>
              <div className="setting-card__head">
                <h2>Account metadata</h2>
                <p>Verification, sign-in timestamps and identifier.</p>
              </div>
              <dl className="info-list">
                <div className="info-row">
                  <dt>Email verified</dt>
                  <dd>{user.email_confirmed_at ? "Yes" : "No"}</dd>
                </div>
                <div className="info-row">
                  <dt>Member since</dt>
                  <dd>{formatDate(user.created_at)}</dd>
                </div>
                <div className="info-row">
                  <dt>Last sign in</dt>
                  <dd>{formatDate(user.last_sign_in_at)}</dd>
                </div>
                <div className="info-row">
                  <dt>Account ID</dt>
                  <dd className="mono">{user.id}</dd>
                </div>
              </dl>
            </BorderGlow>
          </>
        )}

        {tab === "workspace" && (
          <BorderGlow className="setting-card" animated>
            <div className="setting-card__head">
              <h2>Workspace &amp; data</h2>
              <p>Back up your Python projects or reset study tracking.</p>
            </div>

            <div className="setting-row">
              <div className="setting-row__info">
                <h3>Export Python projects</h3>
                <p>
                  {localFilesCount > 0
                    ? `Download all ${localFilesCount} Python file${localFilesCount === 1 ? "" : "s"} in your workspace as a .zip archive.`
                    : "You do not have any saved Python files to export yet."}
                </p>
              </div>
              <button
                type="button"
                className="btn-outline"
                disabled={localFilesCount === 0}
                onClick={handleExportAll}
              >
                Export .zip
              </button>
            </div>

            <div className="setting-row">
              <div className="setting-row__info">
                <h3>Welcome walkthrough</h3>
                <p>Replay the short animated tour of Xenon Code.</p>
              </div>
              <button
                type="button"
                className="btn-outline"
                onClick={onReplayWalkthrough}
              >
                Replay tour
              </button>
            </div>

            <div className="setting-row">
              <div className="setting-row__info">
                <h3>Reset local study progress</h3>
                <p>
                  {resetDone
                    ? "Local theory completion and activity heatmap have been cleared."
                    : "Clears local theory subtopic ticks and streak/activity history."}
                </p>
              </div>
              {confirmReset ? (
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    className="btn-quiet"
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="setting-btn-danger"
                    onClick={handleResetProgress}
                  >
                    Confirm reset
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="setting-btn-danger"
                  onClick={() => {
                    setResetDone(false);
                    setConfirmReset(true);
                  }}
                >
                  Reset progress
                </button>
              )}
            </div>
          </BorderGlow>
        )}

        {tab === "appearance" && (
          <BorderGlow className="setting-card" animated>
            <div className="setting-card__head">
              <h2>Appearance &amp; editor</h2>
              <p>Customise background visuals and Python editor readability.</p>
            </div>

            <div className="setting-row">
              <div className="setting-row__info">
                <h3>Animated background</h3>
                <p>Show the subtle interactive ASCII horizon behind pages.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={backdropEnabled}
                aria-label="Toggle animated background"
                className={`setting-toggle${backdropEnabled ? " is-on" : ""}`}
                onClick={onToggleBackdrop}
              />
            </div>

            <div className="setting-row">
              <div className="setting-row__info">
                <h3>Python editor text size</h3>
                <p>Adjust code font size inside the Python workspace.</p>
              </div>
              <div style={{ minWidth: "170px" }}>
                <GlideSelect
                  className="glide-select--full"
                  size="lg"
                  surfaceColor="#0c1a29"
                  highlightColor="#16324f"
                  accentColor="#38bdf8"
                  textColor="#e8f1fb"
                  menuWidth={170}
                  ariaLabel="Editor text size"
                  value={codeSize}
                  options={CODE_SIZES.map((opt) => ({ value: opt.id, label: opt.label }))}
                  onChange={(nextSize) => {
                    onChangeCodeSize(nextSize);
                    pushToast({
                      title: "Editor text size updated",
                      subtitle: `Set to ${CODE_SIZES.find((o) => o.id === nextSize)?.label || nextSize}`,
                      status: "done",
                    });
                  }}
                />
              </div>
            </div>
          </BorderGlow>
        )}

        {tab === "session" && (
          <BorderGlow className="setting-card" animated>
            <div className="setting-card__head">
              <h2>Legal &amp; session</h2>
              <p>Review Xenon Code policies or sign out of your account.</p>
            </div>

            <div className="setting-row">
              <div className="setting-row__info">
                <h3>Terms of Service</h3>
                <p>Rules for using Xenon Code and owning your code.</p>
              </div>
              <button
                type="button"
                className="btn-outline"
                onClick={() => onOpenLegal("terms")}
              >
                View terms
              </button>
            </div>

            <div className="setting-row">
              <div className="setting-row__info">
                <h3>Privacy Policy</h3>
                <p>What account and study data is stored and how it is protected.</p>
              </div>
              <button
                type="button"
                className="btn-outline"
                onClick={() => onOpenLegal("privacy")}
              >
                View privacy
              </button>
            </div>

            <div className="setting-row">
              <div className="setting-row__info">
                <h3>{isGuest ? "Exit test mode" : "Sign out"}</h3>
                <p>
                  {isGuest
                    ? "End this temporary test session and return to the landing page."
                    : "Sign out of your Xenon Code session on this browser."}
                </p>
              </div>
                <button type="button" className="setting-btn-danger" onClick={onSignOut}>
                  {isGuest ? "Exit test mode" : "Sign out"}
                </button>
              </div>
            </BorderGlow>
          )}
      </div>
    </div>
  );
}
