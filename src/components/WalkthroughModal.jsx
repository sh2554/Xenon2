import { useEffect, useState } from "react";
import { Stepper, Step } from "./reactbits/Stepper";
import { BorderGlow } from "./reactbits/BorderGlow";
import { Typewriter } from "./reactbits/Typewriter";

const STEPS = [
  {
    id: "overview",
    kicker: "1 / 4",
    navTitle: "Overview",
    title: "Track every revision session",
    description:
      "Every Python run, theory check and past-paper mark scheme you review builds your daily streak and fills your study map.",
  },
  {
    id: "python",
    kicker: "2 / 4",
    navTitle: "Python",
    title: "Code and export Python anywhere",
    description:
      "Write and run Python right in the browser with zero setup. Organise scripts into folders, save to your account, or export .py and .zip files.",
  },
  {
    id: "practice",
    kicker: "3 / 4",
    navTitle: "Practice",
    title: "Revise theory, drill past papers",
    description:
      "Cover OCR J277 unit by unit with notes, flashcards and topic quizzes — then filter real past paper questions by series, topic and mark level.",
  },
  {
    id: "ask",
    kicker: "4 / 4",
    navTitle: "Ask Xenon",
    title: "Get instant help from Ask Xenon",
    description:
      "Ask about Python syntax, binary and hex conversions, CSNewbs theory topics, or how to structure top-band 8-mark essays.",
  },
];

const HEATMAP_LEVELS = [
  0, 1, 0, 2, 1, 3, 2,
  1, 2, 3, 1, 0, 2, 4,
  0, 1, 2, 4, 3, 2, 3,
  2, 3, 1, 2, 4, 3, 4,
];

function StageVisual({ stepId }) {
  if (stepId === "overview") {
    return (
      <div className="wt-scene wt-scene--overview" key="overview">
        <div className="wt-ov-top">
          <div className="wt-ov-stat">
            <strong>7</strong>
            <span>Day streak</span>
          </div>
          <div className="wt-ov-bar">
            <span>Theory progress</span>
            <div className="wt-ov-track">
              <div className="wt-ov-fill" />
            </div>
          </div>
        </div>
        <div className="wt-heatmap" aria-hidden="true">
          {HEATMAP_LEVELS.map((level, index) => (
            <span
              key={index}
              className={`wt-cell level-${level}`}
              style={{ "--i": index }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (stepId === "python") {
    return (
      <div className="wt-scene wt-scene--python" key="python">
        <div className="wt-py-head">
          <span className="wt-py-file">main.py</span>
          <span className="wt-py-saved">Saved to account</span>
        </div>
        <div className="wt-py-code">
          <div className="wt-py-line" style={{ "--d": "0.08s" }}>
            <span className="kw">def</span> <span className="fn">grade</span>(mark):
          </div>
          <div className="wt-py-line" style={{ "--d": "0.24s" }}>
            {"    "}<span className="kw">return</span> <span className="str">&quot;Grade 9&quot;</span> <span className="kw">if</span> mark &gt;= 80 <span className="kw">else</span> <span className="str">&quot;Pass&quot;</span>
          </div>
          <div className="wt-py-line" style={{ "--d": "0.4s" }}>
            <span className="fn">print</span>(<span className="fn">grade</span>(88))
          </div>
        </div>
        <div className="wt-py-out">
          <span>Output</span>
          <strong>Grade 9</strong>
        </div>
      </div>
    );
  }

  if (stepId === "practice") {
    return (
      <div className="wt-scene wt-scene--practice" key="practice">
        <div className="wt-fc">
          <span className="wt-fc__tag">1.1b · Flashcard</span>
          <p className="wt-fc__q">What does the PC hold?</p>
          <p className="wt-fc__a">Address of the next instruction to fetch.</p>
        </div>
        <div className="wt-eq">
          <div className="wt-eq__head">
            <span>June 2025 · Paper 1</span>
            <span className="wt-eq__title">
              Question 1(a)
              <span className="eq-bars" aria-hidden="true">
                <span className="is-lit" />
                <span className="is-lit" />
                <span className="is-lit" />
              </span>
            </span>
          </div>
          <div className="wt-eq__paper">
            Complete the description of how a computer stores sound…
            <span className="wt-eq__marks">[6]</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wt-scene wt-scene--ask" key="ask">
      <div className="wt-msg wt-msg--user">
        How do I structure an 8 marker?
      </div>
      <div className="wt-msg wt-msg--bot">
        <span className="wt-msg__label">8-Mark Structure</span>
        <p>
          Unpack stakeholders, write balanced <strong>PEEL</strong> paragraphs linked to the scenario, check UK laws, and finish with a <strong>justified conclusion</strong>.
        </p>
      </div>
    </div>
  );
}

export default function WalkthroughModal({ onFinish }) {
  const [phase, setPhase] = useState("welcome"); // "welcome" | "steps"
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  useEffect(() => {
    if (phase !== "welcome") return undefined;
    const timer = window.setTimeout(() => setPhase("steps"), 2200);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        onFinish();
        return;
      }
      if (phase === "welcome" && (event.key === "Enter" || event.key === "ArrowRight")) {
        setPhase("steps");
        return;
      }
      if (phase === "steps") {
        if (event.key === "ArrowRight") {
          setStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
        }
        if (event.key === "ArrowLeft") {
          setStep((prev) => (prev > 0 ? prev - 1 : prev));
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onFinish, phase]);

  return (
    <div
      className="wt-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onFinish();
      }}
    >
      <BorderGlow
        className="wt-modal wt-modal--rb"
        backgroundColor="#081422"
        borderRadius={22}
        colors={["#38bdf8", "#818cf8", "#0ea5e9"]}
        glowColor="199 89 60"
        glowIntensity={1.1}
        animated
        role="dialog"
        aria-modal="true"
        aria-label="Welcome to Xenon"
      >
        <div className="wt-head">
          <div className="wt-brand">
            <img src="/xenon-mark.svg" alt="" />
            <span>Xenon Code</span>
          </div>
          <button type="button" className="wt-skip" onClick={onFinish}>
            Skip
          </button>
        </div>

        {phase === "welcome" ? (
          <div
            className="wt-welcome"
            onClick={() => setPhase("steps")}
            title="Click to continue"
          >
            <img src="/xenon-mark.svg" alt="" className="wt-welcome__mark" />
            <h2 className="wt-welcome__title">
              Welcome to <span>Xenon</span>
            </h2>
            <p className="wt-welcome__sub">
              <Typewriter text="Your OCR Computer Science & Python workspace." speedMs={24} />
            </p>
            <div className="wt-welcome__bar" aria-hidden="true">
              <span />
            </div>
          </div>
        ) : (
          <Stepper
            theme="dark"
            accent="#38bdf8"
            radius={20}
            width={740}
            step={step + 1}
            onStepChange={(next) => setStep(next - 1)}
            onFinalStepCompleted={onFinish}
            backButtonText="Back"
            nextButtonText="Next"
            completeButtonText="Get started"
            frame={false}
          >
            {STEPS.map((item) => (
              <Step key={item.id} title={item.navTitle}>
                <div className="wt-stage">
                  <StageVisual stepId={item.id} />
                </div>
                <div className="wt-copy">
                  <span className="wt-kicker">{item.kicker}</span>
                  <h2 className="wt-title">{item.title}</h2>
                  <p className="wt-desc">{item.description}</p>
                </div>
              </Step>
            ))}
          </Stepper>
        )}
      </BorderGlow>
    </div>
  );
}
