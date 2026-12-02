import { useEffect, useState } from "react";
import Sidebar, { NAV_ITEMS } from "./Sidebar";
import Backdrop from "./Backdrop";
import AskXenon from "./AskXenon";
import TheoryHub from "./TheoryHub";
import PastPapersHub from "./PastPapersHub";
import PythonWorkspace from "./PythonWorkspace";
import Overview from "./Overview";
import { LegalContent } from "./LegalPage";
import { createGreeting } from "../lib/askXenon";

const SECTIONS = NAV_ITEMS;
const VALID_SECTIONS = new Set(SECTIONS.map((section) => section.id));

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};

const providerLabel = (provider) => {
  if (!provider || provider === "email") return "Email & password";
  if (provider === "google") return "Google";
  return provider.charAt(0).toUpperCase() + provider.slice(1);
};

function SectionPage({ title, lead, children }) {
  return (
    <section className="reveal">
      <h1 className="section-title">{title}</h1>
      <p className="section-lead">{lead}</p>
      <div className="section-body">{children}</div>
    </section>
  );
}

function AccountInfo({ user, onSignOut, onOpenLegal }) {
  const meta = user.user_metadata || {};
  const rows = [
    ["Full name", meta.full_name || "—"],
    ["Username", meta.username ? `@${meta.username}` : "—"],
    ["Email", user.email || "—"],
    ["Email verified", user.email_confirmed_at ? "Yes" : "No"],
    ["Sign-in method", providerLabel(user.app_metadata?.provider)],
    ["Member since", formatDate(user.created_at)],
    ["Last sign in", formatDate(user.last_sign_in_at)],
  ];

  return (
    <div className="surface">
      <dl className="info-list">
        {rows.map(([label, value]) => (
          <div className="info-row" key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div className="info-row">
          <dt>Account ID</dt>
          <dd className="mono">{user.id}</dd>
        </div>
      </dl>

      <div className="settings-actions">
        <button type="button" className="btn-outline" onClick={onSignOut}>
          {user.app_metadata?.provider === "guest" ? "Exit test mode" : "Sign out"}
        </button>
      </div>

      <div className="settings-legal">
        <span>Legal</span>
        <button type="button" onClick={() => onOpenLegal("terms")}>
          Terms of Service
        </button>
        <button type="button" onClick={() => onOpenLegal("privacy")}>
          Privacy Policy
        </button>
      </div>
    </div>
  );
}

export default function AppShell({ user, onSignOut }) {
  const [section, setSection] = useState(() => {
    const hash = window.location.hash.replace("#", "");
    return VALID_SECTIONS.has(hash) ? hash : "overview";
  });
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 1100);
  const [legal, setLegal] = useState(null);

  const meta = user.user_metadata || {};
  const displayName =
    meta.full_name || meta.first_name || meta.username || user.email || "Account";

  const [messages, setMessages] = useState(() => [createGreeting(displayName)]);

  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (VALID_SECTIONS.has(hash)) setSection(hash);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const go = (id) => {
    setLegal(null);
    setSection(id);
    window.location.hash = id;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openLegal = (page) => {
    setLegal(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startChat = () => {
    setMessages([createGreeting(displayName)]);
    go("ask");
  };

  return (
    <div className={`app app-shell${collapsed ? " is-collapsed" : ""}`}>
      <Backdrop />
      <Sidebar
        section={section}
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        onNavigate={go}
        onNewChat={startChat}
        user={user}
      />

      <div className="app-body">
        <main
          className={`app-main${section === "ask" ? " app-main--chat" : ""}${
            section === "python" ? " app-main--workspace" : ""
          }`}
        >
          {legal ? (
            <LegalContent page={legal} onBack={() => setLegal(null)} />
          ) : (
            <>
              {section === "overview" && (
                <Overview key="overview" user={user} onNavigate={go} />
              )}

              {section === "ask" && (
                <AskXenon key="ask" messages={messages} setMessages={setMessages} user={user} />
              )}

              {section === "python" && <PythonWorkspace key="python" user={user} />}

              {section === "theory" && <TheoryHub key="theory" />}

              {section === "pastpapers" && <PastPapersHub key="pastpapers" user={user} />}

              {section === "settings" && (
                <SectionPage
                  key="settings"
                  title="Account information"
                  lead="The details attached to your Xenon Code account."
                >
                  <AccountInfo
                    user={user}
                    onSignOut={onSignOut}
                    onOpenLegal={openLegal}
                  />
                </SectionPage>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
