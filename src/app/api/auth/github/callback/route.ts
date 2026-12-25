import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { tokenRowFrom, type GitHubTokens } from "@/lib/github";

const CLIENT_ID = process.env.GITHUB_CLIENT_ID ?? "";
const CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET ?? "";

function returnTarget(state: string | null): string {
  if (!state) return "/projects";
  try {
    const parsed = JSON.parse(Buffer.from(state, "base64url").toString());
    // Only allow in-app paths so state can't redirect elsewhere.
    return typeof parsed.returnTo === "string" && parsed.returnTo.startsWith("/")
      ? parsed.returnTo
      : "/projects";
  } catch {
    return "/projects";
  }
}

export async function GET(req: NextRequest) {
  const session = await auth();
  const returnTo = returnTarget(req.nextUrl.searchParams.get("state"));

  if (!session?.user?.id) return NextResponse.redirect(new URL("/projects", req.url));

  const code = req.nextUrl.searchParams.get("code");
  if (!code) return NextResponse.redirect(new URL(`${returnTo}?github=error`, req.url));

  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, code }),
  });
  const tokenData: GitHubTokens = await tokenRes.json();

  if (!tokenData.access_token) {
    return NextResponse.redirect(new URL(`${returnTo}?github=error`, req.url));
  }

  const sb = createAdminClient();
  await sb
    .from("user_github_tokens")
    .upsert(tokenRowFrom(session.user.id, tokenData), { onConflict: "user_id" });

  return NextResponse.redirect(new URL(`${returnTo}?github=connected`, req.url));
}
