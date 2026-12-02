import { useEffect, useMemo, useState } from "react";
import { THEORY_COMPONENTS } from "../data/theoryCourse";
import { recordActivity } from "../lib/activity";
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
const PAPERS_WITH_QUESTIONS = PAST_PAPERS.filter((paper) => questionCountByPaper[paper.id]);

const questionCountByTopic = PAST_PAPER_QUESTIONS.reduce((counts, question) => {
  counts[question.topicId] = (counts[question.topicId] || 0) + 1;
  return counts;
}, {});

const marksByTopic = PAST_PAPER_QUESTIONS.reduce((totals, question) => {
  totals[question.topicId] = (totals[question.topicId] || 0) + question.marks;
  return totals;
}, {});

const ICONS = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  external: <path d="M9 7h8v8M17 7 8 16M5 12v7h7" />,
  chevron: <path d="m9 6 6 6-6 6" />,
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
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

const matchesQuery = (question, query) => {
  if (!query) return true;
  const haystack = [
    question.focus,
    question.question,
    question.type,
    PAPER_BY_ID.get(question.paperId)?.session,
    PAPER_BY_ID.get(question.paperId)?.code,
    question.number,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query.toLowerCase());
};

function TopicOverview({ onSelect }) {
  return (
    <div className="pp-overview">
      <h2 className="pp-section-title">Browse by topic</h2>
      <p className="pp-section-lead">
        Every question here has appeared in an OCR J277 paper. Pick a topic to see its
        questions, then check yourself against the mark scheme.
      </p>

      {THEORY_COMPONENTS.map((component) => (
        <section className="pp-overview__group" key={component.id}>
          <div className="pp-overview__heading">
            <span>{component.paper}</span>
            <h3>{component.title}</h3>
          </div>

          <ul className="pp-rows">
            {component.topics.map((topic) => {
              const count = questionCountByTopic[topic.id] || 0;
              return (
                <li key={topic.id}>
                  <button
                    type="button"
                    className="pp-row"
                    onClick={() => onSelect(topic.id)}
                    disabled={count === 0}
                  >
                    <span className="pp-row__num">{topic.number}</span>
                    <span className="pp-row__title">{topic.title}</span>
                    <span className="pp-row__meta">
                      {count === 0
                        ? "No questions indexed yet"
                        : `${count} question${count === 1 ? "" : "s"} · ${marksByTopic[topic.id]} marks`}
                    </span>
                    {count > 0 && <Icon name="chevron" size={15} />}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

const lineCountFor = (marks) => Math.min(10, Math.max(2, marks * 2));

function QuestionCard({ question, open, onToggle }) {
  const paper = PAPER_BY_ID.get(question.paperId);
  const topic = TOPIC_BY_ID.get(question.topicId);
  const numberMatch = question.number.match(/^(\d+)(.*)$/);
  const questionNumber = numberMatch ? numberMatch[1] : question.number;
  const partLabel = numberMatch ? numberMatch[2] : "";

  return (
    <article className="pp-q">
      <div className="pp-q__meta">
        <a
          className="pp-q__source"
          href={paper.qp}
          target="_blank"
          rel="noreferrer"
          title="Open the original question paper"
        >
          {paper.session} · Paper {paper.paper} · Q{question.number}
          <Icon name="external" size={12} />
        </a>
        <span className="pp-q__context">
          <span>{topic?.title}</span>
          <span aria-hidden="true">·</span>
          <span>{question.focus}</span>
        </span>
        <span className="pp-q__marks">
          {question.marks} {question.marks === 1 ? "mark" : "marks"}
        </span>
      </div>

      <div className="exam">
        <div className="exam__q">
          <span className="exam__num">{questionNumber}</span>
          <div className="exam__body">
            <p className="exam__text">
              {partLabel && <span className="exam__part">{partLabel}</span>}
              {question.question}
            </p>

            {question.code && <pre className="exam__code">{question.code}</pre>}

            <div className="exam__lines" aria-hidden="true">
              {Array.from({ length: lineCountFor(question.marks) }, (_, index) => (
                <span className="exam__line" key={index} />
              ))}
              <span className="exam__mark">[{question.marks}]</span>
            </div>
          </div>
        </div>
      </div>

      <div className="pp-q__foot">
        <span className="pp-q__hint">
          {open ? "Check each point against your answer." : "Answer first, then check."}
        </span>
        <button
          type="button"
          className="pp-btn"
          onClick={onToggle}
          aria-expanded={open}
        >
          {open ? "Hide mark scheme" : "Show mark scheme"}
        </button>
      </div>

      {open && (
        <div className="pp-answer">
          <p className="pp-answer__label">Mark scheme</p>
          <ul>
            {question.answer.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      )}
    </article>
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
        Papers link to Physics &amp; Maths Tutor. Question text is summarised for
        revision; always check the original paper and mark scheme.
      </p>
    </div>
  );
}

export default function PastPapersHub({ user }) {
  const [view, setView] = useState("bank");
  const [topicId, setTopicId] = useState(null);
  const [paperId, setPaperId] = useState("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [view, topicId]);

  const activeTopic = topicId && topicId !== "all" ? TOPIC_BY_ID.get(topicId) : null;

  const questions = useMemo(
    () =>
      PAST_PAPER_QUESTIONS.filter((question) => {
        if (topicId && topicId !== "all" && question.topicId !== topicId) return false;
        if (paperId !== "all" && question.paperId !== paperId) return false;
        return matchesQuery(question, query);
      }),
    [topicId, paperId, query],
  );

  const totalMarks = questions.reduce((sum, question) => sum + question.marks, 0);

  return (
    <section className="past-papers">
      <header className="pp-header">
        <div>
          <h1 className="section-title">Past papers</h1>
          <p className="section-lead">
            Every OCR J277 question, sorted by topic. Work through what has actually come
            up, then check yourself against the mark scheme.
          </p>
          <p className="pp-header__meta">
            {PAST_PAPERS.length} papers · {QUESTION_TOTAL} questions · {TOPICS.length} topics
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
            Question bank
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
        <div className="pp-bank">
          <aside className="pp-side" aria-label="Topics">
            <p className="pp-side__label">Topics</p>
            <button
              type="button"
              className={`pp-side__item${topicId === null ? " is-active" : ""}`}
              onClick={() => {
                setView("bank");
                setTopicId(null);
                setOpenId(null);
              }}
            >
              <span>Topic overview</span>
            </button>
            <button
              type="button"
              className={`pp-side__item${topicId === "all" ? " is-active" : ""}`}
              onClick={() => {
                setView("bank");
                setTopicId("all");
                setOpenId(null);
              }}
            >
              <span>All questions</span>
              <span className="pp-side__count">{QUESTION_TOTAL}</span>
            </button>

            {THEORY_COMPONENTS.map((component) => (
              <div className="pp-side__group" key={component.id}>
                <p className="pp-side__label">{component.paper}</p>
                {component.topics.map((topic) => {
                  const count = questionCountByTopic[topic.id] || 0;
                  return (
                    <button
                      type="button"
                      key={topic.id}
                      className={`pp-side__item${topicId === topic.id ? " is-active" : ""}`}
                      onClick={() => {
                        setView("bank");
                        setTopicId(topic.id);
                        setOpenId(null);
                      }}
                      disabled={count === 0}
                    >
                      <span>{topic.title}</span>
                      <span className="pp-side__count">{count}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </aside>

          <div className="pp-main">
            {topicId === null ? (
              <TopicOverview onSelect={(id) => setTopicId(id)} />
            ) : (
              <>
                <div className="pp-head">
                  <div className="pp-head__title">
                    {topicId !== "all" && (
                      <button
                        type="button"
                        className="theory-back"
                        onClick={() => {
                          setTopicId(null);
                          setOpenId(null);
                        }}
                      >
                        <Icon name="arrowLeft" size={17} />
                        All topics
                      </button>
                    )}
                    <h2>{activeTopic ? activeTopic.title : "All questions"}</h2>
                    <p>
                      {questions.length} question{questions.length === 1 ? "" : "s"} ·{" "}
                      {totalMarks} marks
                      {activeTopic ? ` · ${activeTopic.component.paper}` : ""}
                    </p>
                  </div>

                  <div className="pp-controls">
                    <label className="pp-search">
                      <span className="pp-search__label">Search questions</span>
                      <span className="pp-search__field">
                        <Icon name="search" size={16} />
                        <input
                          type="search"
                          value={query}
                          onChange={(event) => setQuery(event.target.value)}
                          placeholder="Search a keyword…"
                        />
                      </span>
                    </label>
                    <label className="pp-filter">
                      <span className="pp-search__label">Paper</span>
                      <select
                        value={paperId}
                        onChange={(event) => setPaperId(event.target.value)}
                      >
                        <option value="all">All papers</option>
                        {PAPERS_WITH_QUESTIONS.map((paper) => (
                          <option value={paper.id} key={paper.id}>
                            {paper.session} · Paper {paper.paper}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>

                {questions.length === 0 ? (
                  <div className="pp-empty">
                    <Icon name="target" size={26} />
                    <h3>No questions match</h3>
                    <p>Try a different search, paper or topic.</p>
                  </div>
                ) : (
                  <div className="pp-list">
                    {questions.map((question) => (
                      <QuestionCard
                        key={question.id}
                        question={question}
                        open={openId === question.id}
                        onToggle={() => {
                          const opening = openId !== question.id;
                          setOpenId(opening ? question.id : null);
                          if (opening) recordActivity(user?.id, "papers");
                        }}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
