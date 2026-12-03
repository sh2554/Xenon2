import { useEffect, useRef, useState } from "react";
import { SUGGESTIONS, answer } from "../lib/askXenon";
import { ThoughtLine } from "./reactbits/ThoughtLine";

const uid = () =>
  globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;

function renderFormattedText(text) {
  const parts = String(text || "").split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={index}
          style={{
            padding: "0.08rem 0.35rem",
            borderRadius: "6px",
            background: "rgba(4, 16, 28, 0.85)",
            border: "1px solid var(--border)",
            fontSize: "0.82em",
            whiteSpace: "normal",
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

export default function AskXenon({ messages, setMessages, user }) {
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const meta = user?.user_metadata || {};
  const rawName = meta.full_name || meta.first_name || meta.username || user?.email || "You";
  const initials =
    rawName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const send = (raw) => {
    const text = raw.trim();
    if (!text || typing) return;

    setMessages((prev) => [...prev, { id: uid(), role: "user", text }]);
    setDraft("");
    setTyping(true);

    const reply = answer(text);
    const started = performance.now();
    window.setTimeout(() => {
      const elapsed = Number(((performance.now() - started) / 1000).toFixed(1));
      setMessages((prev) => [...prev, { id: uid(), role: "assistant", elapsed, ...reply }]);
      setTyping(false);
    }, 700);
  };

  const onSubmit = (event) => {
    event.preventDefault();
    send(draft);
  };

  const untouched = messages.every((message) => message.role !== "user");

  return (
    <section className="ask reveal">
      <header className="ask__head">
        <h1 className="section-title">Ask Xenon</h1>
        <p className="section-lead">
          Ask anything about Python, theory, past papers or your account — Xenon answers instantly.
        </p>
      </header>

      <div className="chat">
        <div className="chat__scroll" ref={scrollRef} role="log" aria-live="polite">
          {messages.map((message) => (
            <div key={message.id} className={`chat__msg chat__msg--${message.role}`}>
              <span className="chat__avatar">
                {message.role === "assistant" ? <img src="/xenon-mark.svg" alt="" /> : initials}
              </span>
              <div className="chat__bubble">
                {message.role === "assistant" && message.elapsed != null && (
                  <ThoughtLine
                    working={false}
                    doneLabel={message.topic ? `Checked ${message.topic} in` : "Checked OCR J277 in"}
                    elapsed={message.elapsed}
                    steps={[
                      message.topic ? `Matched ${message.topic}` : "Matched OCR J277 topic",
                      "Prepared concise explanation",
                      message.tip ? "Added exam mark-scheme tip" : "Verified Python syntax",
                    ]}
                    collapseOnSettle
                    color="#94b8db"
                    glyphColor="#38bdf8"
                    fontSize={13}
                    showTimer
                  />
                )}
                {message.topic && <span className="chat__topic">{message.topic}</span>}
                <p className="chat__text">{renderFormattedText(message.text)}</p>
                {message.code && (
                  <pre>
                    <code>{message.code}</code>
                  </pre>
                )}
                {message.tip && (
                  <p className="chat__tip">
                    <strong>Exam tip:</strong> {renderFormattedText(message.tip)}
                  </p>
                )}
                {message.link && (
                  <a
                    className="chat__link"
                    href={message.link.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {message.link.label} ↗
                  </a>
                )}
              </div>
            </div>
          ))}

          {typing && (
            <div className="chat__msg chat__msg--assistant">
              <span className="chat__avatar">
                <img src="/xenon-mark.svg" alt="" />
              </span>
              <div className="chat__bubble" aria-label="Xenon is typing">
                <ThoughtLine
                  working
                  label="Searching OCR J277 knowledge…"
                  steps={[
                    "Scanning OCR J277 syllabus",
                    "Checking Python & exam mark scheme",
                    "Drafting explanation",
                  ]}
                  shimmer
                  color="#38bdf8"
                  glyphColor="#7dd3fc"
                  fontSize={13.5}
                  showTimer
                />
                <div className="chat__typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          )}
        </div>

        {untouched && (
          <div className="chat__suggestions">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="chat__chip"
                onClick={() => send(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <form className="chat__composer" onSubmit={onSubmit}>
          <input
            ref={inputRef}
            className="chat__input"
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask Xenon anything…"
            aria-label="Message Xenon"
          />
          <button
            type="submit"
            className="chat__send"
            disabled={!draft.trim() || typing}
            aria-label="Send message"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M22 2 11 13" />
              <path d="M22 2 15 22 11 13 2 9z" />
            </svg>
          </button>
        </form>
      </div>
    </section>
  );
}
