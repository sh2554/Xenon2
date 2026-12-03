import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { recordActivity } from "../lib/activity";
import { downloadPythonFile, downloadZipArchive } from "../lib/exportProjects";
import { CallChip } from "./reactbits/CallChip";
import { pushToast } from "./reactbits/SwipeToast";
import {
  buildExportEntries,
  collectFiles,
  collectFolderPaths,
  countAllFiles,
  deleteFilesFromAccount,
  encodeRemoteTitle,
  fetchAccountWorkspace,
  folderTrail,
  getFolderNamesForNode,
  insertInto,
  isAccountUser,
  locateFolder,
  makeId,
  readLocalCode,
  readLocalTree,
  readSnapshots,
  removeLocalCode,
  removeNodeById,
  saveFileToAccount,
  saveFoldersToAccount,
  saveSnapshot,
  updateNodeById,
  writeLocalCode,
  writeLocalTree,
} from "../lib/pythonProjects";

const ICON = {
  arrowLeft: (
    <>
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </>
  ),
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  folderPlus: (
    <>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M12 11v5" />
      <path d="M9.5 13.5h5" />
    </>
  ),
  file: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M4 19h16" />
    </>
  ),
  save: (
    <>
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <path d="M17 21v-8H7v8" />
      <path d="M7 3v5h8" />
    </>
  ),
  archive: (
    <>
      <rect x="3" y="4" width="18" height="4" rx="1" />
      <path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" />
      <path d="M10 12h4" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    </>
  ),
  play: <path d="M8 5.5v13l11-6.5z" />,
  stop: <rect x="6" y="6" width="12" height="12" rx="2" />,
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
      <path d="M12 8v4l2.5 1.5" />
    </>
  ),
  check: <path d="m4 12.5 5 5L20 6.5" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  terminal: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="m7 9 3 3-3 3" />
      <path d="M13 15h4" />
    </>
  ),
  folderOpen: (
    <>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v1H3z" />
      <path d="M3 10h18l-2 8a2 2 0 0 1-2 1.6H5.5A2 2 0 0 1 3.5 18z" />
    </>
  ),
};

function formatModified(timestamp) {
  if (!timestamp) return "";
  const minutes = Math.floor((Date.now() - timestamp) / 60000);
  if (minutes < 1) return "Modified just now";
  if (minutes < 60) return `Modified ${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return "Modified today";
  const days = Math.floor(hours / 24);
  if (days === 1) return "Modified yesterday";
  if (days < 30) return `Modified ${days} days ago`;
  const months = Math.round(days / 30);
  return months <= 1 ? "Modified about 1 month ago" : `Modified ${months} months ago`;
}

function formatSnapshotTime(timestamp) {
  if (!timestamp) return "";
  return new Date(timestamp).toLocaleString(undefined, {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function itemSummary(project) {
  if (project.type === "python") return project.note || "Python file";
  const count = (project.children || []).filter((child) => !child.archived).length;
  if (count === 0) return "Empty folder";
  return `${count} ${count === 1 ? "project" : "projects"}`;
}

const KEYWORDS = /^(def|if|elif|else|return|for|while|in|and|or|not|import|from|pass|break|continue|None|True|False|with|as|try|except|finally|lambda|class)$/;
const BUILTINS = /^(print|input|float|int|str|len|range|list|dict|sum|min|max|abs|round|open|sorted|random)$/;
const TOKEN = /("[^"]*"|'[^']*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;

function highlightLine(line, keyPrefix) {
  const nodes = [];
  let last = 0;
  let match;
  TOKEN.lastIndex = 0;
  while ((match = TOKEN.exec(line)) !== null) {
    if (match.index > last) nodes.push(line.slice(last, match.index));
    const [text, str, num, word] = match;
    if (str) nodes.push(<span key={`${keyPrefix}-s${match.index}`} className="pyide__tok-str">{text}</span>);
    else if (num) nodes.push(<span key={`${keyPrefix}-n${match.index}`} className="pyide__tok-num">{text}</span>);
    else if (KEYWORDS.test(word)) nodes.push(<span key={`${keyPrefix}-k${match.index}`} className="pyide__tok-key">{text}</span>);
    else if (BUILTINS.test(word)) nodes.push(<span key={`${keyPrefix}-b${match.index}`} className="pyide__tok-fn">{text}</span>);
    else nodes.push(text);
    last = match.index + text.length;
  }
  if (last < line.length) nodes.push(line.slice(last));
  return nodes.length ? nodes : "\u00a0";
}

function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === "play" || name === "stop" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON[name]}
    </svg>
  );
}

function PythonMark() {
  return (
    <span className="pyide__py-mark" aria-hidden="true">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 4h4a3 3 0 0 1 3 3v3H8a3 3 0 0 0-3 3v3H4a2 2 0 0 1-2-2v-4a3 3 0 0 1 3-3h6" />
        <path d="M15 20h-4a3 3 0 0 1-3-3v-3h8a3 3 0 0 0 3-3V8h1a2 2 0 0 1 2 2v4a3 3 0 0 1-3 3h-6" />
      </svg>
    </span>
  );
}

function SandboxRow({ project, index, onOpen, onExport, onToggleArchive, onDelete, onMoveToFolder }) {
  const isFile = project.type === "python";
  const hasExportableFiles = isFile || countAllFiles(project.children || []) > 0;
  const [dropOver, setDropOver] = useState(false);

  function handleDragStart(event) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData(
      "application/x-xenon-item",
      JSON.stringify({ id: project.id, name: project.name, type: project.type }),
    );
  }

  function handleDragOver(event) {
    if (isFile || !event.dataTransfer.types.includes("application/x-xenon-item")) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setDropOver(true);
  }

  function handleDragLeave() {
    setDropOver(false);
  }

  function handleDrop(event) {
    if (isFile) return;
    event.preventDefault();
    setDropOver(false);
    const raw = event.dataTransfer.getData("application/x-xenon-item");
    if (!raw) return;
    try {
      const payload = JSON.parse(raw);
      if (payload?.id && payload.id !== project.id) {
        onMoveToFolder?.(payload.id, project.id);
      }
    } catch {
      /* ignore */
    }
  }

  return (
    <div
      className={`sandbox__row sandbox__row--${isFile ? "file" : "folder"}${dropOver ? " is-drop-target" : ""}`}
      style={{ "--i": index + 1 }}
      draggable
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      title={isFile ? "Drag onto a folder or into the shredder below" : "Open folder or drop files here"}
    >
      <button
        type="button"
        className="sandbox__row-main"
        onClick={onOpen}
        title={`Open ${project.name}`}
      >
        <span className="sandbox__row-icon">
          <Icon name={isFile ? "file" : "folder"} size={17} />
        </span>
        <span className="sandbox__row-name">{project.name}</span>
        <span className="sandbox__row-summary">{itemSummary(project)}</span>
        <span className="sandbox__row-spacer" />
        <span className="sandbox__row-date">{formatModified(project.modifiedAt)}</span>
      </button>

      <div className="sandbox__row-actions">
        <button
          type="button"
          className="sandbox__row-btn"
          disabled={!hasExportableFiles}
          onClick={onExport}
          title={
            isFile
              ? `Export ${project.name}`
              : hasExportableFiles
                ? `Export ${project.name} (.zip)`
                : "Folder is empty"
          }
          aria-label={isFile ? `Export ${project.name}` : `Export ${project.name} as zip`}
        >
          <Icon name="download" size={15} />
        </button>

        {isFile && (
          <button
            type="button"
            className="sandbox__row-btn"
            onClick={onToggleArchive}
            title={project.archived ? `Restore ${project.name}` : `Archive ${project.name}`}
            aria-label={project.archived ? `Restore ${project.name}` : `Archive ${project.name}`}
          >
            <Icon name="archive" size={15} />
          </button>
        )}

        <button
          type="button"
          className="sandbox__row-btn sandbox__row-btn--danger"
          onClick={onDelete}
          title={`Delete ${project.name}`}
          aria-label={`Delete ${project.name}`}
        >
          <Icon name="trash" size={15} />
        </button>
      </div>
    </div>
  );
}

function ProjectsView({
  tab,
  onTab,
  items,
  archivedItems,
  totalFiles,
  trail,
  sortBy,
  onToggleSort,
  syncState,
  onHome,
  onNavigate,
  onOpen,
  onEnterFolder,
  onNewFolder,
  onNewProject,
  onExportItem,
  onExportAll,
  onToggleArchive,
  onDeleteItem,
  onMoveToFolder,
}) {
  const [creator, setCreator] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const folderName = trail.length ? trail[trail.length - 1].name : "";

  const visibleItems = useMemo(() => {
    const base = tab === "archive" ? archivedItems : items.filter((item) => !item.archived);
    return [...base].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return (b.modifiedAt || 0) - (a.modifiedAt || 0);
    });
  }, [tab, items, archivedItems, sortBy]);

  const activeCount = useMemo(
    () => items.filter((item) => !item.archived).length,
    [items],
  );

  const openCreator = (kind) => setCreator({ kind, value: "", error: "" });

  const submitCreator = (event) => {
    event.preventDefault();
    const raw = creator.value.trim();
    if (!raw) {
      setCreator((prev) => ({ ...prev, error: "Enter a name." }));
      return;
    }
    if (/[\\/]/.test(raw)) {
      setCreator((prev) => ({ ...prev, error: "Names can't contain slashes." }));
      return;
    }
    const name = creator.kind === "project" && !/\.py$/i.test(raw) ? `${raw}.py` : raw;
    if (items.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
      setCreator((prev) => ({ ...prev, error: "That name is already used here." }));
      return;
    }
    if (creator.kind === "folder") onNewFolder(name);
    else onNewProject(name);
    setCreator(null);
  };

  const syncLabel =
    syncState === "syncing"
      ? "Syncing with account…"
      : syncState === "synced"
        ? "Saved to account"
        : syncState === "error"
          ? "Saved locally (sync pending)"
          : "Local mode (guest)";

  const syncStatusChip =
    syncState === "syncing"
      ? "running"
      : syncState === "error"
        ? "error"
        : "done";

  return (
    <section className="sandbox reveal">
      <header className="sandbox__head">
        <div className="sandbox__title-row">
          <h1 className="sandbox__title">Sandbox</h1>
          <CallChip
            icon="terminal"
            name="workspace"
            argument={syncLabel}
            status={syncStatusChip}
            expectedMs={900}
            size={32}
            surfaceColor="#0c1a29"
            color="#e8f1fb"
            doneColor="#22c55e"
            errorColor="#ff6b81"
            showTimer={syncState === "syncing"}
          />
        </div>
        <div className="sandbox__actions">
          {totalFiles > 0 && (
            <button
              type="button"
              className="sandbox__btn sandbox__btn--ghost"
              onClick={onExportAll}
              title="Download all Python projects as a zip archive"
            >
              <Icon name="download" size={16} />
              Export all
            </button>
          )}
          <button
            type="button"
            className="sandbox__btn sandbox__btn--ghost"
            onClick={() => openCreator("folder")}
          >
            <Icon name="folderPlus" size={16} />
            New folder
          </button>
          <button
            type="button"
            className="sandbox__btn sandbox__btn--solid"
            onClick={() => openCreator("project")}
          >
            <Icon name="plus" size={16} />
            New project
          </button>
        </div>
      </header>

      {trail.length > 0 && (
        <nav className="sandbox__breadcrumb" aria-label="Folder location">
          <button type="button" className="sandbox__crumb" onClick={onHome}>
            <Icon name="arrowLeft" size={14} />
            Sandbox
          </button>
          {trail.map((folder, index) => (
            <span className="sandbox__crumb-seg" key={folder.id}>
              <span className="sandbox__crumb-divider">/</span>
              {index === trail.length - 1 ? (
                <span className="sandbox__crumb-current">{folder.name}</span>
              ) : (
                <button
                  type="button"
                  className="sandbox__crumb-link"
                  onClick={() => onNavigate(index + 1)}
                >
                  {folder.name}
                </button>
              )}
            </span>
          ))}
        </nav>
      )}

      <div className="sandbox__toolbar">
        <div className="sandbox__tabs" role="tablist" aria-label="Sandbox view">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "projects"}
            className={`sandbox__tab${tab === "projects" ? " is-active" : ""}`}
            onClick={() => onTab("projects")}
          >
            Projects
            <span className="sandbox__tab-count">{activeCount}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "archive"}
            className={`sandbox__tab${tab === "archive" ? " is-active" : ""}`}
            onClick={() => onTab("archive")}
          >
            Archive
            {archivedItems.length > 0 && (
              <span className="sandbox__tab-count">{archivedItems.length}</span>
            )}
          </button>
        </div>

        <button type="button" className="sandbox__sort" onClick={onToggleSort}>
          {sortBy === "name" ? "Sort by name (A–Z)" : "Sort by last modified time"}
          <Icon name="chevron" size={14} />
        </button>
      </div>

      {tab === "projects" ? (
        visibleItems.length > 0 ? (
          <div className="sandbox__list">
            {visibleItems.map((project, index) => (
              <SandboxRow
                key={project.id}
                project={project}
                index={index}
                onOpen={() => (project.type === "folder" ? onEnterFolder(project) : onOpen(project))}
                onExport={() => onExportItem(project)}
                onToggleArchive={() => onToggleArchive(project)}
                onDelete={() => setConfirmDelete(project)}
                onMoveToFolder={onMoveToFolder}
              />
            ))}
          </div>
        ) : (
          <div className="sandbox__archive">
            <span className="sandbox__archive-icon">
              <Icon name="folderOpen" size={22} />
            </span>
            <h2>{folderName ? "This folder is empty" : "No projects yet"}</h2>
            <p>
              {folderName
                ? `Use New project to create a Python file in ${folderName}.`
                : "Create a Python file or folder to start coding and saving to your account."}
            </p>
          </div>
        )
      ) : visibleItems.length > 0 ? (
        <div className="sandbox__list">
          {visibleItems.map((project, index) => (
            <SandboxRow
              key={project.id}
              project={project}
              index={index}
              onOpen={() => onOpen(project)}
              onExport={() => onExportItem(project)}
              onToggleArchive={() => onToggleArchive(project)}
              onDelete={() => setConfirmDelete(project)}
            />
          ))}
        </div>
      ) : (
        <div className="sandbox__archive">
          <span className="sandbox__archive-icon">
            <Icon name="folderOpen" size={22} />
          </span>
          <h2>Nothing archived</h2>
          <p>Projects you archive will be kept here, out of your way.</p>
        </div>
      )}

      {creator && (
        <div
          className="sandbox__dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCreator(null);
          }}
        >
          <form
            className="sandbox__dialog"
            role="dialog"
            aria-modal="true"
            aria-label={creator.kind === "folder" ? "New folder" : "New project"}
            onSubmit={submitCreator}
          >
            <div className="sandbox__dialog-head">
              <span className="sandbox__dialog-icon">
                <Icon name={creator.kind === "folder" ? "folderPlus" : "file"} size={16} />
              </span>
              <div>
                <h2>{creator.kind === "folder" ? "New folder" : "New project"}</h2>
                <p>
                  {creator.kind === "folder"
                    ? "Create a folder to group your projects together."
                    : "Create a Python file. It opens straight in the editor."}
                </p>
              </div>
            </div>

            <label className="sandbox__dialog-field">
              <span>Name</span>
              <input
                className="sandbox__dialog-input"
                value={creator.value}
                autoFocus
                placeholder={creator.kind === "folder" ? "e.g. revision" : "e.g. quiz"}
                onChange={(event) =>
                  setCreator((prev) => ({ ...prev, value: event.target.value, error: "" }))
                }
                onKeyDown={(event) => {
                  if (event.key === "Escape") setCreator(null);
                }}
              />
            </label>
            {creator.error && <span className="sandbox__dialog-error">{creator.error}</span>}

            <div className="sandbox__dialog-actions">
              <button type="button" className="sandbox__dialog-cancel" onClick={() => setCreator(null)}>
                Cancel
              </button>
              <button type="submit" className="sandbox__dialog-submit">
                {creator.kind === "folder" ? "Create folder" : "Create project"}
              </button>
            </div>
          </form>
        </div>
      )}

      {confirmDelete && (
        <div
          className="sandbox__dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setConfirmDelete(null);
          }}
        >
          <div className="sandbox__dialog" role="dialog" aria-modal="true" aria-label="Delete item">
            <div className="sandbox__dialog-head">
              <span className="sandbox__dialog-icon">
                <Icon name="trash" size={16} />
              </span>
              <div>
                <h2>Delete {confirmDelete.name}?</h2>
                <p>
                  {confirmDelete.type === "folder"
                    ? "This removes the folder and any Python files inside it from your account."
                    : "This removes the Python file permanently from your account."}
                </p>
              </div>
            </div>

            <div className="sandbox__dialog-actions">
              <button
                type="button"
                className="sandbox__dialog-cancel"
                onClick={() => setConfirmDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="sandbox__dialog-submit sandbox__dialog-submit--danger"
                onClick={() => {
                  onDeleteItem(confirmDelete);
                  setConfirmDelete(null);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function IdeView({
  file,
  storageId,
  accountSyncEnabled,
  codeSize = "md",
  onSaveRemote,
  onBack,
  backLabel = "Sandbox",
}) {
  const [code, setCode] = useState(() => readLocalCode(storageId, file.id));
  const [saveStatus, setSaveStatus] = useState("saved"); // saved | saving | error
  const [entries, setEntries] = useState([]);
  const [status, setStatus] = useState("idle");
  const [elapsed, setElapsed] = useState(null);
  const [inputDialog, setInputDialog] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [snapshots, setSnapshots] = useState(() => readSnapshots(storageId, file.id));
  const [pendingInput, setPendingInput] = useState(null);
  const [stdinValue, setStdinValue] = useState("");

  const textareaRef = useRef(null);
  const highlightRef = useRef(null);
  const gutterRef = useRef(null);
  const consoleRef = useRef(null);
  const stdinInputRef = useRef(null);
  const workerRef = useRef(null);
  const controlRef = useRef(null);
  const dataRef = useRef(null);
  const sawStderrRef = useRef(false);
  const saveTimer = useRef(0);
  const latestCodeRef = useRef(code);
  latestCodeRef.current = code;

  const lines = code.split("\n");
  const busy = status === "loading" || status === "running";
  const hasOutput = entries.length > 0;
  const dialogOpen = inputDialog !== null || historyOpen;
  const supportsConsoleInput =
    typeof window !== "undefined" &&
    window.crossOriginIsolated === true &&
    typeof SharedArrayBuffer !== "undefined";

  const flushSave = useCallback(
    async (textToSave, recordSnapshot = false) => {
      window.clearTimeout(saveTimer.current);
      writeLocalCode(storageId, file.id, textToSave);
      if (recordSnapshot) {
        setSnapshots(saveSnapshot(storageId, file.id, textToSave));
      }
      if (!accountSyncEnabled) {
        setSaveStatus("saved");
        return;
      }
      setSaveStatus("saving");
      try {
        await onSaveRemote(file.id, textToSave);
        setSaveStatus("saved");
      } catch {
        setSaveStatus("error");
      }
    },
    [accountSyncEnabled, file.id, onSaveRemote, storageId],
  );

  useEffect(
    () => () => {
      window.clearTimeout(saveTimer.current);
      workerRef.current?.terminate();
      workerRef.current = null;
    },
    [],
  );

  useEffect(() => {
    if (!dialogOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") {
        setInputDialog(null);
        setHistoryOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dialogOpen]);

  useEffect(() => {
    if (consoleRef.current) consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
  }, [entries, status, pendingInput]);

  useEffect(() => {
    if (pendingInput) stdinInputRef.current?.focus();
  }, [pendingInput]);

  const syncScroll = () => {
    const area = textareaRef.current;
    if (!area) return;
    if (highlightRef.current) {
      highlightRef.current.scrollTop = area.scrollTop;
      highlightRef.current.scrollLeft = area.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = area.scrollTop;
  };

  const changeCode = (next) => {
    setCode(next);
    writeLocalCode(storageId, file.id, next);
    setSaveStatus("saving");
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      flushSave(next, false);
    }, 800);
  };

  const handleBack = async () => {
    await flushSave(latestCodeRef.current, true);
    onBack();
  };

  const append = (text, kind = "out") => {
    if (!text) return;
    setEntries((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.kind === kind) {
        return [...prev.slice(0, -1), { kind, text: last.text + text }];
      }
      return [...prev, { kind, text }];
    });
  };

  const ensureWorker = () => {
    if (workerRef.current) return workerRef.current;

    const worker = new Worker(new URL("../lib/pyRunner.worker.js", import.meta.url), {
      type: "module",
    });

    let sab = null;
    if (supportsConsoleInput) {
      sab = new SharedArrayBuffer(65536);
      controlRef.current = new Int32Array(sab, 0, 2);
      dataRef.current = new Uint8Array(sab, 8);
    }

    worker.postMessage({ type: "init", sab });

    worker.onmessage = (event) => {
      const message = event.data || {};
      switch (message.type) {
        case "stdout":
          append(message.text.endsWith("\n") ? message.text : `${message.text}\n`, "out");
          break;
        case "stderr":
          sawStderrRef.current = true;
          append(message.text.endsWith("\n") ? message.text : `${message.text}\n`, "err");
          break;
        case "echo":
          if (message.prompt) append(message.prompt, "out");
          setEntries((prev) => [...prev, { kind: "echo", text: `${message.value}\n` }]);
          break;
        case "stdin-request":
          setStdinValue("");
          setPendingInput({ prompt: message.prompt || "" });
          break;
        case "starting":
          setStatus("loading");
          break;
        case "started":
          setStatus("running");
          break;
        case "done":
          setPendingInput(null);
          setStdinValue("");
          setStatus(message.ok ? "done" : "error");
          setElapsed(message.seconds ?? null);
          if (!message.ok && !sawStderrRef.current) append(`${message.message || ""}\n`, "err");
          break;
        case "failed":
          setPendingInput(null);
          setStatus("error");
          setElapsed(null);
          append("Couldn't start the Python runtime. Check your internet connection and try again.", "err");
          worker.terminate();
          workerRef.current = null;
          break;
        default:
          break;
      }
    };

    worker.onerror = () => {
      setPendingInput(null);
      setStatus("error");
      setElapsed(null);
      append("The Python runtime stopped unexpectedly. Run again to restart it.", "err");
    };

    workerRef.current = worker;
    return worker;
  };

  const executeRun = (inputs) => {
    if (busy) return;
    recordActivity(storageId, "python");
    flushSave(latestCodeRef.current, true);
    setEntries([]);
    setElapsed(null);
    setStatus("loading");
    setPendingInput(null);
    setStdinValue("");
    sawStderrRef.current = false;

    try {
      const worker = ensureWorker();
      worker.postMessage({ type: "run", code, interactive: supportsConsoleInput, inputs });
    } catch {
      setStatus("error");
      append("Couldn't start the Python runtime in this browser.", "err");
    }
  };

  const stopRun = () => {
    if (!workerRef.current) return;
    workerRef.current.terminate();
    workerRef.current = null;
    controlRef.current = null;
    dataRef.current = null;
    setPendingInput(null);
    setStdinValue("");
    setStatus("idle");
    setElapsed(null);
    setEntries((prev) => [...prev, { kind: "meta", text: "[Stopped]\n" }]);
  };

  const submitStdin = () => {
    if (!pendingInput || !workerRef.current) return;
    const control = controlRef.current;
    const data = dataRef.current;
    if (!control || !data) return;
    const value = stdinValue;
    setPendingInput(null);
    setStdinValue("");
    const bytes = new TextEncoder().encode(value);
    const length = Math.min(bytes.length, data.length);
    data.set(bytes.subarray(0, length), 0);
    Atomics.store(control, 1, length);
    Atomics.store(control, 0, 1);
    Atomics.notify(control, 0);
  };

  const requestRun = () => {
    if (busy) return;
    const count = (code.match(/\binput\s*\(/g) || []).length;
    if (count > 0 && !supportsConsoleInput) {
      setInputDialog(Array.from({ length: Math.max(1, count) }, () => ""));
      return;
    }
    executeRun([]);
  };

  const submitInputs = () => {
    const values = inputDialog ?? [];
    setInputDialog(null);
    executeRun(values);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Tab") {
      event.preventDefault();
      const area = event.currentTarget;
      const start = area.selectionStart;
      const end = area.selectionEnd;
      changeCode(`${code.slice(0, start)}    ${code.slice(end)}`);
      window.requestAnimationFrame(() => {
        area.selectionStart = start + 4;
        area.selectionEnd = start + 4;
      });
    } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      flushSave(latestCodeRef.current, true);
    } else if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      requestRun();
    }
  };

  const statusLabel = pendingInput
    ? "Waiting for input"
    : status === "loading"
      ? "Starting Python…"
      : status === "running"
        ? "Running…"
        : status === "error"
          ? "Exited with error"
          : status === "done"
            ? `Finished in ${elapsed?.toFixed(2)}s`
            : "Ready";

  const stateClass = pendingInput ? "is-input" : `is-${status}`;
  const showConsole = hasOutput || pendingInput !== null;

  const savedLabel =
    saveStatus === "saving"
      ? accountSyncEnabled
        ? "Saving to account…"
        : "Saving…"
      : saveStatus === "error"
        ? "Saved locally (offline)"
        : accountSyncEnabled
          ? "Saved to account"
          : "Saved locally";

  return (
    <section className="pyide reveal">
      <div className="pyide__bar">
        <button type="button" className="pyide__back" onClick={handleBack} title={`Back to ${backLabel}`}>
          <Icon name="arrowLeft" size={16} />
          <span>{backLabel}</span>
        </button>

        <div className="pyide__tabs">
          <span className="pyide__tab is-active">
            <PythonMark />
            {file.name}
            <span className="pyide__tab-dot" />
          </span>
        </div>

        <div className="pyide__bar-actions">
          <button
            type="button"
            className="pyide__bar-btn"
            onClick={() => {
              flushSave(latestCodeRef.current, true);
              pushToast({ title: `Saved ${file.name}`, status: "done" });
            }}
            disabled={saveStatus === "saving"}
            title="Save to account (Ctrl+S)"
          >
            <Icon name="save" size={14} />
            <span>Save</span>
          </button>
          <button
            type="button"
            className="pyide__bar-btn"
            onClick={() => {
              downloadPythonFile(file.name, code);
              pushToast({ title: `Exported ${file.name}`, status: "done" });
            }}
            title={`Download ${file.name}`}
          >
            <Icon name="download" size={14} />
            <span>Export .py</span>
          </button>
        </div>
      </div>

      <div className="pyide__body">
        <div
          className="pyide__editor"
          style={{
            "--code-size":
              codeSize === "sm" ? "0.82rem" : codeSize === "lg" ? "1.02rem" : "0.9rem",
          }}
        >
          <div className="pyide__file-head">
            <PythonMark />
            <span className="pyide__file-name">{file.name}</span>
            <span className="pyide__file-state">Python · {lines.length} lines</span>
          </div>

          <div className="pyide__codearea">
            <div className="pyide__gutter" ref={gutterRef} aria-hidden="true">
              {lines.map((_, i) => (
                <span className="pyide__ln" key={i}>{i + 1}</span>
              ))}
            </div>
            <div className="pyide__codebox">
              <pre className="pyide__highlight" ref={highlightRef} aria-hidden="true">
                {lines.map((line, i) => (
                  <div className="pyide__hl-line" key={i}>{highlightLine(line, `l${i}`)}</div>
                ))}
              </pre>
              <textarea
                ref={textareaRef}
                className="pyide__textarea"
                value={code}
                onChange={(event) => changeCode(event.target.value)}
                onScroll={syncScroll}
                onKeyDown={handleKeyDown}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                wrap="off"
                aria-label={`${file.name} source code`}
              />
            </div>
          </div>
        </div>

        <div className="pyide__output">
          <div className="pyide__output-head">
            <span className="pyide__output-title">Output</span>
            <div className="pyide__output-meta">
              <span className={`pyide__output-state ${stateClass}`}>{statusLabel}</span>
              {hasOutput && !busy && (
                <button
                  type="button"
                  className="pyide__clear"
                  onClick={() => {
                    setEntries([]);
                    setStatus("idle");
                    setElapsed(null);
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {showConsole ? (
            <div className="pyide__console" ref={consoleRef}>
              {entries.map((entry, i) => (
                <span
                  key={i}
                  className={
                    entry.kind === "err"
                      ? "pyide__console-err"
                      : entry.kind === "echo"
                        ? "pyide__console-echo"
                        : entry.kind === "meta"
                          ? "pyide__console-meta"
                          : "pyide__console-out"
                  }
                >
                  {entry.text}
                </span>
              ))}
              {pendingInput && (
                <div className="pyide__console-input-row">
                  {pendingInput.prompt && (
                    <span className="pyide__console-prompt">{pendingInput.prompt}</span>
                  )}
                  <input
                    ref={stdinInputRef}
                    className="pyide__console-stdin"
                    value={stdinValue}
                    onChange={(event) => setStdinValue(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        submitStdin();
                      }
                    }}
                    autoComplete="off"
                    spellCheck={false}
                    aria-label="Program input"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="pyide__output-empty">
              {busy ? (
                <>
                  <span className="pyide__output-icon">
                    <span className="pyide__spinner" />
                  </span>
                  <p>{status === "loading" ? "Starting Python…" : "Running your code…"}</p>
                  <span className="pyide__output-hint">
                    {status === "loading" ? "The runtime is downloading, only the first time" : file.name}
                  </span>
                </>
              ) : (
                <>
                  <span className="pyide__output-icon">
                    <Icon name="terminal" size={20} />
                  </span>
                  <p>Press play to run your code</p>
                  <span className="pyide__output-hint">
                    Full Python standard library available, including random
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="pyide__status">
        <CallChip
          icon="file"
          name={file.name}
          argument={savedLabel}
          status={saveStatus === "saving" ? "running" : saveStatus === "error" ? "error" : "done"}
          expectedMs={700}
          size={30}
          surfaceColor="#0c1a29"
          color="#e8f1fb"
          doneColor="#22c55e"
          errorColor="#ff6b81"
        />
        <button
          type="button"
          className="pyide__history"
          onClick={() => {
            setSnapshots(readSnapshots(storageId, file.id));
            setHistoryOpen(true);
          }}
        >
          <Icon name="history" size={14} />
          View history
        </button>
        <span className="pyide__status-spacer" />
        <span className="pyide__lang">Python 3.12</span>
        <button
          type="button"
          className={`pyide__run${status === "running" ? " is-stop" : ""}`}
          onClick={status === "running" ? stopRun : requestRun}
          disabled={status === "loading"}
          title={status === "running" ? "Stop" : "Run (Ctrl+Enter)"}
          aria-label={status === "running" ? `Stop ${file.name}` : `Run ${file.name}`}
        >
          {status === "loading" ? (
            <span className="pyide__spinner" />
          ) : status === "running" ? (
            <Icon name="stop" size={16} />
          ) : (
            <Icon name="play" size={20} />
          )}
        </button>
      </div>

      {inputDialog !== null && (
        <div
          className="pyide__dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setInputDialog(null);
          }}
        >
          <div className="pyide__dialog" role="dialog" aria-modal="true" aria-label="Program input">
            <div className="pyide__dialog-head">
              <span className="pyide__dialog-icon">
                <Icon name="terminal" size={16} />
              </span>
              <div>
                <h2>Program input</h2>
                <p>
                  This program asks for {inputDialog.length === 1 ? "a value" : `${inputDialog.length} values`} before it runs.
                </p>
              </div>
            </div>

            <div className="pyide__dialog-fields">
              {inputDialog.map((value, index) => (
                <label className="pyide__dialog-field" key={index}>
                  <span>Input {index + 1}</span>
                  <input
                    className="pyide__dialog-input"
                    value={value}
                    autoFocus={index === 0}
                    placeholder={`Value ${index + 1}`}
                    onChange={(event) =>
                      setInputDialog((prev) =>
                        prev.map((item, i) => (i === index ? event.target.value : item))
                      )
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        submitInputs();
                      }
                    }}
                  />
                </label>
              ))}
            </div>

            <button
              type="button"
              className="pyide__dialog-add"
              onClick={() => setInputDialog((prev) => [...prev, ""])}
            >
              <Icon name="plus" size={13} />
              Add another input
            </button>

            <div className="pyide__dialog-actions">
              <button type="button" className="pyide__dialog-cancel" onClick={() => setInputDialog(null)}>
                Cancel
              </button>
              <button type="button" className="pyide__dialog-run" onClick={submitInputs}>
                <Icon name="play" size={14} />
                Run
              </button>
            </div>
          </div>
        </div>
      )}

      {historyOpen && (
        <div
          className="pyide__dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setHistoryOpen(false);
          }}
        >
          <div className="pyide__dialog" role="dialog" aria-modal="true" aria-label="File history">
            <div className="pyide__dialog-head">
              <span className="pyide__dialog-icon">
                <Icon name="history" size={16} />
              </span>
              <div>
                <h2>Version history</h2>
                <p>Snapshots are saved whenever you run, save or close {file.name}.</p>
              </div>
            </div>

            <div className="pyide__history-list">
              {snapshots.length === 0 ? (
                <p style={{ margin: "0.5rem 0", color: "var(--muted)", fontSize: "0.82rem" }}>
                  No saved snapshots yet. Run or save your code to record a snapshot.
                </p>
              ) : (
                snapshots.map((snap) => (
                  <button
                    key={snap.id}
                    type="button"
                    className="pyide__history-item"
                    onClick={() => {
                      changeCode(snap.code);
                      setHistoryOpen(false);
                    }}
                  >
                    <span className="pyide__history-meta">
                      <strong>{formatSnapshotTime(snap.savedAt)}</strong>
                      <span>
                        {snap.code.split("\n").length} lines ·{" "}
                        {snap.code.trim().split("\n")[0] || "(empty)"}
                      </span>
                    </span>
                    <span className="pyide__history-restore">Restore</span>
                  </button>
                ))
              )}
            </div>

            <div className="pyide__dialog-actions">
              <button type="button" className="pyide__dialog-cancel" onClick={() => setHistoryOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default function PythonWorkspace({ user, codeSize = "md" }) {
  const storageId = user?.id || "guest";
  const accountSyncEnabled = isAccountUser(user);
  const [tab, setTab] = useState("projects");
  const [sortBy, setSortBy] = useState("modified");
  const [openFileId, setOpenFileId] = useState(null);
  const [tree, setTree] = useState(() => readLocalTree(storageId));
  const [path, setPath] = useState([]);
  const [syncState, setSyncState] = useState(() =>
    accountSyncEnabled ? "syncing" : "guest",
  );
  const treeRef = useRef(tree);
  treeRef.current = tree;

  useEffect(() => {
    let active = true;
    const initial = readLocalTree(storageId);
    setTree(initial);
    setPath([]);
    setOpenFileId(null);

    if (!accountSyncEnabled) {
      setSyncState("guest");
      return () => {
        active = false;
      };
    }

    setSyncState("syncing");
    fetchAccountWorkspace(user)
      .then((result) => {
        if (!active) return;
        setTree(result.tree);
        setSyncState(result.synced ? "synced" : "guest");
      })
      .catch(() => {
        if (active) setSyncState("error");
      });

    return () => {
      active = false;
    };
    // Sync when user account ID changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageId, accountSyncEnabled]);

  useEffect(() => {
    writeLocalTree(storageId, tree);
  }, [storageId, tree]);

  const location = locateFolder(tree, path) ?? { folder: null, items: tree };
  const trail = folderTrail(tree, path);
  const folderName = trail.length ? trail[trail.length - 1].name : "Sandbox";
  const allFiles = useMemo(() => collectFiles(tree), [tree]);
  const archivedFiles = useMemo(
    () => allFiles.filter((entry) => entry.node.archived).map((entry) => entry.node),
    [allFiles],
  );
  const totalFiles = countAllFiles(tree);
  const openFile = useMemo(
    () => allFiles.find((entry) => entry.node.id === openFileId)?.node ?? null,
    [allFiles, openFileId],
  );

  const syncFileToAccount = useCallback(
    async (fileId, nextCode) => {
      const currentTree = treeRef.current;
      const entry = collectFiles(currentTree).find((item) => item.node.id === fileId);
      if (!entry) return;

      const { node, folderNames } = entry;
      const now = Date.now();
      setTree((prev) =>
        updateNodeById(prev, fileId, (item) => ({ ...item, modifiedAt: now })),
      );

      if (!accountSyncEnabled) return;

      const title = encodeRemoteTitle(folderNames, node.name, Boolean(node.archived));
      const saved = await saveFileToAccount(user, {
        remoteId: node.remoteId,
        title,
        code: nextCode,
      });

      if (saved?.id && saved.id !== node.remoteId) {
        setTree((prev) =>
          updateNodeById(prev, fileId, (item) => ({ ...item, remoteId: saved.id })),
        );
      }
      setSyncState("synced");
    },
    [accountSyncEnabled, user],
  );

  const createFolder = (name) => {
    const folder = {
      id: makeId("folder"),
      name,
      type: "folder",
      modifiedAt: Date.now(),
      children: [],
    };
    const nextTree = insertInto(treeRef.current, path, folder);
    setTree(nextTree);
    if (accountSyncEnabled) {
      saveFoldersToAccount(user, collectFolderPaths(nextTree));
    }
  };

  const createProject = async (name) => {
    const file = {
      id: makeId("file"),
      name,
      type: "python",
      archived: false,
      modifiedAt: Date.now(),
    };
    writeLocalCode(storageId, file.id, "");
    const folderNames = trail.map((folder) => folder.name);
    const nextTree = insertInto(treeRef.current, path, file);
    setTree(nextTree);
    setOpenFileId(file.id);

    if (accountSyncEnabled) {
      setSyncState("syncing");
      try {
        const title = encodeRemoteTitle(folderNames, file.name, false);
        const saved = await saveFileToAccount(user, { title, code: "" });
        if (saved?.id) {
          setTree((prev) =>
            updateNodeById(prev, file.id, (item) => ({ ...item, remoteId: saved.id })),
          );
        }
        setSyncState("synced");
      } catch {
        setSyncState("error");
      }
    }
  };

  const handleToggleArchive = async (file) => {
    const nextArchived = !file.archived;
    const folderNames = getFolderNamesForNode(treeRef.current, file.id) || [];
    setTree((prev) =>
      updateNodeById(prev, file.id, (item) => ({
        ...item,
        archived: nextArchived,
        modifiedAt: Date.now(),
      })),
    );

    if (accountSyncEnabled) {
      try {
        const code = readLocalCode(storageId, file.id);
        const title = encodeRemoteTitle(folderNames, file.name, nextArchived);
        const saved = await saveFileToAccount(user, {
          remoteId: file.remoteId,
          title,
          code,
        });
        if (saved?.id && saved.id !== file.remoteId) {
          setTree((prev) =>
            updateNodeById(prev, file.id, (item) => ({ ...item, remoteId: saved.id })),
          );
        }
        setSyncState("synced");
      } catch {
        setSyncState("error");
      }
    }
  };

  const handleDeleteItem = async (target) => {
    const { tree: nextTree, removed } = removeNodeById(treeRef.current, target.id);
    if (!removed) return;

    const filesToDelete =
      removed.type === "folder" ? collectFiles(removed.children || []).map((e) => e.node) : [removed];
    for (const file of filesToDelete) {
      removeLocalCode(storageId, file.id);
    }

    setTree(nextTree);
    if (openFileId && filesToDelete.some((f) => f.id === openFileId)) {
      setOpenFileId(null);
    }

    if (accountSyncEnabled) {
      try {
        const remoteIds = filesToDelete.map((f) => f.remoteId).filter(Boolean);
        await deleteFilesFromAccount(user, remoteIds);
        if (removed.type === "folder") {
          await saveFoldersToAccount(user, collectFolderPaths(nextTree));
        }
        setSyncState("synced");
      } catch {
        setSyncState("error");
      }
    }

    pushToast({
      title: `Shredded ${removed.name}`,
      subtitle: "Removed from your workspace.",
      status: "done",
    });
  };

  const findFolderIdPath = (nodes, targetId, ids = [], names = []) => {
    for (const node of nodes) {
      if (node.type !== "folder") continue;
      const nextIds = [...ids, node.id];
      const nextNames = [...names, node.name];
      if (node.id === targetId) return { ids: nextIds, names: nextNames };
      const nested = findFolderIdPath(node.children || [], targetId, nextIds, nextNames);
      if (nested) return nested;
    }
    return null;
  };

  const handleMoveToFolder = async (sourceId, targetFolderId) => {
    if (!sourceId || !targetFolderId || sourceId === targetFolderId) return;
    const dest = findFolderIdPath(treeRef.current, targetFolderId);
    if (!dest || dest.ids.includes(sourceId)) return;

    const { tree: withoutSource, removed } = removeNodeById(treeRef.current, sourceId);
    if (!removed) return;

    const movedNode = { ...removed, modifiedAt: Date.now() };
    const nextTree = insertInto(withoutSource, dest.ids, movedNode);
    setTree(nextTree);

    if (accountSyncEnabled) {
      try {
        if (movedNode.type === "python") {
          const code = readLocalCode(storageId, movedNode.id);
          const title = encodeRemoteTitle(dest.names, movedNode.name, movedNode.archived);
          const saved = await saveFileToAccount(user, {
            remoteId: movedNode.remoteId,
            title,
            code,
          });
          if (saved?.id && saved.id !== movedNode.remoteId) {
            setTree((prev) =>
              updateNodeById(prev, movedNode.id, (item) => ({ ...item, remoteId: saved.id })),
            );
          }
        } else {
          await saveFoldersToAccount(user, collectFolderPaths(nextTree));
        }
        setSyncState("synced");
      } catch {
        setSyncState("error");
      }
    }

    pushToast({
      title: `Moved ${movedNode.name}`,
      subtitle: `Organised into ${dest.names[dest.names.length - 1]}/`,
      status: "done",
    });
  };

  const handleExportItem = (target) => {
    if (target.type === "python") {
      downloadPythonFile(target.name, readLocalCode(storageId, target.id));
      pushToast({ title: `Exported ${target.name}`, status: "done" });
      return;
    }
    const entries = buildExportEntries(target.children || [], storageId, [target.name]);
    if (!entries.length) return;
    downloadZipArchive(`${target.name}.zip`, entries);
    pushToast({ title: `Exported ${target.name}.zip`, status: "done" });
  };

  const handleExportAll = () => {
    const entries = buildExportEntries(treeRef.current, storageId);
    if (!entries.length) return;
    downloadZipArchive("xenon-python-projects.zip", entries);
    pushToast({ title: "Exported xenon-python-projects.zip", status: "done" });
  };

  if (openFile) {
    return (
      <IdeView
        file={openFile}
        storageId={storageId}
        accountSyncEnabled={accountSyncEnabled}
        codeSize={codeSize}
        onSaveRemote={syncFileToAccount}
        backLabel={folderName}
        onBack={() => setOpenFileId(null)}
      />
    );
  }

  return (
    <ProjectsView
      tab={tab}
      onTab={setTab}
      items={location.items}
      archivedItems={archivedFiles}
      totalFiles={totalFiles}
      trail={trail}
      sortBy={sortBy}
      onToggleSort={() => setSortBy((prev) => (prev === "modified" ? "name" : "modified"))}
      syncState={syncState}
      onHome={() => setPath([])}
      onNavigate={(depth) => setPath((prev) => prev.slice(0, depth))}
      onOpen={(file) => setOpenFileId(file.id)}
      onEnterFolder={(folder) => setPath((prev) => [...prev, folder.id])}
      onNewFolder={createFolder}
      onNewProject={createProject}
      onExportItem={handleExportItem}
      onExportAll={handleExportAll}
      onToggleArchive={handleToggleArchive}
      onDeleteItem={handleDeleteItem}
      onMoveToFolder={handleMoveToFolder}
    />
  );
}
