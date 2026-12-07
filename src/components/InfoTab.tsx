import { MapPin, ExternalLink } from 'lucide-react';
import { TournamentConfig } from '../types';

interface InfoTabProps {
  config: TournamentConfig;
}

export function InfoTab({ config }: InfoTabProps) {
  return (
    <div className="space-y-4">
      {/* 3-Column Prize & Entry Fee Strip */}
      <section className="grid grid-cols-3 gap-3" aria-label="Prizes and entry fee">
        <div className="rounded-xl bg-[#18181b] border border-zinc-800 p-4 text-center space-y-1">
          <p className="text-[11px] font-medium text-zinc-400">1st Prize</p>
          <p className="font-mono text-sm font-bold tabular-nums text-emerald-400 truncate">
            {config.firstPrize}
          </p>
        </div>
        <div className="rounded-xl bg-[#18181b] border border-zinc-800 p-4 text-center space-y-1">
          <p className="text-[11px] font-medium text-zinc-400">2nd Prize</p>
          <p className="font-mono text-sm font-bold tabular-nums text-zinc-100 truncate">
            {config.secondPrize}
          </p>
        </div>
        <div className="rounded-xl bg-[#18181b] border border-zinc-800 p-4 text-center space-y-1">
          <p className="text-[11px] font-medium text-zinc-400">Entry Fee</p>
          <p className="font-mono text-sm font-bold tabular-nums text-zinc-100 truncate">
            {config.entryFee}
          </p>
        </div>
      </section>

      {/* Venue Card */}
      <section className="rounded-xl bg-[#18181b] border border-zinc-800 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
            <MapPin className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="text-xs font-medium text-zinc-400">Venue</p>
            <h2 className="text-sm font-semibold text-zinc-100 leading-snug">
              {config.venueName}
            </h2>
            <p className="text-xs text-zinc-400">{config.dates}</p>
          </div>
        </div>
        <a
          href={config.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 active:scale-[0.99]"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="h-4 w-4 shrink-0" />
        </a>
      </section>

      {/* Sponsors */}
      <section className="space-y-2.5" aria-label="Sponsors">
        <h3 className="px-0.5 text-xs font-semibold text-zinc-400">Sponsors</h3>
        <div className="grid grid-cols-2 gap-3">
          {config.sponsors.map((sponsor) => (
            <div
              key={sponsor.name}
              className="rounded-xl bg-[#18181b] border border-zinc-800 p-4 space-y-1"
            >
              <p className="text-sm font-semibold text-zinc-100 truncate">{sponsor.name}</p>
              <p className="text-xs text-zinc-400 truncate">{sponsor.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Rules Card */}
      <section className="rounded-xl bg-[#18181b] border border-zinc-800 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-zinc-100">Tournament Rules</h3>
        <ul className="space-y-3 text-[13px] leading-relaxed text-zinc-300">
          {config.rules.map((rule, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
