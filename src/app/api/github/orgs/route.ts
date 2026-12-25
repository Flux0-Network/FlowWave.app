import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getGitHubToken } from "@/lib/github";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const token = await getGitHubToken(session.user.id);
  if (!token) return NextResponse.json({ error: "GitHub nicht verbunden" }, { status: 403 });

  const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" };
  const [userRes, orgsRes] = await Promise.all([
    fetch("https://api.github.com/user", { headers }),
    fetch("https://api.github.com/user/orgs?per_page=100", { headers }),
  ]);

  if (!userRes.ok) return NextResponse.json({ error: "GitHub nicht verbunden" }, { status: 403 });

  const user = await userRes.json();
  const orgs = orgsRes.ok ? await orgsRes.json() : [];

  return NextResponse.json([
    { login: user.login, avatar_url: user.avatar_url, type: "user" as const },
    ...orgs.map((o: { login: string; avatar_url: string }) => ({
      login: o.login,
      avatar_url: o.avatar_url,
      type: "org" as const,
    })),
  ]);
}
