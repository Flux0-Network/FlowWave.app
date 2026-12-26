"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Eye, EyeOff, FileCode, FolderOpen } from "lucide-react";
import { Github } from "@/components/icons/github";
import { cn } from "@/lib/utils";

// ── Shared panel chrome ───────────────────────────────────────────────────────
function Panel({ tab, children }: { tab: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--editor-rule)] bg-[var(--editor)] shadow-[0_30px_70px_-28px_rgba(0,0,0,0.45)]">
      <div className="flex items-center gap-2.5 border-b border-[var(--editor-rule)] px-5 py-3.5">
        <span className="size-2 rounded-full bg-emerald-400" />
        <span className="text-[13px] font-medium text-zinc-200">MeinBot</span>
        <span className="text-zinc-700">/</span>
        <span className="text-[13px] text-zinc-400">{tab}</span>
      </div>
      {/* Tall enough to read, but never taller than the pinned viewport allows. */}
      <div className="h-[22rem] overflow-hidden lg:h-[clamp(20rem,calc(100vh_-_19rem),34rem)]">
        {children}
      </div>
    </div>
  );
}

const row = "flex items-center gap-3 border-b border-[var(--editor-rule)] px-5 py-3 text-[13px]";
const hit = "cursor-pointer transition-colors hover:bg-white/[0.04]";

// ── Dateien — the tree switches the open file ─────────────────────────────────
const FILES: Record<string, React.ReactNode> = {
  "bot.py": (
    <>
      <span className="code-kw">import</span>{" "}<span className="code-mod">discord</span>{"\n"}
      <span className="code-kw">from</span>{" "}<span className="code-mod">discord.ext</span>{" "}<span className="code-kw">import</span>{" "}<span className="code-mod">commands</span>{"\n"}
      <span className="code-kw">import</span>{" "}<span className="code-mod">os</span>{"\n\n"}
      {"intents = discord.Intents."}<span className="code-fn">default</span>{"()\n"}
      {"intents.message_content = "}<span className="code-kw">True</span>{"\n\n"}
      {"bot = commands."}<span className="code-fn">Bot</span>{"(command_prefix="}<span className="code-str">{"'!'"}</span>{", intents=intents)\n\n"}
      <span className="code-dec">{"@bot.event"}</span>{"\n"}
      <span className="code-kw">{"async def "}</span><span className="code-fn">on_ready</span>{"():\n"}
      {"    "}<span className="code-kw">print</span>{"(f"}<span className="code-str">{"'Eingeloggt als {bot.user}'"}</span>{")\n\n"}
      {"bot."}<span className="code-fn">load_extension</span>{"("}<span className="code-str">{"'cogs.moderation'"}</span>{")\n"}
      {"bot."}<span className="code-fn">run</span>{"(os.environ["}<span className="code-str">{"'DISCORD_TOKEN'"}</span>{"])"}
    </>
  ),
  "moderation.py": (
    <>
      <span className="code-kw">import</span>{" "}<span className="code-mod">discord</span>{"\n"}
      <span className="code-kw">from</span>{" "}<span className="code-mod">discord.ext</span>{" "}<span className="code-kw">import</span>{" "}<span className="code-mod">commands</span>{"\n\n"}
      <span className="code-kw">class</span>{" "}<span className="code-cls">Moderation</span>{"(commands.Cog):\n"}
      {"    "}<span className="code-kw">def</span>{" "}<span className="code-fn">__init__</span>{"(self, bot):\n"}
      {"        self.bot = bot\n\n"}
      {"    "}<span className="code-dec">{"@commands.command()"}</span>{"\n"}
      {"    "}<span className="code-dec">{"@commands.has_permissions(kick_members=True)"}</span>{"\n"}
      {"    "}<span className="code-kw">async def</span>{" "}<span className="code-fn">kick</span>{"(self, ctx, member: discord.Member, *, grund="}<span className="code-kw">None</span>{"):\n"}
      {"        "}<span className="code-kw">await</span>{" member."}<span className="code-fn">kick</span>{"(reason=grund)\n"}
      {"        "}<span className="code-kw">await</span>{" ctx."}<span className="code-fn">send</span>{"(f"}<span className="code-str">{"'{member} wurde gekickt.'"}</span>{")\n\n"}
      <span className="code-kw">async def</span>{" "}<span className="code-fn">setup</span>{"(bot):\n"}
      {"    "}<span className="code-kw">await</span>{" bot."}<span className="code-fn">add_cog</span>{"("}<span className="code-cls">Moderation</span>{"(bot))"}
    </>
  ),
  "events.py": (
    <>
      <span className="code-kw">import</span>{" "}<span className="code-mod">discord</span>{"\n"}
      <span className="code-kw">from</span>{" "}<span className="code-mod">discord.ext</span>{" "}<span className="code-kw">import</span>{" "}<span className="code-mod">commands</span>{"\n\n"}
      <span className="code-kw">class</span>{" "}<span className="code-cls">Events</span>{"(commands.Cog):\n"}
      {"    "}<span className="code-kw">def</span>{" "}<span className="code-fn">__init__</span>{"(self, bot):\n"}
      {"        self.bot = bot\n\n"}
      {"    "}<span className="code-dec">{"@commands.Cog.listener()"}</span>{"\n"}
      {"    "}<span className="code-kw">async def</span>{" "}<span className="code-fn">on_member_join</span>{"(self, member):\n"}
      {"        kanal = member.guild."}<span className="code-fn">system_channel</span>{"\n"}
      {"        "}<span className="code-kw">if</span>{" kanal "}<span className="code-kw">is not</span>{" "}<span className="code-kw">None</span>{":\n"}
      {"            "}<span className="code-kw">await</span>{" kanal."}<span className="code-fn">send</span>{"(f"}<span className="code-str">{"'Willkommen, {member.mention}!'"}</span>{")"}
    </>
  ),
  "requirements.txt": (
    <span className="text-zinc-400">
      {"discord.py==2.4.0\naiohttp==3.9.5\npython-dotenv==1.0.1\nasyncpg==0.29.0"}
    </span>
  ),
};

const tree = [
  { name: "my-bot", folder: true, depth: 0 },
  { name: "bot.py", folder: false, depth: 1 },
  { name: "cogs", folder: true, depth: 1 },
  { name: "moderation.py", folder: false, depth: 2 },
  { name: "events.py", folder: false, depth: 2 },
  { name: "requirements.txt", folder: false, depth: 1 },
] as const;

function FilesMock() {
  const [open, setOpen] = useState("bot.py");
  return (
    <div className="flex h-full">
      <div className="hidden w-52 shrink-0 overflow-y-auto border-r border-[var(--editor-rule)] py-2 sm:block">
        {tree.map((e) =>
          e.folder ? (
            <div
              key={e.name}
              className="flex items-center gap-1.5 py-1.5 text-[12.5px] text-zinc-500 select-none"
              style={{ paddingLeft: `${12 + e.depth * 12}px` }}
            >
              <ChevronDown className="size-3.5 shrink-0" />
              <FolderOpen className="size-4 shrink-0 text-amber-400/60" />
              <span className="mono truncate leading-none">{e.name}</span>
            </div>
          ) : (
            <button
              key={e.name}
              onClick={() => setOpen(e.name)}
              aria-current={open === e.name}
              className={cn(
                "flex w-full items-center gap-1.5 py-1.5 text-left text-[12.5px]",
                hit,
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-400",
                open === e.name ? "bg-white/[0.08] text-zinc-100" : "text-zinc-500"
              )}
              style={{ paddingLeft: `${12 + e.depth * 12}px` }}
            >
              <span className="w-3.5 shrink-0" />
              <FileCode className="size-4 shrink-0 text-sky-400/60" />
              <span className="mono truncate leading-none">{e.name}</span>
            </button>
          )
        )}
      </div>
      <pre className="code-pun flex-1 overflow-auto p-5 text-[12.5px] leading-[1.85]">
        <code>{FILES[open]}</code>
      </pre>
    </div>
  );
}

// ── Pakete ────────────────────────────────────────────────────────────────────
function PackagesMock() {
  const pkgs = [
    ["discord.py", "2.4.0", "installiert"],
    ["aiohttp", "3.9.5", "installiert"],
    ["python-dotenv", "1.0.1", "installiert"],
    ["asyncpg", "0.29.0", "wird installiert"],
    ["pillow", "10.3.0", "installiert"],
    ["humanize", "4.9.0", "installiert"],
  ];
  return (
    <div className="h-full overflow-y-auto">
      <div className={cn(row, "text-zinc-600")}>
        <span className="flex-1">Paket</span>
        <span className="w-24">Version</span>
        <span className="w-32 text-right">Status</span>
      </div>
      {pkgs.map(([name, ver, status]) => (
        <div key={name} className={row}>
          <span className="mono flex-1 text-zinc-300">{name}</span>
          <span className="mono w-24 text-zinc-500">{ver}</span>
          <span className={cn("w-32 text-right text-[12px]", status === "installiert" ? "text-emerald-400/80" : "text-amber-400/80")}>
            {status}
          </span>
        </div>
      ))}
      <div className="px-5 py-5">
        <div className="mono rounded-lg border border-dashed border-[var(--editor-rule)] px-4 py-3 text-[12.5px] text-zinc-600">
          Paket suchen und Version wählen …
        </div>
        <p className="mt-3 text-[12px] text-zinc-600">Landet automatisch in der requirements.txt.</p>
      </div>
    </div>
  );
}

// ── Secrets — the eye reveals the value ───────────────────────────────────────
const SECRETS = [
  ["DISCORD_TOKEN", "MTIzNDU2Nzg5.beispiel.kein-echter-token", true],
  ["DATABASE_URL", "postgresql://bot:geheim@db.flowwave.app:5432/meinbot", true],
  ["OPENAI_API_KEY", "sk-beispiel-0000-kein-echter-key", true],
  ["LOG_LEVEL", "INFO", false],
] as const;

function SecretsMock() {
  const [shown, setShown] = useState<string[]>([]);
  const toggle = (k: string) =>
    setShown((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]));

  return (
    <div className="h-full overflow-y-auto">
      {SECRETS.map(([key, value, secret]) => {
        const visible = !secret || shown.includes(key);
        return (
          <button
            key={key}
            onClick={() => secret && toggle(key)}
            disabled={!secret}
            aria-pressed={secret ? visible : undefined}
            aria-label={secret ? `${key} ${visible ? "verbergen" : "aufdecken"}` : key}
            className={cn(
              row,
              "w-full text-left",
              secret && hit,
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-400"
            )}
          >
            <span className="mono w-56 shrink-0 text-zinc-300">{key}</span>
            <span className="mono flex-1 truncate text-zinc-500">
              {visible ? value : "••••••••••••••••••••••••"}
            </span>
            {secret &&
              (visible
                ? <Eye className="size-4 shrink-0 text-zinc-400" />
                : <EyeOff className="size-4 shrink-0 text-zinc-600" />)}
          </button>
        );
      })}
      <div className="px-5 py-5">
        <p className="text-[13px] text-zinc-500">
          Werte liegen pro Projekt und tauchen nirgends im Code auf.
        </p>
        <p className="mono mt-3 text-[12.5px] text-zinc-600">
          os.environ[<span className="code-str">{"'DISCORD_TOKEN'"}</span>]
        </p>
      </div>
    </div>
  );
}

// ── Datenbank — the sidebar switches the table ────────────────────────────────
const TABLES: Record<string, { cols: string[]; rows: string[][] }> = {
  users: {
    cols: ["id", "name", "role", "created"],
    rows: [
      ["1", "Max Mustermann", "admin", "01.07.2025"],
      ["2", "Anna Schmidt", "member", "03.07.2025"],
      ["3", "Tom Fischer", "member", "10.07.2025"],
      ["4", "Lia Wagner", "member", "14.07.2025"],
    ],
  },
  guilds: {
    cols: ["id", "name", "prefix", "members"],
    rows: [
      ["1", "Pixel Café", "!", "584"],
      ["2", "Devtalk", "?", "1203"],
      ["3", "Nachtschicht", "!", "97"],
    ],
  },
  commands: {
    cols: ["id", "befehl", "aufrufe", "zuletzt"],
    rows: [
      ["1", "ping", "1842", "12:06"],
      ["2", "level", "913", "12:11"],
      ["3", "kick", "27", "gestern"],
      ["4", "help", "466", "12:15"],
    ],
  },
  logs: {
    cols: ["id", "typ", "nachricht", "zeit"],
    rows: [
      ["1", "join", "@lia ist beigetreten", "12:09"],
      ["2", "warn", "rate limit", "12:11"],
      ["3", "cmd", "!help von @ole", "12:15"],
    ],
  },
};

function DatabaseMock() {
  const [table, setTable] = useState("users");
  const t = TABLES[table];
  return (
    <div className="flex h-full">
      <div className="hidden w-44 shrink-0 border-r border-[var(--editor-rule)] py-2 sm:block">
        {Object.keys(TABLES).map((name) => (
          <button
            key={name}
            onClick={() => setTable(name)}
            aria-current={table === name}
            className={cn(
              "mono block w-full px-5 py-2 text-left text-[12.5px]",
              hit,
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-400",
              table === name ? "bg-white/[0.08] text-zinc-100" : "text-zinc-500"
            )}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="min-w-0 flex-1 overflow-y-auto">
        <div className="flex gap-4 border-b border-[var(--editor-rule)] px-5 py-3 text-[12px] text-zinc-600">
          {t.cols.map((c, i) => (
            <span key={c} className={cn("mono", i === 0 ? "w-8" : i === 1 ? "flex-1" : "w-24")}>{c}</span>
          ))}
        </div>
        {t.rows.map((r) => (
          <div key={r[0]} className="mono flex gap-4 border-b border-[var(--editor-rule)] px-5 py-3 text-[12.5px] text-zinc-400">
            {r.map((cell, i) => (
              <span
                key={i}
                className={cn(
                  "truncate",
                  i === 0 ? "w-8 text-zinc-600" : i === 1 ? "flex-1 text-zinc-300" : "w-24 text-zinc-500"
                )}
              >
                {cell}
              </span>
            ))}
          </div>
        ))}
        <div className="mono px-5 py-4 text-[12.5px] text-zinc-600">
          <span className="code-kw">select</span> * <span className="code-kw">from</span> {table}
        </div>
      </div>
    </div>
  );
}

// ── Logs — long enough to scroll ──────────────────────────────────────────────
const LOG_LINES = [
  ["12:04:11", "ready", "eingeloggt als MeinBot#4821", "emerald"],
  ["12:04:11", "sync", "14 slash-commands synchronisiert", "zinc"],
  ["12:04:12", "cog", "cogs.moderation geladen", "zinc"],
  ["12:06:38", "cmd", "!ping von @bezzo in #allgemein", "sky"],
  ["12:07:02", "cmd", "/level von @anna in #level-ups", "sky"],
  ["12:09:02", "join", "neues Mitglied: @lia", "zinc"],
  ["12:09:03", "role", "@lia hat Neuling bekommen", "zinc"],
  ["12:11:47", "warn", "rate limit, retry in 1.2s", "amber"],
  ["12:11:49", "cmd", "/rank von @selin in #level-ups", "sky"],
  ["12:12:30", "cmd", "!kick von @bezzo — @spam entfernt", "sky"],
  ["12:14:20", "join", "neues Mitglied: @marek", "zinc"],
  ["12:15:58", "cmd", "!help von @ole in #support", "sky"],
  ["12:17:04", "db", "42 Zeilen in users", "zinc"],
  ["12:19:11", "cmd", "/stats von @tim in #allgemein", "sky"],
  ["12:21:45", "join", "neues Mitglied: @nora", "zinc"],
  ["12:22:08", "cmd", "!ping von @marek in #allgemein", "sky"],
  ["12:24:33", "warn", "discord gateway resume", "amber"],
  ["12:24:35", "ready", "verbindung wiederhergestellt", "emerald"],
  ["12:26:19", "cmd", "/level von @nora in #level-ups", "sky"],
  ["12:28:50", "db", "3 Zeilen in commands aktualisiert", "zinc"],
  ["12:31:02", "cmd", "!help von @lia in #support", "sky"],
  ["12:33:27", "leave", "@spam hat den Server verlassen", "zinc"],
  ["12:35:14", "cmd", "/rank von @tim in #level-ups", "sky"],
  ["12:36:40", "cog", "cogs.events neu geladen", "zinc"],
] as const;

const tone: Record<string, string> = {
  emerald: "text-emerald-400", sky: "text-sky-400", amber: "text-amber-400", zinc: "text-zinc-500",
};

function LogsMock() {
  return (
    <div className="mono h-full overflow-y-auto p-5 text-[12.5px] leading-[2]">
      {LOG_LINES.map((l, i) => (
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

// ── GitHub ────────────────────────────────────────────────────────────────────
function GithubMock() {
  return (
    <div className="h-full overflow-y-auto p-5">
      <div className="flex items-center gap-3 rounded-lg border border-emerald-500/25 bg-emerald-500/[0.07] px-4 py-3.5">
        <Github className="size-4 text-emerald-400" />
        <span className="mono text-[13px] text-emerald-400">whoisbezofx/vreo</span>
        <span className="mono text-[12px] text-zinc-600">main</span>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-[var(--editor-rule)]">
        <div className="flex items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-[13px] text-zinc-300">Aus dem Repo holen</p>
            <p className="mt-0.5 text-[12px] text-zinc-600">Ersetzt die Projektdateien durch den Branch-Stand.</p>
          </div>
          <span className="shrink-0 rounded-md border border-[var(--editor-rule)] px-3.5 py-2 text-[12px] text-zinc-300">
            Importieren
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-[var(--editor-rule)] px-4 py-4">
          <div>
            <p className="text-[13px] text-zinc-300">Ins Repo übertragen</p>
            <p className="mt-0.5 text-[12px] text-zinc-600">Commitet, was du im Editor geändert hast.</p>
          </div>
          <span className="shrink-0 rounded-md bg-zinc-100 px-3.5 py-2 text-[12px] font-medium text-zinc-900">
            Übertragen
          </span>
        </div>
      </div>

      <div className="mono mt-4 space-y-2 text-[12px] text-zinc-600">
        <p>vor 2 Min — 3 Dateien übertragen, Commit <span className="text-zinc-400">a3f9b21</span></p>
        <p>gestern — 42 Dateien aus <span className="text-zinc-400">main</span> importiert</p>
        <p>vor 3 Tagen — Repository verknüpft</p>
      </div>
    </div>
  );
}

// ── Steps ─────────────────────────────────────────────────────────────────────
const STEPS = [
  { tab: "Dateien", title: "Schreib den Code im Browser.", body: "Mehrere Dateien, Syntax-Highlighting, Ordner anlegen und umbenennen. Klick dich links durch den Baum.", mock: <FilesMock /> },
  { tab: "Pakete", title: "Pakete mit fester Version.", body: "Such das Paket, wähl die Version. FlowWave schreibt die requirements.txt und installiert beim nächsten Deploy.", mock: <PackagesMock /> },
  { tab: "Secrets", title: "Token bleiben aus dem Code raus.", body: "Bot-Token und API-Keys liegen pro Projekt und sind verborgen. Klick eine Zeile an, um den Wert aufzudecken.", mock: <SecretsMock /> },
  { tab: "Datenbank", title: "Eigene Tabellen, ohne Extra-Hoster.", body: "Tabellen anlegen, Zeilen durchsuchen und filtern — oder direkt per SQL abfragen. Wechsel links die Tabelle.", mock: <DatabaseMock /> },
  { tab: "Logs", title: "Sieh zu, während er läuft.", body: "Jede Ausgabe live mitlesen, scrollbar wie im Dashboard. Stop, Restart und Deploy liegen gleich daneben.", mock: <LogsMock /> },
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
          <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,0.66fr)_minmax(0,1.34fr)] items-center gap-10 px-8">
            <div>
              <nav className="mb-9 flex flex-col items-start gap-0.5" aria-label="Funktionen">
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
                    inert={i !== active}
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
                  inert={i !== active}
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
