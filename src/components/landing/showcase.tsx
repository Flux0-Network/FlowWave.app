"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity, ChevronRight, Code2, Database, Download, Eye, EyeOff, FileCode,
  FolderOpen, FolderPlus, HardDrive, KeyRound, Package, Plus, Settings,
  Terminal, Upload,
} from "lucide-react";
import { Github } from "@/components/icons/github";
import { cn } from "@/lib/utils";

// The mockups mirror the real dashboard: same chrome, same tabs, same tokens
// (bg-card, border-border, the 11/12px type scale), so what the landing page
// shows is what you get after signing in.
const DASH_TABS = [
  { key: "Übersicht", icon: Activity },
  { key: "Dateien", icon: HardDrive },
  { key: "Pakete", icon: Package },
  { key: "Environment", icon: KeyRound },
  { key: "Datenbank", icon: Database },
  { key: "Logs", icon: Terminal },
  { key: "GitHub", icon: Github },
  { key: "Einstellungen", icon: Settings },
];

function Panel({ tab, children }: { tab: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background shadow-[0_30px_70px_-28px_rgba(0,0,0,0.45)]">
      {/* Breadcrumb row — mirrors the project header */}
      <div className="flex items-center justify-between gap-4 border-b border-border/70 bg-card/30 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="hidden text-[11px] text-muted-foreground sm:inline">Projekte</span>
          <ChevronRight className="hidden size-3.5 shrink-0 text-border sm:block" />
          <span className="size-2 shrink-0 rounded-full bg-emerald-400" />
          <span className="truncate text-sm font-semibold text-foreground">MeinBot</span>
          <span className="shrink-0 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
            läuft
          </span>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[11px] font-medium text-background">
          <Code2 className="size-3" />
          <span className="hidden sm:inline">Code Editor</span>
        </span>
      </div>

      {/* Tab bar — the real one, with the step's tab active */}
      <div className="flex items-center gap-0.5 overflow-hidden border-b border-border/70 bg-card/30 px-3">
        {DASH_TABS.map(({ key, icon: Icon }) => (
          <span
            key={key}
            className={cn(
              "flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-2.5 text-[11.5px] font-medium whitespace-nowrap",
              key === tab
                ? "border-foreground text-foreground"
                : "border-transparent text-muted-foreground"
            )}
          >
            <Icon className="size-3.5" />
            {key}
          </span>
        ))}
      </div>

      {/* Tall enough to read, but never taller than the pinned viewport allows. */}
      <div className="h-[19rem] overflow-hidden lg:h-[clamp(17rem,calc(100vh_-_21rem),28rem)]">
        {children}
      </div>
    </div>
  );
}

const pane = "h-full overflow-y-auto px-5 py-5";
const head = "text-sm font-semibold text-foreground";
const sub = "mt-0.5 text-[11px] text-muted-foreground";
const btn =
  "flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-[11px] text-foreground";
const btnSolid =
  "flex items-center gap-1.5 rounded-md bg-foreground px-2.5 py-1.5 text-[11px] font-medium text-background";
const hit = "cursor-pointer transition-colors hover:bg-accent";

// ── Dateien ───────────────────────────────────────────────────────────────────
type Entry = { folder?: boolean; name: string; meta: string };
const FS: Record<string, Entry[]> = {
  "": [
    { folder: true, name: "cogs", meta: "4 Dateien" },
    { folder: true, name: "data", meta: "2 Dateien" },
    { name: "bot.py", meta: "612 B" },
    { name: "config.py", meta: "340 B" },
    { name: "requirements.txt", meta: "84 B" },
    { name: "README.md", meta: "1,1 KB" },
    { name: ".gitignore", meta: "42 B" },
    { name: "utils.py", meta: "906 B" },
  ],
  cogs: [
    { name: "moderation.py", meta: "1,4 KB" },
    { name: "events.py", meta: "538 B" },
    { name: "levels.py", meta: "2,1 KB" },
    { name: "tickets.py", meta: "1,8 KB" },
  ],
  data: [
    { name: "config.json", meta: "212 B" },
    { name: "messages.json", meta: "1,6 KB" },
  ],
};

function FilesMock() {
  const [path, setPath] = useState("");
  const entries = FS[path];
  return (
    <div className={pane}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className={head}>Projektdateien</h3>
          <p className={sub}>9,2 KB · 12 Dateien · Änderungen wirken sich im Editor aus</p>
        </div>
        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          <span className={btn}><FolderPlus className="size-3" />Ordner</span>
          <span className={btn}><Plus className="size-3" />Datei</span>
        </div>
      </div>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-blue-400" style={{ width: "14%" }} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1 text-[11px]">
        <button
          onClick={() => setPath("")}
          className={cn(!path ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}
        >
          Dateien
        </button>
        {path && (
          <span className="flex items-center gap-1">
            <ChevronRight className="size-3 text-muted-foreground/50" />
            <span className="font-medium text-foreground">{path}</span>
          </span>
        )}
      </div>

      <div className="mt-3 overflow-hidden rounded-lg border border-border">
        {entries.map((e, i) => (
          <button
            key={e.name}
            onClick={() => e.folder && setPath(e.name)}
            disabled={!e.folder}
            className={cn(
              "flex w-full items-center gap-2.5 px-3 py-2.5 text-left",
              i > 0 && "border-t border-border/60",
              e.folder && hit
            )}
          >
            {e.folder
              ? <FolderOpen className="size-4 shrink-0 text-yellow-400" />
              : <FileCode className="size-4 shrink-0 text-blue-400" />}
            <span className="flex-1 truncate text-[12px] text-foreground">{e.name}</span>
            <span className="shrink-0 text-[11px] text-muted-foreground">{e.meta}</span>
            {e.folder && <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Pakete ────────────────────────────────────────────────────────────────────
const PKGS = [
  ["discord.py", "2.4.0", true],
  ["aiohttp", "3.9.5", true],
  ["python-dotenv", "1.0.1", true],
  ["asyncpg", "0.29.0", false],
  ["pillow", "10.3.0", true],
  ["humanize", "4.9.0", true],
  ["pytz", "2024.1", true],
  ["aiosqlite", "0.20.0", true],
] as const;

function PackagesMock() {
  return (
    <div className={pane}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className={head}>Pakete</h3>
          <p className={sub}>8 Pakete · landet in requirements.txt</p>
        </div>
        <span className={cn(btnSolid, "hidden shrink-0 sm:flex")}>
          <Plus className="size-3" />Paket
        </span>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-lg border border-dashed border-border px-3 py-2.5">
        <Package className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="text-[12px] text-muted-foreground">Paket suchen und Version wählen …</span>
      </div>

      <div className="mt-3 overflow-hidden rounded-lg border border-border">
        {PKGS.map(([name, ver, done], i) => (
          <div
            key={name}
            className={cn("flex items-center gap-3 px-3 py-2.5", i > 0 && "border-t border-border/60")}
          >
            <span className="flex-1 truncate font-mono text-[12px] text-foreground">{name}</span>
            <span className="font-mono text-[11px] text-muted-foreground">{ver}</span>
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
                done ? "bg-emerald-400/10 text-emerald-400" : "bg-yellow-400/10 text-yellow-400"
              )}
            >
              {done ? "installiert" : "installiert …"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Environment ───────────────────────────────────────────────────────────────
const VARS = [
  ["DISCORD_TOKEN", "MTIzNDU2Nzg5.beispiel.kein-echter-token", true],
  ["DATABASE_URL", "postgresql://bot:geheim@db:5432/meinbot", true],
  ["OPENAI_API_KEY", "sk-beispiel-0000-kein-echter-key", true],
  ["WEBHOOK_URL", "https://discord.com/api/webhooks/beispiel", true],
  ["GUILD_ID", "843221009887445012", false],
  ["TIMEZONE", "Europe/Berlin", false],
  ["BOT_PREFIX", "!", false],
  ["LOG_LEVEL", "INFO", false],
] as const;

function EnvMock() {
  const [shown, setShown] = useState<string[]>([]);
  return (
    <div className={pane}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className={head}>Environment</h3>
          <p className={sub}>Liegt pro Projekt und taucht nicht im Code auf</p>
        </div>
        <span className={cn(btnSolid, "hidden shrink-0 sm:flex")}>
          <Plus className="size-3" />Variable
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-border">
        {VARS.map(([key, value, secret], i) => {
          const visible = !secret || shown.includes(key);
          return (
            <button
              key={key}
              onClick={() =>
                secret && setShown((s) => (s.includes(key) ? s.filter((x) => x !== key) : [...s, key]))
              }
              disabled={!secret}
              aria-pressed={secret ? visible : undefined}
              aria-label={secret ? `${key} ${visible ? "verbergen" : "aufdecken"}` : key}
              className={cn(
                "flex w-full items-center gap-3 px-3 py-2.5 text-left",
                i > 0 && "border-t border-border/60",
                secret && hit
              )}
            >
              <span className="w-44 shrink-0 truncate font-mono text-[12px] text-foreground">{key}</span>
              <span className="flex-1 truncate font-mono text-[11px] text-muted-foreground">
                {visible ? value : "••••••••••••••••"}
              </span>
              {secret &&
                (visible
                  ? <Eye className="size-3.5 shrink-0 text-foreground" />
                  : <EyeOff className="size-3.5 shrink-0 text-muted-foreground" />)}
            </button>
          );
        })}
      </div>

      <p className="mt-3 font-mono text-[11px] text-muted-foreground">
        os.environ[&quot;DISCORD_TOKEN&quot;]
      </p>
    </div>
  );
}

// ── Datenbank ─────────────────────────────────────────────────────────────────
const TABLES: Record<string, { cols: string[]; rows: string[][] }> = {
  users: {
    cols: ["id", "name", "rolle", "seit"],
    rows: [
      ["1", "Max Mustermann", "admin", "01.07.2025"],
      ["2", "Anna Schmidt", "member", "03.07.2025"],
      ["3", "Tom Fischer", "member", "10.07.2025"],
      ["4", "Lia Wagner", "member", "14.07.2025"],
      ["5", "Ole Berger", "member", "19.07.2025"],
      ["6", "Nora Klein", "mod", "22.07.2025"],
      ["7", "Marek Novak", "member", "28.07.2025"],
    ],
  },
  guilds: {
    cols: ["id", "name", "prefix", "member"],
    rows: [
      ["1", "Pixel Café", "!", "584"],
      ["2", "Devtalk", "?", "1203"],
      ["3", "Nachtschicht", "!", "97"],
    ],
  },
  levels: {
    cols: ["id", "user", "xp", "level"],
    rows: [
      ["1", "@bezzo", "14820", "23"],
      ["2", "@anna", "9310", "18"],
      ["3", "@tim", "4466", "12"],
      ["4", "@lia", "1180", "6"],
      ["5", "@nora", "870", "5"],
      ["6", "@marek", "240", "2"],
    ],
  },
  warns: {
    cols: ["id", "user", "grund", "am"],
    rows: [
      ["1", "@spam", "Werbung", "12:12"],
      ["2", "@ole", "Ton", "gestern"],
    ],
  },
};

function DatabaseMock() {
  const [name, setName] = useState("users");
  const t = TABLES[name];
  return (
    <div className="flex h-full">
      <div className="hidden w-40 shrink-0 overflow-y-auto border-r border-border py-3 sm:block">
        <p className="px-4 pb-2 text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
          Tabellen
        </p>
        {Object.keys(TABLES).map((n) => (
          <button
            key={n}
            onClick={() => setName(n)}
            aria-current={n === name}
            className={cn(
              "block w-full px-4 py-1.5 text-left font-mono text-[12px]",
              hit,
              n === name ? "bg-accent font-medium text-foreground" : "text-muted-foreground"
            )}
          >
            {n}
          </button>
        ))}
      </div>

      <div className="min-w-0 flex-1 overflow-y-auto px-5 py-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className={cn(head, "font-mono")}>{name}</h3>
            <p className={sub}>{t.rows.length} Zeilen · {t.cols.length} Spalten</p>
          </div>
          <span className={cn(btn, "hidden shrink-0 sm:flex")}>
            <Plus className="size-3" />Zeile
          </span>
        </div>

        <div className="mt-4 overflow-hidden rounded-lg border border-border">
          <div className="flex gap-3 border-b border-border bg-card/50 px-3 py-2">
            {t.cols.map((c, i) => (
              <span
                key={c}
                className={cn(
                  "font-mono text-[10px] tracking-wider text-muted-foreground uppercase",
                  i === 0 ? "w-7" : i === 1 ? "flex-1" : "w-20"
                )}
              >
                {c}
              </span>
            ))}
          </div>
          {t.rows.map((r) => (
            <div key={r[0]} className="flex gap-3 border-b border-border/60 px-3 py-2.5 last:border-0">
              {r.map((cell, i) => (
                <span
                  key={i}
                  className={cn(
                    "truncate font-mono text-[12px]",
                    i === 0 ? "w-7 text-muted-foreground" : i === 1 ? "flex-1 text-foreground" : "w-20 text-muted-foreground"
                  )}
                >
                  {cell}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Logs ──────────────────────────────────────────────────────────────────────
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
  ["12:24:33", "warn", "discord gateway resume", "amber"],
  ["12:24:35", "ready", "verbindung wiederhergestellt", "emerald"],
  ["12:26:19", "cmd", "/level von @nora in #level-ups", "sky"],
  ["12:28:50", "db", "3 Zeilen in commands aktualisiert", "zinc"],
  ["12:31:02", "cmd", "!help von @lia in #support", "sky"],
  ["12:33:27", "leave", "@spam hat den Server verlassen", "zinc"],
  ["12:35:14", "cmd", "/rank von @tim in #level-ups", "sky"],
] as const;

const tone: Record<string, string> = {
  emerald: "text-emerald-400",
  sky: "text-blue-400",
  amber: "text-yellow-400",
  zinc: "text-muted-foreground",
};

function LogsMock() {
  return (
    <div className="flex h-full flex-col px-5 py-5">
      <div className="flex shrink-0 items-center justify-between gap-4">
        <div>
          <h3 className={head}>Logs</h3>
          <p className={sub}>Live · letzte 200 Zeilen</p>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400">
          <span className="size-1.5 rounded-full bg-emerald-400" />
          läuft
        </span>
      </div>

      <div className="mt-4 min-h-0 flex-1 overflow-y-auto rounded-lg border border-border bg-card/40 p-3 font-mono text-[11.5px] leading-[1.9]">
        {LOG_LINES.map((l, i) => (
          <p key={i} className="text-muted-foreground/70">
            {l[0]} <span className={tone[l[3]]}>{l[1]}</span>{" "}
            <span className="text-foreground/80">{l[2]}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

// ── GitHub ────────────────────────────────────────────────────────────────────
function GithubMock() {
  return (
    <div className={pane}>
      <h3 className={head}>GitHub</h3>
      <p className={sub}>Repository verknüpft</p>

      <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-emerald-500/25 bg-emerald-500/[0.07] px-3 py-2.5">
        <Github className="size-4 shrink-0 text-emerald-400" />
        <span className="flex-1 truncate font-mono text-[12px] text-emerald-400">whoisbezofx/vreo</span>
        <span className="shrink-0 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
          main
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-border">
        <div className="flex items-center justify-between gap-4 px-3 py-3">
          <div className="min-w-0">
            <p className="text-[12px] text-foreground">Aus dem Repo holen</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Ersetzt die Projektdateien durch den Branch-Stand.
            </p>
          </div>
          <span className={cn(btn, "shrink-0")}><Download className="size-3" />Importieren</span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-border/60 px-3 py-3">
          <div className="min-w-0">
            <p className="text-[12px] text-foreground">Ins Repo übertragen</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Commitet, was du im Editor geändert hast.
            </p>
          </div>
          <span className={cn(btnSolid, "shrink-0")}><Upload className="size-3" />Übertragen</span>
        </div>
      </div>

      <div className="mt-4 space-y-1.5 text-[11px] text-muted-foreground">
        <p>vor 2 Min — 3 Dateien übertragen, Commit <span className="font-mono text-foreground/80">a3f9b21</span></p>
        <p>gestern — 42 Dateien aus <span className="font-mono text-foreground/80">main</span> importiert</p>
      </div>
    </div>
  );
}

// ── Steps ─────────────────────────────────────────────────────────────────────
const STEPS = [
  { tab: "Dateien", title: "Schreib den Code im Browser.", body: "Mehrere Dateien, Ordner anlegen und umbenennen, alles direkt im Projekt. Klick dich durch die Ordner.", mock: <FilesMock /> },
  { tab: "Pakete", title: "Pakete mit fester Version.", body: "Such das Paket, wähl die Version. FlowWave schreibt die requirements.txt und installiert beim nächsten Deploy.", mock: <PackagesMock /> },
  { tab: "Environment", title: "Token bleiben aus dem Code raus.", body: "Bot-Token und API-Keys liegen pro Projekt und sind verborgen. Klick eine Zeile an, um den Wert aufzudecken.", mock: <EnvMock /> },
  { tab: "Datenbank", title: "Eigene Tabellen, ohne Extra-Hoster.", body: "Tabellen anlegen, Zeilen durchsuchen und bearbeiten. Wechsel links die Tabelle.", mock: <DatabaseMock /> },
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
          {/* Copy sits above the panel, not beside it, so the mockup can take
              the full column width — the panel is the thing worth looking at. */}
          <div className="mx-auto w-full max-w-6xl px-8">
            <nav className="mb-7 flex flex-wrap items-center gap-x-7 gap-y-1" aria-label="Funktionen">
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
                  className={cn(
                    STEP_BASE,
                    "grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-end gap-10",
                    i === active ? STEP_IN : STEP_OUT
                  )}
                >
                  <h3 className="landing-h2 max-w-[18ch]">{s.title}</h3>
                  <p className="landing-lede max-w-none pb-1">{s.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 grid">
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
