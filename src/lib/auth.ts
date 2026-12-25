import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Discord({
      // Discord sendet seit Kurzem den iss-Parameter (RFC 9207) im Callback zurueck.
      // Ohne gesetzten issuer vergleicht Auth.js ihn mit dem Platzhalter
      // "https://authjs.dev" und bricht mit CallbackRouteError ab.
      issuer: "https://discord.com",
      authorization: "https://discord.com/api/oauth2/authorize?scope=identify+email+guilds",
      checks: ["none"],
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      session.user.id = (token.discordId as string) ?? token.sub ?? "";
      if (token.accessToken) {
        (session as unknown as Record<string, unknown>).accessToken = token.accessToken;
      }
      return session;
    },
    async jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token;
        token.discordId = account.providerAccountId;
      }
      return token;
    },
  },
});
