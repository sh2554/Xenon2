export const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: "home" },
  { id: "ask", label: "Ask Xenon", icon: "ask" },
  { id: "python", label: "Python", icon: "code" },
  { id: "theory", label: "Theory", icon: "book" },
  { id: "pastpapers", label: "Past papers", icon: "file" },
  { id: "settings", label: "Settings", icon: "sliders" },
];

const DRAW = {
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M9.5 21v-6h5v6" />
    </>
  ),
  ask: (
    <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.5a8.4 8.4 0 0 1-.9-3.7 8.5 8.5 0 0 1 8.5-8.5 8.4 8.4 0 0 1 8.5 8.2z" />
  ),
  code: (
    <>
      <path d="m8 7-5 5 5 5" />
      <path d="m16 7 5 5-5 5" />
    </>
  ),
  book: (
    <>
      <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" />
      <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />
    </>
  ),
  file: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M9 13h6" />
      <path d="M9 17h6" />
    </>
  ),
  sliders: (
    <>
      <path d="M21 4h-7" />
      <path d="M10 4H3" />
      <path d="M21 12h-9" />
      <path d="M8 12H3" />
      <path d="M21 20h-5" />
      <path d="M12 20H3" />
      <path d="M14 2v4" />
      <path d="M8 10v4" />
      <path d="M16 18v4" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  chevronLeft: <path d="m15 18-6-6 6-6" />,
  chevronRight: <path d="m9 18 6-6-6-6" />,
};

function Icon({ name, size = 21 }) {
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
      {DRAW[name]}
    </svg>
  );
}

export default function Sidebar({ section, collapsed, onToggle, onNavigate, onNewChat, user }) {
  const meta = user.user_metadata || {};
  const name = meta.full_name || meta.first_name || meta.username || user.email || "Account";
  const handle = meta.username ? `@${meta.username}` : user.email || "";
  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "X";

  return (
    <aside className={`sidebar${collapsed ? " sidebar--collapsed" : ""}`} aria-label="Main navigation">
      <div className="sidebar__top">
        <button
          type="button"
          className="sidebar__brand"
          onClick={() => onNavigate("overview")}
          title="Xenon Code overview"
        >
          <img src="/xenon-mark.svg" alt="" />
          <span className="sidebar__word">Xenon Code</span>
        </button>
      </div>

      <button
        type="button"
        className="sidebar__toggle"
        onClick={onToggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <Icon name={collapsed ? "chevronRight" : "chevronLeft"} size={15} />
      </button>

      <nav className="sidebar__nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="sidebar__item"
            aria-current={section === item.id ? "page" : undefined}
            onClick={() => onNavigate(item.id)}
            title={item.label}
          >
            <span className="sidebar__icon">
              <Icon name={item.icon} />
            </span>
            <span className="sidebar__label">{item.label}</span>
          </button>
        ))}
      </nav>

      <button type="button" className="sidebar__create" onClick={onNewChat} title="Start a new chat">
        <svg
          className="sidebar__create-plus"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
        <span>New chat</span>
      </button>

      <div className="sidebar__spacer" />

      <button
        type="button"
        className="sidebar__profile"
        onClick={() => onNavigate("settings")}
        title="Account information"
      >
        <span className="sidebar__avatar">{initials}</span>
        <span className="sidebar__profile-info">
          <span className="sidebar__profile-name">{name}</span>
          <span className="sidebar__profile-handle">{handle}</span>
        </span>
      </button>
    </aside>
  );
}
