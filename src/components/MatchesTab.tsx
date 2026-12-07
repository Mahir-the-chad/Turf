import { MatchFixture, MatchStatus } from '../types';

interface MatchesTabProps {
  fixtures: MatchFixture[];
}

function getStatusStyles(status: MatchStatus): string {
  switch (status) {
    case 'LIVE':
      return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    case 'UPCOMING':
      return 'bg-amber-500/10 text-amber-300 border-amber-500/25';
    case 'DONE':
      return 'bg-zinc-800 text-zinc-400 border-zinc-700/80';
  }
}

export function MatchesTab({ fixtures }: MatchesTabProps) {
  const ordered = [...fixtures].sort((a, b) => a.matchNo - b.matchNo);

  return (
    <div className="space-y-2.5">
      {ordered.map((match) => (
        <article
          key={match.id}
          className="rounded-xl bg-[#18181b] border border-zinc-800 p-3.5"
        >
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-[11px] font-semibold text-zinc-400 whitespace-nowrap">
                Match {match.matchNo}
              </span>
              <span className="text-zinc-700" aria-hidden="true">·</span>
              <span className="text-[11px] text-zinc-400 truncate">
                {match.timeSlot}
              </span>
            </div>
            <span
              className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-wide whitespace-nowrap ${getStatusStyles(
                match.status
              )}`}
            >
              {match.status}
            </span>
          </div>

          {/* Teams Row */}
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p
                className={`text-sm font-semibold truncate ${
                  match.winner === match.teamA ? 'text-emerald-400' : 'text-zinc-100'
                }`}
              >
                {match.teamA}
              </p>
            </div>
            <span className="shrink-0 font-mono text-[11px] font-semibold text-zinc-500">
              vs
            </span>
            <div className="min-w-0 flex-1 text-right">
              <p
                className={`text-sm font-semibold truncate ${
                  match.winner === match.teamB ? 'text-emerald-400' : 'text-zinc-100'
                }`}
              >
                {match.teamB}
              </p>
            </div>
          </div>

          {/* Score Summary */}
          <div className="mt-2.5 border-t border-zinc-800/80 pt-2">
            <p className="text-xs text-zinc-300 leading-snug">
              {match.scoreSummary}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
