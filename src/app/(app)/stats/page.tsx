import Link from "next/link";
import { SeasonPicker } from "@/components/SeasonPicker";
import { Form, PosBadge } from "@/components/ui";
import { isAdmin } from "@/lib/auth";
import { loadClub, loadPublicStats } from "@/lib/data";
import type { Position } from "@/lib/positions";
import type { PublicStats } from "@/lib/publicView";
import { bestDuos } from "@/lib/stats";

/** One table row. position/elo/strength are only filled in for the admin. */
type Row = { id: number; name: string; stats: PublicStats; position?: Position; elo?: number; strength?: number };

const COLUMNS = [
  { key: "played", label: "P", get: (p: Row) => p.stats.played },
  { key: "wins", label: "W", get: (p: Row) => p.stats.wins },
  { key: "draws", label: "D", get: (p: Row) => p.stats.draws },
  { key: "losses", label: "L", get: (p: Row) => p.stats.losses },
  { key: "winPct", label: "Win %", get: (p: Row) => p.stats.winPct },
  { key: "goals", label: "Goals", get: (p: Row) => p.stats.goals },
  { key: "assists", label: "Ast", get: (p: Row) => p.stats.assists },
  { key: "motm", label: "MOTM", get: (p: Row) => p.stats.motm },
  { key: "elo", label: "Elo", get: (p: Row) => p.elo ?? 0, adminOnly: true },
  { key: "strength", label: "Str", get: (p: Row) => p.strength ?? 0, adminOnly: true },
] as const;
type SortKey = (typeof COLUMNS)[number]["key"];

/** Guests (no login) see results-based stats only: no ratings, Elo, strength or positions. */
async function load(season: string | undefined) {
  if (await isAdmin()) {
    const club = await loadClub({ season });
    const rows: Row[] = club.members.map((p) => ({
      id: p.id, name: p.name, stats: p.stats, position: p.position, elo: p.stats.elo, strength: p.strength,
    }));
    return { admin: true, rows, pairs: club.pairs, seasons: club.seasons, season: club.season };
  }
  const club = await loadPublicStats({ season });
  return { admin: false, rows: club.members as Row[], pairs: club.pairs, seasons: club.seasons, season: club.season };
}

export default async function StatsPage({ searchParams }: PageProps<"/stats">) {
  const sp = await searchParams;
  const seasonParam = typeof sp.season === "string" ? sp.season : undefined;
  const { admin, rows: members, pairs, seasons, season } = await load(seasonParam);

  const columns = COLUMNS.filter((c) => admin || !("adminOnly" in c));
  const sort = (columns.some((c) => c.key === sp.sort) ? sp.sort : "winPct") as SortKey;
  const min = Math.max(0, Number(sp.min ?? 1) || 0);
  const col = columns.find((c) => c.key === sort)!;

  const names = new Map(members.map((p) => [p.id, p.name]));
  const duoMin = Math.max(3, min);
  const duos = bestDuos(pairs, duoMin).filter((d) => names.has(d.a) && names.has(d.b));
  const rows = members
    .filter((p) => p.stats.played >= min)
    .sort((a, b) => col.get(b) - col.get(a) || b.stats.played - a.stats.played);

  const seasonKey = season ? String(season.id) : "all";
  const href = (s: string, m = min, se = seasonKey) => `/stats?sort=${s}&min=${m}&season=${se}`;
  // Player pages hold ratings, so guests get plain names.
  const playerName = (id: number, className = "") =>
    admin ? (
      <Link href={`/players/${id}`} className={`${className} hover:underline`}>{names.get(id)}</Link>
    ) : (
      <span className={className}>{names.get(id)}</span>
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="h1">Stats</h1>
          <span className="text-xs text-muted">{season ? `Season ${season.name}` : "All-time"}</span>
        </div>
        <div className="flex items-center gap-1 text-sm">
          <span className="text-muted">Min games:</span>
          {[1, 3, 5, 10].map((m) => (
            <Link key={m} href={href(sort, m)} className={`rounded px-2 py-1 ${m === min ? "bg-accent text-ground" : "hover:bg-surface-2"}`}>
              {m}+
            </Link>
          ))}
        </div>
      </div>

      <SeasonPicker seasons={seasons} selected={season} href={(se) => href(sort, min, se)} />

      {rows.length === 0 ? (
        <p className="card text-sm text-muted">No stats yet — enter some match results.</p>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-line-soft text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-3 py-2 text-left">#</th>
                <th className="px-2 py-2 text-left">Player</th>
                {columns.map((c) => (
                  <th key={c.key} className="px-2 py-2 text-right">
                    <Link href={href(c.key)} className={c.key === sort ? "text-accent underline" : "hover:text-fg"}>
                      {c.label}
                    </Link>
                  </th>
                ))}
                <th className="px-3 py-2 text-left">Form</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p, i) => (
                <tr key={p.id} className="border-b border-line-soft last:border-0">
                  <td className="px-3 py-2 text-muted">{i + 1}</td>
                  <td className="whitespace-nowrap px-2 py-2">
                    <span className="inline-flex items-center gap-2">
                      {p.position && <PosBadge position={p.position} />}
                      {playerName(p.id, "font-medium")}
                    </span>
                  </td>
                  {columns.map((c) => (
                    <td key={c.key} className={`px-2 py-2 text-right tabular-nums ${c.key === sort ? "font-bold" : ""}`}>
                      {c.key === "winPct" ? `${c.get(p)}%` : c.key === "strength" ? c.get(p).toFixed(1) : c.get(p)}
                    </td>
                  ))}
                  <td className="px-3 py-2"><Form form={p.stats.form} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {duos.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          <DuoList title="Best duos" duos={duos.slice(0, 8)} name={playerName} min={duoMin} />
          <DuoList title="Worst duos" duos={duos.slice(-8).reverse().filter((d) => !duos.slice(0, 8).includes(d))} name={playerName} min={duoMin} />
        </div>
      )}

      <p className="text-xs text-muted">
        Win % = wins ÷ games played (draws count as not-won).
        {admin && " Elo starts at 1000 and moves with every result, weighted by how strong each team was."} Goals/assists only count
        matches where they were entered. MOTM = man of the match awards.
      </p>
    </div>
  );
}

function DuoList({
  title,
  duos,
  name,
  min,
}: {
  title: string;
  duos: ReturnType<typeof bestDuos>;
  name: (id: number) => React.ReactNode;
  min: number;
}) {
  if (!duos.length) return null;
  return (
    <section className="card">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="h2">{title}</h2>
        <span className="text-xs text-muted">{min}+ games together</span>
      </div>
      <ol className="divide-y divide-line-soft text-sm">
        {duos.map((d) => (
          <li key={`${d.a}-${d.b}`} className="flex items-center gap-2 py-1.5">
            <span className="flex-1">
              {name(d.a)}
              {" & "}
              {name(d.b)}
            </span>
            <span className="text-xs tabular-nums text-muted">
              {d.rec.wins}-{d.rec.draws}-{d.rec.losses}
            </span>
            <span className="w-14 text-right font-bold tabular-nums">{d.winPct}%</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
