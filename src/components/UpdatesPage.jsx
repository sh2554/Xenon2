import { useEffect } from "react";
import { UPDATES } from "../data/updates";

function formatDate(dateString) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${dateString}T00:00:00`));
}

function formatRelativeDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  const now = new Date();
  const dateDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const currentDay = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const daysAgo = Math.floor((currentDay - dateDay) / 86_400_000);

  if (daysAgo === 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  return `${daysAgo} days ago`;
}

export default function UpdatesPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Updates | Xenon Code";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className="updates-page">
      <header className="updates-page__header">
        <a className="updates-page__brand" href="https://xenoncode.xyz">
          <img src="/xenon-mark.svg" alt="" />
          <span>Xenon Code</span>
        </a>
        <a className="updates-page__home" href="https://xenoncode.xyz">
          Back to Xenon Code
        </a>
      </header>

      <main className="updates-page__main">
        <p className="updates-page__eyebrow">Project history</p>
        <h1 className="updates-page__title">Updates</h1>
        <p className="updates-page__lead">
          A record of changes and milestones for Xenon Code.
        </p>

        <ol className="updates-page__list" aria-label="Update history">
          {UPDATES.map((update, index) => (
            <li className="updates-page__item" key={update.date}>
              <time className="updates-page__date" dateTime={update.date}>
                {index === 0 && (
                  <span>{formatRelativeDate(update.date)} · </span>
                )}
                {formatDate(update.date)}
              </time>
              <div>
                <h2>{update.title}</h2>
                <p>{update.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </main>

      <footer className="updates-page__footer">
        <span>© 2026 Xenon Code</span>
        <a href="https://xenoncode.xyz">xenoncode.xyz</a>
      </footer>
    </div>
  );
}
