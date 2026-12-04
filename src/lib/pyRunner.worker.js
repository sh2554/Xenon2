const PYODIDE_BASE = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";

const WORK_DIR = "/home/pyodide";
const decoder = new TextDecoder();

let control = null;
let data = null;
let queue = null;
let pyodide = null;
let loading = null;

const PATCH = [
  "import builtins, os",
  "from js import xenonInput",
  "",
  'def _xenon_input(prompt=""):',
  '    value = xenonInput(str(prompt))',
  "    if value is None:",
  '        raise EOFError("No more inputs were provided. Add more values before running.")',
  "    return str(value)",
  "",
  "builtins.input = _xenon_input",
  `os.chdir("${WORK_DIR}")`,
].join("\n");

function readFromConsole(prompt) {
  Atomics.store(control, 0, 0);
  self.postMessage({ type: "stdin-request", prompt });
  Atomics.wait(control, 0, 0);
  const length = Math.min(Atomics.load(control, 1), data.length);
  // TextDecoder rejects views backed by a SharedArrayBuffer, so copy first.
  const value = decoder.decode(new Uint8Array(data.subarray(0, length)));
  Atomics.store(control, 0, 0);
  return value;
}

self.xenonInput = (prompt) => {
  let value;
  if (queue) {
    value = queue.length > 0 ? String(queue.shift()) : null;
  } else if (control && data) {
    value = readFromConsole(String(prompt));
  } else {
    value = null;
  }
  self.postMessage({ type: "echo", prompt: String(prompt), value: value ?? "" });
  return value;
};

function ensureDir(FS, dirPath) {
  const parts = String(dirPath || "").split("/").filter(Boolean);
  let cur = "";
  for (const part of parts) {
    cur += `/${part}`;
    try {
      FS.mkdir(cur);
    } catch {
      /* directory already exists */
    }
  }
}

function writeWorkspaceFiles(py, files) {
  const FS = py.FS;
  ensureDir(FS, WORK_DIR);
  const mounted = new Map();

  for (const entry of files || []) {
    if (!entry?.name) continue;
    const content = String(entry.content ?? "");
    const rel = String(entry.path || entry.name).replace(/^\/+/, "");
    const full = `${WORK_DIR}/${rel}`;
    const parent = full.slice(0, full.lastIndexOf("/"));
    ensureDir(FS, parent);
    FS.writeFile(full, content, { encoding: "utf8" });
    mounted.set(rel, content);

    if (rel !== entry.name && !mounted.has(entry.name)) {
      FS.writeFile(`${WORK_DIR}/${entry.name}`, content, { encoding: "utf8" });
      mounted.set(entry.name, content);
    }
  }

  return mounted;
}

function collectChangedFiles(py, beforeMap) {
  const FS = py.FS;
  const changed = [];
  let names = [];
  try {
    names = FS.readdir(WORK_DIR).filter((n) => n !== "." && n !== "..");
  } catch {
    return changed;
  }

  for (const name of names) {
    const full = `${WORK_DIR}/${name}`;
    try {
      const stat = FS.stat(full);
      if (FS.isDir(stat.mode)) continue;
      const content = FS.readFile(full, { encoding: "utf8" });
      if (!beforeMap.has(name) || beforeMap.get(name) !== content) {
        changed.push({ name, content });
      }
    } catch {
      /* skip non-text or unreadable nodes */
    }
  }
  return changed;
}

async function ensureRuntime() {
  if (pyodide) return pyodide;
  if (!loading) {
    loading = import(/* @vite-ignore */ `${PYODIDE_BASE}pyodide.mjs`)
      .then(async (mod) => {
        const py = await mod.loadPyodide({ indexURL: PYODIDE_BASE });
        await py.runPythonAsync(PATCH);
        pyodide = py;
        return py;
      })
      .catch((error) => {
        loading = null;
        throw error;
      });
  }
  return loading;
}

self.onmessage = async (event) => {
  const message = event.data || {};

  if (message.type === "init") {
    if (message.sab) {
      control = new Int32Array(message.sab, 0, 2);
      data = new Uint8Array(message.sab, 8);
    }
    return;
  }

  if (message.type === "run") {
    queue = message.interactive ? null : Array.isArray(message.inputs) ? message.inputs.map(String) : [];
    self.postMessage({ type: "starting" });
    try {
      const py = await ensureRuntime();
      const beforeFiles = writeWorkspaceFiles(py, message.files);
      py.setStdout({ batched: (text) => self.postMessage({ type: "stdout", text }) });
      py.setStderr({ batched: (text) => self.postMessage({ type: "stderr", text }) });
      self.postMessage({ type: "started" });

      const started = performance.now();
      try {
        await py.runPythonAsync(String(message.code));
        const fsChanges = collectChangedFiles(py, beforeFiles);
        if (fsChanges.length) {
          self.postMessage({ type: "fs-sync", files: fsChanges });
        }
        self.postMessage({ type: "done", ok: true, seconds: (performance.now() - started) / 1000 });
      } catch (error) {
        self.postMessage({
          type: "done",
          ok: false,
          seconds: (performance.now() - started) / 1000,
          message: String(error?.message || error),
        });
      }
    } catch (error) {
      self.postMessage({ type: "failed", message: String(error?.message || error) });
    } finally {
      queue = null;
    }
  }
};
