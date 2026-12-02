import { useEffect, useRef, useState } from "react";

const WORD = ["x", "e", "n", "o", "n"];

export default function IntroLoader({ ready, onDone }) {
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (!ready) return undefined;
    setLeaving(true);
    const timer = setTimeout(() => doneRef.current?.(), 900);
    return () => clearTimeout(timer);
  }, [ready]);

  return (
    <div className={`lp-intro ${leaving ? "lp-intro--out" : ""}`} aria-hidden="true">
      <div className="lp-intro__inner">
        <img src="/xenon-mark.svg" alt="" className="lp-intro__logo" />
        <span className="lp-intro__word">
          {WORD.map((letter, index) => (
            <span key={`x-${index}`} style={{ animationDelay: `${0.35 + index * 0.05}s` }}>
              {letter}
            </span>
          ))}
          <span className="lp-intro__dot" style={{ animationDelay: "0.6s" }}>
            .
          </span>
          {["c", "o", "d", "e"].map((letter, index) => (
            <span key={`c-${index}`} style={{ animationDelay: `${0.65 + index * 0.05}s` }}>
              {letter}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}
