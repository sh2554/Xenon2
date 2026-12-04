const KEYWORDS = [
  { label: "def", insertText: "def name():\n    ", kind: "kw", detail: "function" },
  { label: "for", insertText: "for item in items:\n    ", kind: "kw", detail: "loop" },
  { label: "while", insertText: "while condition:\n    ", kind: "kw", detail: "loop" },
  { label: "if", insertText: "if condition:\n    ", kind: "kw", detail: "branch" },
  { label: "elif", insertText: "elif condition:\n    ", kind: "kw", detail: "branch" },
  { label: "else", insertText: "else:\n    ", kind: "kw", detail: "branch" },
  { label: "with", insertText: 'with open("data.txt", "r") as file:\n    ', kind: "kw", detail: "context" },
  { label: "return", insertText: "return ", kind: "kw", detail: "keyword" },
  { label: "import", insertText: "import ", kind: "kw", detail: "module" },
  { label: "from", insertText: "from ", kind: "kw", detail: "module" },
  { label: "True", insertText: "True", kind: "kw", detail: "bool" },
  { label: "False", insertText: "False", kind: "kw", detail: "bool" },
  { label: "None", insertText: "None", kind: "kw", detail: "null" },
  { label: "break", insertText: "break", kind: "kw", detail: "keyword" },
  { label: "continue", insertText: "continue", kind: "kw", detail: "keyword" },
  { label: "try", insertText: "try:\n    \nexcept Exception as err:\n    ", kind: "kw", detail: "error" },
];

const BUILTINS = [
  { label: "print()", insertText: "print()", cursorOffset: -1, kind: "fn", detail: "output to console" },
  { label: "input()", insertText: 'input("")', cursorOffset: -2, kind: "fn", detail: "read user input" },
  { label: "open()", insertText: 'open("quotes.txt", "r")', cursorOffset: -1, kind: "fn", detail: "open workspace file" },
  { label: "len()", insertText: "len()", cursorOffset: -1, kind: "fn", detail: "length" },
  { label: "range()", insertText: "range()", cursorOffset: -1, kind: "fn", detail: "number sequence" },
  { label: "str()", insertText: "str()", cursorOffset: -1, kind: "fn", detail: "convert to text" },
  { label: "int()", insertText: "int()", cursorOffset: -1, kind: "fn", detail: "convert to integer" },
  { label: "float()", insertText: "float()", cursorOffset: -1, kind: "fn", detail: "convert to decimal" },
  { label: "list()", insertText: "list()", cursorOffset: -1, kind: "fn", detail: "list constructor" },
  { label: "sorted()", insertText: "sorted()", cursorOffset: -1, kind: "fn", detail: "return sorted copy" },
  { label: "enumerate()", insertText: "enumerate()", cursorOffset: -1, kind: "fn", detail: "index + item" },
  { label: "sum()", insertText: "sum()", cursorOffset: -1, kind: "fn", detail: "total" },
  { label: "min()", insertText: "min()", cursorOffset: -1, kind: "fn", detail: "smallest item" },
  { label: "max()", insertText: "max()", cursorOffset: -1, kind: "fn", detail: "largest item" },
];

const DOT_METHODS = [
  { label: "strip()", insertText: "strip()", kind: "method", detail: "remove whitespace/newlines" },
  { label: "split()", insertText: "split()", kind: "method", detail: "split string to list" },
  { label: "readlines()", insertText: "readlines()", kind: "method", detail: "read all lines" },
  { label: "readline()", insertText: "readline()", kind: "method", detail: "read next line" },
  { label: "read()", insertText: "read()", kind: "method", detail: "read entire file" },
  { label: "write()", insertText: "write()", cursorOffset: -1, kind: "method", detail: "write text to file" },
  { label: "close()", insertText: "close()", kind: "method", detail: "close file handle" },
  { label: "append()", insertText: "append()", cursorOffset: -1, kind: "method", detail: "add item to list" },
  { label: "lower()", insertText: "lower()", kind: "method", detail: "lowercase string" },
  { label: "upper()", insertText: "upper()", kind: "method", detail: "uppercase string" },
  { label: "replace()", insertText: 'replace("", "")', cursorOffset: -6, kind: "method", detail: "replace substring" },
  { label: "join()", insertText: "join()", cursorOffset: -1, kind: "method", detail: "join sequence" },
  { label: "count()", insertText: "count()", cursorOffset: -1, kind: "method", detail: "count matches" },
  { label: "sort()", insertText: "sort()", kind: "method", detail: "sort list in place" },
];

const MODULE_METHODS = {
  random: [
    { label: "randint()", insertText: "randint(1, 10)", kind: "method", detail: "random integer" },
    { label: "choice()", insertText: "choice()", cursorOffset: -1, kind: "method", detail: "pick random item" },
    { label: "shuffle()", insertText: "shuffle()", cursorOffset: -1, kind: "method", detail: "shuffle list" },
    { label: "random()", insertText: "random()", kind: "method", detail: "float 0.0..1.0" },
  ],
  math: [
    { label: "sqrt()", insertText: "sqrt()", cursorOffset: -1, kind: "method", detail: "square root" },
    { label: "floor()", insertText: "floor()", cursorOffset: -1, kind: "method", detail: "round down" },
    { label: "ceil()", insertText: "ceil()", cursorOffset: -1, kind: "method", detail: "round up" },
    { label: "pi", insertText: "pi", kind: "var", detail: "3.14159…" },
  ],
};

function collectDeclaredSymbols(code) {
  const vars = new Set();
  const fns = new Set();
  const listVars = [];
  const fileVars = [];

  for (const line of String(code || "").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const defMatch = /^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)/.exec(trimmed);
    if (defMatch) {
      fns.add(defMatch[1]);
      for (const param of defMatch[2].split(",")) {
        const clean = param.trim().split("=")[0].trim();
        if (/^[A-Za-z_]\w*$/.test(clean)) vars.add(clean);
      }
      continue;
    }

    const forMatch = /^for\s+([A-Za-z_]\w*)\s+in\b/.exec(trimmed);
    if (forMatch) vars.add(forMatch[1]);

    const withMatch = /^with\s+open\([^)]*\)\s+as\s+([A-Za-z_]\w*)/.exec(trimmed);
    if (withMatch) {
      vars.add(withMatch[1]);
      fileVars.push(withMatch[1]);
    }

    const assignMatch = /^([A-Za-z_]\w*)\s*=\s*(.+)$/.exec(trimmed);
    if (assignMatch) {
      const [, name, rhs] = assignMatch;
      vars.add(name);
      if (/\bopen\s*\(/.test(rhs)) fileVars.push(name);
      if (rhs.startsWith("[") || /\.readlines\s*\(|\.split\s*\(/.test(rhs)) listVars.push(name);
    }
  }

  return { vars: [...vars], fns: [...fns], listVars, fileVars };
}

/**
 * Computes Copilot-style inline ghost text and Tab-selectable suggestions
 * at the given cursor offset in Python source code.
 */
export function getPythonSuggestions(code, cursorPos, workspaceFiles = []) {
  const before = code.slice(0, cursorPos);
  const after = code.slice(cursorPos);
  const lineStart = before.lastIndexOf("\n") + 1;
  const nextNewline = after.indexOf("\n");
  const lineAfter = nextNewline === -1 ? after : after.slice(0, nextNewline);
  const lineBefore = before.slice(lineStart);
  const lineIndex = before.split("\n").length - 1;
  const trimmedBefore = lineBefore.trimStart();
  const canShowGhost = !/\S/.test(lineAfter);

  const symbols = collectDeclaredSymbols(code);
  const dataFiles = workspaceFiles.filter((f) => f && f.name);
  const primaryDataFile =
    dataFiles.find((f) => !/\.py$/i.test(f.name))?.name ||
    dataFiles[0]?.name ||
    "quotes.txt";

  // 1. Inside open("... filename completion
  const openStrMatch = /\bopen\s*\(\s*(["'])([^"']*)$/.exec(lineBefore);
  if (openStrMatch) {
    const quote = openStrMatch[1];
    const typed = openStrMatch[2];
    const matchingFiles = dataFiles
      .filter((f) => f.name.toLowerCase().startsWith(typed.toLowerCase()))
      .sort((a, b) => Number(/\.py$/i.test(a.name)) - Number(/\.py$/i.test(b.name)));

    const items = (matchingFiles.length ? matchingFiles : [{ name: primaryDataFile }]).map((f) => ({
      label: f.name,
      insertText: `${f.name}${quote}, "r")`,
      kind: "file",
      detail: "workspace file",
    }));

    const first = items[0];
    const ghost =
      canShowGhost && first && first.insertText.toLowerCase().startsWith(typed.toLowerCase())
        ? first.insertText.slice(typed.length)
        : "";

    return {
      lineIndex,
      col: lineBefore.length,
      replaceStart: cursorPos - typed.length,
      ghost,
      items,
    };
  }

  // 2. Dot completion: obj.method
  const dotMatch = /([A-Za-z_]\w*)\.([A-Za-z_]*)$/.exec(lineBefore);
  if (dotMatch) {
    const [, obj, memberPrefix] = dotMatch;
    const pool = MODULE_METHODS[obj] || DOT_METHODS;
    const items = pool.filter((item) =>
      item.label.toLowerCase().startsWith(memberPrefix.toLowerCase()),
    );
    const first = items[0];
    const ghost =
      canShowGhost && first && first.insertText.toLowerCase().startsWith(memberPrefix.toLowerCase())
        ? first.insertText.slice(memberPrefix.length)
        : "";
    return {
      lineIndex,
      col: lineBefore.length,
      replaceStart: cursorPos - memberPrefix.length,
      ghost,
      items,
    };
  }

  // 3. Phrase/statement-level inline prediction
  if (canShowGhost) {
    if (/^(file|f)\s*=\s*open\($/.test(trimmedBefore)) {
      const ghost = `"${primaryDataFile}", "r")`;
      return {
        lineIndex,
        col: lineBefore.length,
        replaceStart: cursorPos,
        ghost,
        items: [{ label: `open("${primaryDataFile}", "r")`, insertText: ghost, kind: "snippet", detail: "inline completion" }],
      };
    }

    if (/^with\s+open\($/.test(trimmedBefore)) {
      const ghost = `"${primaryDataFile}", "r") as file:`;
      return {
        lineIndex,
        col: lineBefore.length,
        replaceStart: cursorPos,
        ghost,
        items: [{ label: ghost, insertText: ghost, kind: "snippet", detail: "read file safely" }],
      };
    }

    if (/^with\s+$/.test(trimmedBefore)) {
      const ghost = `open("${primaryDataFile}", "r") as file:`;
      return {
        lineIndex,
        col: lineBefore.length,
        replaceStart: cursorPos,
        ghost,
        items: [{ label: `with ${ghost}`, insertText: ghost, kind: "snippet", detail: "inline completion" }],
      };
    }

    if (/^for\s+$/.test(trimmedBefore) && symbols.listVars.length > 0) {
      const targetList = symbols.listVars[symbols.listVars.length - 1];
      const itemVar = targetList === "lines" ? "line" : targetList === "items" ? "item" : "item";
      const ghost = `${itemVar} in ${targetList}:`;
      return {
        lineIndex,
        col: lineBefore.length,
        replaceStart: cursorPos,
        ghost,
        items: [{ label: `for ${ghost}`, insertText: ghost, kind: "snippet", detail: `loop over ${targetList}` }],
      };
    }

    if (/^if\s+__na$/.test(trimmedBefore)) {
      const ghost = 'me__ == "__main__":';
      return {
        lineIndex,
        col: lineBefore.length,
        replaceStart: cursorPos,
        ghost,
        items: [{ label: 'if __name__ == "__main__":', insertText: ghost, kind: "snippet", detail: "entry guard" }],
      };
    }

    // Suggest contextual next-line snippet on blank indented/unindented line
    if (trimmedBefore === "") {
      const prevLines = before.slice(0, lineStart).split("\n").map((l) => l.trim()).filter(Boolean);
      const prevLine = prevLines[prevLines.length - 1] || "";
      if (/\b=\s*open\([^)]*"r"/.test(prevLine) && !symbols.listVars.includes("lines")) {
        const handleVar = /^([A-Za-z_]\w*)\s*=/.exec(prevLine)?.[1] || "file";
        const ghost = `lines = ${handleVar}.readlines()`;
        return {
          lineIndex,
          col: lineBefore.length,
          replaceStart: cursorPos,
          ghost,
          items: [{ label: ghost, insertText: ghost, kind: "snippet", detail: "read lines from file" }],
        };
      }
      if (/\.readlines\s*\(\)$/.test(prevLine) && symbols.fileVars.length > 0) {
        const handleVar = symbols.fileVars[symbols.fileVars.length - 1];
        const ghost = `${handleVar}.close()`;
        return {
          lineIndex,
          col: lineBefore.length,
          replaceStart: cursorPos,
          ghost,
          items: [{ label: ghost, insertText: ghost, kind: "snippet", detail: "close open file" }],
        };
      }
      if (/^for\s+([A-Za-z_]\w*)\s+in\s+lines\s*:$/.test(prevLine) && lineBefore.length >= 4) {
        const loopVar = /^for\s+([A-Za-z_]\w*)/.exec(prevLine)?.[1] || "line";
        const ghost = `clean_line = ${loopVar}.strip()`;
        return {
          lineIndex,
          col: lineBefore.length,
          replaceStart: cursorPos,
          ghost,
          items: [{ label: ghost, insertText: ghost, kind: "snippet", detail: "strip newline" }],
        };
      }
    }
  }

  // 4. Identifier prefix match (variables, functions, builtins, keywords)
  const wordMatch = /([A-Za-z_]\w*)$/.exec(lineBefore);
  if (!wordMatch) {
    return { lineIndex, col: lineBefore.length, replaceStart: cursorPos, ghost: "", items: [] };
  }

  const prefix = wordMatch[1];
  const lower = prefix.toLowerCase();

  const varItems = symbols.vars
    .filter((v) => v !== prefix && v.toLowerCase().startsWith(lower))
    .map((v) => ({ label: v, insertText: v, kind: "var", detail: "variable" }));
  const fnItems = symbols.fns
    .filter((fn) => fn !== prefix && fn.toLowerCase().startsWith(lower))
    .map((fn) => ({ label: `${fn}()`, insertText: `${fn}()`, cursorOffset: -1, kind: "fn", detail: "function" }));
  const builtinItems = BUILTINS.filter((b) => b.label.toLowerCase().startsWith(lower));
  const kwItems = KEYWORDS.filter((k) => k.label.toLowerCase().startsWith(lower));

  const seen = new Set();
  const items = [...varItems, ...fnItems, ...builtinItems, ...kwItems]
    .filter((item) => {
      if (seen.has(item.label)) return false;
      seen.add(item.label);
      return true;
    })
    .slice(0, 7);

  const top = items[0];
  let ghost = "";
  if (canShowGhost && top && prefix.length >= 1) {
    const rawInsert = top.insertText.split("\n")[0];
    if (rawInsert.toLowerCase().startsWith(lower) && rawInsert.length > prefix.length) {
      ghost = rawInsert.slice(prefix.length);
    }
  }

  return {
    lineIndex,
    col: lineBefore.length,
    replaceStart: cursorPos - prefix.length,
    ghost,
    items,
  };
}
