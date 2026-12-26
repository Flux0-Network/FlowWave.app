"use client";

import { useSession, signIn } from "next-auth/react";
import Link from "next/link";
import { cn } from "@/lib/utils";

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 127.14 96.36" className={cn("shrink-0 fill-current", className)}>
      <path d="M107.7 8.07A105.15 105.15 0 0 0 81.47 0a72.06 72.06 0 0 0-3.36 6.83 97.68 97.68 0 0 0-29.11 0A72.37 72.37 0 0 0 45.64 0a105.89 105.89 0 0 0-26.25 8.09C2.79 32.65-1.71 56.6.54 80.21a105.73 105.73 0 0 0 32.17 16.15 77.7 77.7 0 0 0 6.89-11.11 68.42 68.42 0 0 1-10.85-5.18c.91-.66 1.8-1.34 2.66-2a75.57 75.57 0 0 0 64.32 0c.87.71 1.76 1.39 2.66 2a68.68 68.68 0 0 1-10.87 5.19 77 77 0 0 0 6.89 11.1 105.25 105.25 0 0 0 32.19-16.14c2.64-27.38-4.51-51.11-18.9-72.15ZM42.45 65.69C36.18 65.69 31 60 31 53s5-12.74 11.43-12.74S54 46 53.89 53s-5.12 12.69-11.44 12.69Zm42.24 0C78.41 65.69 73.25 60 73.25 53s5-12.74 11.44-12.74S96.23 46 96.12 53s-5.12 12.69-11.43 12.69Z" />
    </svg>
  );
}

type Size = "sm" | "lg";

const shape =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]";

const sizing: Record<Size, string> = {
  sm: "h-9 px-4 text-[13px]",
  lg: "h-12 px-6 text-[15px]",
};

const iconSize: Record<Size, string> = { sm: "size-[15px]", lg: "size-[18px]" };

export function LandingAuthButton({ size = "sm" }: { size?: Size }) {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <div className={cn("w-40 animate-pulse rounded-full bg-[var(--sunk)]", size === "lg" ? "h-12" : "h-9")} />;
  }

  if (session) {
    return (
      <Link
        href="/projects"
        className={cn(shape, sizing[size], "bg-[var(--ink)] text-white hover:bg-[#1d1d20]")}
      >
        Zum Dashboard
      </Link>
    );
  }

  return (
    <button
      onClick={() => signIn("discord", { callbackUrl: "/projects" })}
      className={cn(shape, sizing[size], "bg-[var(--blurple)] text-white hover:bg-[#4752c4] active:bg-[#3c45a5]")}
    >
      <DiscordIcon className={iconSize[size]} />
      Mit Discord anmelden
    </button>
  );
}
