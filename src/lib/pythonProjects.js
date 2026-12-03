import { supabase } from "./supabase";

const ARCHIVE_PREFIX = "__archive__/";
const LEGACY_SEED_FILE_IDS = new Set([
  "main",
  "dice",
  "times",
  "quiz",
  "shopping",
  "scratch",
  "homework",
  "revision",
]);
const LEGACY_SEED_FOLDER_IDS = new Set(["year11", "test", "school"]);

export const workspaceKey = (storageId) => `xenon.sandbox.${storageId}`;
export const codeKey = (storageId, fileId) => `xenon.python.${storageId}.${fileId}`;
const historyKey = (storageId, fileId) => `xenon.python.history.${storageId}.${fileId}`;

export function isAccountUser(user) {
  return Boolean(user?.id && user?.app_metadata?.provider !== "guest");
}

export function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function readLocalCode(storageId, fileId) {
  try {
    const saved = window.localStorage.getItem(codeKey(storageId, fileId));
    if (saved !== null) return saved;
  } catch {
    /* storage unavailable */
  }
  return "";
}

export function writeLocalCode(storageId, fileId, code) {
  try {
    window.localStorage.setItem(codeKey(storageId, fileId), code);
  } catch {
    /* storage unavailable */
  }
}

export function removeLocalCode(storageId, fileId) {
  try {
    window.localStorage.removeItem(codeKey(storageId, fileId));
    window.localStorage.removeItem(historyKey(storageId, fileId));
  } catch {
    /* storage unavailable */
  }
}

export function readSnapshots(storageId, fileId) {
  try {
    const raw = window.localStorage.getItem(historyKey(storageId, fileId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSnapshot(storageId, fileId, code) {
  try {
    const existing = readSnapshots(storageId, fileId);
    if (existing[0]?.code === code) return existing;
    const next = [{ id: makeId("snap"), savedAt: Date.now(), code }, ...existing].slice(0, 15);
    window.localStorage.setItem(historyKey(storageId, fileId), JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

function pruneLegacySeedTree(nodes, storageId) {
  let changed = false;
  const result = [];

  for (const node of nodes) {
    if (node.type === "folder") {
      const { nextChildren, changed: childChanged } = pruneLegacySeedTree(node.children || [], storageId);
      if (childChanged) changed = true;
      if (LEGACY_SEED_FOLDER_IDS.has(node.id) && nextChildren.length === 0) {
        changed = true;
        continue;
      }
      result.push({ ...node, children: nextChildren });
      continue;
    }

    let hasSavedCode = false;
    try {
      hasSavedCode = window.localStorage.getItem(codeKey(storageId, node.id)) !== null;
    } catch {
      hasSavedCode = true;
    }

    if (LEGACY_SEED_FILE_IDS.has(node.id) && !hasSavedCode && !node.remoteId) {
      changed = true;
      continue;
    }
    result.push(node);
  }

  return { nextChildren: result, changed };
}

export function readLocalTree(storageId) {
  try {
    const raw = window.localStorage.getItem(workspaceKey(storageId));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const { nextChildren, changed } = pruneLegacySeedTree(parsed, storageId);
        if (changed) writeLocalTree(storageId, nextChildren);
        return nextChildren;
      }
    }
  } catch {
    /* storage unavailable */
  }
  return [];
}

export function writeLocalTree(storageId, tree) {
  try {
    window.localStorage.setItem(workspaceKey(storageId), JSON.stringify(tree));
  } catch {
    /* storage unavailable */
  }
}

export function countAllFiles(nodes) {
  return (nodes || []).reduce(
    (total, node) =>
      total + (node.type === "folder" ? countAllFiles(node.children || []) : 1),
    0,
  );
}

export function locateFolder(tree, path) {
  let nodes = tree;
  let folder = null;
  for (const id of path) {
    folder = nodes.find((node) => node.id === id && node.type === "folder");
    if (!folder) return null;
    nodes = folder.children;
  }
  return { folder, items: nodes };
}

export function folderTrail(tree, path) {
  const trail = [];
  let nodes = tree;
  for (const id of path) {
    const folder = nodes.find((node) => node.id === id && node.type === "folder");
    if (!folder) break;
    trail.push(folder);
    nodes = folder.children;
  }
  return trail;
}

export function insertInto(nodes, path, item) {
  if (path.length === 0) return [...nodes, item];
  const [head, ...rest] = path;
  return nodes.map((node) =>
    node.id === head && node.type === "folder"
      ? { ...node, modifiedAt: Date.now(), children: insertInto(node.children || [], rest, item) }
      : node,
  );
}

export function updateNodeById(nodes, targetId, updater) {
  return nodes.map((node) => {
    if (node.id === targetId) return updater(node);
    if (node.type === "folder") {
      const nextChildren = updateNodeById(node.children || [], targetId, updater);
      if (nextChildren !== node.children) {
        return { ...node, children: nextChildren };
      }
    }
    return node;
  });
}

export function removeNodeById(nodes, targetId) {
  let removed = null;
  const next = [];
  for (const node of nodes) {
    if (node.id === targetId) {
      removed = node;
      continue;
    }
    if (node.type === "folder") {
      const inner = removeNodeById(node.children || [], targetId);
      if (inner.removed) {
        removed = inner.removed;
        next.push({ ...node, modifiedAt: Date.now(), children: inner.tree });
        continue;
      }
    }
    next.push(node);
  }
  return { tree: next, removed };
}

export function getFolderNamesForNode(nodes, targetId, trail = []) {
  for (const node of nodes) {
    if (node.id === targetId) return trail;
    if (node.type === "folder") {
      const found = getFolderNamesForNode(node.children || [], targetId, [...trail, node.name]);
      if (found) return found;
    }
  }
  return null;
}

export function collectFiles(nodes, folderNames = []) {
  const out = [];
  for (const node of nodes || []) {
    if (node.type === "folder") {
      out.push(...collectFiles(node.children || [], [...folderNames, node.name]));
    } else {
      out.push({ node, folderNames });
    }
  }
  return out;
}

export function collectFolderPaths(nodes, folderNames = []) {
  const out = [];
  for (const node of nodes || []) {
    if (node.type === "folder") {
      const nextNames = [...folderNames, node.name];
      out.push(nextNames.join("/"));
      out.push(...collectFolderPaths(node.children || [], nextNames));
    }
  }
  return out;
}

export function encodeRemoteTitle(folderNames, fileName, archived = false) {
  const cleanName = String(fileName || "untitled.py");
  const base = folderNames?.length ? `${folderNames.join("/")}/${cleanName}` : cleanName;
  return archived ? `${ARCHIVE_PREFIX}${base}` : base;
}

export function decodeRemoteTitle(rawTitle) {
  const raw = String(rawTitle || "untitled.py");
  const archived = raw.startsWith(ARCHIVE_PREFIX);
  const trimmed = archived ? raw.slice(ARCHIVE_PREFIX.length) : raw;
  const parts = trimmed.split("/").filter(Boolean);
  const name = parts.pop() || "untitled.py";
  return { folderNames: parts, name, archived };
}

function ensureFolderPath(tree, folderNames, localByPath) {
  let currentList = tree;
  const prefix = [];
  for (const segment of folderNames) {
    prefix.push(segment);
    const key = prefix.join("/");
    let folder = currentList.find((item) => item.type === "folder" && item.name === segment);
    if (!folder) {
      const existing = localByPath.get(key);
      folder = {
        id: existing?.id || makeId("folder"),
        name: segment,
        type: "folder",
        modifiedAt: existing?.modifiedAt || Date.now(),
        children: [],
      };
      currentList.push(folder);
    }
    currentList = folder.children;
  }
  return currentList;
}

function indexLocalNodes(nodes, folderNames = [], filesMap = new Map(), foldersMap = new Map()) {
  for (const node of nodes || []) {
    if (node.type === "folder") {
      const pathStr = [...folderNames, node.name].join("/");
      foldersMap.set(pathStr, node);
      indexLocalNodes(node.children || [], [...folderNames, node.name], filesMap, foldersMap);
    } else {
      const pathStr = [...folderNames, node.name].join("/");
      filesMap.set(node.remoteId || pathStr, { node, folderNames, pathStr });
      filesMap.set(pathStr, { node, folderNames, pathStr });
    }
  }
  return { filesMap, foldersMap };
}

export async function saveFileToAccount(user, { remoteId, title, code }) {
  if (!isAccountUser(user)) return null;
  const payload = {
    owner_id: user.id,
    title,
    code: code ?? "",
    snippet: (code ?? "").slice(0, 120),
    updated_at: new Date().toISOString(),
  };

  if (remoteId) {
    const { data, error } = await supabase
      .from("projects")
      .update(payload)
      .eq("id", remoteId)
      .eq("owner_id", user.id)
      .select("id, updated_at")
      .single();
    if (!error && data) return data;
    if (error && error.code !== "PGRST116") throw error;
  }

  const { data, error } = await supabase
    .from("projects")
    .insert(payload)
    .select("id, updated_at")
    .single();
  if (error) throw error;
  return data;
}

export async function deleteFilesFromAccount(user, remoteIds) {
  if (!isAccountUser(user)) return;
  const ids = (remoteIds || []).filter(Boolean);
  if (!ids.length) return;
  const { error } = await supabase
    .from("projects")
    .delete()
    .in("id", ids)
    .eq("owner_id", user.id);
  if (error) throw error;
}

export async function saveFoldersToAccount(user, folderPaths) {
  if (!isAccountUser(user)) return;
  try {
    await supabase.auth.updateUser({
      data: { python_folders: Array.from(new Set(folderPaths)).sort() },
    });
  } catch {
    /* metadata sync optional if offline */
  }
}

export async function fetchAccountWorkspace(user) {
  const storageId = user?.id || "guest";
  const localTree = readLocalTree(storageId);
  if (!isAccountUser(user)) {
    return { tree: localTree, synced: false };
  }

  const { data: rows, error } = await supabase
    .from("projects")
    .select("id, title, code, updated_at")
    .eq("owner_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) throw error;

  const { filesMap, foldersMap } = indexLocalNodes(localTree);
  const nextTree = [];
  const metaFolders = Array.isArray(user?.user_metadata?.python_folders)
    ? user.user_metadata.python_folders
    : [];

  for (const folderPath of metaFolders) {
    const parts = String(folderPath).split("/").filter(Boolean);
    if (parts.length) ensureFolderPath(nextTree, parts, foldersMap);
  }

  const seenRemoteIds = new Set();
  const seenPaths = new Set();

  for (const row of rows || []) {
    const { folderNames, name, archived } = decodeRemoteTitle(row.title);
    const fullPath = [...folderNames, name].join("/");
    const matchedLocal = filesMap.get(row.id) || filesMap.get(fullPath);
    const fileId = matchedLocal?.node?.id || row.id;
    const remoteMs = row.updated_at ? Date.parse(row.updated_at) : Date.now();
    const modifiedAt = Number.isNaN(remoteMs) ? Date.now() : remoteMs;

    writeLocalCode(storageId, fileId, row.code ?? "");
    seenRemoteIds.add(row.id);
    seenPaths.add(`${archived ? ARCHIVE_PREFIX : ""}${fullPath}`);

    const targetList = ensureFolderPath(nextTree, folderNames, foldersMap);
    targetList.push({
      id: fileId,
      remoteId: row.id,
      name,
      type: "python",
      archived,
      modifiedAt,
    });
  }

  // Push any local-only files that haven't been saved to the account yet
  const localFiles = collectFiles(localTree);
  for (const { node, folderNames } of localFiles) {
    if (node.remoteId && seenRemoteIds.has(node.remoteId)) continue;
    const fullPath = [...folderNames, node.name].join("/");
    const encoded = encodeRemoteTitle(folderNames, node.name, Boolean(node.archived));
    if (seenPaths.has(encoded)) continue;

    const code = readLocalCode(storageId, node.id);
    let uploaded = null;
    try {
      uploaded = await saveFileToAccount(user, { title: encoded, code });
    } catch {
      /* keep locally even if upload fails */
    }
    const targetList = ensureFolderPath(nextTree, folderNames, foldersMap);
    targetList.push({
      ...node,
      remoteId: uploaded?.id || node.remoteId,
    });
    seenPaths.add(encoded);
  }

  writeLocalTree(storageId, nextTree);
  return { tree: nextTree, synced: true };
}

export async function fetchAccountFileCount(user) {
  const localCount = countAllFiles(readLocalTree(user?.id || "guest"));
  if (!isAccountUser(user)) return localCount;
  try {
    const { count, error } = await supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", user.id);
    if (error || typeof count !== "number") return localCount;
    return Math.max(count, 0);
  } catch {
    return localCount;
  }
}

export function buildExportEntries(nodes, storageId, prefix = []) {
  const entries = [];
  for (const node of nodes || []) {
    if (node.type === "folder") {
      entries.push(...buildExportEntries(node.children || [], storageId, [...prefix, node.name]));
    } else {
      const path = [...prefix, node.name].join("/");
      entries.push({
        path,
        content: readLocalCode(storageId, node.id),
        modifiedAt: node.modifiedAt,
      });
    }
  }
  return entries;
}
