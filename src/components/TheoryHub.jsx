import { useEffect, useMemo, useState } from "react";
import { ALL_SUBTOPIC_IDS, THEORY_COMPONENTS, TOTAL_TOPICS } from "../data/theoryCourse";
import {
  FLASHCARD_TOTAL,
  QUESTION_TOTAL,
  THEORY_CONTENT,
} from "../data/theoryContent";
import { TiltedCard } from "./reactbits/TiltedCard";
import { GlideSelect } from "./reactbits/GlideSelect";

const MODE_ACCENTS = {
  flashcards: "#38bdf8",
  notes: "#a78bfa",
  questions: "#5fd39a",
};

const MODES = [
  {
    id: "flashcards",
    title: "Flashcards",
    kicker: "Active recall",
    description:
      "Flip through quick questions and answers. Shuffle the deck, move at your own pace and lock in the key facts.",
    meta: `${FLASHCARD_TOTAL} cards`,
    icon: "flashcards",
  },
  {
    id: "notes",
    title: "Notes",
    kicker: "Read & review",
    description:
      "Clear, exam-focused notes for every topic, with the specification checklist and direct links to the full CSNewbs lessons.",
    meta: `${TOTAL_TOPICS} topics`,
    icon: "notes",
  },
  {
    id: "questions",
    title: "Questions",
    kicker: "Test yourself",
    description:
      "Work through multiple-choice exam-style questions. Get instant feedback, explanations and a score at the end.",
    meta: `${QUESTION_TOTAL} questions`,
    icon: "questions",
  },
];

const TOPICS = THEORY_COMPONENTS.flatMap((component) =>
  component.topics.map((topic) => ({ ...topic, component })),
);

const TOPIC_BY_ID = new Map(TOPICS.map((topic) => [topic.id, topic]));

const ICONS = {
  flashcards: (
    <>
      <rect x="7" y="3" width="14" height="17" rx="2.5" />
      <path d="M17 20H6a3 3 0 0 1-3-3V7" />
      <path d="M11 8h6M11 12h6M11 16h3" />
    </>
  ),
  notes: (
    <>
      <path d="M6 3h8l5 5v13H6z" />
      <path d="M14 3v5h5M9 12h7M9 16h7M9 8h2" />
    </>
  ),
  questions: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.3a2.5 2.5 0 0 1 4.8 1.1c0 1.6-2.4 1.9-2.4 3.4" />
      <path d="M12 17.2h.01" />
    </>
  ),
  "arrow-left": <path d="M19 12H5M11 6l-6 6 6 6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  "chevron-right": <path d="m9 6 6 6-6 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  shuffle: (
    <>
      <path d="M3 7h3.5c4 0 5 10 9 10H21" />
      <path d="M3 17h3.5c1.4 0 2.4-1.2 3.2-2.8M14 9.8c.9-1.6 1.9-2.8 3.5-2.8H21" />
      <path d="m18 4 3 3-3 3M18 14l3 3-3 3" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      <path d="m6 6 2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
    </>
  ),
  bulb: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5.9 1.2.9 2.1h5.2c0-.9.3-1.6.9-2.1A6 6 0 0 0 12 3z" />
    </>
  ),
  external: <path d="M9 7h8v8M17 7 8 16M5 12v7h7" />,
  check: <path d="m5 12 4.5 4.5L19 7" />,
  target: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </>
  ),
};

function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name] || ICONS.notes}
    </svg>
  );
}

function shuffleList(list) {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function buildFlashcards(topicId) {
  if (topicId === "all") {
    return TOPICS.flatMap((topic) =>
      (THEORY_CONTENT[topic.id]?.flashcards || []).map((card, index) => ({
        ...card,
        key: `${topic.id}-${index}`,
        topicTitle: topic.title,
        paper: topic.component.paper,
      })),
    );
  }
  const topic = TOPIC_BY_ID.get(topicId);
  if (!topic) return [];
  return (THEORY_CONTENT[topic.id]?.flashcards || []).map((card, index) => ({
    ...card,
    key: `${topic.id}-${index}`,
    topicTitle: topic.title,
    paper: topic.component.paper,
  }));
}

function prepareQuestion(question) {
  const order = shuffleList(question.options.map((_, index) => index));
  return {
    ...question,
    options: order.map((index) => question.options[index]),
    answer: order.indexOf(question.answer),
  };
}

function buildQuestions(topicId) {
  if (topicId === "all") {
    const mixed = TOPICS.flatMap((topic) =>
      (THEORY_CONTENT[topic.id]?.questions || []).map((question, index) => ({
        ...question,
        key: `${topic.id}-${index}`,
        topicTitle: topic.title,
      })),
    );
    return shuffleList(mixed)
      .slice(0, 15)
      .map(prepareQuestion);
  }
  const topic = TOPIC_BY_ID.get(topicId);
  if (!topic) return [];
  return (THEORY_CONTENT[topic.id]?.questions || []).map((question, index) =>
    prepareQuestion({
      ...question,
      key: `${topic.id}-${index}`,
      topicTitle: topic.title,
    }),
  );
}

function TopicSelect({ value, onChange, allLabel = "All topics" }) {
  const options = useMemo(
    () => [
      { value: "all", label: allLabel },
      ...THEORY_COMPONENTS.flatMap((component) =>
        component.topics.map((topic) => ({
          value: topic.id,
          label: `${component.paper} · ${topic.number.padStart(2, "0")} ${topic.title}`,
        })),
      ),
    ],
    [allLabel],
  );

  return (
    <div className="theory-select">
      <span className="theory-select__label">Topic</span>
      <GlideSelect
        className="glide-select--full"
        size="lg"
        surfaceColor="#0c1a29"
        highlightColor="#16324f"
        accentColor="#38bdf8"
        textColor="#e8f1fb"
        menuWidth={320}
        value={value}
        options={options}
        onChange={onChange}
        ariaLabel="Filter theory topic"
      />
    </div>
  );
}

function ModeHeader({ onBack, kicker, title, lead, children }) {
  return (
    <header className="theory-mode__head">
      <button type="button" className="theory-back" onClick={onBack}>
        <Icon name="arrow-left" size={18} />
        All theory modes
      </button>

      <div className="theory-mode__heading">
        <span className="section-kicker">{kicker}</span>
        <h1>{title}</h1>
        <p>{lead}</p>
      </div>

      {children}
    </header>
  );
}

function HubCard({ mode, index, onOpen }) {
  return (
    <TiltedCard
      containerWidth="100%"
      containerHeight="300px"
      imageWidth="100%"
      imageHeight="300px"
      radius={22}
      rotateAmplitude={14}
      scaleOnHover={1.04}
      glare={0.62}
      glareColor="#38bdf8"
      captionText={`Open ${mode.title}`}
      flipOnClick={false}
      introDelay={index * 90}
      onClick={() => onOpen(mode.id)}
    >
      <div
        className="mode-card"
        style={{ "--mode-accent": MODE_ACCENTS[mode.id], "--i": index }}
      >
        <span className="mode-card__glow" aria-hidden="true" />
        <span
          className="mode-card__top"
          style={{
            transform: "translate3d(calc(var(--tc-px, 0) * 10px), calc(var(--tc-py, 0) * 10px), 0)",
          }}
        >
          <span className="mode-card__icon">
            <Icon name={mode.icon} size={24} />
          </span>
          <span className="mode-card__kicker">{mode.kicker}</span>
        </span>
        <span
          className="mode-card__title"
          style={{
            transform: "translate3d(calc(var(--tc-px, 0) * 14px), calc(var(--tc-py, 0) * 14px), 0)",
          }}
        >
          {mode.title}
        </span>
        <span className="mode-card__desc">{mode.description}</span>
        <span className="mode-card__foot">
          <span className="mode-card__meta">{mode.meta}</span>
          <span className="mode-card__cta">
            Open
            <Icon name="chevron-right" size={16} />
          </span>
        </span>
      </div>
    </TiltedCard>
  );
}

function FlashcardsMode({ onBack }) {
  const [topicId, setTopicId] = useState("c1-t1");
  const source = useMemo(() => buildFlashcards(topicId), [topicId]);
  const [deck, setDeck] = useState(source);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setDeck(source);
    setIndex(0);
    setFlipped(false);
  }, [source]);

  useEffect(() => {
    const onKey = (event) => {
      const tag = document.activeElement?.tagName;
      if (["INPUT", "SELECT", "TEXTAREA"].includes(tag)) return;

      if (event.code === "Space") {
        if (tag === "BUTTON") return;
        event.preventDefault();
        setFlipped((value) => !value);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setIndex((value) => Math.min(deck.length - 1, value + 1));
        setFlipped(false);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex((value) => Math.max(0, value - 1));
        setFlipped(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deck.length]);

  const current = deck[index];
  const percent = deck.length ? Math.round(((index + 1) / deck.length) * 100) : 0;

  const move = (direction) => {
    setIndex((value) => Math.min(deck.length - 1, Math.max(0, value + direction)));
    setFlipped(false);
  };

  const reshuffle = () => {
    setDeck((cards) => shuffleList(cards));
    setIndex(0);
    setFlipped(false);
  };

  return (
    <section
      className="theory-mode theory-mode--flashcards"
      style={{ "--mode-accent": MODE_ACCENTS.flashcards }}
    >
      <ModeHeader
        onBack={onBack}
        kicker="Active recall"
        title="Flashcards"
        lead="Tap a card to reveal the answer, then move through the deck. Shuffle whenever you want a fresh order."
      >
        <TopicSelect value={topicId} onChange={setTopicId} />
      </ModeHeader>

      <div className="fc-stage">
        <div className="fc-toolbar">
          <span className="fc-counter">
            Card <strong>{index + 1}</strong> of {deck.length}
          </span>
          <button type="button" className="th-btn th-btn--ghost" onClick={reshuffle}>
            <Icon name="shuffle" size={17} />
            Shuffle
          </button>
        </div>

        {current ? (
          <button
            type="button"
            className={`fc-card${flipped ? " is-flipped" : ""}`}
            onClick={() => setFlipped((value) => !value)}
            aria-label={
              flipped
                ? `Answer: ${current.a}. Tap to show the question.`
                : `Question: ${current.q}. Tap to reveal the answer.`
            }
          >
            <span className="fc-card__inner" aria-hidden="true">
              <span className="fc-card__face fc-card__face--front">
                <span className="fc-card__badge">
                  {current.paper} · {current.topicTitle}
                </span>
                <span className="fc-card__question">{current.q}</span>
                <span className="fc-card__hint">
                  Tap to reveal
                  <Icon name="spark" size={15} />
                </span>
              </span>
              <span className="fc-card__face fc-card__face--back">
                <span className="fc-card__badge">Answer</span>
                <span className="fc-card__answer">{current.a}</span>
                <span className="fc-card__hint">Tap to flip back</span>
              </span>
            </span>
          </button>
        ) : (
          <div className="fc-empty">No flashcards for this topic yet.</div>
        )}

        <div className="fc-progress" aria-hidden="true">
          <span style={{ width: `${percent}%` }} />
        </div>

        <div className="fc-controls">
          <button
            type="button"
            className="th-btn"
            onClick={() => move(-1)}
            disabled={index === 0}
          >
            <Icon name="chevron-left" size={17} />
            Previous
          </button>
          <button
            type="button"
            className="th-btn th-btn--solid"
            onClick={() => move(1)}
            disabled={index >= deck.length - 1}
          >
            Next
            <Icon name="chevron-right" size={17} />
          </button>
        </div>

        <p className="fc-kbd">
          <kbd>Space</kbd> to flip · <kbd>←</kbd> <kbd>→</kbd> to move
        </p>
      </div>
    </section>
  );
}

function NotesMode({ onBack }) {
  const [topicId, setTopicId] = useState("c1-t1");
  const topic = TOPIC_BY_ID.get(topicId);
  const content = THEORY_CONTENT[topicId];

  return (
    <section
      className="theory-mode theory-mode--notes"
      style={{ "--mode-accent": MODE_ACCENTS.notes }}
    >
      <ModeHeader
        onBack={onBack}
        kicker="Read & review"
        title="Notes"
        lead="Concise notes for every topic, grouped under the exact OCR specification. Jump straight to the full lesson when you want more detail."
      />

      <div className="notes-layout">
        <nav className="notes-nav" aria-label="Theory topics">
          {THEORY_COMPONENTS.map((component) => (
            <div className="notes-nav__group" key={component.id}>
              <span className="notes-nav__paper">{component.paper}</span>
              {component.topics.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`notes-nav__link${item.id === topicId ? " is-active" : ""}`}
                  style={{ "--topic-accent": component.accent }}
                  onClick={() => setTopicId(item.id)}
                >
                  <span className="notes-nav__num">{item.number.padStart(2, "0")}</span>
                  <span>{item.title}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        {topic && content ? (
          <article
            className="notes-content"
            style={{ "--topic-accent": topic.component.accent }}
          >
            <span className="notes-paper">
              {topic.component.paper} · Topic {topic.number}
            </span>
            <h2>{topic.title}</h2>
            <p className="notes-overview">{content.overview}</p>

            <div className="notes-sections">
              {content.sections.map((section) => (
                <section className="notes-section" key={section.heading}>
                  <h3>{section.heading}</h3>
                  <ul>
                    {section.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            <div className="notes-tip">
              <span className="notes-tip__icon">
                <Icon name="bulb" size={20} />
              </span>
              <div>
                <strong>Exam tip</strong>
                <p>{content.examTip}</p>
              </div>
            </div>

            <section className="notes-links">
              <h3>Go deeper on CSNewbs</h3>
              <div className="notes-links__grid">
                {topic.subtopics.map((subtopic) => (
                  <a
                    key={subtopic.id}
                    href={subtopic.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="notes-links__code">{subtopic.code}</span>
                    <span className="notes-links__title">{subtopic.title}</span>
                    <Icon name="external" size={15} />
                  </a>
                ))}
              </div>
            </section>
          </article>
        ) : (
          <div className="notes-content notes-content--empty">
            Notes for this topic are coming soon.
          </div>
        )}
      </div>
    </section>
  );
}

function QuestionsMode({ onBack }) {
  const [topicId, setTopicId] = useState("c1-t1");
  const questions = useMemo(() => buildQuestions(topicId), [topicId]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setAnswers([]);
    setFinished(false);
  }, [questions]);

  const current = questions[index];
  const total = questions.length;
  const percent = total ? Math.round((score / total) * 100) : 0;

  const choose = (optionIndex) => {
    if (selected !== null || !current) return;
    setSelected(optionIndex);
    const correct = optionIndex === current.answer;
    if (correct) setScore((value) => value + 1);
    setAnswers((previous) => [...previous, { chosen: optionIndex, correct }]);
  };

  const advance = () => {
    if (index >= total - 1) {
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
  };

  const restart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setAnswers([]);
    setFinished(false);
  };

  return (
    <section
      className="theory-mode theory-mode--questions"
      style={{ "--mode-accent": MODE_ACCENTS.questions }}
    >
      <ModeHeader
        onBack={onBack}
        kicker="Test yourself"
        title="Questions"
        lead="Answer exam-style multiple-choice questions. You will get instant feedback with an explanation for every option."
      >
        <TopicSelect value={topicId} onChange={setTopicId} allLabel="Mixed quiz · 15 questions" />
      </ModeHeader>

      {finished ? (
        <div className="quiz-result">
          <span className="quiz-result__kicker">Quiz complete</span>
          <div className="quiz-result__score">
            <strong>{score}</strong>
            <span>/ {total}</span>
          </div>
          <p className="quiz-result__percent">{percent}% correct</p>
          <div className="quiz-result__bar" aria-hidden="true">
            <span style={{ width: `${percent}%` }} />
          </div>
          <p className="quiz-result__message">
            {percent >= 80
              ? "Excellent — that topic is in good shape. Revisit it in a few days to keep it fresh."
              : percent >= 50
                ? "Solid start. Review the explanations below, then try the quiz again."
                : "Worth another pass through the notes before you retry — you will improve quickly."}
          </p>

          {answers.some((answer) => !answer.correct) && (
            <div className="quiz-review">
              <h3>Review your misses</h3>
              {questions.map((question, questionIndex) => {
                if (answers[questionIndex]?.correct !== false) return null;
                return (
                  <div className="quiz-review__item" key={question.key}>
                    <span className="quiz-review__num">Q{questionIndex + 1}</span>
                    <p className="quiz-review__question">{question.q}</p>
                    <p className="quiz-review__answer">
                      <Icon name="check" size={15} />
                      {question.options[question.answer]}
                    </p>
                    <p className="quiz-review__explain">{question.explanation}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="quiz-result__actions">
            <button type="button" className="th-btn th-btn--solid" onClick={restart}>
              Try again
            </button>
            <button type="button" className="th-btn" onClick={onBack}>
              Back to theory
            </button>
          </div>
        </div>
      ) : current ? (
        <div className="quiz">
          <div className="quiz-top">
            <span>
              Question <strong>{index + 1}</strong> of {total}
            </span>
            <span className="quiz-score">
              <Icon name="target" size={16} />
              Score {score}
            </span>
          </div>

          <div className="quiz-progress" aria-hidden="true">
            <span style={{ width: `${((index + (selected !== null ? 1 : 0)) / total) * 100}%` }} />
          </div>

          <div className="quiz-card">
            <span className="quiz-topic">{current.topicTitle}</span>
            <h2>{current.q}</h2>

            <div className="quiz-options">
              {current.options.map((option, optionIndex) => {
                let state = "";
                if (selected !== null) {
                  if (optionIndex === current.answer) state = " is-correct";
                  else if (optionIndex === selected) state = " is-wrong";
                  else state = " is-dim";
                }
                return (
                  <button
                    key={option}
                    type="button"
                    className={`quiz-option${state}`}
                    onClick={() => choose(optionIndex)}
                    disabled={selected !== null}
                  >
                    <span className="quiz-option__letter">
                      {String.fromCharCode(65 + optionIndex)}
                    </span>
                    <span>{option}</span>
                    {selected !== null && optionIndex === current.answer && (
                      <span className="quiz-option__mark">
                        <Icon name="check" size={16} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div
                className={`quiz-feedback${
                  selected === current.answer ? " is-correct" : " is-wrong"
                }`}
              >
                <strong>
                  {selected === current.answer ? "Correct" : "Not quite"}
                </strong>
                <p>{current.explanation}</p>
              </div>
            )}

            <div className="quiz-foot">
              <p className="quiz-foot__hint">
                {selected === null
                  ? "Choose one answer to see the explanation."
                  : index >= total - 1
                    ? "That was the last question."
                    : "Read the explanation, then continue."}
              </p>
              <button
                type="button"
                className="th-btn th-btn--solid"
                onClick={advance}
                disabled={selected === null}
              >
                {index >= total - 1 ? "See results" : "Next question"}
                <Icon name="chevron-right" size={17} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="notes-content notes-content--empty">
          No questions for this topic yet.
        </div>
      )}
    </section>
  );
}

export default function TheoryHub() {
  const [mode, setMode] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [mode]);

  if (mode === "flashcards") return <FlashcardsMode onBack={() => setMode(null)} />;
  if (mode === "notes") return <NotesMode onBack={() => setMode(null)} />;
  if (mode === "questions") return <QuestionsMode onBack={() => setMode(null)} />;

  return (
    <section className="theory theory-hub">
      <header className="theory__hero theory-hub__hero">
        <div className="theory__aurora" aria-hidden="true" />
        <div className="theory__hero-inner">
          <h1 className="section-title theory__title">Theory, three ways</h1>
          <p className="section-lead theory__lead">
            The whole Computer Science course, built for the way you revise. Flip
            flashcards, read the notes, then prove it with exam-style questions.
          </p>

          <div className="theory-hub__stats">
            <div className="theory-stat" style={{ "--i": 0 }}>
              <strong>{TOTAL_TOPICS}</strong>
              <span>Topics</span>
            </div>
            <div className="theory-stat" style={{ "--i": 1 }}>
              <strong>{ALL_SUBTOPIC_IDS.length}</strong>
              <span>Lessons</span>
            </div>
            <div className="theory-stat" style={{ "--i": 2 }}>
              <strong>{FLASHCARD_TOTAL}</strong>
              <span>Flashcards</span>
            </div>
            <div className="theory-stat" style={{ "--i": 3 }}>
              <strong>{QUESTION_TOTAL}</strong>
              <span>Questions</span>
            </div>
          </div>
        </div>
      </header>

      <div className="theory-modes">
        {MODES.map((item, index) => (
          <HubCard key={item.id} mode={item} index={index} onOpen={setMode} />
        ))}
      </div>

      <p className="theory__note">
        Built around the OCR J277 specification. Lesson links open on{" "}
        <a href="https://www.csnewbs.com/ocr-gcse" target="_blank" rel="noreferrer">
          CSNewbs
        </a>
        .
      </p>
    </section>
  );
}
