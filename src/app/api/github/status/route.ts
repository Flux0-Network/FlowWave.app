import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ connected: false });

  const sb = createAdminClient();
  const { data } = await sb
    .from("user_github_tokens")
    .select("access_token, scope, updated_at")
    .eq("user_id", session.user.id)
    .single();

  if (!data) return NextResponse.json({ connected: false });

  const res = await fetch("https://api.github.com/user", {
    headers: { Authorization: `Bearer ${data.access_token}`, Accept: "application/vnd.github+json" },
  });

  // A revoked or expired token still has a row, so treat it as disconnected.
  if (!res.ok) return NextResponse.json({ connected: false, stale: true });

  const user = await res.json();
  return NextResponse.json({
    connected: true,
    login: user.login,
    avatarUrl: user.avatar_url,
    scope: data.scope ?? "",
    connectedAt: data.updated_at ?? null,
  });
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sb = createAdminClient();
  await sb.from("user_github_tokens").delete().eq("user_id", session.user.id);
  return NextResponse.json({ ok: true });
}
