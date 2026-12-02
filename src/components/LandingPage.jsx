import { useState } from "react";
import Backdrop from "./Backdrop";

const SECTIONS = [
  {
    id: "python",
    title: "Python",
    description:
      "Write and run Python in your browser. Saved to your account and ready to export anytime.",
    label: "grade_check.py",
  },
  {
    id: "theory",
    title: "Theory",
    description:
      "Work through Computer Science theory unit by unit with notes, flashcards and quick checks.",
    label: "1.1b Fetch–Decode–Execute",
  },
  {
    id: "papers",
    title: "Past papers",
    description:
      "Practise real OCR exam questions, check mark schemes and get 8-marker help from Ask Xenon.",
    label: "June 2025 · Paper 1 · Q3* (8 marks)",
  },
];

function ShowcasePreview({ activeId }) {
  const current = SECTIONS.find((item) => item.id === activeId) || SECTIONS[0];

  return (
    <div className="showcase__stage" aria-live="polite">
      <div className="showcase__body" key={current.id}>
        <span className="showcase__label">{current.label}</span>

        {current.id === "python" && (
          <>
            <pre className="showcase__code">
              <code>
                <span className="kw">def</span> <span className="fn">grade_for</span>(score):
                {"\n"}    <span className="kw">if</span> score &gt;= 80:
                {"\n"}        <span className="kw">return</span> <span className="str">&quot;Grade 9&quot;</span>
                {"\n"}    <span className="kw">return</span> <span className="str">&quot;Keep revising&quot;</span>
                {"\n\n"}
                <span className="fn">print</span>(<span className="fn">grade_for</span>(88))
              </code>
            </pre>
            <p className="showcase__result">→ Grade 9</p>
          </>
        )}

        {current.id === "theory" && (
          <ul className="showcase__notes">
            <li>
              <strong>Fetch:</strong> PC address copies to MAR; instruction loads into MDR; PC increments.
            </li>
            <li>
              <strong>Decode:</strong> The Control Unit interprets the instruction in the MDR.
            </li>
            <li>
              <strong>Execute:</strong> The ALU or CU carries out the instruction and updates the ACC.
            </li>
          </ul>
        )}

        {current.id === "papers" && (
          <>
            <p className="showcase__question">
              Discuss the ethical and environmental impacts of stopping software updates for older devices.
            </p>
            <ul className="showcase__notes">
              <li>
                <strong>PEEL + Scenario:</strong> Link e-waste and customer fairness directly to the device maker.
              </li>
              <li>
                <strong>Conclusion:</strong> Weigh company savings against user harm for Level 3 (6–8 marks).
              </li>
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

export default function LandingPage({ onSignIn, onSignUp, onOpenLegal }) {
  const [activeId, setActiveId] = useState("python");

  const jumpTo = (id) => {
    setActiveId(id);
    document.getElementById("showcase")?.scrollIntoView({ behavior: "smooth", block: "center" });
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

          <section className="showcase reveal" id="showcase" aria-label="Inside Xenon Code" style={{ "--d": "0.38s" }}>
            <div className="showcase__list" role="tablist" aria-label="Workspace areas">
              {SECTIONS.map((item) => {
                const active = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    id={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`showcase__item${active ? " is-active" : ""}`}
                    onClick={() => setActiveId(item.id)}
                  >
                    <h2 className="showcase__title">{item.title}</h2>
                    <p className="showcase__desc">{item.description}</p>
                  </button>
                );
              })}
            </div>

            <ShowcasePreview activeId={activeId} />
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
