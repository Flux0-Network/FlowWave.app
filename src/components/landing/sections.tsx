import { Plus } from "lucide-react";

// ── What people build with it ─────────────────────────────────────────────────
const builds = [
  ["Moderation", "Warns, Timeouts und ein Mod-Log, das nachvollziehbar bleibt."],
  ["Level und XP", "Punkte fürs Mitreden, Rollen beim Aufstieg, Rangliste im Kanal."],
  ["Tickets", "Support-Kanal auf Knopfdruck, am Ende ein Transkript."],
  ["Economy", "Eigene Währung, Shop und tägliche Belohnungen."],
  ["Musik", "Warteschlange im Sprachkanal, Steuerung per Befehl."],
  ["Statistiken", "Wer kommt, wer geht, wo geredet wird — als Zahlen."],
] as const;

export function Builds() {
  return (
    <section className="border-t border-[var(--rule)]">
      <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 lg:py-28">
        <h2 className="landing-h2 max-w-[18ch]">Was Leute damit bauen.</h2>
        <p className="landing-lede mt-4 mb-12">
          Du schreibst den Bot selbst — FlowWave gibt ihm nur einen Ort zum Laufen.
        </p>
        <dl className="grid border-t border-[var(--rule)] sm:grid-cols-2 sm:gap-x-12">
          {builds.map(([name, what]) => (
            <div key={name} className="border-b border-[var(--rule)] py-5">
              <dt className="text-[15px] font-medium">{name}</dt>
              <dd className="mt-1 text-[14px] leading-relaxed text-[var(--ink-soft)]">{what}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

// ── The case against doing it yourself ────────────────────────────────────────
const pairs = [
  ["VPS mieten und monatlich bezahlen", "Mit Discord anmelden"],
  ["Python, pip und systemd einrichten", "Projekt anlegen — der Startcode steht schon da"],
  ["Pakete von Hand installieren", "Paket und Version wählen, requirements.txt schreibt sich"],
  ["Per SSH hochladen, bei jedem Update erneut", "Im Browser ändern, ein Klick zum Deploy"],
  ["Logs über journalctl zusammensuchen", "Logs laufen im Dashboard mit"],
  ["Token in einer .env auf dem Server", "Secrets pro Projekt, verborgen gespeichert"],
] as const;

export function Comparison() {
  return (
    <section className="border-t border-[var(--rule)] bg-[var(--sunk)]">
      <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 lg:py-28">
        <h2 className="landing-h2 max-w-[20ch]">Derselbe Bot, ohne den Serverteil.</h2>
        <p className="landing-lede mt-4 mb-12">
          Am Code ändert sich nichts. Weg fällt nur, was drumherum nötig war.
        </p>

        <div className="grid gap-px overflow-hidden rounded-xl bg-[var(--rule)] sm:grid-cols-2">
          <div className="bg-[var(--paper)] px-6 py-6">
            <p className="mb-5 text-[13px] text-[var(--ink-soft)]">Auf eigenem Server</p>
            <ul className="space-y-3.5">
              {pairs.map(([before]) => (
                <li key={before} className="text-[14px] leading-relaxed text-[var(--ink-soft)]">
                  {before}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-[var(--paper)] px-6 py-6">
            <p className="mb-5 text-[13px] font-medium">Mit FlowWave</p>
            <ul className="space-y-3.5">
              {pairs.map(([, after]) => (
                <li key={after} className="text-[14px] leading-relaxed">
                  {after}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── FAQ ───────────────────────────────────────────────────────────────────────
const faq = [
  [
    "Was kostet das?",
    "Die Nutzung ist kostenlos und hat Grenzen pro Account. Wenn die zu eng werden, schreib uns — wir heben sie an. Für dauerhaft mehr gibt es Premium.",
  ],
  [
    "Brauche ich einen eigenen Server?",
    "Nein. Dein Code liegt bei FlowWave und der Bot läuft auf unserer Infrastruktur. Du brauchst weder VPS noch SSH.",
  ],
  [
    "Welche Library kann ich benutzen?",
    "Das Startprojekt kommt mit discord.py. Deine Pakete wählst du selbst, du kannst also auch eine andere eintragen — sie landet mit fester Version in der requirements.txt.",
  ],
  [
    "Kann ich einen bestehenden Bot umziehen?",
    "Ja. Liegt der Code auf GitHub, verbindest du das Repository und holst die Dateien per Klick ins Projekt. Ohne GitHub legst du sie direkt im Editor an.",
  ],
  [
    "Was passiert mit meinem Bot-Token?",
    "Der gehört nicht in den Code, sondern als Secret ins Projekt. Im Dashboard bleibt der Wert verborgen, bis du ihn selbst aufdeckst, und im Bot liest du ihn über os.environ.",
  ],
  [
    "Bleibt GitHub die Quelle?",
    "Wenn du willst, ja. Du importierst den Stand aus deinem Branch und schreibst Änderungen aus dem Editor als Commit zurück.",
  ],
  [
    "Was brauche ich zum Anfangen?",
    "Einen Discord-Account. Damit meldest du dich an und legst direkt das erste Projekt an.",
  ],
] as const;

export function Faq() {
  return (
    <section id="faq" className="border-t border-[var(--rule)]">
      <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 lg:py-28">
        <h2 className="landing-h2 mb-12">Häufige Fragen.</h2>
        <div className="border-t border-[var(--rule)]">
          {faq.map(([q, a]) => (
            <details key={q} className="group border-b border-[var(--rule)]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[15px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] [&::-webkit-details-marker]:hidden">
                {q}
                <Plus className="size-4 shrink-0 text-[var(--ink-soft)] transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" />
              </summary>
              <p className="max-w-[62ch] pb-5 text-[14.5px] leading-relaxed text-[var(--ink-soft)]">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
