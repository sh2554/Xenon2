import Backdrop from "./Backdrop";

const UPDATED = "2 December 2026";

const TERMS = [
  {
    title: "Who we are",
    body: [
      "Xenon Code is a free study workspace for GCSE Computer Science, available at xenoncode.xyz. It brings together a browser-based Python editor, theory revision and past-paper style practice in one account.",
      "In these terms, “Xenon Code”, “we”, “us” and “our” refer to the people who run the service.",
    ],
  },
  {
    title: "Your account",
    body: [
      "You need an account to use the workspace. Keep your login details private and use an email address you can access — we may need it to verify your account or help you recover it.",
      "You must be at least 13 years old to create an account. If you are under 18, make sure a parent or guardian is happy for you to use Xenon Code.",
      "You are responsible for activity under your account. If you think someone else has accessed it, reset your password and contact us.",
    ],
  },
  {
    title: "Using Xenon Code",
    body: [
      "You can use Xenon Code for your own study and revision. When using the service, please do not:",
    ],
    list: [
      "break the law or encourage others to do so;",
      "try to access another person’s account, files or data;",
      "interfere with the service, overload it, or attempt to bypass security or rate limits;",
      "scrape, copy or resell the service or its content in bulk;",
      "upload files containing malware, or use the Python editor to attack other systems;",
      "pretend to be affiliated with Xenon Code or an exam board.",
    ],
  },
  {
    title: "Content you create",
    body: [
      "The Python files you write stay yours. We do not claim ownership of your code, answers or notes.",
      "Your workspace, progress and activity are stored in your browser against your account. Clearing your browser’s site data removes them, so keep your own copies of anything important.",
    ],
  },
  {
    title: "Educational content and exam boards",
    body: [
      "Theory notes, practice questions and mark schemes are original study material written for revision. They may follow the structure of OCR GCSE Computer Science (J277).",
      "Xenon Code is an independent study resource. It is not endorsed by, affiliated with or connected to OCR, Cambridge Assessment or any other exam board. Practising with us is not a guarantee of any grade.",
    ],
  },
  {
    title: "Availability",
    body: [
      "We aim to keep Xenon Code available, but we may change, pause or withdraw parts of the service at any time. The service is provided “as is” and, to the extent the law allows, without warranties of any kind.",
    ],
  },
  {
    title: "Liability",
    body: [
      "Nothing in these terms limits liability for death or personal injury caused by negligence, fraud, or anything else that cannot be limited by law.",
      "Subject to that, we are not liable for indirect or consequential losses, loss of data, or loss of marks or grades arising from use of Xenon Code.",
    ],
  },
  {
    title: "Ending your access",
    body: [
      "You can stop using Xenon Code at any time. We may suspend or close an account if it breaches these terms or puts the service or other users at risk.",
    ],
  },
  {
    title: "Changes to these terms",
    body: [
      "We may update these terms as the service evolves. If a change is significant, we will make that clear on this page. Continuing to use Xenon Code after a change means you accept the updated terms.",
    ],
  },
  {
    title: "Contact",
    body: [
      "If you have a question about these terms, get in touch using the details on xenoncode.xyz.",
    ],
  },
];

const PRIVACY = [
  {
    title: "The short version",
    body: [
      "We collect the minimum needed to give you an account and keep your progress working. Your study data is stored in your own browser, and we do not run advertising or sell your data.",
    ],
  },
  {
    title: "What we collect",
    body: [],
    list: [
      "Account details — your first name, full name, username and email address. Passwords are managed and hashed by our authentication provider; we never see them.",
      "Google sign-in — if you choose it, Google shares your basic profile (name, email address and avatar) with us.",
      "Study data — theory progress, workspace files, practice answers and activity counts. These are stored in your browser’s local storage under your account, not in a database we read.",
      "Technical data — limited logs kept by our hosting and authentication providers, such as IP address and browser type, used for security and keeping the service running.",
    ],
  },
  {
    title: "How we use your information",
    body: [
      "We use account details to create and secure your account, sign you in, and respond when you contact us. Technical logs help us detect abuse and fix problems. Study data is read by your browser to show your progress, streaks and heatmap — it is not used for advertising or profiling.",
    ],
  },
  {
    title: "Legal bases",
    body: [
      "Where UK GDPR applies, we rely on: performance of a contract (providing your account and the service), legitimate interests (keeping the service secure and improving it), and consent (where you choose optional features such as Google sign-in).",
    ],
  },
  {
    title: "Storage and sharing",
    body: [
      "Accounts and authentication are handled by Supabase, our authentication and database provider. If you sign in with Google, Google processes the sign-in. Our website is served through a hosting provider.",
      "We do not sell or rent your personal information, and we do not share it for advertising. Python code runs locally in your browser.",
    ],
  },
  {
    title: "Cookies and local storage",
    body: [
      "We use essential cookies or local storage to keep you signed in and to remember your progress and preferences. We do not use advertising or cross-site tracking cookies. You can clear this data at any time in your browser settings, though it will reset your saved work.",
    ],
  },
  {
    title: "How long we keep it",
    body: [
      "Account details are kept while your account exists and deleted when it is closed. Study data stays in your browser until you clear your site data or delete it in the app. Hosting logs are kept only as long as needed for security and troubleshooting.",
    ],
  },
  {
    title: "Your rights",
    body: [
      "Under UK data protection law you can ask to access, correct, delete or transfer your personal information, object to some processing, or withdraw consent. Contact us using the details on xenoncode.xyz and we will respond within the time the law allows.",
      "You also have the right to complain to the Information Commissioner’s Office (ico.org.uk).",
    ],
  },
  {
    title: "Children",
    body: [
      "Xenon Code is designed for GCSE students. You must be at least 13 to create an account. If you are under 13, a parent or guardian must agree to these terms and this policy on your behalf.",
    ],
  },
  {
    title: "Changes to this policy",
    body: [
      "If we change how we handle personal information, we will update this page and its date. Significant changes will be made clear before they take effect.",
    ],
  },
];

const PAGES = {
  terms: {
    label: "Terms of Service",
    lead: "The rules for using Xenon Code, in plain English.",
    sections: TERMS,
  },
  privacy: {
    label: "Privacy Policy",
    lead: "What we collect, where it is stored and the rights you have.",
    sections: PRIVACY,
  },
};

export function LegalContent({ page, onBack }) {
  const content = PAGES[page] || PAGES.terms;

  return (
    <article className="legal">
      <header className="legal__header">
        <p className="legal__meta">Last updated {UPDATED}</p>
        <h1 className="legal__title">{content.label}</h1>
        <p className="legal__lead">{content.lead}</p>
      </header>

      <div className="legal__body">
        {content.sections.map((section, index) => (
          <section className="legal__section" key={section.title}>
            <h2>
              <span className="legal__num">
                {String(index + 1).padStart(2, "0")}
              </span>
              {section.title}
            </h2>
            {section.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.list && (
              <ul>
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <footer className="legal__foot">
        <span>© 2026 Xenon Code</span>
        {onBack && (
          <button type="button" className="legal__back" onClick={onBack}>
            Back
          </button>
        )}
      </footer>
    </article>
  );
}

export default function LegalPage({ page, onBack, onSignIn, onNavigate }) {
  return (
    <div className="public">
      <Backdrop />
      <div className="grain" aria-hidden="true" />

      <div className="public__content">
        <header className="public-header">
          <button type="button" className="brand brand--button" onClick={onBack}>
            <img src="/xenon-mark.svg" alt="" />
            <span>Xenon Code</span>
          </button>

          <nav className="public-nav" aria-label="Legal">
            <button
              type="button"
              aria-current={page === "terms" ? "page" : undefined}
              onClick={() => onNavigate?.("terms")}
            >
              Terms
            </button>
            <button
              type="button"
              aria-current={page === "privacy" ? "page" : undefined}
              onClick={() => onNavigate?.("privacy")}
            >
              Privacy
            </button>
          </nav>

          <div className="public-actions">
            <button type="button" className="btn-quiet" onClick={onBack}>
              Back to site
            </button>
            {onSignIn && (
              <button type="button" className="btn-primary" onClick={onSignIn}>
                Sign in
              </button>
            )}
          </div>
        </header>

        <main>
          <LegalContent page={page} />
        </main>

        <footer className="public-footer">
          <span>© 2026 Xenon Code</span>
          <span>xenoncode.xyz</span>
          <span>Made by Shahzain Jehangiri</span>
        </footer>
      </div>
    </div>
  );
}
