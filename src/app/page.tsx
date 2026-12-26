import Image from "next/image";
import Link from "next/link";
import { ChevronDown, FileCode, FolderOpen } from "lucide-react";
import { LandingAuthButton } from "@/components/layout/landing-auth-button";
import { Showcase } from "@/components/landing/showcase";
import { Builds, Comparison, Faq } from "@/components/landing/sections";
import { cn } from "@/lib/utils";

// ── Header ────────────────────────────────────────────────────────────────────
function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--rule)] bg-[var(--paper)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:px-8">
        <Link href="/" className="shrink-0">
          <Image src="/logo-ink.png" alt="FlowWave" width={640} height={418} className="h-6 w-auto object-contain" priority />
        </Link>
        <nav className="flex flex-1 items-center gap-6">
          <a href="#funktionen" className="text-[13.5px] text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)]">
            Funktionen
          </a>
          <a href="#ablauf" className="hidden text-[13.5px] text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)] sm:block">
            Ablauf
          </a>
          <a href="#faq" className="hidden text-[13.5px] text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)] sm:block">
            Fragen
          </a>
        </nav>
        <LandingAuthButton />
      </div>
    </header>
  );
}

// ── Hero editor panel ─────────────────────────────────────────────────────────
const tree = [
  { name: "my-bot", folder: true, depth: 0 },
  { name: "bot.py", folder: false, depth: 1, active: true },
  { name: "cogs", folder: true, depth: 1 },
  { name: "moderation.py", folder: false, depth: 2 },
  { name: "events.py", folder: false, depth: 2 },
  { name: "requirements.txt", folder: false, depth: 1 },
  { name: ".env", folder: false, depth: 1 },
] as const;

function EditorPanel() {
  return (
    <div className="overflow-hidden rounded-l-2xl border border-[var(--editor-rule)] bg-[var(--editor)] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.35)]">
      <div className="flex items-center gap-2 border-b border-[var(--editor-rule)] px-4 py-2.5">
        <span className="size-2 rounded-full bg-[#3a3f47]" />
        <span className="size-2 rounded-full bg-[#3a3f47]" />
        <span className="size-2 rounded-full bg-[#3a3f47]" />
        <span className="mono ml-2 text-[11px] text-zinc-500">my-bot</span>
      </div>

      <div className="flex">
        <div className="hidden w-44 shrink-0 border-r border-[var(--editor-rule)] py-2 sm:block">
          {tree.map((e) => (
            <div
              key={e.name}
              className={cn(
                "flex items-center gap-1.5 py-[3px] text-[11.5px] select-none",
                "active" in e && e.active ? "bg-white/[0.07] text-zinc-100" : "text-zinc-500"
              )}
              style={{ paddingLeft: `${10 + e.depth * 11}px` }}
            >
              {e.folder ? <ChevronDown className="size-3 shrink-0" /> : <span className="w-3 shrink-0" />}
              {e.folder
                ? <FolderOpen className="size-3.5 shrink-0 text-amber-400/60" />
                : <FileCode className="size-3.5 shrink-0 text-sky-400/60" />}
              <span className="mono truncate leading-none">{e.name}</span>
            </div>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <pre className="code-pun overflow-hidden p-5 text-[11.5px] leading-[1.75] select-none">
            <code>
              <span className="code-kw">import</span>{" "}<span className="code-mod">discord</span>{"\n"}
              <span className="code-kw">from</span>{" "}<span className="code-mod">discord.ext</span>{" "}<span className="code-kw">import</span>{" "}<span className="code-mod">commands</span>{"\n\n"}
              {"bot = commands."}<span className="code-fn">Bot</span>{"(command_prefix="}<span className="code-str">{"'!'"}</span>{")\n\n"}
              <span className="code-dec">{"@bot.command()"}</span>{"\n"}
              <span className="code-kw">{"async def "}</span><span className="code-fn">ping</span>{"(ctx):\n"}
              {"    "}<span className="code-kw">await</span>{" ctx."}<span className="code-fn">send</span>{"("}<span className="code-str">{"'Pong!'"}</span>{")\n\n"}
              {"bot."}<span className="code-fn">run</span>{"(os.environ["}<span className="code-str">{"'DISCORD_TOKEN'"}</span>{"])"}
            </code>
          </pre>
        </div>
      </div>

      {/* The one unprompted motion beat on the page: deploy settles to online. */}
      <div className="relative flex h-9 items-center border-t border-[var(--editor-rule)] px-4">
        <div className="landing-pending absolute flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-amber-400" />
          <span className="mono text-[11px] text-zinc-500">Deploy läuft…</span>
        </div>
        <div className="landing-settle flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-emerald-400" />
          <span className="mono text-[11px] text-zinc-400">Online · 3 Server</span>
        </div>
      </div>
    </div>
  );
}

const flow = [
  ["Repo verbinden", "Wähl dein Repository und den Branch. FlowWave holt die Dateien ins Projekt."],
  ["Im Editor ändern", "Code, Pakete und Secrets liegen nebeneinander. Kein Wechsel zwischen Tools."],
  ["Deployen", "Ein Klick, und der Bot läuft. Die Logs laufen sofort mit."],
] as const;

// ── Page ──────────────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <div className="landing flex min-h-full flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="overflow-hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-14 pb-16 sm:px-8 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:gap-12 lg:pt-24 lg:pb-24">
            <div>
              <h1 className="landing-display">
                Dein Bot läuft.<br />Du schreibst nur Code.
              </h1>
              <p className="landing-lede mt-5">
                Editor, Pakete, Secrets, Datenbank und Logs in einer Oberfläche.
                Keinen Server aufsetzen, nichts pflegen, kein SSH.
              </p>
              <div className="mt-8">
                <LandingAuthButton size="lg" />
                <p className="mt-3.5 text-[13px] text-[var(--ink-soft)]">
                  Kostenlos. Du brauchst nur deinen Discord-Account.
                </p>
              </div>
            </div>

            {/* Bleeds off the right edge: a workspace doesn't end at the fold. */}
            <div className="lg:-mr-[14vw] xl:-mr-[20vw]">
              <EditorPanel />
            </div>
          </div>
        </section>

        {/* Showcase lead-in */}
        <section id="funktionen" className="border-t border-[var(--rule)] bg-[var(--sunk)]">
          <div className="mx-auto max-w-6xl px-5 pt-20 pb-4 sm:px-8 lg:pt-24">
            <h2 className="landing-h2 max-w-[20ch]">Alles liegt im selben Fenster.</h2>
            <p className="landing-lede mt-4">
              Jeder Bot hat seine eigene Seite. Was du sonst über Terminal, Editor und Hoster
              verteilst, sind hier sechs Reiter.
            </p>
          </div>
        </section>

        <div className="bg-[var(--sunk)]">
          <Showcase />
        </div>

        <Builds />
        <Comparison />

        {/* The one real sequence on the page */}
        <section id="ablauf" className="border-t border-[var(--rule)]">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 lg:py-28">
            <h2 className="landing-h2 mb-12 max-w-[20ch]">Von deinem Repo zum laufenden Bot.</h2>
            <div className="grid gap-px overflow-hidden rounded-xl bg-[var(--rule)] sm:grid-cols-3">
              {flow.map(([step, desc]) => (
                <div key={step} className="bg-[var(--paper)] px-6 py-7">
                  <h3 className="text-[15px] font-medium">{step}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-soft)]">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Faq />

        {/* Close */}
        <section className="border-t border-[var(--rule)] bg-[var(--sunk)]">
          <div className="mx-auto max-w-5xl px-5 py-24 text-center sm:px-8 lg:py-32">
            <h2 className="landing-h2 mx-auto max-w-[16ch]">Leg dein erstes Projekt an.</h2>
            <div className="mt-8 flex justify-center">
              <LandingAuthButton size="lg" />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--rule)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-[13px] text-[var(--ink-soft)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Image src="/logo-ink.png" alt="FlowWave" width={640} height={418} className="h-5 w-auto object-contain opacity-40" />
          <p>Teil des Flux0 Network</p>
        </div>
      </footer>
    </div>
  );
}
