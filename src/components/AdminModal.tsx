import { FormEvent, useEffect, useState } from 'react';
import { Lock, X, CheckCircle2, Users } from 'lucide-react';
import {
  MatchFixture,
  PlayerStat,
  TeamRegistration,
  TeamStanding,
} from '../types';
import { calculateEcon, calculateSR } from '../data/seedData';

type AdminSection = 'match' | 'player' | 'registrations';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  teams: TeamStanding[];
  fixtures: MatchFixture[];
  players: PlayerStat[];
  registrations: TeamRegistration[];
  onSaveMatchResult: (
    fixtureId: string,
    runsA: number,
    oversA: number,
    runsB: number,
    oversB: number,
    winner: string
  ) => Promise<void>;
  onSavePlayerStats: (updatedPlayers: PlayerStat[]) => Promise<void>;
}

const ADMIN_PIN = '1234';

function addCricketOvers(currentOvers: number, addedOvers: number): number {
  const toBalls = (o: number) => {
    if (!Number.isFinite(o) || o <= 0) return 0;
    const whole = Math.floor(o);
    const balls = Math.round((o - whole) * 10);
    return whole * 6 + Math.min(balls, 5);
  };
  const totalBalls = toBalls(currentOvers) + toBalls(addedOvers);
  const whole = Math.floor(totalBalls / 6);
  const rem = totalBalls % 6;
  return Number(`${whole}.${rem}`);
}

export function AdminModal({
  isOpen,
  onClose,
  teams,
  fixtures,
  players,
  registrations,
  onSaveMatchResult,
  onSavePlayerStats,
}: AdminModalProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [section, setSection] = useState<AdminSection>('match');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Match result form state
  const [selectedMatchId, setSelectedMatchId] = useState<string>('');
  const [runsA, setRunsA] = useState('');
  const [oversA, setOversA] = useState('6.0');
  const [runsB, setRunsB] = useState('');
  const [oversB, setOversB] = useState('6.0');
  const [winner, setWinner] = useState('');

  // Player stats form state
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('__new__');
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerTeam, setNewPlayerTeam] = useState('');
  const [addMatches, setAddMatches] = useState('1');
  const [addRuns, setAddRuns] = useState('0');
  const [addBalls, setAddBalls] = useState('0');
  const [addWickets, setAddWickets] = useState('0');
  const [addRunsConceded, setAddRunsConceded] = useState('0');
  const [addOversBowled, setAddOversBowled] = useState('0');

  useEffect(() => {
    if (!isOpen) {
      setUnlocked(false);
      setPinInput('');
      setPinError('');
      setFeedback(null);
      return;
    }
    if (fixtures.length > 0 && !selectedMatchId) {
      const firstUnfinished =
        fixtures.find((f) => f.status !== 'DONE') ?? fixtures[0];
      setSelectedMatchId(firstUnfinished.id);
    }
    if (teams.length > 0 && !newPlayerTeam) {
      setNewPlayerTeam(teams[0].name);
    }
    if (players.length > 0 && selectedPlayerId === '__new__' && !newPlayerName) {
      setSelectedPlayerId(players[0].id);
    }
  }, [isOpen, fixtures, teams, players, selectedMatchId, newPlayerTeam, selectedPlayerId, newPlayerName]);

  const activeFixture = fixtures.find((f) => f.id === selectedMatchId) ?? fixtures[0];

  useEffect(() => {
    if (!activeFixture) return;
    setRunsA(activeFixture.runsA !== undefined ? String(activeFixture.runsA) : '');
    setOversA(activeFixture.oversA !== undefined ? String(activeFixture.oversA) : '6.0');
    setRunsB(activeFixture.runsB !== undefined ? String(activeFixture.runsB) : '');
    setOversB(activeFixture.oversB !== undefined ? String(activeFixture.oversB) : '6.0');
    setWinner(activeFixture.winner ?? activeFixture.teamA);
  }, [selectedMatchId, activeFixture?.id]);

  // Auto-suggest winner when runs change
  const handleRunsChange = (side: 'A' | 'B', val: string) => {
    const nextA = side === 'A' ? val : runsA;
    const nextB = side === 'B' ? val : runsB;
    if (side === 'A') setRunsA(val);
    else setRunsB(val);

    if (activeFixture && nextA !== '' && nextB !== '') {
      const numA = Number(nextA);
      const numB = Number(nextB);
      if (Number.isFinite(numA) && Number.isFinite(numB)) {
        if (numA > numB) setWinner(activeFixture.teamA);
        else if (numB > numA) setWinner(activeFixture.teamB);
        else setWinner('Tie');
      }
    }
  };

  if (!isOpen) return null;

  const handlePinSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pinInput === ADMIN_PIN) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Incorrect PIN');
      setPinInput('');
    }
  };

  const handleMatchSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeFixture) return;
    setFeedback(null);

    const rA = Number(runsA);
    const oA = Number(oversA);
    const rB = Number(runsB);
    const oB = Number(oversB);

    if (
      runsA.trim() === '' ||
      runsB.trim() === '' ||
      !Number.isFinite(rA) ||
      !Number.isFinite(rB) ||
      !Number.isFinite(oA) ||
      !Number.isFinite(oB) ||
      oA <= 0 ||
      oB <= 0
    ) {
      setFeedback('Enter valid runs and overs (greater than 0) for both teams.');
      return;
    }

    setSaving(true);
    try {
      await onSaveMatchResult(
        activeFixture.id,
        Math.max(0, Math.round(rA)),
        oA,
        Math.max(0, Math.round(rB)),
        oB,
        winner || activeFixture.teamA
      );
      setFeedback(`Match ${activeFixture.matchNo} result saved & points table updated.`);
    } catch {
      setFeedback('Failed to save match result. Check connection.');
    } finally {
      setSaving(false);
    }
  };

  const handlePlayerSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const dMatches = Math.max(0, Math.round(Number(addMatches) || 0));
    const dRuns = Math.max(0, Math.round(Number(addRuns) || 0));
    const dBalls = Math.max(0, Math.round(Number(addBalls) || 0));
    const dWickets = Math.max(0, Math.round(Number(addWickets) || 0));
    const dRunsConceded = Math.max(0, Math.round(Number(addRunsConceded) || 0));
    const dOvers = Math.max(0, Number(addOversBowled) || 0);

    let updatedPlayers: PlayerStat[];

    if (selectedPlayerId === '__new__') {
      const trimmedName = newPlayerName.trim();
      const trimmedTeam = newPlayerTeam.trim();
      if (!trimmedName || !trimmedTeam) {
        setFeedback('Enter player name and select a team.');
        return;
      }

      const newPlayer: PlayerStat = {
        id: `p_${Date.now()}`,
        name: trimmedName,
        team: trimmedTeam,
        matches: dMatches,
        runs: dRuns,
        ballsFaced: dBalls,
        wickets: dWickets,
        runsConceded: dRunsConceded,
        oversBowled: dOvers,
        strikeRate: calculateSR(dRuns, dBalls),
        economy: calculateEcon(dRunsConceded, dOvers),
      };
      updatedPlayers = [...players, newPlayer];
    } else {
      updatedPlayers = players.map((p) => {
        if (p.id !== selectedPlayerId) return p;
        const totalMatches = p.matches + dMatches;
        const totalRuns = p.runs + dRuns;
        const totalBalls = p.ballsFaced + dBalls;
        const totalWickets = p.wickets + dWickets;
        const totalRunsConceded = p.runsConceded + dRunsConceded;
        const totalOvers = addCricketOvers(p.oversBowled, dOvers);

        return {
          ...p,
          matches: totalMatches,
          runs: totalRuns,
          ballsFaced: totalBalls,
          wickets: totalWickets,
          runsConceded: totalRunsConceded,
          oversBowled: totalOvers,
          strikeRate: calculateSR(totalRuns, totalBalls),
          economy: calculateEcon(totalRunsConceded, totalOvers),
        };
      });
    }

    setSaving(true);
    try {
      await onSavePlayerStats(updatedPlayers);
      setFeedback('Player stats updated in Firestore.');
      setNewPlayerName('');
      setAddMatches('1');
      setAddRuns('0');
      setAddBalls('0');
      setAddWickets('0');
      setAddRunsConceded('0');
      setAddOversBowled('0');
    } catch {
      setFeedback('Failed to update player stats. Check connection.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Tournament Admin"
    >
      <div className="w-full max-w-md max-h-[88vh] flex flex-col rounded-t-2xl bg-[#18181b] border-t border-x border-zinc-800 overflow-hidden">
        {/* Grab handle + Header */}
        <div className="px-5 pt-3 pb-4 border-b border-zinc-800 shrink-0">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-700" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-zinc-100">
                Admin Panel
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin panel"
              className="flex min-h-[44px] min-w-[44px] -mr-2 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 pb-safe">
          {!unlocked ? (
            <form onSubmit={handlePinSubmit} className="space-y-4 py-2">
              <div>
                <label
                  htmlFor="admin-pin-input"
                  className="block text-xs font-medium text-zinc-300 mb-2"
                >
                  Admin Access
                </label>
                <input
                  id="admin-pin-input"
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    if (pinError) setPinError('');
                  }}
                  placeholder="Enter PIN"
                  autoFocus
                  className="w-full min-h-[48px] rounded-lg bg-zinc-950 border border-zinc-800 px-4 py-3 text-center font-mono text-base tracking-[0.35em] text-zinc-100 placeholder:font-sans placeholder:tracking-normal placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {pinError && (
                <p className="text-center text-xs font-medium text-rose-400">
                  {pinError}
                </p>
              )}

              <button
                type="submit"
                className="min-h-[48px] w-full rounded-lg bg-emerald-500 px-4 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400"
              >
                Unlock
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              {/* 3-Section Switcher */}
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-zinc-950 border border-zinc-800 p-1.5">
                {(
                  [
                    { id: 'match', label: 'Match Result' },
                    { id: 'player', label: 'Player Stats' },
                    {
                      id: 'registrations',
                      label: `Teams (${registrations.length})`,
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSection(item.id);
                      setFeedback(null);
                    }}
                    className={`min-h-[40px] rounded-lg px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      section === item.id
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {feedback && (
                <div className="flex items-start gap-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 p-3.5 text-xs text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{feedback}</span>
                </div>
              )}

              {/* Section 1: Update Match Result */}
              {section === 'match' && activeFixture && (
                <form onSubmit={handleMatchSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="admin-match-select"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Select Match
                    </label>
                    <select
                      id="admin-match-select"
                      value={selectedMatchId}
                      onChange={(e) => setSelectedMatchId(e.target.value)}
                      className="w-full min-h-[44px] rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-xs font-medium text-zinc-100 focus:border-emerald-500 focus:outline-none"
                    >
                      {fixtures.map((f) => (
                        <option key={f.id} value={f.id}>
                          Match {f.matchNo}: {f.teamA} vs {f.teamB} ({f.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Team A Inputs */}
                  <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-3">
                    <p className="text-xs font-semibold text-zinc-200 truncate">
                      {activeFixture.teamA}
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="team-a-runs"
                          className="block text-[11px] text-zinc-400 mb-1.5"
                        >
                          Runs
                        </label>
                        <input
                          id="team-a-runs"
                          type="number"
                          min="0"
                          inputMode="numeric"
                          value={runsA}
                          onChange={(e) => handleRunsChange('A', e.target.value)}
                          placeholder="0"
                          className="w-full min-h-[44px] rounded-lg bg-[#18181b] border border-zinc-800 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="team-a-overs"
                          className="block text-[11px] text-zinc-400 mb-1.5"
                        >
                          Overs
                        </label>
                        <input
                          id="team-a-overs"
                          type="number"
                          step="0.1"
                          min="0.1"
                          max="6"
                          inputMode="decimal"
                          value={oversA}
                          onChange={(e) => setOversA(e.target.value)}
                          placeholder="6.0"
                          className="w-full min-h-[44px] rounded-lg bg-[#18181b] border border-zinc-800 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Team B Inputs */}
                  <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-3">
                    <p className="text-xs font-semibold text-zinc-200 truncate">
                      {activeFixture.teamB}
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="team-b-runs"
                          className="block text-[11px] text-zinc-400 mb-1.5"
                        >
                          Runs
                        </label>
                        <input
                          id="team-b-runs"
                          type="number"
                          min="0"
                          inputMode="numeric"
                          value={runsB}
                          onChange={(e) => handleRunsChange('B', e.target.value)}
                          placeholder="0"
                          className="w-full min-h-[44px] rounded-lg bg-[#18181b] border border-zinc-800 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="team-b-overs"
                          className="block text-[11px] text-zinc-400 mb-1.5"
                        >
                          Overs
                        </label>
                        <input
                          id="team-b-overs"
                          type="number"
                          step="0.1"
                          min="0.1"
                          max="6"
                          inputMode="decimal"
                          value={oversB}
                          onChange={(e) => setOversB(e.target.value)}
                          placeholder="6.0"
                          className="w-full min-h-[44px] rounded-lg bg-[#18181b] border border-zinc-800 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Winner Selector */}
                  <div>
                    <label
                      htmlFor="admin-winner-select"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Winner
                    </label>
                    <select
                      id="admin-winner-select"
                      value={winner}
                      onChange={(e) => setWinner(e.target.value)}
                      className="w-full min-h-[44px] rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-xs font-medium text-zinc-100 focus:border-emerald-500 focus:outline-none"
                    >
                      <option value={activeFixture.teamA}>
                        {activeFixture.teamA}
                      </option>
                      <option value={activeFixture.teamB}>
                        {activeFixture.teamB}
                      </option>
                      <option value="Tie">Tie (+1 pt each)</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="min-h-[48px] w-full rounded-lg bg-emerald-500 px-4 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : 'Save Result'}
                  </button>
                </form>
              )}

              {/* Section 2: Add / Update Player Stats */}
              {section === 'player' && (
                <form onSubmit={handlePlayerSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="admin-player-select"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Player
                    </label>
                    <select
                      id="admin-player-select"
                      value={selectedPlayerId}
                      onChange={(e) => setSelectedPlayerId(e.target.value)}
                      className="w-full min-h-[44px] rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-xs font-medium text-zinc-100 focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="__new__">+ Add New Player</option>
                      {players.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.team})
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedPlayerId === '__new__' && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="new-player-name"
                          className="block text-[11px] text-zinc-400 mb-1.5"
                        >
                          Player Name
                        </label>
                        <input
                          id="new-player-name"
                          type="text"
                          value={newPlayerName}
                          onChange={(e) => setNewPlayerName(e.target.value)}
                          placeholder="Full name"
                          className="w-full min-h-[44px] rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="new-player-team"
                          className="block text-[11px] text-zinc-400 mb-1.5"
                        >
                          Team
                        </label>
                        <select
                          id="new-player-team"
                          value={newPlayerTeam}
                          onChange={(e) => setNewPlayerTeam(e.target.value)}
                          className="w-full min-h-[44px] rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none"
                        >
                          {teams.map((t) => (
                            <option key={t.id} value={t.name}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="stat-matches"
                        className="block text-[11px] text-zinc-400 mb-1.5"
                      >
                        +Matches
                      </label>
                      <input
                        id="stat-matches"
                        type="number"
                        min="0"
                        inputMode="numeric"
                        value={addMatches}
                        onChange={(e) => setAddMatches(e.target.value)}
                        className="w-full min-h-[44px] rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="stat-runs"
                        className="block text-[11px] text-zinc-400 mb-1.5"
                      >
                        +Runs
                      </label>
                      <input
                        id="stat-runs"
                        type="number"
                        min="0"
                        inputMode="numeric"
                        value={addRuns}
                        onChange={(e) => setAddRuns(e.target.value)}
                        className="w-full min-h-[44px] rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="stat-balls"
                        className="block text-[11px] text-zinc-400 mb-1.5"
                      >
                        +Balls Faced
                      </label>
                      <input
                        id="stat-balls"
                        type="number"
                        min="0"
                        inputMode="numeric"
                        value={addBalls}
                        onChange={(e) => setAddBalls(e.target.value)}
                        className="w-full min-h-[44px] rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="stat-wickets"
                        className="block text-[11px] text-zinc-400 mb-1.5"
                      >
                        +Wickets
                      </label>
                      <input
                        id="stat-wickets"
                        type="number"
                        min="0"
                        inputMode="numeric"
                        value={addWickets}
                        onChange={(e) => setAddWickets(e.target.value)}
                        className="w-full min-h-[44px] rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="stat-runs-conceded"
                        className="block text-[11px] text-zinc-400 mb-1.5"
                      >
                        +Runs Conceded
                      </label>
                      <input
                        id="stat-runs-conceded"
                        type="number"
                        min="0"
                        inputMode="numeric"
                        value={addRunsConceded}
                        onChange={(e) => setAddRunsConceded(e.target.value)}
                        className="w-full min-h-[44px] rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="stat-overs-bowled"
                        className="block text-[11px] text-zinc-400 mb-1.5"
                      >
                        +Overs Bowled
                      </label>
                      <input
                        id="stat-overs-bowled"
                        type="number"
                        step="0.1"
                        min="0"
                        inputMode="decimal"
                        value={addOversBowled}
                        onChange={(e) => setAddOversBowled(e.target.value)}
                        className="w-full min-h-[44px] rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="min-h-[48px] w-full rounded-lg bg-emerald-500 px-4 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
                  >
                    {saving
                      ? 'Saving...'
                      : selectedPlayerId === '__new__'
                        ? 'Add Player & Save'
                        : 'Update Player Stats'}
                  </button>
                </form>
              )}

              {/* Section 3: Registered Teams List */}
              {section === 'registrations' && (
                <div className="space-y-3">
                  {registrations.length === 0 ? (
                    <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-6 text-center space-y-2">
                      <Users className="mx-auto h-6 w-6 text-zinc-600" />
                      <p className="text-xs font-medium text-zinc-400">
                        No teams registered yet.
                      </p>
                    </div>
                  ) : (
                    registrations.map((reg) => (
                      <div
                        key={reg.id}
                        className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-zinc-100 truncate">
                            {reg.teamName}
                          </p>
                          <span className="shrink-0 rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                            {reg.squadSize} Players
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400">
                          Captain: <span className="text-zinc-200">{reg.captainName}</span>
                        </p>
                        <p className="font-mono text-xs text-zinc-400">
                          {reg.whatsappNumber}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
