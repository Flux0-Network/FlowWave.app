import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getGitHubToken } from "@/lib/github";
import { importRepo } from "@/lib/github-repo";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ botId: string }> }) {
  const { botId } = await params;
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sb = createAdminClient();
  const { data: project } = await sb
    .from("projects")
    .select("github_owner, github_repo, github_branch")
    .eq("id", botId)
    .eq("user_id", session.user.id)
    .single();

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!project.github_owner || !project.github_repo) {
    return NextResponse.json({ error: "Kein Repository verknüpft" }, { status: 400 });
  }

  const token = await getGitHubToken(session.user.id);
  if (!token) return NextResponse.json({ error: "GitHub nicht verbunden" }, { status: 403 });

  let result;
  try {
    result = await importRepo(token, {
      owner: project.github_owner,
      repo: project.github_repo,
      branch: project.github_branch ?? "main",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Import fehlgeschlagen" },
      { status: 502 }
    );
  }

  const now = new Date().toISOString();

  // Mirror the repo: drop what it no longer contains, then write the new state.
  await sb.from("project_files").delete().eq("project_id", botId);
  await sb.from("project_folders").delete().eq("project_id", botId);

  if (result.files.length > 0) {
    const { error } = await sb.from("project_files").insert(
      result.files.map((f) => ({ project_id: botId, name: f.name, content: f.content, updated_at: now }))
    );
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (result.folders.length > 0) {
    await sb.from("project_folders").insert(
      result.folders.map((path) => ({ project_id: botId, path }))
    );
  }

  return NextResponse.json({
    imported: result.files.length,
    folders: result.folders.length,
    skipped: result.skipped,
    truncated: result.truncated,
  });
}
