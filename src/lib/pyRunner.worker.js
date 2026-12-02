const PYODIDE_BASE = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";

const decoder = new TextDecoder();

let control = null;
let data = null;
let queue = null;
let pyodide = null;
let loading = null;

const PATCH = [
  "import builtins",
  "from js import xenonInput",
  "",
  'def _xenon_input(prompt=""):',
  '    value = xenonInput(str(prompt))',
  "    if value is None:",
  '        raise EOFError("No more inputs were provided. Add more values before running.")',
  "    return str(value)",
  "",
  "builtins.input = _xenon_input",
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
      py.setStdout({ batched: (text) => self.postMessage({ type: "stdout", text }) });
      py.setStderr({ batched: (text) => self.postMessage({ type: "stderr", text }) });
      self.postMessage({ type: "started" });

      const started = performance.now();
      try {
        await py.runPythonAsync(String(message.code));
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
