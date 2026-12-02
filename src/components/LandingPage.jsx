import Backdrop from "./Backdrop";

const FEATURES = [
  {
    id: "python",
    tag: "01 · Workspace",
    title: "Python",
    description:
      "Write, run and organise Python in your browser with zero setup — synced to your account and ready to export.",
    meta: "Python 3.12 · Account sync · .py & .zip export",
    icon: (
      <>
        <path d="m8 9-3 3 3 3" />
        <path d="m16 9 3 3-3 3" />
        <path d="m13 7-2 10" />
      </>
    ),
  },
  {
    id: "theory",
    tag: "02 · OCR J277",
    title: "Theory",
    description:
      "Revise Paper 1 and Paper 2 unit by unit with concise notes, active-recall flashcards and topic checks.",
    meta: "11 topics · Flashcards · Instant checks",
    icon: (
      <>
        <path d="M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2z" />
        <path d="M22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z" />
      </>
    ),
  },
  {
    id: "papers",
    tag: "03 · Exam Prep",
    title: "Past papers",
    description:
      "Practise real exam-style questions, check every mark scheme point and get 8-marker help from Ask Xenon.",
    meta: "2022–2025 papers · Mark schemes · Ask Xenon",
    icon: (
      <>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5" />
        <path d="M9 13h6" />
        <path d="M9 17h4" />
      </>
    ),
  },
];

export default function LandingPage({ onSignIn, onSignUp, onOpenLegal }) {
  return (
    <div className="public">
      <Backdrop />
      <div className="grain" aria-hidden="true" />

      <div className="public__content">
        <header className="public-header">
          <a className="brand" href="#top" aria-label="Xenon Code home">
            <img src="/xenon-mark.svg" alt="" />
            <span>Xenon Code</span>
          </a>

          <nav className="public-nav" aria-label="Product">
            <a href="#python">Python</a>
            <a href="#theory">Theory</a>
            <a href="#papers">Past papers</a>
          </nav>

          <div className="public-actions">
            <button type="button" className="btn-quiet" onClick={onSignIn}>
              Sign in
            </button>
            <button type="button" className="btn-primary" onClick={onSignUp}>
              Get started
            </button>
          </div>
        </header>

        <main id="top">
          <section className="hero">
            <h1 className="hero__title reveal" style={{ "--d": "0.05s" }}>
              Code it. Learn it.
              <br />
              <em>Pass it.</em>
            </h1>

            <p className="hero__lead reveal" style={{ "--d": "0.2s" }}>
              Xenon Code is your browser-based Python IDE and Computer Science workspace.
              One account gives you Python, theory and past papers.
            </p>

            <div className="hero__actions reveal" style={{ "--d": "0.28s" }}>
              <button type="button" className="btn-primary btn-lg" onClick={onSignUp}>
                Create free account
              </button>
              <button type="button" className="btn-outline btn-lg" onClick={onSignIn}>
                I already have an account
              </button>
            </div>
          </section>

          <section className="proof reveal" style={{ "--d": "0.32s" }} aria-label="Beta results">
            <p className="proof__stat">100%</p>
            <p className="proof__text">
              of our beta testers achieved grades <strong>8–9</strong> in their mock exams
            </p>
          </section>

          <section className="features" aria-label="What you get">
            {FEATURES.map((feature, index) => (
              <button
                type="button"
                className="feature reveal"
                id={feature.id}
                key={feature.id}
                style={{ "--d": `${0.36 + index * 0.07}s` }}
                onClick={onSignUp}
              >
                <div>
                  <div className="feature__head">
                    <span className="feature__icon" aria-hidden="true">
                      <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        {feature.icon}
                      </svg>
                    </span>
                    <span className="feature__tag">{feature.tag}</span>
                  </div>
                  <h2 className="feature__title">{feature.title}</h2>
                  <p>{feature.description}</p>
                </div>

                <div className="feature__foot">
                  <span>{feature.meta}</span>
                  <svg
                    className="feature__arrow"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14" />
                    <path d="m13 6 6 6-6 6" />
                  </svg>
                </div>
              </button>
            ))}
          </section>

          <section className="closing reveal" style={{ "--d": "0.55s" }}>
            <div className="closing__panel">
              <div>
                <h2 className="closing__title">Everything in one account.</h2>
                <p>Theory, programming and exam practice — all in one place.</p>
              </div>
              <button type="button" className="btn-primary btn-lg" onClick={onSignUp}>
                Get started free
              </button>
            </div>
          </section>
        </main>

        <footer className="public-footer">
          <span>© 2026 Xenon Code</span>
          <div className="public-footer__links">
            <button type="button" onClick={() => onOpenLegal?.("terms")}>
              Terms of Service
            </button>
            <button type="button" onClick={() => onOpenLegal?.("privacy")}>
              Privacy Policy
            </button>
          </div>
          <span>xenoncode.xyz</span>
          <span>Made by Shahzain Jehangiri</span>
        </footer>
      </div>
    </div>
  );
}
