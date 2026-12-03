import { useEffect, useMemo, useState } from "react";
import { ALL_SUBTOPIC_IDS, TOTAL_TOPICS } from "../data/theoryCourse";
import { QUESTION_TOTAL } from "../data/pastPapers";
import { dayKey, readActivity } from "../lib/activity";
import { countAllFiles, fetchAccountFileCount, readLocalTree } from "../lib/pythonProjects";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["", "Mon", "", "Wed", "", "Fri", ""];

function OverviewIcon({ name }) {
  let shape;
  switch (name) {
    case "streak":
      shape = (
        <path d="M12 22c4.2 0 7-2.8 7-6.7 0-3-1.7-5.4-4.1-7.4.1 2-1 3.2-1.9 3.8C12.7 7.7 10.5 4.7 7 2c.2 3.1-.6 5-2 6.8C3.6 10.6 3 12.8 3 15.1c0 4 3.2 6.9 9 6.9Z" />
      );
      break;
    case "activity":
      shape = (
        <>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18M8 15l2 2 5-5" />
        </>
      );
      break;
    case "theory":
      shape = (
        <>
          <path d="M12 7v14" />
          <path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13" />
          <path d="M3 18a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2" />
        </>
      );
      break;
    case "files":
      shape = (
        <>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h8" />
        </>
      );
      break;
    case "code":
      shape = <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16" />;
      break;
    case "paper":
      shape = (
        <>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h5" />
        </>
      );
      break;
    default:
      shape = <circle cx="12" cy="12" r="8" />;
  }

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {shape}
    </svg>
  );
}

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

  const stats = [
    { icon: "streak", value: streak, label: "Day streak" },
    { icon: "activity", value: activeDays, label: "Active days" },
    {
      icon: "theory",
      value: (
        <>
          {theoryDone}
          <em>/{ALL_SUBTOPIC_IDS.length}</em>
        </>
      ),
      label: "Theory subtopics",
    },
    { icon: "files", value: savedFiles, label: "Saved files" },
  ];

  const links = [
    {
      id: "python",
      title: "Python",
      icon: "code",
      meta: `${savedFiles} saved file${savedFiles === 1 ? "" : "s"} in your workspace`,
    },
    {
      id: "theory",
      title: "Theory",
      icon: "theory",
      meta: `${theoryDone} of ${ALL_SUBTOPIC_IDS.length} subtopics complete`,
    },
    {
      id: "pastpapers",
      title: "Past papers",
      icon: "paper",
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
            Pick up where you left off.
          </p>
        </div>
      </header>

      <div className="overview__stats">
        {stats.map((stat) => (
          <div className="overview__stat" key={stat.label}>
            <span className="overview__stat-icon">
              <OverviewIcon name={stat.icon} />
            </span>
            <strong>{stat.value}</strong>
            <span className="overview__stat-label">{stat.label}</span>
          </div>
        ))}
      </div>

      <section className="overview__panel" aria-labelledby="overview-activity-title">
        <div className="overview__panel-head">
          <div>
            <h2 id="overview-activity-title">Activity</h2>
            <p>
              {activeDays === 0
                ? "Run code or complete a topic to start tracking your activity."
                : `${activeDays} active day${activeDays === 1 ? "" : "s"} in the past year.`}
            </p>
          </div>
        </div>
        <ActivityHeatmap weeks={weeks} />
      </section>

      <nav className="overview__links" aria-label="Continue in your workspace">
        {links.map((link) => (
          <button
            key={link.id}
            type="button"
            className="overview__link"
            onClick={() => onNavigate(link.id)}
          >
            <span className="overview__link-icon">
              <OverviewIcon name={link.icon} />
            </span>
            <span className="overview__link-copy">
              <span className="overview__link-title">{link.title}</span>
              <span className="overview__link-meta">{link.meta}</span>
            </span>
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
      </nav>
    </section>
  );
}
