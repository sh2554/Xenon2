import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Sidebar, { NAV_ITEMS } from "./Sidebar";
import Backdrop from "./Backdrop";
import AskXenon from "./AskXenon";
import TheoryHub from "./TheoryHub";
import PastPapersHub from "./PastPapersHub";
import PythonWorkspace from "./PythonWorkspace";
import Overview from "./Overview";
import SettingsMenu from "./SettingsMenu";
import WalkthroughModal from "./WalkthroughModal";
import { SwipeToastViewport } from "./reactbits/SwipeToast";
import { LegalContent } from "./LegalPage";
import { createGreeting } from "../lib/askXenon";

const walkthroughKey = (userId) => `xenon.walkthrough.${userId || "guest"}`;

function shouldShowWalkthrough(user) {
  if (!user) return false;
  if (user.app_metadata?.provider === "guest") return true;
  if (user.user_metadata?.walkthrough_done === true) return false;
  try {
    return window.localStorage.getItem(walkthroughKey(user.id)) !== "1";
  } catch {
    return false;
  }
}

function readPref(key, fallback) {
  try {
    const val = window.localStorage.getItem(key);
    return val ?? fallback;
  } catch {
    return fallback;
  }
}

function writePref(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

const SECTIONS = NAV_ITEMS;
const VALID_SECTIONS = new Set(SECTIONS.map((section) => section.id));

function SectionPage({ title, lead, children }) {
  return (
    <section className="reveal">
      <h1 className="section-title">{title}</h1>
      <p className="section-lead">{lead}</p>
      <div className="section-body">{children}</div>
    </section>
  );
}

export default function AppShell({ user, onSignOut }) {
  const [section, setSection] = useState(() => {
    const hash = window.location.hash.replace("#", "");
    return VALID_SECTIONS.has(hash) ? hash : "overview";
  });
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 1100);
  const [legal, setLegal] = useState(null);
  const [backdropEnabled, setBackdropEnabled] = useState(
    () => readPref("xenon.pref.backdrop", "on") !== "off",
  );
  const [codeSize, setCodeSize] = useState(() => readPref("xenon.pref.codeSize", "md"));

  const meta = user.user_metadata || {};
  const displayName =
    meta.full_name || meta.first_name || meta.username || user.email || "Account";

  const [messages, setMessages] = useState(() => [createGreeting(displayName)]);
  const [showWalkthrough, setShowWalkthrough] = useState(() => shouldShowWalkthrough(user));

  useEffect(() => {
    setShowWalkthrough(shouldShowWalkthrough(user));
    // Re-evaluate walkthrough visibility only when switching accounts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const finishWalkthrough = useCallback(() => {
    setShowWalkthrough(false);
    try {
      window.localStorage.setItem(walkthroughKey(user?.id), "1");
    } catch {
      /* storage unavailable */
    }
    if (user?.id && user?.app_metadata?.provider !== "guest") {
      supabase.auth.updateUser({ data: { walkthrough_done: true } }).catch(() => {});
    }
  }, [user?.id, user?.app_metadata?.provider]);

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

  const toggleBackdrop = () => {
    setBackdropEnabled((prev) => {
      const next = !prev;
      writePref("xenon.pref.backdrop", next ? "on" : "off");
      return next;
    });
  };

  const updateCodeSize = (size) => {
    setCodeSize(size);
    writePref("xenon.pref.codeSize", size);
  };

  return (
    <div className={`app app-shell${collapsed ? " is-collapsed" : ""}`}>
      {backdropEnabled && <Backdrop />}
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

              {section === "python" && (
                <PythonWorkspace key="python" user={user} codeSize={codeSize} />
              )}

              {section === "theory" && <TheoryHub key="theory" />}

              {section === "pastpapers" && <PastPapersHub key="pastpapers" user={user} />}

              {section === "settings" && (
                <SectionPage
                  key="settings"
                  title="Settings"
                  lead="Manage your account, workspace preferences and saved data."
                >
                  <SettingsMenu
                    user={user}
                    onSignOut={onSignOut}
                    onOpenLegal={openLegal}
                    onReplayWalkthrough={() => setShowWalkthrough(true)}
                    backdropEnabled={backdropEnabled}
                    onToggleBackdrop={toggleBackdrop}
                    codeSize={codeSize}
                    onChangeCodeSize={updateCodeSize}
                  />
                </SectionPage>
              )}
            </>
          )}
        </main>
      </div>

      {showWalkthrough && <WalkthroughModal onFinish={finishWalkthrough} />}
      <SwipeToastViewport />
    </div>
  );
}
