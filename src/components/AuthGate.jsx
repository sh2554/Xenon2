import { useEffect, useState } from "react";
import Backdrop from "./Backdrop";

const emptyForm = {
  email: "",
  password: "",
  firstName: "",
  fullName: "",
  username: "",
};

const SLIDES = [
  {
    title: (
      <>
        Code it. Learn it. <em>Pass it.</em>
      </>
    ),
    lead: "Python, theory and past papers in one clean workspace, built for exam prep.",
  },
  {
    title: (
      <>
        Python, right in your <em>browser.</em>
      </>
    ),
    lead: "Write and run code instantly. No installs, no setup — just your account.",
  },
  {
    title: (
      <>
        Theory and past papers, <em>together.</em>
      </>
    ),
    lead: "Revise unit by unit, then practise exam-style questions and track progress.",
  },
];

const SEAL_LOBES = Array.from({ length: 12 }, (_, index) => {
  const angle = (index / 12) * Math.PI * 2;
  return { cx: 60 + Math.cos(angle) * 40, cy: 60 + Math.sin(angle) * 40 };
});

function Seal() {
  return (
    <svg className="auth-seal" viewBox="0 0 120 120" aria-hidden="true">
      <g fill="currentColor">
        {SEAL_LOBES.map((lobe, index) => (
          <circle key={index} cx={lobe.cx} cy={lobe.cy} r="16" />
        ))}
        <circle cx="60" cy="60" r="46" />
      </g>
      <path
        d="M42 61l13 13 24-27"
        fill="none"
        stroke="#04121f"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export default function AuthGate({
  initialMode = "signin",
  onSignIn,
  onSignUp,
  onSignInWithGoogle,
  onResendVerification,
  onResetPassword,
  onBack,
  onGuest,
  onOpenLegal,
  initialError = "",
}) {
  const [mode, setMode] = useState(initialMode);
  const [dir, setDir] = useState(initialMode === "signup" ? "forward" : "back");
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState(initialError);
  const [message, setMessage] = useState("");
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    setMode(initialMode);
    setDir(initialMode === "signup" ? "forward" : "back");
  }, [initialMode]);

  useEffect(() => {
    if (initialError) setError(initialError);
  }, [initialError]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => {
      setSlide((value) => (value + 1) % SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const setField = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const switchMode = (next) => {
    setDir(next === "signup" || next === "verify" ? "forward" : "back");
    setMode(next);
    setError("");
    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      if (mode === "signin") {
        await onSignIn({ email: form.email, password: form.password });
      } else {
        if (!form.username.trim()) throw new Error("Username is required.");
        const data = await onSignUp(form);
        if (!data?.session) switchMode("verify");
      }
    } catch (err) {
      const text = err?.message || "Something went wrong. Please try again.";
      if (/not confirmed|verification/i.test(text)) {
        switchMode("verify");
        return;
      }
      setError(text);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await onSignInWithGoogle();
    } catch (err) {
      setError(err?.message || "Google sign-in could not start. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!form.email) {
      setError("Enter your email address first.");
      return;
    }
    setError("");
    setMessage("");
    setResending(true);
    try {
      await onResendVerification(form.email);
      setMessage("Verification email sent. Check your inbox.");
    } catch (err) {
      setError(err?.message || "Could not resend the email.");
    } finally {
      setResending(false);
    }
  };

  const handleForgot = async () => {
    setError("");
    setMessage("");
    if (!form.email) {
      setError("Enter your email address first, then tap Forgot password.");
      return;
    }
    if (!onResetPassword) return;
    setLoading(true);
    try {
      await onResetPassword(form.email);
      setMessage(`Password reset link sent to ${form.email}.`);
    } catch (err) {
      setError(err?.message || "Could not send the reset email.");
    } finally {
      setLoading(false);
    }
  };

  const isSignup = mode === "signup";
  const swapClass = `auth-swap${dir === "back" ? " auth-swap--back" : ""}`;

  const verifyBody = (
    <>
      <h1 className="auth-heading">Check your email</h1>
      <p className="auth-sub">
        We sent a confirmation link to{" "}
        <span className="auth-strong">{form.email}</span>. Click it to finish
        creating your account.
      </p>

      {message && <p className="auth-message auth-message--success">{message}</p>}
      {error && <p className="auth-message auth-message--error">{error}</p>}

      <div className="auth-stack">
        <button
          type="button"
          className="btn-primary auth-submit"
          onClick={handleResend}
          disabled={resending}
        >
          {resending ? "Sending…" : "Resend email"}
        </button>
        <button
          type="button"
          className="btn-outline auth-submit"
          onClick={() => switchMode("signin")}
        >
          Back to sign in
        </button>
      </div>
    </>
  );

  const formBody = (
    <>
      <h1 className="auth-heading">{isSignup ? "Create account" : "Sign in"}</h1>
      <p className="auth-sub">
        {isSignup
          ? "One account for Python, theory and past papers."
          : "Welcome back to your Xenon Code workspace."}
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
        {isSignup && (
          <>
            <input
              className="auth-input"
              placeholder="First name"
              autoComplete="given-name"
              value={form.firstName}
              onChange={setField("firstName")}
            />
            <input
              className="auth-input"
              placeholder="Full name"
              autoComplete="name"
              value={form.fullName}
              onChange={setField("fullName")}
            />
            <input
              className="auth-input"
              placeholder="Username"
              autoComplete="username"
              value={form.username}
              onChange={setField("username")}
            />
          </>
        )}
        <input
          className="auth-input"
          type="email"
          required
          placeholder="Email address"
          autoComplete="email"
          value={form.email}
          onChange={setField("email")}
        />
        <input
          className="auth-input"
          type="password"
          required
          placeholder="Password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          value={form.password}
          onChange={setField("password")}
        />

        <button type="submit" className="btn-primary auth-submit" disabled={loading}>
          {loading ? "Please wait…" : isSignup ? "Create account" : "Continue"}
        </button>
      </form>

      {error && <p className="auth-message auth-message--error">{error}</p>}
      {message && <p className="auth-message auth-message--success">{message}</p>}

      {!isSignup && (
        <button
          type="button"
          className="auth-link auth-forgot"
          onClick={handleForgot}
          disabled={loading}
        >
          Forgot password?
        </button>
      )}

      <div className="auth-divider">
        <span>or</span>
      </div>

      <div className="auth-social-row">
        <button
          type="button"
          className="auth-social"
          onClick={handleGoogle}
          disabled={loading}
          aria-label="Continue with Google"
          title="Continue with Google"
        >
          <GoogleIcon />
        </button>
      </div>

      {!isSignup && onGuest && (
        <button
          type="button"
          className="auth-test"
          onClick={onGuest}
          disabled={loading}
        >
          Test the app without signing in
        </button>
      )}

      <p className="auth-switch">
        {isSignup ? "Already have an account?" : "Don’t have an account yet?"}{" "}
        <button
          type="button"
          className="auth-link"
          onClick={() => switchMode(isSignup ? "signin" : "signup")}
        >
          {isSignup ? "Sign in" : "Sign up"}
        </button>
      </p>
    </>
  );

  return (
    <div className="public">
      <Backdrop />
      <div className="grain" aria-hidden="true" />

      <div className="public__content auth-screen">
        <aside className="auth-visual">
          <button type="button" className="brand brand--button" onClick={onBack}>
            <img src="/xenon-mark.svg" alt="" />
            <span>Xenon Code</span>
          </button>

          <div className="auth-visual__body">
            <Seal />

            <div className="auth-visual__copy" key={slide}>
              <h2 className="auth-headline">{SLIDES[slide].title}</h2>
              <p className="auth-lead">{SLIDES[slide].lead}</p>
            </div>

            <div className="auth-dots">
              {SLIDES.map((item, index) => (
                <button
                  key={index}
                  type="button"
                  className="auth-dot"
                  aria-selected={index === slide}
                  aria-label={`Show highlight ${index + 1}`}
                  onClick={() => setSlide(index)}
                />
              ))}
            </div>
          </div>

          <p className="auth-visual__foot">© 2026 Xenon Code · xenoncode.xyz</p>
        </aside>

        <section className="auth-panel" aria-label="Account access">
          <div className="auth-panel__scroll">
            <div className="auth-panel__inner">
              <button
                type="button"
                className="brand brand--button auth-panel__brand"
                onClick={onBack}
              >
                <img src="/xenon-mark.svg" alt="" />
                <span>Xenon Code</span>
              </button>

              <div key={mode} className={swapClass}>
                {mode === "verify" ? verifyBody : formBody}
              </div>
            </div>

            <p className="auth-panel__legal">
              By continuing you agree to the Xenon Code{" "}
              <button
                type="button"
                className="auth-legal-link"
                onClick={() => onOpenLegal?.("terms")}
              >
                terms of use
              </button>{" "}
              and{" "}
              <button
                type="button"
                className="auth-legal-link"
                onClick={() => onOpenLegal?.("privacy")}
              >
                privacy policy
              </button>
              .
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
