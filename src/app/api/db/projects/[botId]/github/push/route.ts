import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getGitHubToken } from "@/lib/github";
import { pushRepo } from "@/lib/github-repo";

export async function POST(req: NextRequest, { params }: { params: Promise<{ botId: string }> }) {
  const { botId } = await params;
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sb = createAdminClient();
  const { data: project } = await sb
    .from("projects")
    .select("name, github_owner, github_repo, github_branch")
    .eq("id", botId)
    .eq("user_id", session.user.id)
    .single();

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!project.github_owner || !project.github_repo) {
    return NextResponse.json({ error: "Kein Repository verknüpft" }, { status: 400 });
  }

  const token = await getGitHubToken(session.user.id);
  if (!token) return NextResponse.json({ error: "GitHub nicht verbunden" }, { status: 403 });

  const { data: files } = await sb
    .from("project_files")
    .select("name, content")
    .eq("project_id", botId)
    .order("name");

  if (!files || files.length === 0) {
    return NextResponse.json({ error: "Keine Dateien zum Übertragen" }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const message =
    typeof body.message === "string" && body.message.trim()
      ? body.message.trim()
      : `Update aus FlowWave (${project.name})`;

  try {
    const result = await pushRepo(
      token,
      {
        owner: project.github_owner,
        repo: project.github_repo,
        branch: project.github_branch ?? "main",
      },
      files,
      message
    );
    return NextResponse.json({ ok: true, pushed: files.length, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Übertragen fehlgeschlagen" },
      { status: 502 }
    );
  }
}
