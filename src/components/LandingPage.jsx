import Backdrop from "./Backdrop";
import { SpecularButton } from "./reactbits/SpecularButton";

const FEATURES = [
  {
    id: "python",
    title: "Python workspace",
    description:
      "Write and run Python in your browser, organise files and export projects when you need them.",
  },
  {
    id: "theory",
    title: "Theory and revision",
    description:
      "Review OCR J277 topics with clear notes, flashcards and quick knowledge checks.",
  },
  {
    id: "papers",
    title: "Past papers",
    description:
      "Find exam questions by series and topic, then compare your answers with the mark scheme.",
  },
  {
    id: "ask",
    title: "Ask Xenon",
    description:
      "Get help with Python, tricky concepts, trace tables and 8-mark essay plans.",
  },
];

export default function LandingPage({ onSignIn, onSignUp, onOpenLegal }) {
  const jumpTo = (id) => {
    const target =
      document.getElementById(`feature-${id}`) || document.getElementById("showcase");
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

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
            <button type="button" onClick={() => jumpTo("python")}>
              Python
            </button>
            <button type="button" onClick={() => jumpTo("theory")}>
              Theory
            </button>
            <button type="button" onClick={() => jumpTo("papers")}>
              Past papers
            </button>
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
              <SpecularButton
                size="lg"
                baseColor="#38bdf8"
                lineColor="#ffffff"
                tint="#38bdf8"
                tintOpacity={0.16}
                textColor="#f8fafc"
                radius={999}
                onClick={onSignUp}
              >
                Create free account
              </SpecularButton>
              <button type="button" className="btn-outline" onClick={onSignIn}>
                I already have an account
              </button>
            </div>
          </section>

          <section className="proof-ribbon reveal" style={{ "--d": "0.32s" }} aria-label="Beta results">
            <div className="proof-ribbon__badge">
              <span className="proof-ribbon__stat">100%</span>
              <span>
                of our beta testers got grades <strong>8–9</strong>
              </span>
            </div>
          </section>

          <section
            className="showcase reveal"
            id="showcase"
            aria-labelledby="showcase-title"
            style={{ "--d": "0.38s" }}
          >
            <div className="showcase__intro">
              <h2 id="showcase-title">Everything for OCR Computer Science, in one place</h2>
              <p>
                Practise Python, review theory, work through past papers and get help when you need it.
              </p>
            </div>

            <div className="showcase__features">
              {FEATURES.map((feature) => (
                <article
                  key={feature.id}
                  id={`feature-${feature.id}`}
                  className="showcase__feature"
                >
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="showcase-expand-wrap" aria-label="Everything built for Computer Science">
            <div className="showcase-expand-panel">
              <div className="showcase-expand-panel__heading">
                <h2>Code · Revise · Exam</h2>
                <p>One calm, focused place to practise, learn and prepare for your exams.</p>
              </div>
              <div className="showcase-expand-panel__grid">
                <div className="showcase-expand-card">
                  <span className="showcase-expand-card__step">01 / PRACTICE</span>
                  <strong>Browser Python</strong>
                  <p>Run code instantly, organise scripts and export your projects when you need them.</p>
                </div>
                <div className="showcase-expand-card">
                  <span className="showcase-expand-card__step">02 / REVISE</span>
                  <strong>Active theory</strong>
                  <p>Build understanding with structured notes, flashcards and quick topic checks.</p>
                </div>
                <div className="showcase-expand-card">
                  <span className="showcase-expand-card__step">03 / PREPARE</span>
                  <strong>Exam practice</strong>
                  <p>Work through OCR J277 questions with filters and inline mark schemes.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="closing reveal" style={{ "--d": "0.55s" }}>
            <div className="closing__panel">
              <div>
                <h2 className="closing__title">Everything in one account.</h2>
                <p>Theory, programming and exam practice — all in one place.</p>
              </div>
              <SpecularButton
                size="lg"
                baseColor="#38bdf8"
                lineColor="#ffffff"
                tint="#38bdf8"
                tintOpacity={0.16}
                textColor="#f8fafc"
                radius={999}
                className="closing__cta"
                onClick={onSignUp}
              >
                Get started free
              </SpecularButton>
            </div>
          </section>
        </main>

        <footer className="public-footer">
          <div className="public-footer__meta">
            <span>© 2026 Xenon Code</span>
            <span>xenoncode.xyz</span>
            <span className="public-footer__credit">Made by Shahzain Jehangiri</span>
          </div>
          <div className="public-footer__links">
            <button type="button" onClick={() => onOpenLegal?.("terms")}>
              Terms of Service
            </button>
            <button type="button" onClick={() => onOpenLegal?.("privacy")}>
              Privacy Policy
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
