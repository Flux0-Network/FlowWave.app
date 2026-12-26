"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Eye, EyeOff, FileCode, FolderOpen } from "lucide-react";
import { Github } from "@/components/icons/github";
import { cn } from "@/lib/utils";

// ── Shared panel chrome ───────────────────────────────────────────────────────
function Panel({ tab, children }: { tab: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--editor-rule)] bg-[var(--editor)] shadow-[0_30px_70px_-28px_rgba(0,0,0,0.45)]">
      <div className="flex items-center gap-2.5 border-b border-[var(--editor-rule)] px-4 py-3">
        <span className="size-2 rounded-full bg-emerald-400" />
        <span className="text-[12.5px] font-medium text-zinc-200">MeinBot</span>
        <span className="text-zinc-700">/</span>
        <span className="text-[12.5px] text-zinc-400">{tab}</span>
      </div>
      <div className="h-[21rem] overflow-hidden">{children}</div>
    </div>
  );
}

const row = "flex items-center gap-3 border-b border-[var(--editor-rule)] px-5 py-3 text-[12.5px]";

// ── Mockups ───────────────────────────────────────────────────────────────────
const tree = [
  { name: "my-bot", folder: true, depth: 0 },
  { name: "bot.py", folder: false, depth: 1, active: true },
  { name: "cogs", folder: true, depth: 1 },
  { name: "moderation.py", folder: false, depth: 2 },
  { name: "events.py", folder: false, depth: 2 },
  { name: "requirements.txt", folder: false, depth: 1 },
] as const;

function FilesMock() {
  return (
    <div className="flex h-full">
      <div className="hidden w-48 shrink-0 border-r border-[var(--editor-rule)] py-2 sm:block">
        {tree.map((e) => (
          <div
            key={e.name}
            className={cn(
              "flex items-center gap-1.5 py-1 text-[11.5px] select-none",
              "active" in e && e.active ? "bg-white/[0.07] text-zinc-100" : "text-zinc-500"
            )}
            style={{ paddingLeft: `${12 + e.depth * 12}px` }}
          >
            {e.folder ? <ChevronDown className="size-3 shrink-0" /> : <span className="w-3 shrink-0" />}
            {e.folder
              ? <FolderOpen className="size-3.5 shrink-0 text-amber-400/60" />
              : <FileCode className="size-3.5 shrink-0 text-sky-400/60" />}
            <span className="mono truncate leading-none">{e.name}</span>
          </div>
        ))}
      </div>
      <pre className="code-pun flex-1 overflow-hidden p-5 text-[11.5px] leading-[1.8] select-none">
        <code>
          <span className="code-kw">import</span>{" "}<span className="code-mod">discord</span>{"\n"}
          <span className="code-kw">from</span>{" "}<span className="code-mod">discord.ext</span>{" "}<span className="code-kw">import</span>{" "}<span className="code-mod">commands</span>{"\n\n"}
          {"bot = commands."}<span className="code-fn">Bot</span>{"(command_prefix="}<span className="code-str">{"'!'"}</span>{")\n\n"}
          <span className="code-dec">{"@bot.command()"}</span>{"\n"}
          <span className="code-kw">{"async def "}</span><span className="code-fn">ping</span>{"(ctx):\n"}
          {"    "}<span className="code-kw">await</span>{" ctx."}<span className="code-fn">send</span>{"("}<span className="code-str">{"'Pong!'"}</span>{")\n\n"}
          <span className="code-dec">{"@bot.event"}</span>{"\n"}
          <span className="code-kw">{"async def "}</span><span className="code-fn">on_member_join</span>{"(member):\n"}
          {"    "}<span className="code-kw">await</span>{" member."}<span className="code-fn">send</span>{"("}<span className="code-str">{"'Willkommen!'"}</span>{")"}
        </code>
      </pre>
    </div>
  );
}

function PackagesMock() {
  const pkgs = [
    ["discord.py", "2.4.0", "installiert"],
    ["aiohttp", "3.9.5", "installiert"],
    ["python-dotenv", "1.0.1", "installiert"],
    ["asyncpg", "0.29.0", "wird installiert"],
  ];
  return (
    <div>
      <div className={cn(row, "text-zinc-600")}>
        <span className="flex-1">Paket</span>
        <span className="w-20">Version</span>
        <span className="w-28 text-right">Status</span>
      </div>
      {pkgs.map(([name, ver, status]) => (
        <div key={name} className={row}>
          <span className="mono flex-1 text-zinc-300">{name}</span>
          <span className="mono w-20 text-zinc-500">{ver}</span>
          <span className={cn("w-28 text-right text-[11.5px]", status === "installiert" ? "text-emerald-400/80" : "text-amber-400/80")}>
            {status}
          </span>
        </div>
      ))}
      <div className="px-5 py-4">
        <div className="mono rounded-lg border border-dashed border-[var(--editor-rule)] px-3 py-2.5 text-[11.5px] text-zinc-600">
          Paket suchen und Version wählen …
        </div>
        <p className="mt-3 text-[11.5px] text-zinc-600">Landet automatisch in requirements.txt.</p>
      </div>
    </div>
  );
}

function SecretsMock() {
  const vars = [
    ["DISCORD_TOKEN", "••••••••••••••••••••••••", true],
    ["DATABASE_URL", "••••••••••••••••••••••••", true],
    ["OPENAI_API_KEY", "••••••••••••••••••••••••", true],
    ["LOG_LEVEL", "INFO", false],
  ] as const;
  return (
    <div>
      {vars.map(([key, value, hidden]) => (
        <div key={key} className={row}>
          <span className="mono w-52 shrink-0 text-zinc-300">{key}</span>
          <span className="mono flex-1 truncate text-zinc-600">{value}</span>
          {hidden
            ? <EyeOff className="size-3.5 shrink-0 text-zinc-600" />
            : <Eye className="size-3.5 shrink-0 text-zinc-600" />}
        </div>
      ))}
      <div className="px-5 py-5">
        <p className="text-[12.5px] text-zinc-500">
          Werte liegen pro Projekt und tauchen nirgends im Code auf.
        </p>
        <p className="mono mt-3 text-[11.5px] text-zinc-600">
          os.environ[<span className="code-str">{"'DISCORD_TOKEN'"}</span>]
        </p>
      </div>
    </div>
  );
}

function DatabaseMock() {
  const rows = [
    ["1", "Max Mustermann", "admin", "01.07.2025"],
    ["2", "Anna Schmidt", "member", "03.07.2025"],
    ["3", "Tom Fischer", "member", "10.07.2025"],
  ];
  return (
    <div className="flex h-full">
      <div className="hidden w-40 shrink-0 border-r border-[var(--editor-rule)] py-2 sm:block">
        {["users", "guilds", "commands", "logs"].map((t, i) => (
          <div
            key={t}
            className={cn(
              "mono px-4 py-1.5 text-[11.5px]",
              i === 0 ? "bg-white/[0.07] text-zinc-100" : "text-zinc-500"
            )}
          >
            {t}
          </div>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex gap-4 border-b border-[var(--editor-rule)] px-5 py-2.5 text-[11px] text-zinc-600">
          <span className="w-8">id</span>
          <span className="flex-1">name</span>
          <span className="w-20">role</span>
          <span className="w-24">created</span>
        </div>
        {rows.map((r) => (
          <div key={r[0]} className="mono flex gap-4 border-b border-[var(--editor-rule)] px-5 py-2.5 text-[11.5px] text-zinc-400">
            <span className="w-8 text-zinc-600">{r[0]}</span>
            <span className="flex-1 truncate text-zinc-300">{r[1]}</span>
            <span className="w-20 text-zinc-500">{r[2]}</span>
            <span className="w-24 text-zinc-600">{r[3]}</span>
          </div>
        ))}
        <div className="mono px-5 py-4 text-[11.5px] text-zinc-600">
          <span className="code-kw">select</span> * <span className="code-kw">from</span> users <span className="code-kw">where</span> role = <span className="code-str">{"'admin'"}</span>
        </div>
      </div>
    </div>
  );
}

function LogsMock() {
  const lines = [
    ["12:04:11", "ready", "eingeloggt als MeinBot#4821", "emerald"],
    ["12:04:11", "sync", "14 slash-commands synchronisiert", "zinc"],
    ["12:06:38", "cmd", "!ping von @bezzo in #allgemein", "sky"],
    ["12:09:02", "join", "neues Mitglied: @lia", "zinc"],
    ["12:11:47", "warn", "rate limit, retry in 1.2s", "amber"],
    ["12:11:49", "cmd", "/level von @tim in #level-ups", "sky"],
    ["12:12:03", "cmd", "/rank von @selin in #level-ups", "sky"],
    ["12:14:20", "join", "neues Mitglied: @marek", "zinc"],
    ["12:15:58", "cmd", "!help von @ole in #support", "sky"],
  ] as const;
  const tone: Record<string, string> = {
    emerald: "text-emerald-400", sky: "text-sky-400", amber: "text-amber-400", zinc: "text-zinc-500",
  };
  return (
    <div className="mono p-5 text-[11.5px] leading-[2]">
      {lines.map((l, i) => (
        <p key={i} className="text-zinc-600">
          [{l[0]}] <span className={tone[l[3]]}>{l[1]}</span> — <span className="text-zinc-400">{l[2]}</span>
        </p>
      ))}
      <p className="mt-2 flex items-center gap-2 text-zinc-700">
        <span className="size-1.5 rounded-full bg-emerald-400" />
        läuft
      </p>
    </div>
  );
}

function GithubMock() {
  return (
    <div className="p-5">
      <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/25 bg-emerald-500/[0.07] px-4 py-3">
        <Github className="size-4 text-emerald-400" />
        <span className="mono text-[12px] text-emerald-400">whoisbezofx/vreo</span>
        <span className="mono text-[11px] text-zinc-600">main</span>
      </div>

      <div className="mt-4 space-y-px overflow-hidden rounded-lg border border-[var(--editor-rule)]">
        <div className="flex items-center justify-between gap-4 px-4 py-3.5">
          <div>
            <p className="text-[12.5px] text-zinc-300">Aus dem Repo holen</p>
            <p className="mt-0.5 text-[11.5px] text-zinc-600">Ersetzt die Projektdateien durch den Branch-Stand.</p>
          </div>
          <span className="shrink-0 rounded-md border border-[var(--editor-rule)] px-3 py-1.5 text-[11.5px] text-zinc-300">
            Importieren
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-[var(--editor-rule)] px-4 py-3.5">
          <div>
            <p className="text-[12.5px] text-zinc-300">Ins Repo übertragen</p>
            <p className="mt-0.5 text-[11.5px] text-zinc-600">Commitet, was du im Editor geändert hast.</p>
          </div>
          <span className="shrink-0 rounded-md bg-zinc-100 px-3 py-1.5 text-[11.5px] font-medium text-zinc-900">
            Übertragen
          </span>
        </div>
      </div>

      <div className="mono mt-4 space-y-1.5 text-[11.5px] text-zinc-600">
        <p>vor 2 Min — 3 Dateien übertragen, Commit <span className="text-zinc-400">a3f9b21</span></p>
        <p>gestern — 42 Dateien aus <span className="text-zinc-400">main</span> importiert</p>
      </div>
    </div>
  );
}

// ── Steps ─────────────────────────────────────────────────────────────────────
const STEPS = [
  { tab: "Dateien", title: "Schreib den Code im Browser.", body: "Mehrere Dateien, Syntax-Highlighting, Ordner anlegen und umbenennen. Kein lokales Setup, kein SSH.", mock: <FilesMock /> },
  { tab: "Pakete", title: "Pakete mit fester Version.", body: "Such das Paket, wähl die Version. FlowWave schreibt die requirements.txt und installiert beim nächsten Deploy.", mock: <PackagesMock /> },
  { tab: "Secrets", title: "Token bleiben aus dem Code raus.", body: "Bot-Token und API-Keys liegen pro Projekt und sind verborgen, bis du sie brauchst.", mock: <SecretsMock /> },
  { tab: "Datenbank", title: "Eigene Tabellen, ohne Extra-Hoster.", body: "Tabellen anlegen, Zeilen durchsuchen und filtern — oder direkt per SQL abfragen.", mock: <DatabaseMock /> },
  { tab: "Logs", title: "Sieh zu, während er läuft.", body: "Jede Ausgabe live mitlesen. Stop, Restart und Deploy liegen gleich daneben.", mock: <LogsMock /> },
  { tab: "GitHub", title: "Dein Repo bleibt die Quelle.", body: "Dateien aus dem Branch importieren und Änderungen aus dem Editor als Commit zurückschreiben.", mock: <GithubMock /> },
];

// Steps are stacked in one grid cell and cross-faded, so the switch reads as a
// transition rather than a cut. The outgoing step clears before the incoming one
// arrives — overlapping them at equal speed double-exposes the headline.
const STEP_BASE =
  "[grid-area:1/1] transition-[opacity,transform] " +
  "motion-reduce:transition-none motion-reduce:transform-none motion-reduce:delay-0";
const STEP_IN = "opacity-100 translate-y-0 scale-100 duration-500 delay-200 ease-out";
const STEP_OUT =
  "pointer-events-none opacity-0 translate-y-6 scale-[0.985] duration-200 ease-in";

// ── Showcase ──────────────────────────────────────────────────────────────────
export function Showcase() {
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let raf = 0;
    const read = () => {
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      if (total <= 0) return;
      const p = Math.min(Math.max(-r.top / total, 0), 0.99999);
      setActive(Math.floor(p * STEPS.length));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const goTo = useCallback((i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const y = el.offsetTop + (total * (i + 0.5)) / STEPS.length;
    window.scrollTo({ top: y, behavior: "smooth" });
  }, []);

  return (
    <>
      {/* Pinned showcase — pointer/large screens */}
      <section ref={trackRef} className="relative hidden lg:block" style={{ height: `${STEPS.length * 72}vh` }}>
        <div className="sticky top-16 flex h-[calc(100vh-4rem)] items-center">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-center gap-14 px-8">
            <div>
              <nav className="mb-10 flex flex-col items-start gap-0.5" aria-label="Funktionen">
                {STEPS.map((s, i) => (
                  <button
                    key={s.tab}
                    onClick={() => goTo(i)}
                    aria-current={i === active}
                    className={cn(
                      "rounded py-1 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]",
                      i === active ? "font-medium text-[var(--ink)]" : "text-[var(--ink-soft)]/60 hover:text-[var(--ink-soft)]"
                    )}
                  >
                    {s.tab}
                  </button>
                ))}
              </nav>
              {/* Every step shares one grid cell, so the block sizes to the
                  tallest and each can cross-fade in place instead of jumping. */}
              <div className="grid">
                {STEPS.map((s, i) => (
                  <div
                    key={s.tab}
                    data-sc-copy={i}
                    aria-hidden={i !== active}
                    className={cn(STEP_BASE, i === active ? STEP_IN : STEP_OUT)}
                  >
                    <h3 className="landing-h2 max-w-[16ch]">{s.title}</h3>
                    <p className="landing-lede mt-4">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid">
              {STEPS.map((s, i) => (
                <div
                  key={s.tab}
                  data-sc-panel={i}
                  aria-hidden={i !== active}
                  className={cn(STEP_BASE, i === active ? STEP_IN : STEP_OUT)}
                >
                  <Panel tab={s.tab}>{s.mock}</Panel>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stacked — small screens, no scroll hijacking */}
      <div className="lg:hidden">
        {STEPS.map((s) => (
          <section key={s.tab} className="mx-auto max-w-2xl px-5 py-14 sm:px-8">
            <h3 className="landing-h2">{s.title}</h3>
            <p className="landing-lede mt-3 mb-7">{s.body}</p>
            <Panel tab={s.tab}>{s.mock}</Panel>
          </section>
        ))}
      </div>
    </>
  );
}
