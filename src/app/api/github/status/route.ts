import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getGitHubToken } from "@/lib/github";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ connected: false });

  // Null here also covers an expired refresh token, i.e. reconnect required.
  const token = await getGitHubToken(session.user.id);
  if (!token) return NextResponse.json({ connected: false });

  const res = await fetch("https://api.github.com/user", {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
  });

  if (!res.ok) return NextResponse.json({ connected: false, stale: true });

  const user = await res.json();
  return NextResponse.json({
    connected: true,
    login: user.login,
    avatarUrl: user.avatar_url,
  });
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sb = createAdminClient();
  await sb.from("user_github_tokens").delete().eq("user_id", session.user.id);
  return NextResponse.json({ ok: true });
}
