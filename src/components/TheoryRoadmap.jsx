import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ALL_SUBTOPIC_IDS, THEORY_COMPONENTS, TOTAL_TOPICS } from "../data/theoryCourse";
import { recordActivity } from "../lib/activity";

const ICONS = {
  cpu: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </>
  ),
  memory: (
    <>
      <rect x="3" y="7" width="18" height="10" rx="2" />
      <path d="M7 7v10M12 7v10M17 7v10M7 17v3M12 17v3M17 17v3" />
    </>
  ),
  network: (
    <>
      <circle cx="12" cy="5" r="2.5" />
      <circle cx="5" cy="18" r="2.5" />
      <circle cx="19" cy="18" r="2.5" />
      <path d="M12 7.5V12M12 12l-5.5 4M12 12l5.5 4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 7.5-7 10-4-2.5-7-5.5-7-10V6z" />
      <path d="M9.5 12l1.8 1.8 3.5-3.6" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.4 4 5.5 4 9s-1.5 6.6-4 9c-2.5-2.4-4-5.5-4-9s1.5-6.6 4-9z" />
    </>
  ),
  algorithm: (
    <>
      <rect x="3" y="3" width="6" height="5" rx="1.5" />
      <rect x="15" y="3" width="6" height="5" rx="1.5" />
      <rect x="9" y="16" width="6" height="5" rx="1.5" />
      <path d="M6 8v4h12V8M12 12v4" />
    </>
  ),
  code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13 4l-2 16" />,
  test: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="m8 12 2.5 2.5L16 9" />
    </>
  ),
  logic: (
    <>
      <path d="M4 6h8a5 5 0 0 1 0 10H4z" />
      <path d="M4 9h3M4 13h3M17 11h4" />
    </>
  ),
  language: (
    <>
      <path d="M4 5h16v11H9l-5 4z" />
      <path d="M8 9h8M8 12h5" />
    </>
  ),
};

function Icon({ name, size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name] || ICONS.code}
    </svg>
  );
}

function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return undefined;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setValue(Math.round(eased * target));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const settle = window.setTimeout(() => setValue(target), duration + 200);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
    };
  }, [target, duration]);

  return value;
}

function TopicDrawer({ selection, progress, onToggle, onToggleAll, onClose }) {
  const { component, topic } = selection;
  const closeRef = useRef(null);
  const done = topic.subtopics.filter((subtopic) => progress[subtopic.id]).length;
  const total = topic.subtopics.length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  useEffect(() => {
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="theory-drawer"
      role="dialog"
      aria-modal="true"
      aria-label={`${topic.title} topic details`}
      style={{ "--accent": component.accent }}
    >
      <button
        type="button"
        className="theory-drawer__backdrop"
        onClick={onClose}
        aria-label="Close topic details"
      />

      <aside className="theory-drawer__panel">
        <button
          ref={closeRef}
          type="button"
          className="theory-drawer__close"
          onClick={onClose}
          aria-label="Close topic details"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        <span className="theory-drawer__paper">
          {component.paper} · Topic {topic.number}
        </span>

        <div className="theory-drawer__head">
          <span className="theory-drawer__icon">
            <Icon name={topic.icon} size={26} />
          </span>
          <h2>{topic.title}</h2>
        </div>

        <p className="theory-drawer__summary">{topic.summary}</p>

        <div className="theory-drawer__progress">
          <div className="theory-drawer__progress-bar">
            <span style={{ width: `${percent}%` }} />
          </div>
          <span>{done} of {total} explored</span>
        </div>

        <h3 className="theory-drawer__label">What you’ll learn</h3>

        <ul className="theory-drawer__list">
          {topic.subtopics.map((subtopic, index) => {
            const isDone = Boolean(progress[subtopic.id]);
            return (
              <li key={subtopic.id} style={{ "--i": index }}>
                <button
                  type="button"
                  className={`subtopic${isDone ? " is-done" : ""}`}
                  onClick={() => onToggle(subtopic.id)}
                  aria-pressed={isDone}
                >
                  <span className="subtopic__check" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m5 12 4.5 4.5L19 7" />
                    </svg>
                  </span>
                  <span className="subtopic__body">
                    <span className="subtopic__code">{subtopic.code}</span>
                    <span className="subtopic__title">{subtopic.title}</span>
                  </span>
                </button>
                <a
                  className="subtopic__link"
                  href={subtopic.url}
                  target="_blank"
                  rel="noreferrer"
                  title={`Open ${subtopic.title} on CSNewbs`}
                  aria-label={`Open ${subtopic.title} on CSNewbs`}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 7h8v8M17 7 8 16M5 12v7h7" />
                  </svg>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="theory-drawer__foot">
          <button type="button" className="btn-primary theory-drawer__action" onClick={() => onToggleAll(topic)}>
            {done === total ? "Reset topic" : "Mark topic complete"}
          </button>
          <p className="theory-drawer__hint">Your progress saves automatically.</p>
        </div>
      </aside>
    </div>
  );
}

export default function TheoryRoadmap({ user }) {
  const storageKey = `xenon.theory.${user?.id || "guest"}`;
  const [progress, setProgress] = useState(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  });
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      /* storage unavailable — progress stays in memory */
    }
  }, [progress, storageKey]);

  const closeDrawer = useCallback(() => setSelected(null), []);

  const doneCount = useMemo(
    () => ALL_SUBTOPIC_IDS.reduce((sum, id) => sum + (progress[id] ? 1 : 0), 0),
    [progress],
  );
  const percent = Math.round((doneCount / ALL_SUBTOPIC_IDS.length) * 100);
  const animatedTopics = useCountUp(TOTAL_TOPICS);
  const animatedSubtopics = useCountUp(ALL_SUBTOPIC_IDS.length);

  const toggleSubtopic = (id) => {
    if (!progress[id]) recordActivity(user?.id, "theory");
    setProgress((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleTopic = (topic) => {
    const allDone = topic.subtopics.every((subtopic) => progress[subtopic.id]);
    if (!allDone) recordActivity(user?.id, "theory");
    setProgress((prev) => {
      const next = { ...prev };
      topic.subtopics.forEach((subtopic) => {
        next[subtopic.id] = !allDone;
      });
      return next;
    });
  };

  return (
    <section className="theory">
      <header className="theory__hero">
        <div className="theory__aurora" aria-hidden="true" />
        <div className="theory__hero-inner">
          <h1 className="section-title theory__title">Theory roadmap</h1>
          <p className="section-lead theory__lead">
            The whole OCR Computer Science course, paper by paper. Open a topic to see every
            lesson, tick off what you’ve explored and jump straight into the notes.
          </p>

          <div className="theory__stats">
            <div className="theory-stat" style={{ "--i": 0 }}>
              <strong>{animatedTopics}</strong>
              <span>Topics</span>
            </div>
            <div className="theory-stat" style={{ "--i": 1 }}>
              <strong>{animatedSubtopics}</strong>
              <span>Subtopics</span>
            </div>
            <div className="theory-stat theory-stat--progress" style={{ "--i": 2 }}>
              <strong>{percent}%</strong>
              <span>Explored</span>
              <div className="theory-stat__bar">
                <span style={{ width: `${percent}%` }} />
              </div>
            </div>
          </div>
        </div>
      </header>

      {THEORY_COMPONENTS.map((component, index) => {
        const componentSubtopics = component.topics.flatMap((topic) => topic.subtopics);
        const componentDone = componentSubtopics.filter((subtopic) => progress[subtopic.id]).length;
        const componentPercent = Math.round((componentDone / componentSubtopics.length) * 100);

        return (
          <section
            key={component.id}
            className="roadmap"
            style={{ "--accent": component.accent }}
          >
            <span className="roadmap__ghost" aria-hidden="true">
              {index === 0 ? "01" : "02"}
            </span>

            <header className="roadmap__head">
              <div className="roadmap__head-main">
                <span className="roadmap__paper">{component.paper}</span>
                <h2 className="roadmap__title">{component.title}</h2>
                <p className="roadmap__tagline">{component.tagline}</p>
              </div>
              <div className="roadmap__progress">
                <span>
                  {componentDone} / {componentSubtopics.length} subtopics explored
                </span>
                <div className="roadmap__progress-bar">
                  <span style={{ width: `${componentPercent}%` }} />
                </div>
              </div>
            </header>

            <div className="roadmap__track">
              <div className="roadmap__spine" aria-hidden="true">
                <span className="roadmap__pulse" />
                <span className="roadmap__pulse" />
                <span className="roadmap__pulse" />
              </div>

              {component.topics.map((topic, topicIndex) => {
                const topicDone = topic.subtopics.filter((subtopic) => progress[subtopic.id]).length;
                const topicTotal = topic.subtopics.length;
                const isDone = topicTotal > 0 && topicDone === topicTotal;

                return (
                  <button
                    key={topic.id}
                    type="button"
                    className={`topic${isDone ? " topic--done" : ""}`}
                    style={{ "--i": topicIndex }}
                    onClick={() => setSelected({ component, topic })}
                    aria-haspopup="dialog"
                    aria-label={`${topic.title} — ${topicDone} of ${topicTotal} subtopics explored`}
                  >
                    <span className="topic__node" aria-hidden="true">
                      {isDone ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m5 12 4.5 4.5L19 7" />
                        </svg>
                      ) : (
                        <span className="topic__node-dot" />
                      )}
                    </span>

                    <span className="topic__card">
                      <span className="topic__top">
                        <span className="topic__index">{topic.number.padStart(2, "0")}</span>
                        <span className="topic__icon">
                          <Icon name={topic.icon} />
                        </span>
                        <span className="topic__count">
                          {topicDone}/{topicTotal}
                        </span>
                      </span>
                      <span className="topic__title">{topic.title}</span>
                      <span className="topic__summary">{topic.summary}</span>
                      <span className="topic__meter" aria-hidden="true">
                        <span style={{ width: `${topicTotal ? (topicDone / topicTotal) * 100 : 0}%` }} />
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      <p className="theory__note">
        Built around the OCR J277 specification. Lesson links open on{" "}
        <a href="https://www.csnewbs.com/ocr-gcse" target="_blank" rel="noreferrer">
          CSNewbs
        </a>
        .
      </p>

      {selected && (
        <TopicDrawer
          selection={selected}
          progress={progress}
          onToggle={toggleSubtopic}
          onToggleAll={toggleTopic}
          onClose={closeDrawer}
        />
      )}
    </section>
  );
}
