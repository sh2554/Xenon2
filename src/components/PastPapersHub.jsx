import { useEffect, useMemo, useState } from "react";
import { THEORY_COMPONENTS } from "../data/theoryCourse";
import { recordActivity } from "../lib/activity";
import { GlideSelect } from "./reactbits/GlideSelect";
import { BorderGlow } from "./reactbits/BorderGlow";
import { useTypewriterPlaceholder } from "./reactbits/Typewriter";

const SEARCH_PLACEHOLDERS = [
  "Search keyword or question…",
  "Search binary or hex…",
  "Search sound or bitmap…",
  "Search SQL or algorithm…",
];
import {
  PAST_PAPERS,
  PAST_PAPER_QUESTIONS,
  PAPER_BY_ID,
  QUESTION_TOTAL,
  questionCountByPaper,
} from "../data/pastPapers";

const TOPICS = THEORY_COMPONENTS.flatMap((component) =>
  component.topics.map((topic) => ({ ...topic, component })),
);

const TOPIC_BY_ID = new Map(TOPICS.map((topic) => [topic.id, topic]));
const SESSIONS = Array.from(new Set(PAST_PAPERS.map((paper) => paper.session)));

function areaForQuestion(question) {
  const focus = (question.focus || "").toLowerCase();
  if (focus.includes("sound")) return "Sound";
  if (focus.includes("image") || focus.includes("bitmap") || focus.includes("colour")) return "Images";
  if (focus.includes("compression") || focus.includes("lossy") || focus.includes("lossless")) {
    return "Compression";
  }
  if (
    focus.includes("binary") ||
    focus.includes("hex") ||
    focus.includes("number") ||
    focus.includes("character") ||
    focus.includes("unicode") ||
    focus.includes("data unit")
  ) {
    return "Binary, Hex & Characters";
  }
  if (focus.includes("sql") && question.topicId === "c2-t2") return "SQL & Databases";
  if (question.topicId === "c1-t1") return "CPU & Architecture";
  if (question.topicId === "c1-t2") return "Memory & Storage";
  if (question.topicId === "c1-t3") return "Networks & Protocols";
  if (question.topicId === "c1-t4") return "Network Security";
  if (question.topicId === "c1-t5") return "Systems Software";
  if (question.topicId === "c1-t6") return "Impacts & Legislation";
  if (question.topicId === "c2-t1") {
    return focus.includes("search") || focus.includes("sort")
      ? "Searching & Sorting"
      : "Algorithms & Tracing";
  }
  if (question.topicId === "c2-t2") {
    return focus.includes("array") ||
      focus.includes("string") ||
      focus.includes("file") ||
      focus.includes("record")
      ? "Arrays, Strings & Files"
      : "Programming & Subprograms";
  }
  if (question.topicId === "c2-t3") return "Validation & Testing";
  if (question.topicId === "c2-t4") return "Boolean Logic";
  if (question.topicId === "c2-t5") return "Languages & IDEs";
  return TOPIC_BY_ID.get(question.topicId)?.title || "General";
}

const ICONS = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  external: <path d="M9 7h8v8M17 7 8 16M5 12v7h7" />,
  chevronLeft: <path d="m15 6-6 6 6 6" />,
  chevronRight: <path d="m9 6 6 6-6 6" />,
  close: (
    <>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
    </>
  ),
};

function Icon({ name, size = 18 }) {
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
      {ICONS[name]}
    </svg>
  );
}

const levelForMarks = (marks) => {
  if (marks <= 2) return 1;
  if (marks <= 4) return 2;
  return 3;
};

const LEVEL_LABELS = {
  1: "Short (1–2 marks)",
  2: "Medium (3–4 marks)",
  3: "Extended (5–8 marks)",
};

function LevelBars({ level }) {
  return (
    <span className="eq-bars" aria-hidden="true" title={LEVEL_LABELS[level]}>
      {[1, 2, 3].map((bar) => (
        <span key={bar} className={bar <= level ? "is-lit" : ""} />
      ))}
    </span>
  );
}

const matchesQuery = (question, query) => {
  if (!query) return true;
  const paper = PAPER_BY_ID.get(question.paperId);
  const topic = TOPIC_BY_ID.get(question.topicId);
  const haystack = [
    question.focus,
    question.question,
    question.type,
    question.code || "",
    topic?.title || "",
    paper?.session || "",
    paper?.code || "",
    question.number,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query.toLowerCase().trim());
};

const lineCountFor = (marks) => Math.min(8, Math.max(2, marks * 2));

function QuestionTile({ question, onOpen }) {
  const paper = PAPER_BY_ID.get(question.paperId);
  const areaName = areaForQuestion(question);
  const match = question.number.match(/^(\d+)(.*)$/);
  const questionNum = match ? match[1] : question.number;
  const partLabel = match ? match[2] : "";
  const level = levelForMarks(question.marks);

  return (
    <button type="button" className="eq-card" onClick={onOpen}>
      <div className="eq-card__head">
        <span className="eq-card__series">
          {paper?.session} Paper {paper?.paper}
        </span>
        <span className="eq-card__qrow">
          <span>Question {question.number}</span>
          <LevelBars level={level} />
        </span>
      </div>

      <div className="eq-card__paper">
        <div className="eq-card__q">
          <span className="eq-card__num">{questionNum}</span>
          <div>
            <p className="exam__text">
              {partLabel && <span className="exam__part">{partLabel}</span>}
              {question.question}
            </p>
            {question.code && <pre className="eq-card__code">{question.code}</pre>}
          </div>
        </div>
      </div>

      <div className="eq-card__foot">
        <span className="eq-card__topic">
          {areaName} · {question.focus}
        </span>
        <span className="eq-card__marks">
          [{question.marks} {question.marks === 1 ? "mark" : "marks"}]
        </span>
      </div>
    </button>
  );
}

function QuestionModal({
  question,
  index,
  total,
  draft,
  onDraftChange,
  showMarkScheme,
  onToggleMarkScheme,
  onPrev,
  onNext,
  onClose,
}) {
  const paper = PAPER_BY_ID.get(question.paperId);
  const areaName = areaForQuestion(question);
  const match = question.number.match(/^(\d+)(.*)$/);
  const questionNum = match ? match[1] : question.number;
  const partLabel = match ? match[2] : "";
  const level = levelForMarks(question.marks);

  return (
    <div
      className="eq-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="eq-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`${paper?.session} Paper ${paper?.paper} Question ${question.number}`}
      >
        <div className="eq-modal__head">
          <div className="eq-modal__meta">
            <h2 className="eq-modal__title">
              <span>
                {paper?.session} · Paper {paper?.paper} · Question {question.number}
              </span>
              <LevelBars level={level} />
            </h2>
            <span className="eq-modal__sub">
              {areaName} · {question.focus} · {question.marks}{" "}
              {question.marks === 1 ? "mark" : "marks"}
            </span>
          </div>

          <div className="eq-modal__links">
            <a className="eq-modal__ext" href={paper?.qp} target="_blank" rel="noreferrer">
              Question paper
              <Icon name="external" size={12} />
            </a>
            <a className="eq-modal__ext" href={paper?.ms} target="_blank" rel="noreferrer">
              Mark scheme
              <Icon name="external" size={12} />
            </a>
            <button
              type="button"
              className="eq-modal__close"
              onClick={onClose}
              aria-label="Close question"
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>

        <div className="eq-modal__scroll">
          <div className="exam">
            <div className="exam__q">
              <span className="exam__num">{questionNum}</span>
              <div className="exam__body">
                <p className="exam__text">
                  {partLabel && <span className="exam__part">{partLabel}</span>}
                  {question.question}
                </p>

                {question.code && <pre className="exam__code">{question.code}</pre>}

                <div className="exam__lines" aria-hidden="true">
                  {Array.from({ length: lineCountFor(question.marks) }, (_, lineIndex) => (
                    <span className="exam__line" key={lineIndex} />
                  ))}
                  <span className="exam__mark">[{question.marks}]</span>
                </div>
              </div>
            </div>
          </div>

          <div className="eq-scratch">
            <label htmlFor={`draft-${question.id}`}>Your answer / working (optional)</label>
            <textarea
              id={`draft-${question.id}`}
              value={draft}
              onChange={(event) => onDraftChange(event.target.value)}
              placeholder="Write your answer or bullet points here before revealing the mark scheme…"
            />
          </div>

          {showMarkScheme && (
            <div className="pp-answer">
              <p className="pp-answer__label">Mark scheme</p>
              <ul>
                {question.answer.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="eq-modal__foot">
          <div className="eq-modal__nav">
            <button
              type="button"
              className="pp-btn"
              onClick={onPrev}
              disabled={index <= 0}
            >
              <Icon name="chevronLeft" size={14} />
              Prev
            </button>
            <span className="eq-modal__pos">
              {index + 1} / {total}
            </span>
            <button
              type="button"
              className="pp-btn"
              onClick={onNext}
              disabled={index >= total - 1}
            >
              Next
              <Icon name="chevronRight" size={14} />
            </button>
          </div>

          <button
            type="button"
            className="pp-btn"
            onClick={onToggleMarkScheme}
            aria-expanded={showMarkScheme}
          >
            {showMarkScheme ? "Hide mark scheme" : "Show mark scheme"}
          </button>
        </div>
      </div>
    </div>
  );
}

function PaperLibrary() {
  const [paperFilter, setPaperFilter] = useState("all");

  const papers = PAST_PAPERS.filter(
    (paper) => paperFilter === "all" || String(paper.paper) === paperFilter,
  );

  return (
    <div className="pp-library">
      <div className="pp-library__head">
        <div>
          <h2 className="pp-section-title">Paper library</h2>
          <p className="pp-section-lead">
            Every OCR J277 paper with its mark scheme. Open a paper to work through it in
            full.
          </p>
        </div>
        <div className="pp-tabs pp-tabs--small" role="group" aria-label="Filter papers">
          {[
            ["all", "All"],
            ["1", "Paper 1"],
            ["2", "Paper 2"],
          ].map(([id, label]) => (
            <button
              type="button"
              key={id}
              className={paperFilter === id ? "is-active" : ""}
              aria-pressed={paperFilter === id}
              onClick={() => setPaperFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ul className="pp-papers">
        {papers.map((paper) => {
          const indexed = questionCountByPaper[paper.id] || 0;
          return (
            <li className="pp-paper" key={paper.id}>
              <div className="pp-paper__id">
                <span className="pp-paper__code">{paper.code}</span>
                <span className="pp-paper__session">{paper.session}</span>
              </div>
              <div className="pp-paper__title">
                <h3>{paper.title}</h3>
                <p>
                  {indexed > 0
                    ? `${indexed} question${indexed === 1 ? "" : "s"} indexed for topic practice`
                    : "Full paper available to open"}
                </p>
              </div>
              <div className="pp-paper__links">
                <a href={paper.qp} target="_blank" rel="noreferrer">
                  Question paper
                  <Icon name="external" size={12} />
                </a>
                <a href={paper.ms} target="_blank" rel="noreferrer">
                  Mark scheme
                  <Icon name="external" size={12} />
                </a>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="pp-note">
        Practice cards are summaries and have not been independently checked against
        each source. Open the official OCR paper and mark scheme for exact wording.
      </p>
    </div>
  );
}

export default function PastPapersHub({ user }) {
  const [view, setView] = useState("bank");
  const [series, setSeries] = useState("all");
  const [paperNum, setPaperNum] = useState("all");
  const [area, setArea] = useState("all");
  const [topicFocus, setTopicFocus] = useState("all");
  const [levelFilter, setLevelFilter] = useState(0); // 0 = all, 1/2/3 = mark level
  const [query, setQuery] = useState("");
  const typedSearchPlaceholder = useTypewriterPlaceholder(SEARCH_PLACEHOLDERS);
  const [activeId, setActiveId] = useState(null);
  const [revealedIds, setRevealedIds] = useState({});
  const [drafts, setDrafts] = useState({});

  const availableAreas = useMemo(() => {
    const set = new Set();
    for (const q of PAST_PAPER_QUESTIONS) {
      const paper = PAPER_BY_ID.get(q.paperId);
      if (paperNum !== "all" && String(paper?.paper) !== paperNum) continue;
      set.add(areaForQuestion(q));
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [paperNum]);

  const availableTopics = useMemo(() => {
    const set = new Set();
    for (const q of PAST_PAPER_QUESTIONS) {
      const paper = PAPER_BY_ID.get(q.paperId);
      if (paperNum !== "all" && String(paper?.paper) !== paperNum) continue;
      if (area !== "all" && areaForQuestion(q) !== area) continue;
      if (q.focus) set.add(q.focus);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [paperNum, area]);

  const handlePaperChange = (nextPaper) => {
    setPaperNum(nextPaper);
    if (nextPaper !== "all") {
      const validAreas = new Set(
        PAST_PAPER_QUESTIONS.filter(
          (q) => String(PAPER_BY_ID.get(q.paperId)?.paper) === nextPaper,
        ).map(areaForQuestion),
      );
      if (area !== "all" && !validAreas.has(area)) setArea("all");
      const validTopics = new Set(
        PAST_PAPER_QUESTIONS.filter(
          (q) => String(PAPER_BY_ID.get(q.paperId)?.paper) === nextPaper,
        ).map((q) => q.focus),
      );
      if (topicFocus !== "all" && !validTopics.has(topicFocus)) setTopicFocus("all");
    }
  };

  const handleAreaChange = (nextArea) => {
    setArea(nextArea);
    if (nextArea !== "all" && topicFocus !== "all") {
      const matchesArea = PAST_PAPER_QUESTIONS.some(
        (q) => areaForQuestion(q) === nextArea && q.focus === topicFocus,
      );
      if (!matchesArea) setTopicFocus("all");
    }
  };

  const questions = useMemo(
    () =>
      PAST_PAPER_QUESTIONS.filter((question) => {
        const paper = PAPER_BY_ID.get(question.paperId);
        if (series !== "all" && paper?.session !== series) return false;
        if (paperNum !== "all" && String(paper?.paper) !== paperNum) return false;
        if (area !== "all" && areaForQuestion(question) !== area) return false;
        if (topicFocus !== "all" && question.focus !== topicFocus) return false;
        if (levelFilter !== 0 && levelForMarks(question.marks) !== levelFilter) return false;
        return matchesQuery(question, query);
      }),
    [series, paperNum, area, topicFocus, levelFilter, query],
  );

  const activeIndex = useMemo(
    () => (activeId ? questions.findIndex((q) => q.id === activeId) : -1),
    [activeId, questions],
  );
  const activeQuestion = activeIndex >= 0 ? questions[activeIndex] : null;

  useEffect(() => {
    if (!activeQuestion) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setActiveId(null);
      if (event.key === "ArrowLeft" && activeIndex > 0) {
        setActiveId(questions[activeIndex - 1].id);
      }
      if (event.key === "ArrowRight" && activeIndex < questions.length - 1) {
        setActiveId(questions[activeIndex + 1].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, activeQuestion, questions]);

  const totalMarks = questions.reduce((sum, question) => sum + question.marks, 0);
  const hasFilters =
    series !== "all" ||
    paperNum !== "all" ||
    area !== "all" ||
    topicFocus !== "all" ||
    levelFilter !== 0 ||
    query.trim() !== "";

  const resetFilters = () => {
    setSeries("all");
    setPaperNum("all");
    setArea("all");
    setTopicFocus("all");
    setLevelFilter(0);
    setQuery("");
  };

  return (
    <section className="past-papers">
      <header className="pp-header">
        <div>
          <h1 className="section-title">Past papers</h1>
          <p className="section-lead">
            Topic-practice cards are summaries and have not been checked against every source.
            Use the Paper library for official OCR wording.
          </p>
          <p className="pp-header__meta">
            {PAST_PAPERS.length} papers · {QUESTION_TOTAL} summaries · {TOPICS.length} topics
            · OCR J277
          </p>
        </div>

        <div className="pp-tabs" role="tablist" aria-label="Past papers view">
          <button
            type="button"
            role="tab"
            aria-selected={view === "bank"}
            className={view === "bank" ? "is-active" : ""}
            onClick={() => setView("bank")}
          >
            Topic practice
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "library"}
            className={view === "library" ? "is-active" : ""}
            onClick={() => setView("library")}
          >
            Paper library
          </button>
        </div>
      </header>

      {view === "library" && <PaperLibrary />}

      {view === "bank" && (
        <>
          <BorderGlow
            className="eq-filters"
            backgroundColor="#081422"
            borderRadius={18}
            colors={["#38bdf8", "#818cf8", "#0ea5e9"]}
            glowColor="199 89 60"
            glowIntensity={1.15}
            edgeSensitivity={24}
            animated
            role="region"
            aria-label="Question filters"
          >
            <div className="eq-field">
              <span className="eq-field__label">Qualification</span>
              <GlideSelect
                className="glide-select--full"
                size="lg"
                surfaceColor="#0c1a29"
                highlightColor="#16324f"
                accentColor="#38bdf8"
                textColor="#e8f1fb"
                menuWidth={260}
                ariaLabel="Qualification"
                value="j277"
                options={[{ value: "j277", label: "GCSE Computer Science — OCR (J277)" }]}
                onChange={() => {}}
              />
            </div>

            <div className="eq-field">
              <span className="eq-field__label">Series</span>
              <GlideSelect
                className="glide-select--full"
                size="lg"
                surfaceColor="#0c1a29"
                highlightColor="#16324f"
                accentColor="#38bdf8"
                textColor="#e8f1fb"
                menuWidth={240}
                ariaLabel="Series"
                value={series}
                placeholder="Select…"
                options={[
                  { value: "all", label: "All series" },
                  ...SESSIONS.map((session) => ({ value: session, label: session })),
                ]}
                onChange={setSeries}
              />
            </div>

            <div className="eq-field">
              <span className="eq-field__label">Area</span>
              <GlideSelect
                className="glide-select--full"
                size="lg"
                surfaceColor="#0c1a29"
                highlightColor="#16324f"
                accentColor="#38bdf8"
                textColor="#e8f1fb"
                menuWidth={240}
                ariaLabel="Area"
                value={area}
                placeholder="Select…"
                options={[
                  { value: "all", label: "All areas" },
                  ...availableAreas.map((item) => ({ value: item, label: item })),
                ]}
                onChange={handleAreaChange}
              />
            </div>

            <label className="eq-field">
              <span className="eq-field__label">Search</span>
              <span className="eq-control eq-control--search">
                <span className="eq-control__icon">
                  <Icon name="search" size={15} />
                </span>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={typedSearchPlaceholder}
                />
              </span>
            </label>

            <div className="eq-field">
              <span className="eq-field__label">Paper</span>
              <GlideSelect
                className="glide-select--full"
                size="lg"
                surfaceColor="#0c1a29"
                highlightColor="#16324f"
                accentColor="#38bdf8"
                textColor="#e8f1fb"
                menuWidth={280}
                ariaLabel="Paper"
                value={paperNum}
                placeholder="Select…"
                options={[
                  { value: "all", label: "All papers" },
                  { value: "1", label: "Paper 1 · Computer systems (J277/01)" },
                  { value: "2", label: "Paper 2 · Algorithms & programming (J277/02)" },
                ]}
                onChange={handlePaperChange}
              />
            </div>

            <div className="eq-field">
              <span className="eq-field__label">Topic</span>
              <GlideSelect
                className="glide-select--full"
                size="lg"
                surfaceColor="#0c1a29"
                highlightColor="#16324f"
                accentColor="#38bdf8"
                textColor="#e8f1fb"
                menuWidth={280}
                ariaLabel="Topic"
                value={topicFocus}
                placeholder="Search and select…"
                options={[
                  { value: "all", label: "All topics" },
                  ...availableTopics.map((item) => ({ value: item, label: item })),
                ]}
                onChange={setTopicFocus}
              />
            </div>
          </BorderGlow>

          <div className="eq-toolbar">
            <div className="eq-count">
              <span>
                <strong>{questions.length}</strong> question{questions.length === 1 ? "" : "s"} found
                {" · "}
                {totalMarks} marks
              </span>
              {hasFilters && (
                <button type="button" className="eq-reset" onClick={resetFilters}>
                  Reset filters
                </button>
              )}
            </div>

            <div className="eq-levels" role="group" aria-label="Filter by mark level">
              {[1, 2, 3].map((level) => {
                const active = levelFilter === level;
                return (
                  <button
                    key={level}
                    type="button"
                    className={`eq-level-btn${active ? " is-active" : ""}`}
                    aria-pressed={active}
                    title={LEVEL_LABELS[level]}
                    aria-label={LEVEL_LABELS[level]}
                    onClick={() => setLevelFilter(active ? 0 : level)}
                  >
                    <LevelBars level={level} />
                  </button>
                );
              })}
            </div>
          </div>

          {questions.length === 0 ? (
            <div className="pp-empty">
              <Icon name="target" size={26} />
              <h3>No questions match</h3>
              <p>Try clearing a filter or searching a different keyword.</p>
            </div>
          ) : (
            <div className="eq-grid">
              {questions.map((question) => (
                <QuestionTile
                  key={question.id}
                  question={question}
                  onOpen={() => setActiveId(question.id)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {activeQuestion && (
        <QuestionModal
          question={activeQuestion}
          index={activeIndex}
          total={questions.length}
          draft={drafts[activeQuestion.id] || ""}
          onDraftChange={(value) =>
            setDrafts((prev) => ({ ...prev, [activeQuestion.id]: value }))
          }
          showMarkScheme={Boolean(revealedIds[activeQuestion.id])}
          onToggleMarkScheme={() => {
            const opening = !revealedIds[activeQuestion.id];
            setRevealedIds((prev) => ({ ...prev, [activeQuestion.id]: opening }));
            if (opening) recordActivity(user?.id, "papers");
          }}
          onPrev={() => activeIndex > 0 && setActiveId(questions[activeIndex - 1].id)}
          onNext={() =>
            activeIndex < questions.length - 1 && setActiveId(questions[activeIndex + 1].id)
          }
          onClose={() => setActiveId(null)}
        />
      )}
    </section>
  );
}
