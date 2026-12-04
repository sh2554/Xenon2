import { useEffect, useRef, useState } from "react";
import { SUGGESTIONS, answer } from "../lib/askXenon";
import { ThoughtLine } from "./reactbits/ThoughtLine";
import { Typewriter } from "./reactbits/Typewriter";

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
  const replyTimerRef = useRef(0);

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
    return () => window.clearTimeout(replyTimerRef.current);
  }, []);

  const send = (raw) => {
    const text = raw.trim();
    if (!text || typing) return;

    setMessages((prev) => [...prev, { id: uid(), role: "user", text }]);
    setDraft("");
    if (inputRef.current) inputRef.current.style.height = "auto";
    setTyping(true);

    const reply = answer(text, messages);
    const started = performance.now();
    replyTimerRef.current = window.setTimeout(() => {
      const elapsed = Number(((performance.now() - started) / 1000).toFixed(1));
      setMessages((prev) => [...prev, { id: uid(), role: "assistant", elapsed, stream: true, ...reply }]);
      setTyping(false);
      replyTimerRef.current = 0;
    }, 700);
  };

  const stop = () => {
    window.clearTimeout(replyTimerRef.current);
    replyTimerRef.current = 0;
    setTyping(false);
  };

  const onSubmit = (event) => {
    event.preventDefault();
    if (typing) {
      stop();
      return;
    }
    send(draft);
  };

  const untouched = messages.every((message) => message.role !== "user");

  return (
    <section className="ask reveal">
      <header className="ask__head">
        <h1 className="section-title">Ask Xenon</h1>
        <p className="section-lead">
          Help with Python, Computer Science, exams or your account.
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
                <p className="chat__text">
                  {message.stream ? (
                    <Typewriter
                      text={message.text}
                      speedMs={12}
                      chunkSize={2}
                      renderText={renderFormattedText}
                    />
                  ) : (
                    renderFormattedText(message.text)
                  )}
                </p>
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
                  label="Thinking through your question…"
                  steps={[
                    "Identifying the topic",
                    "Checking relevant details",
                    "Preparing a clear answer",
                  ]}
                  color="#38bdf8"
                  glyphColor="#7dd3fc"
                  fontSize={13}
                />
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
          <textarea
            ref={inputRef}
            className="chat__input"
            rows={1}
            value={draft}
            onChange={(event) => {
              const target = event.currentTarget;
              target.style.height = "auto";
              target.style.height = `${Math.min(target.scrollHeight, 160)}px`;
              setDraft(target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                if (typing) stop();
                else send(draft);
              }
            }}
            placeholder="Message Xenon..."
            aria-label="Message Xenon"
          />
          <button
            type="submit"
            className={`chat__send${typing ? " is-stop" : ""}`}
            disabled={!typing && !draft.trim()}
            aria-label={typing ? "Stop response" : "Send message"}
            title={typing ? "Stop response" : "Send message"}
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
              {typing ? (
                <rect x="7" y="7" width="10" height="10" rx="1" />
              ) : (
                <>
                  <path d="M22 2 11 13" />
                  <path d="M22 2 15 22 11 13 2 9z" />
                </>
              )}
            </svg>
          </button>
        </form>
      </div>
    </section>
  );
}
