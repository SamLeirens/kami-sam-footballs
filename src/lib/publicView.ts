import type { PlayerStats } from "./stats";

/**
 * What non-admins (the public /m/<link> page and the guest /stats view) may know about a player.
 * An allowlist on purpose: ratings (attack, defence, passing, fitness, overall),
 * strength and Elo must NEVER leave the admin side. New columns stay private by default.
 */
export type PublicPlayer = {
  id: number;
  name: string;
  active: boolean;
  isGuest: boolean;
  stats: PublicStats;
};
/** Results only: everything here comes from scores, goals and MOTM, nothing from ratings. */
export type PublicStats = Pick<
  PlayerStats,
  "played" | "wins" | "draws" | "losses" | "winPct" | "goals" | "assists" | "motm" | "form"
>;

export function toPublicPlayer(p: { id: number; name: string; active: boolean; isGuest: boolean; stats: PlayerStats }): PublicPlayer {
  const { played, wins, draws, losses, winPct, goals, assists, motm, form } = p.stats;
  return {
    id: p.id,
    name: p.name,
    active: p.active,
    isGuest: p.isGuest,
    stats: { played, wins, draws, losses, winPct, goals, assists, motm, form },
  };
}
