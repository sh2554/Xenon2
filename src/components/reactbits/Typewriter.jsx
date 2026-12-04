import { useEffect, useState } from "react";

/**
 * Animated character-by-character typewriter text stream with blinking caret.
 */
export function Typewriter({
  text = "",
  speedMs = 14,
  chunkSize = 1,
  cursor = true,
  className = "",
  onDone,
  renderText = (value) => value,
}) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    setShown(0);
    if (!text) return undefined;
    const step = Math.max(1, chunkSize);
    const id = window.setInterval(() => {
      setShown((prev) => {
        const next = Math.min(text.length, prev + step);
        if (next >= text.length) {
          window.clearInterval(id);
          onDone?.();
        }
        return next;
      });
    }, speedMs);
    return () => window.clearInterval(id);
  }, [text, speedMs, chunkSize, onDone]);

  const finished = shown >= text.length;

  return (
    <span className={`rb-typewriter ${className}`.trim()}>
      {renderText(text.slice(0, shown))}
      {cursor && !finished && <span className="rb-typewriter__cursor" aria-hidden="true" />}
    </span>
  );
}

/**
 * Cycles an animated typewriter placeholder string for search and chat inputs.
 */
export function useTypewriterPlaceholder(phrases = [], enabled = true) {
  const [text, setText] = useState(phrases[0] || "");

  useEffect(() => {
    if (!enabled || !phrases.length) return undefined;
    let phraseIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let pauseTicks = 0;

    const id = window.setInterval(() => {
      const current = phrases[phraseIdx] || "";
      if (pauseTicks > 0) {
        pauseTicks -= 1;
        return;
      }
      if (!deleting) {
        charIdx = Math.min(current.length, charIdx + 1);
        setText(current.slice(0, charIdx));
        if (charIdx >= current.length) {
          deleting = true;
          pauseTicks = 28;
        }
      } else {
        charIdx = Math.max(0, charIdx - 2);
        setText(current.slice(0, charIdx));
        if (charIdx === 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
          pauseTicks = 6;
        }
      }
    }, 48);

    return () => window.clearInterval(id);
  }, [phrases, enabled]);

  return text;
}

const MIRROR_PROPS = [
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "letterSpacing",
  "wordSpacing",
  "lineHeight",
  "textIndent",
  "paddingTop",
  "paddingLeft",
  "paddingRight",
  "paddingBottom",
  "borderTopWidth",
  "borderLeftWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "tabSize",
  "boxSizing",
];

export function getCaretXY(el) {
  const rect = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const pos = el.selectionStart ?? el.value.length;
  const isTextarea = el.tagName === "TEXTAREA";

  const mirror = document.createElement("div");
  mirror.style.position = "fixed";
  mirror.style.visibility = "hidden";
  mirror.style.pointerEvents = "none";
  mirror.style.top = "-9999px";
  mirror.style.left = "-9999px";
  mirror.style.whiteSpace = isTextarea ? "pre" : "nowrap";
  mirror.style.width = `${rect.width}px`;
  for (const prop of MIRROR_PROPS) mirror.style[prop] = cs[prop];

  mirror.textContent = el.value.slice(0, pos);
  const marker = document.createElement("span");
  marker.textContent = "|";
  mirror.appendChild(marker);
  document.body.appendChild(mirror);

  const markerRect = marker.getBoundingClientRect();
  const mirrorRect = mirror.getBoundingClientRect();
  const x = rect.left + (markerRect.left - mirrorRect.left) - (el.scrollLeft || 0);
  const y = rect.top + (markerRect.top - mirrorRect.top) - (el.scrollTop || 0);
  document.body.removeChild(mirror);

  return {
    x: Math.min(rect.right - 8, Math.max(rect.left + 8, x)),
    y: Math.min(rect.bottom - 6, Math.max(rect.top + 6, y)),
  };
}

let typewriterInitialized = false;

/**
 * Installs a lightweight global typing listener giving every text input and
 * editor across the site a responsive typewriter glow and caret pulse.
 */
export function initGlobalTypewriter() {
  if (typewriterInitialized || typeof document === "undefined") return;
  typewriterInitialized = true;

  const timers = new WeakMap();

  document.addEventListener("input", (event) => {
    const el = event.target;
    if (!el || (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA")) return;
    if (el.type === "checkbox" || el.type === "radio" || el.type === "range" || el.type === "file") {
      return;
    }
    if (el.closest(".pyide")) return;

    const pulseTarget = el.closest(".pyide__codebox, .chat__composer, .eq-control--search") || el;
    pulseTarget.classList.add("is-typing");
    window.clearTimeout(timers.get(pulseTarget));
    timers.set(
      pulseTarget,
      window.setTimeout(() => pulseTarget.classList.remove("is-typing"), 260),
    );

    if (event.inputType && event.inputType.startsWith("delete")) return;

    try {
      const { x, y } = getCaretXY(el);
      const spark = document.createElement("span");
      spark.className = "rb-type-spark";
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      document.body.appendChild(spark);
      spark.addEventListener("animationend", () => spark.remove(), { once: true });
      window.setTimeout(() => spark.remove(), 380);
    } catch {
      /* ignore caret measurement failure on exotic inputs */
    }
  });
}
