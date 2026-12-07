import { TeamStanding } from '../types';
import { formatNRR, sortTeams } from '../data/seedData';

interface TableTabProps {
  teams: TeamStanding[];
}

export function TableTab({ teams }: TableTabProps) {
  const sorted = sortTeams(teams);

  return (
    <section className="rounded-xl bg-[#18181b] border border-zinc-800 overflow-hidden">
      <div className="flex items-center justify-between border-b border-zinc-800 px-3.5 py-3">
        <h2 className="text-sm font-semibold text-zinc-100">Points Table</h2>
        <span className="text-[11px] text-zinc-400">Sorted by Pts · NRR</span>
      </div>

      <table className="w-full table-fixed border-collapse text-left">
        <thead>
          <tr className="border-b border-zinc-800 bg-zinc-900/80 text-[11px] font-medium text-zinc-400">
            <th className="w-7 py-2.5 pl-3 pr-1 text-center">#</th>
            <th className="py-2.5 px-1">Team</th>
            <th className="w-7 py-2.5 px-0.5 text-center">P</th>
            <th className="w-7 py-2.5 px-0.5 text-center">W</th>
            <th className="w-7 py-2.5 px-0.5 text-center">L</th>
            <th className="w-9 py-2.5 px-0.5 text-center">Pts</th>
            <th className="w-[56px] py-2.5 pl-0.5 pr-3 text-right">NRR</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/80 text-xs">
          {sorted.map((team, index) => {
            const rank = index + 1;
            const isTopTwo = rank <= 2;

            return (
              <tr
                key={team.id}
                className="transition-colors hover:bg-zinc-800/40"
              >
                <td className="py-3 pl-3 pr-1 text-center font-mono text-[11px] tabular-nums">
                  <span
                    className={
                      isTopTwo ? 'font-bold text-emerald-400' : 'text-zinc-500'
                    }
                  >
                    {rank}
                  </span>
                </td>
                <td className="py-3 px-1">
                  <span className="block truncate font-medium text-zinc-100">
                    {team.name}
                  </span>
                </td>
                <td className="py-3 px-0.5 text-center font-mono tabular-nums text-zinc-300">
                  {team.played}
                </td>
                <td className="py-3 px-0.5 text-center font-mono tabular-nums text-zinc-300">
                  {team.won}
                </td>
                <td className="py-3 px-0.5 text-center font-mono tabular-nums text-zinc-400">
                  {team.lost}
                </td>
                <td className="py-3 px-0.5 text-center font-mono font-bold tabular-nums text-zinc-100">
                  {team.points}
                </td>
                <td
                  className={`py-3 pl-0.5 pr-3 text-right font-mono text-[11px] tabular-nums ${
                    team.nrr > 0
                      ? 'text-emerald-400'
                      : team.nrr < 0
                        ? 'text-rose-400'
                        : 'text-zinc-400'
                  }`}
                >
                  {formatNRR(team.nrr)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
