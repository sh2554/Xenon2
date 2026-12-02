import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "./lib/supabase";
import IntroLoader from "./components/IntroLoader";
import LandingPage from "./components/LandingPage";
import AuthGate from "./components/AuthGate";
import AppShell from "./components/AppShell";
import LegalPage from "./components/LegalPage";

const INTRO_MIN_MS = 1300;

const GUEST_USER = {
  id: "guest-preview",
  email: "guest@xenoncode.xyz",
  user_metadata: { first_name: "Guest", full_name: "Guest", username: "guest" },
  app_metadata: { provider: "guest" },
  created_at: new Date().toISOString(),
  last_sign_in_at: new Date().toISOString(),
};

export default function App() {
  const [session, setSession] = useState(null);
  const [guest, setGuest] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [minDelayDone, setMinDelayDone] = useState(false);
  const [bootComplete, setBootComplete] = useState(false);
  const [view, setView] = useState("landing");
  const [legalFrom, setLegalFrom] = useState("landing");
  const [authMode, setAuthMode] = useState("signin");
  const [oauthError, setOauthError] = useState("");
  const hadSessionRef = useRef(false);

  const openOverviewHash = useCallback(() => {
    window.history.replaceState(null, "", `${window.location.pathname}#overview`);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setMinDelayDone(true), INTRO_MIN_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        const next = data.session ?? null;
        hadSessionRef.current = Boolean(next);
        setSession(next);
        setSessionReady(true);
      })
      .catch(() => {
        if (mounted) setSessionReady(true);
      });

    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      const next = nextSession ?? null;
      if (event === "SIGNED_IN" && !hadSessionRef.current && next) {
        openOverviewHash();
      }
      hadSessionRef.current = Boolean(next);
      setSession(next);
      setSessionReady(true);
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, [openOverviewHash]);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const query = new URLSearchParams(window.location.search);
    const raw =
      hash.get("error_description") ||
      query.get("error_description") ||
      hash.get("error") ||
      query.get("error");

    if (raw) {
      setOauthError(decodeURIComponent(raw).replace(/\+/g, " "));
      setAuthMode("signin");
      setView("auth");
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const openAuth = useCallback((mode) => {
    setAuthMode(mode);
    setView("auth");
  }, []);

  const backToLanding = useCallback(() => setView("landing"), []);

  const openLegal = useCallback(
    (page) => {
      if (view !== "terms" && view !== "privacy") setLegalFrom(view);
      setView(page);
      window.scrollTo({ top: 0 });
    },
    [view],
  );

  const closeLegal = useCallback(() => {
    setView(legalFrom);
    window.scrollTo({ top: 0 });
  }, [legalFrom]);

  const enterGuest = useCallback(() => {
    setOauthError("");
    openOverviewHash();
    setGuest(true);
  }, [openOverviewHash]);

  const exitGuest = useCallback(() => {
    setGuest(false);
    setView("landing");
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    openOverviewHash();
    setOauthError("");
  }, [openOverviewHash]);

  const signUp = useCallback(async ({ email, password, firstName, fullName, username }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { first_name: firstName, full_name: fullName, username },
      },
    });
    if (error) throw error;
    if (data?.session) openOverviewHash();
    return data;
  }, [openOverviewHash]);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/#overview`,
        queryParams: { prompt: "select_account" },
      },
    });
    if (error) throw error;
  }, []);

  const resendVerificationEmail = useCallback(async (email) => {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) throw error;
  }, []);

  const resetPassword = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    hadSessionRef.current = false;
    setSession(null);
    setView("landing");
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  if (!bootComplete) {
    return (
      <IntroLoader
        ready={sessionReady && minDelayDone}
        onDone={() => setBootComplete(true)}
      />
    );
  }

  if (!session) {
    if (guest) {
      return <AppShell user={GUEST_USER} onSignOut={exitGuest} />;
    }

    if (view === "terms" || view === "privacy") {
      return (
        <LegalPage
          page={view}
          onBack={closeLegal}
          onNavigate={openLegal}
          onSignIn={() => openAuth("signin")}
        />
      );
    }

    if (view === "auth") {
      return (
        <AuthGate
          initialMode={authMode}
          onSignIn={signIn}
          onSignUp={signUp}
          onSignInWithGoogle={signInWithGoogle}
          onResendVerification={resendVerificationEmail}
          onResetPassword={resetPassword}
          onBack={backToLanding}
          onGuest={enterGuest}
          onOpenLegal={openLegal}
          initialError={oauthError}
        />
      );
    }

    return (
      <LandingPage
        onSignIn={() => openAuth("signin")}
        onSignUp={() => openAuth("signup")}
        onOpenLegal={openLegal}
      />
    );
  }

  return <AppShell user={session.user} onSignOut={signOut} />;
}
