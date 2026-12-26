const API = "https://api.github.com";

export const MAX_FILES = 500;
export const MAX_FILE_BYTES = 512 * 1024;

export type RepoRef = { owner: string; repo: string; branch: string };
export type RepoFile = { name: string; content: string };

function headers(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
  };
}

async function gh<T>(token: string, path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, { ...init, headers: headers(token) });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub ${res.status} bei ${path}: ${body.slice(0, 200)}`);
  }
  return res.json() as Promise<T>;
}

type TreeEntry = { path: string; type: string; sha: string; size?: number };

/** Text files are editable in FlowWave; anything binary is left in the repo untouched. */
function isProbablyText(buf: Buffer) {
  const sample = buf.subarray(0, 8000);
  if (sample.includes(0)) return false;
  return !sample.toString("utf8").includes("\uFFFD");
}

export type ImportResult = {
  files: RepoFile[];
  folders: string[];
  skipped: { path: string; reason: "zu groß" | "binär" }[];
  truncated: boolean;
};

export async function importRepo(token: string, ref: RepoRef): Promise<ImportResult> {
  const tree = await gh<{ tree: TreeEntry[]; truncated: boolean }>(
    token,
    `/repos/${ref.owner}/${ref.repo}/git/trees/${encodeURIComponent(ref.branch)}?recursive=1`
  );

  const blobs = tree.tree.filter((e) => e.type === "blob" && !e.path.startsWith(".git/"));
  const skipped: ImportResult["skipped"] = [];
  const wanted: TreeEntry[] = [];

  for (const entry of blobs) {
    if (entry.size !== undefined && entry.size > MAX_FILE_BYTES) {
      skipped.push({ path: entry.path, reason: "zu groß" });
      continue;
    }
    wanted.push(entry);
  }

  const capped = wanted.slice(0, MAX_FILES);
  const files: RepoFile[] = [];

  // Sequential on purpose: a burst of blob requests trips GitHub's rate limit.
  for (const entry of capped) {
    const blob = await gh<{ content: string; encoding: string }>(
      token,
      `/repos/${ref.owner}/${ref.repo}/git/blobs/${entry.sha}`
    );
    const buf = Buffer.from(blob.content, blob.encoding === "base64" ? "base64" : "utf8");
    if (!isProbablyText(buf)) {
      skipped.push({ path: entry.path, reason: "binär" });
      continue;
    }
    files.push({ name: entry.path, content: buf.toString("utf8") });
  }

  const folders = [
    ...new Set(
      tree.tree
        .filter((e) => e.type === "tree" && !e.path.startsWith(".git"))
        .map((e) => e.path)
    ),
  ];

  return { files, folders, skipped, truncated: tree.truncated || wanted.length > MAX_FILES };
}

/**
 * Commits the given files onto the branch. The new tree is built on top of the
 * current one, so files the import skipped (binaries, oversized) stay in the
 * repo; this means deletions in FlowWave do not propagate.
 */
export async function pushRepo(
  token: string,
  ref: RepoRef,
  files: RepoFile[],
  message: string
): Promise<{ commit: string; url: string }> {
  const head = await gh<{ object: { sha: string } }>(
    token,
    `/repos/${ref.owner}/${ref.repo}/git/ref/heads/${encodeURIComponent(ref.branch)}`
  );
  const parent = head.object.sha;

  const parentCommit = await gh<{ tree: { sha: string } }>(
    token,
    `/repos/${ref.owner}/${ref.repo}/git/commits/${parent}`
  );

  const tree: { path: string; mode: "100644"; type: "blob"; sha: string }[] = [];
  for (const file of files) {
    const blob = await gh<{ sha: string }>(token, `/repos/${ref.owner}/${ref.repo}/git/blobs`, {
      method: "POST",
      body: JSON.stringify({ content: file.content, encoding: "utf-8" }),
    });
    tree.push({ path: file.name, mode: "100644", type: "blob", sha: blob.sha });
  }

  const newTree = await gh<{ sha: string }>(token, `/repos/${ref.owner}/${ref.repo}/git/trees`, {
    method: "POST",
    body: JSON.stringify({ base_tree: parentCommit.tree.sha, tree }),
  });

  const commit = await gh<{ sha: string; html_url: string }>(
    token,
    `/repos/${ref.owner}/${ref.repo}/git/commits`,
    { method: "POST", body: JSON.stringify({ message, tree: newTree.sha, parents: [parent] }) }
  );

  await gh(token, `/repos/${ref.owner}/${ref.repo}/git/refs/heads/${encodeURIComponent(ref.branch)}`, {
    method: "PATCH",
    body: JSON.stringify({ sha: commit.sha }),
  });

  return { commit: commit.sha, url: commit.html_url };
}
