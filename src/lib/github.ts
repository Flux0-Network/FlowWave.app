import { createAdminClient } from "@/lib/supabase/admin";

const CLIENT_ID = process.env.GITHUB_CLIENT_ID ?? "";
const CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET ?? "";

// Refresh slightly early so a token can't expire mid-request.
const EXPIRY_BUFFER_MS = 60_000;

type TokenRow = {
  access_token: string;
  refresh_token: string | null;
  expires_at: string | null;
  refresh_token_expires_at: string | null;
};

export type GitHubTokens = {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  refresh_token_expires_in?: number;
  scope?: string;
};

/** Maps a GitHub token response onto the columns of user_github_tokens. */
export function tokenRowFrom(userId: string, t: GitHubTokens) {
  const now = Date.now();
  return {
    user_id: userId,
    access_token: t.access_token,
    refresh_token: t.refresh_token ?? null,
    expires_at: t.expires_in ? new Date(now + t.expires_in * 1000).toISOString() : null,
    refresh_token_expires_at: t.refresh_token_expires_in
      ? new Date(now + t.refresh_token_expires_in * 1000).toISOString()
      : null,
    scope: t.scope ?? "",
    updated_at: new Date().toISOString(),
  };
}

async function refresh(userId: string, refreshToken: string): Promise<string | null> {
  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  const data: GitHubTokens & { error?: string } = await res.json();
  if (!res.ok || !data.access_token) return null;

  const sb = createAdminClient();
  await sb.from("user_github_tokens").upsert(tokenRowFrom(userId, data), { onConflict: "user_id" });
  return data.access_token;
}

/**
 * Returns a usable GitHub access token, refreshing it when the OAuth app is
 * configured to expire tokens. Null means the user has to reconnect.
 */
export async function getGitHubToken(userId: string): Promise<string | null> {
  const sb = createAdminClient();
  const { data } = await sb
    .from("user_github_tokens")
    .select("access_token, refresh_token, expires_at, refresh_token_expires_at")
    .eq("user_id", userId)
    .single<TokenRow>();

  if (!data?.access_token) return null;

  // No expiry recorded: the OAuth app issues non-expiring tokens.
  if (!data.expires_at) return data.access_token;

  if (Date.parse(data.expires_at) - EXPIRY_BUFFER_MS > Date.now()) return data.access_token;

  if (!data.refresh_token) return null;
  if (data.refresh_token_expires_at && Date.parse(data.refresh_token_expires_at) <= Date.now()) return null;

  return refresh(userId, data.refresh_token);
}
