import { useMemo, useState } from 'react';
import { PlayerStat } from '../types';
import { calculateMVP } from '../data/seedData';

type PlayerFilter = 'All' | 'Batting' | 'Bowling';

interface PlayersTabProps {
  players: PlayerStat[];
}

export function PlayersTab({ players }: PlayersTabProps) {
  const [filter, setFilter] = useState<PlayerFilter>('All');

  const topScorer = useMemo(() => {
    if (!players.length) return null;
    return [...players].sort((a, b) => b.runs - a.runs || b.strikeRate - a.strikeRate)[0];
  }, [players]);

  const topWicketTaker = useMemo(() => {
    if (!players.length) return null;
    return [...players].sort((a, b) => {
      if (b.wickets !== a.wickets) return b.wickets - a.wickets;
      const econA = a.oversBowled > 0 ? a.economy : 999;
      const econB = b.oversBowled > 0 ? b.economy : 999;
      return econA - econB;
    })[0];
  }, [players]);

  const mvpPlayer = useMemo(() => {
    if (!players.length) return null;
    return [...players].sort(
      (a, b) => calculateMVP(b) - calculateMVP(a) || b.runs - a.runs
    )[0];
  }, [players]);

  const filteredPlayers = useMemo(() => {
    const list = [...players];
    if (filter === 'Batting') {
      return list.sort((a, b) => b.runs - a.runs || b.strikeRate - a.strikeRate);
    }
    if (filter === 'Bowling') {
      return list.sort((a, b) => {
        if (b.wickets !== a.wickets) return b.wickets - a.wickets;
        const aBowled = a.oversBowled > 0 ? 1 : 0;
        const bBowled = b.oversBowled > 0 ? 1 : 0;
        if (bBowled !== aBowled) return bBowled - aBowled;
        return a.economy - b.economy;
      });
    }
    return list.sort((a, b) => calculateMVP(b) - calculateMVP(a) || b.runs - a.runs);
  }, [players, filter]);

  return (
    <div className="space-y-3">
      {/* Top 3 Leader Highlight Cards */}
      <section className="grid grid-cols-3 gap-2" aria-label="Tournament leaders">
        {/* Top Run Scorer - Orange */}
        <div className="rounded-xl bg-[#18181b] border border-zinc-800 p-2.5 flex flex-col justify-between min-w-0">
          <span className="inline-flex w-fit items-center rounded-md bg-orange-500/15 border border-orange-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-orange-400 whitespace-nowrap">
            Top Runs
          </span>
          <div className="mt-2 min-w-0">
            <p className="text-xs font-semibold text-zinc-100 truncate">
              {topScorer?.name ?? '—'}
            </p>
            <p className="text-[10px] text-zinc-400 truncate">
              {topScorer?.team ?? ''}
            </p>
          </div>
          <p className="mt-1.5 font-mono text-sm font-bold tabular-nums text-orange-400">
            {topScorer ? `${topScorer.runs}` : '0'}
            <span className="ml-1 font-sans text-[10px] font-normal text-zinc-400">runs</span>
          </p>
        </div>

        {/* Top Wicket Taker - Purple */}
        <div className="rounded-xl bg-[#18181b] border border-zinc-800 p-2.5 flex flex-col justify-between min-w-0">
          <span className="inline-flex w-fit items-center rounded-md bg-purple-500/15 border border-purple-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-purple-400 whitespace-nowrap">
            Top Wkts
          </span>
          <div className="mt-2 min-w-0">
            <p className="text-xs font-semibold text-zinc-100 truncate">
              {topWicketTaker?.name ?? '—'}
            </p>
            <p className="text-[10px] text-zinc-400 truncate">
              {topWicketTaker?.team ?? ''}
            </p>
          </div>
          <p className="mt-1.5 font-mono text-sm font-bold tabular-nums text-purple-400">
            {topWicketTaker ? `${topWicketTaker.wickets}` : '0'}
            <span className="ml-1 font-sans text-[10px] font-normal text-zinc-400">wkts</span>
          </p>
        </div>

        {/* MVP */}
        <div className="rounded-xl bg-[#18181b] border border-zinc-800 p-2.5 flex flex-col justify-between min-w-0">
          <span className="inline-flex w-fit items-center rounded-md bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400 whitespace-nowrap">
            MVP
          </span>
          <div className="mt-2 min-w-0">
            <p className="text-xs font-semibold text-zinc-100 truncate">
              {mvpPlayer?.name ?? '—'}
            </p>
            <p className="text-[10px] text-zinc-400 truncate">
              {mvpPlayer?.team ?? ''}
            </p>
          </div>
          <p className="mt-1.5 font-mono text-sm font-bold tabular-nums text-emerald-400">
            {mvpPlayer ? `${calculateMVP(mvpPlayer)}` : '0'}
            <span className="ml-1 font-sans text-[10px] font-normal text-zinc-400">pts</span>
          </p>
        </div>
      </section>

      {/* Filter Pill Toggle */}
      <div
        className="grid grid-cols-3 gap-1 rounded-xl bg-[#18181b] border border-zinc-800 p-1"
        role="tablist"
        aria-label="Filter player statistics"
      >
        {(['All', 'Batting', 'Bowling'] as PlayerFilter[]).map((option) => {
          const active = filter === option;
          return (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(option)}
              className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-emerald-500 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {/* Compact Mobile Player Stats Table */}
      <section className="rounded-xl bg-[#18181b] border border-zinc-800 overflow-hidden">
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/80 text-[11px] font-medium text-zinc-400">
              <th className="py-2.5 pl-3 pr-1">Player</th>
              <th className="w-7 py-2.5 px-0.5 text-center">M</th>
              <th className="w-10 py-2.5 px-0.5 text-right">Runs</th>
              <th className="w-12 py-2.5 px-0.5 text-right">SR</th>
              <th className="w-9 py-2.5 px-0.5 text-right">Wkts</th>
              <th className="w-11 py-2.5 pl-0.5 pr-3 text-right">Econ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80 text-xs">
            {filteredPlayers.map((player) => (
              <tr key={player.id} className="transition-colors hover:bg-zinc-800/40">
                <td className="py-2.5 pl-3 pr-1">
                  <p className="font-medium text-zinc-100 truncate leading-tight">
                    {player.name}
                  </p>
                  <p className="mt-0.5 text-[10px] text-zinc-400 truncate leading-tight">
                    {player.team}
                  </p>
                </td>
                <td className="py-2.5 px-0.5 text-center font-mono text-[11px] tabular-nums text-zinc-400">
                  {player.matches}
                </td>
                <td className="py-2.5 px-0.5 text-right font-mono font-semibold tabular-nums text-zinc-100">
                  {player.runs}
                </td>
                <td className="py-2.5 px-0.5 text-right font-mono text-[11px] tabular-nums text-zinc-300">
                  {player.ballsFaced > 0 ? player.strikeRate.toFixed(1) : '—'}
                </td>
                <td className="py-2.5 px-0.5 text-right font-mono font-semibold tabular-nums text-zinc-100">
                  {player.wickets}
                </td>
                <td className="py-2.5 pl-0.5 pr-3 text-right font-mono text-[11px] tabular-nums text-zinc-300">
                  {player.oversBowled > 0 ? player.economy.toFixed(2) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
