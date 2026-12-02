import { useEffect, useMemo, useState } from "react";
import { ALL_SUBTOPIC_IDS, TOTAL_TOPICS } from "../data/theoryCourse";
import { QUESTION_TOTAL } from "../data/pastPapers";
import { dayKey, readActivity } from "../lib/activity";
import { countAllFiles, fetchAccountFileCount, readLocalTree } from "../lib/pythonProjects";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["", "Mon", "", "Wed", "", "Fri", ""];

function readSavedFiles(userId) {
  return countAllFiles(readLocalTree(userId || "guest"));
}

function readTheoryDone(userId) {
  try {
    const raw = window.localStorage.getItem(`xenon.theory.${userId || "guest"}`);
    const parsed = raw ? JSON.parse(raw) : {};
    return ALL_SUBTOPIC_IDS.filter((id) => parsed?.[id]).length;
  } catch {
    return 0;
  }
}

function buildWeeks(activity) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setDate(start.getDate() - 364);
  start.setDate(start.getDate() - start.getDay());

  const weeks = [];
  let week = [];
  const cursor = new Date(start);

  while (cursor <= today) {
    const key = dayKey(cursor);
    week.push({
      key,
      date: new Date(cursor),
      count: activity[key]?.total || 0,
    });
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  if (week.length) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }

  return weeks;
}

function computeStreak(activity) {
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!activity[dayKey(cursor)]?.total) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (activity[dayKey(cursor)]?.total) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

const levelFor = (count) => {
  if (count === 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count <= 4) return 3;
  return 4;
};

function ActivityHeatmap({ weeks }) {
  const monthMarks = [];
  weeks.forEach((week, index) => {
    const first = week.find(Boolean);
    if (!first) return;
    const month = first.date.getMonth();
    const previous = monthMarks[monthMarks.length - 1];
    if (!previous || (previous.month !== month && index - previous.index >= 4)) {
      monthMarks.push({ month, index });
    }
  });

  const today = dayKey();

  return (
    <div className="heatmap">
      <div className="heatmap__scroll">
        <div className="heatmap__inner">
          <div
            className="heatmap__months"
            style={{ width: weeks.length * 13 }}
            aria-hidden="true"
          >
            {monthMarks.map((mark) => (
              <span
                key={`${mark.month}-${mark.index}`}
                className="heatmap__month"
                style={{ left: mark.index * 13 }}
              >
                {MONTHS[mark.month]}
              </span>
            ))}
          </div>

          <div className="heatmap__body">
            <div className="heatmap__weekdays" aria-hidden="true">
              {WEEKDAYS.map((label, index) => (
                <span key={index}>{label}</span>
              ))}
            </div>

            <div
              className="heatmap__grid"
              style={{ gridTemplateColumns: `repeat(${weeks.length}, 10px)` }}
            >
              {weeks.flatMap((week, weekIndex) =>
                week.map((day, dayIndex) => {
                  if (!day) {
                    return (
                      <span
                        key={`${weekIndex}-${dayIndex}`}
                        className="heatmap__day heatmap__day--empty"
                      />
                    );
                  }

                  return (
                    <span
                      key={day.key}
                      className={`heatmap__day level-${levelFor(day.count)}${
                        day.key === today ? " is-today" : ""
                      }`}
                      title={`${day.count} ${
                        day.count === 1 ? "activity" : "activities"
                      } on ${day.date.toLocaleDateString(undefined, {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}`}
                    />
                  );
                }),
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="heatmap__legend" aria-hidden="true">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <span key={level} className={`heatmap__day level-${level}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

export default function Overview({ user, onNavigate }) {
  const [activity] = useState(() => readActivity(user?.id));
  const [theoryDone] = useState(() => readTheoryDone(user?.id));
  const [savedFiles, setSavedFiles] = useState(() => readSavedFiles(user?.id));

  useEffect(() => {
    let active = true;
    setSavedFiles(readSavedFiles(user?.id));
    fetchAccountFileCount(user).then((count) => {
      if (active) setSavedFiles(count);
    });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const weeks = useMemo(() => buildWeeks(activity), [activity]);
  const activeDays = useMemo(
    () =>
      weeks
        .flat()
        .filter((day) => day && day.count > 0).length,
    [weeks],
  );
  const streak = useMemo(() => computeStreak(activity), [activity]);

  const meta = user?.user_metadata || {};
  const fullName =
    meta.first_name || meta.full_name || meta.username || user?.email || "there";
  const firstName = fullName.split(/\s+/)[0];

  const links = [
    {
      id: "python",
      title: "Python",
      meta: `${savedFiles} saved file${savedFiles === 1 ? "" : "s"} in your workspace`,
    },
    {
      id: "theory",
      title: "Theory",
      meta: `${theoryDone} of ${ALL_SUBTOPIC_IDS.length} subtopics complete`,
    },
    {
      id: "pastpapers",
      title: "Past papers",
      meta: `${QUESTION_TOTAL} questions across ${TOTAL_TOPICS} topics`,
    },
  ];

  return (
    <section className="overview">
      <header className="overview__header">
        <div className="overview__intro">
          <h1 className="section-title">
            Welcome back, <span className="overview__name">{firstName}</span>
          </h1>
          <p className="section-lead">
            Your coding, theory and exam practice in one place. Pick up where you left
            off, or check how the year is going below.
          </p>
        </div>

        <div className="overview__actions">
          <button
            type="button"
            className="btn-primary"
            onClick={() => onNavigate("python")}
          >
            Continue coding
          </button>
          <button
            type="button"
            className="btn-outline"
            onClick={() => onNavigate("theory")}
          >
            View theory hub
          </button>
        </div>
      </header>

      <div className="overview__stats">
        <div className="overview__stat">
          <strong>{streak}</strong>
          <span>Day streak</span>
        </div>
        <div className="overview__stat">
          <strong>{activeDays}</strong>
          <span>Active days</span>
        </div>
        <div className="overview__stat">
          <strong>
            {theoryDone}
            <em>/{ALL_SUBTOPIC_IDS.length}</em>
          </strong>
          <span>Theory subtopics</span>
        </div>
        <div className="overview__stat">
          <strong>{savedFiles}</strong>
          <span>Saved files</span>
        </div>
      </div>

      <section className="overview__panel">
        <div className="overview__panel-head">
          <div>
            <h2>Study activity</h2>
            <p>
              {activeDays === 0
                ? "Nothing recorded yet — run some code or complete a topic to start filling in your year."
                : `${activeDays} active day${activeDays === 1 ? "" : "s"} in the last year.`}
            </p>
          </div>
        </div>
        <ActivityHeatmap weeks={weeks} />
      </section>

      <section className="overview__panel">
        <div className="overview__panel-head">
          <div>
            <h2>Jump back in</h2>
            <p>Continue with the part of Xenon Code you were using.</p>
          </div>
        </div>

        <div className="overview__links">
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              className="overview__link"
              onClick={() => onNavigate(link.id)}
            >
              <span className="overview__link-title">{link.title}</span>
              <span className="overview__link-meta">{link.meta}</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m9 6 6 6-6 6" />
              </svg>
            </button>
          ))}
        </div>
      </section>
    </section>
  );
}
