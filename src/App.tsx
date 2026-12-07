import { useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import {
  Info,
  Trophy,
  Users,
  Calendar,
  UserPlus,
  Lock,
} from 'lucide-react';
import { db } from './firebase';
import {
  MatchFixture,
  PlayerStat,
  TabId,
  TeamRegistration,
  TeamStanding,
  TournamentConfig,
  TournamentDocument,
} from './types';
import {
  DEFAULT_FIXTURES,
  DEFAULT_PLAYERS,
  DEFAULT_TEAMS,
  applyMatchResultToTeams,
} from './data/seedData';
import { InfoTab } from './components/InfoTab';
import { TableTab } from './components/TableTab';
import { PlayersTab } from './components/PlayersTab';
import { MatchesTab } from './components/MatchesTab';
import { RegisterTab } from './components/RegisterTab';
import { AdminModal } from './components/AdminModal';

export const TOURNAMENT_CONFIG: TournamentConfig = {
  tournamentId: 'borivali-night-league',
  name: 'Borivali Night Turf League',
  dates: 'Dec 19–20, 2026 • 7:00 PM',
  venueName: 'JS Turf, Borivali West',
  googleMapsUrl: 'https://maps.google.com/?q=JS+Turf+Borivali+West',
  entryFee: '₹2,500',
  firstPrize: '₹15,000',
  secondPrize: '₹7,000',
  organizerPhone: '919876543210',
  upiId: 'organizer@upi',
  rules: [
    '6 overs per side, max 2 overs per bowler',
    '8 players per squad (7 playing + 1 sub)',
    'Strict under-arm bowling; above-waist full toss = No-Ball',
    'Umpire decision is final; report 20 mins before match',
  ],
  sponsors: [
    { name: 'TurfFuel Cafe', role: 'Title Sponsor' },
    { name: 'WillowCraft Sports', role: 'Kit Partner' },
  ],
};

const NAV_TABS: { id: TabId; label: string; icon: typeof Info }[] = [
  { id: 'info', label: 'Info', icon: Info },
  { id: 'table', label: 'Table', icon: Trophy },
  { id: 'players', label: 'Players', icon: Users },
  { id: 'matches', label: 'Matches', icon: Calendar },
  { id: 'register', label: 'Register', icon: UserPlus },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('info');
  const [adminOpen, setAdminOpen] = useState(false);

  const [teams, setTeams] = useState<TeamStanding[]>(DEFAULT_TEAMS);
  const [fixtures, setFixtures] = useState<MatchFixture[]>(DEFAULT_FIXTURES);
  const [players, setPlayers] = useState<PlayerStat[]>(DEFAULT_PLAYERS);
  const [registrations, setRegistrations] = useState<TeamRegistration[]>([]);

  useEffect(() => {
    const tournamentRef = doc(db, 'tournaments', TOURNAMENT_CONFIG.tournamentId);

    const unsubscribe = onSnapshot(
      tournamentRef,
      async (snapshot) => {
        if (!snapshot.exists()) {
          const initialPayload: TournamentDocument = {
            teams: DEFAULT_TEAMS,
            fixtures: DEFAULT_FIXTURES,
            players: DEFAULT_PLAYERS,
            registrations: [],
          };
          try {
            await setDoc(tournamentRef, initialPayload, { merge: true });
          } catch (err) {
            console.error('Failed to seed tournament document:', err);
          }
          return;
        }

        const data = snapshot.data() as Partial<TournamentDocument>;
        const needsBackfill =
          !Array.isArray(data.teams) ||
          !Array.isArray(data.fixtures) ||
          !Array.isArray(data.players);

        if (needsBackfill) {
          const patch: Partial<TournamentDocument> = {};
          if (!Array.isArray(data.teams)) patch.teams = DEFAULT_TEAMS;
          if (!Array.isArray(data.fixtures)) patch.fixtures = DEFAULT_FIXTURES;
          if (!Array.isArray(data.players)) patch.players = DEFAULT_PLAYERS;
          if (!Array.isArray(data.registrations)) patch.registrations = [];
          try {
            await setDoc(tournamentRef, patch, { merge: true });
          } catch (err) {
            console.error('Failed to backfill tournament document:', err);
          }
        }

        setTeams(Array.isArray(data.teams) ? data.teams : DEFAULT_TEAMS);
        setFixtures(
          Array.isArray(data.fixtures) ? data.fixtures : DEFAULT_FIXTURES
        );
        setPlayers(Array.isArray(data.players) ? data.players : DEFAULT_PLAYERS);
        setRegistrations(
          Array.isArray(data.registrations) ? data.registrations : []
        );
      },
      (err) => {
        console.error('Firestore listener error:', err);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleRegisterTeam = async (registration: TeamRegistration) => {
    const tournamentRef = doc(db, 'tournaments', TOURNAMENT_CONFIG.tournamentId);
    const nextRegistrations = [registration, ...registrations];
    setRegistrations(nextRegistrations);
    await setDoc(
      tournamentRef,
      { registrations: nextRegistrations },
      { merge: true }
    );
  };

  const handleSaveMatchResult = async (
    fixtureId: string,
    runsA: number,
    oversA: number,
    runsB: number,
    oversB: number,
    winner: string
  ) => {
    const prevFixture = fixtures.find((f) => f.id === fixtureId);
    if (!prevFixture) return;

    const shortName = (name: string) => {
      const parts = name.trim().split(' ');
      return parts.length > 1 ? parts[parts.length - 1] : name;
    };

    const resultText =
      winner === 'Tie' ? 'Match Tied' : `${winner} won`;

    const updatedFixture: MatchFixture = {
      ...prevFixture,
      status: 'DONE',
      runsA,
      oversA,
      runsB,
      oversB,
      winner,
      scoreSummary: `${shortName(prevFixture.teamA)} ${runsA} (${oversA.toFixed(
        1
      )}) • ${shortName(prevFixture.teamB)} ${runsB} (${oversB.toFixed(
        1
      )}) — ${resultText}`,
    };

    const nextFixtures = fixtures.map((f) =>
      f.id === fixtureId ? updatedFixture : f
    );
    const nextTeams = applyMatchResultToTeams(teams, prevFixture, updatedFixture);

    setFixtures(nextFixtures);
    setTeams(nextTeams);

    const tournamentRef = doc(db, 'tournaments', TOURNAMENT_CONFIG.tournamentId);
    await setDoc(
      tournamentRef,
      {
        fixtures: nextFixtures,
        teams: nextTeams,
      },
      { merge: true }
    );
  };

  const handleSavePlayerStats = async (updatedPlayers: PlayerStat[]) => {
    setPlayers(updatedPlayers);
    const tournamentRef = doc(db, 'tournaments', TOURNAMENT_CONFIG.tournamentId);
    await setDoc(tournamentRef, { players: updatedPlayers }, { merge: true });
  };

  return (
    <div className="min-h-screen w-full bg-[#09090b] text-zinc-100 overflow-x-hidden">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-[#09090b] sm:border-x sm:border-zinc-800/70">
        {/* Compact Sticky Top Bar */}
        <header className="sticky top-0 z-30 border-b border-zinc-800 bg-[#09090b]/95 backdrop-blur-md px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="truncate text-[15px] font-bold tracking-tight text-zinc-100">
                  {TOURNAMENT_CONFIG.name}
                </h1>
                <span className="shrink-0 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold tracking-wide text-emerald-400">
                  OPEN
                </span>
              </div>
              <p className="mt-1 truncate text-[11px] text-zinc-400">
                {TOURNAMENT_CONFIG.dates} · {TOURNAMENT_CONFIG.venueName}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              aria-label="Open admin panel"
              className="flex min-h-[44px] min-w-[44px] -mr-2 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-zinc-100"
            >
              <Lock className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Main Content Area (Only active tab rendered) */}
        <main className="flex-1 px-4 py-4 pb-24">
          {activeTab === 'info' && <InfoTab config={TOURNAMENT_CONFIG} />}
          {activeTab === 'table' && <TableTab teams={teams} />}
          {activeTab === 'players' && <PlayersTab players={players} />}
          {activeTab === 'matches' && <MatchesTab fixtures={fixtures} />}
          {activeTab === 'register' && (
            <RegisterTab
              config={TOURNAMENT_CONFIG}
              onRegisterTeam={handleRegisterTeam}
            />
          )}
        </main>

        {/* Fixed 5-Tab Bottom Navigation Bar constrained to max-w-md */}
        <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-40">
          <nav
            aria-label="Primary navigation"
            className="pointer-events-auto mx-auto w-full max-w-md border-t border-zinc-800 bg-[#09090b]/95 backdrop-blur-md pb-safe sm:border-x sm:border-zinc-800/70"
          >
            <div className="grid w-full grid-cols-5">
              {NAV_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 transition-colors ${
                      isActive
                        ? 'text-emerald-400'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" strokeWidth={isActive ? 2.25 : 1.75} />
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Admin Slide-Up Modal */}
        <AdminModal
          isOpen={adminOpen}
          onClose={() => setAdminOpen(false)}
          teams={teams}
          fixtures={fixtures}
          players={players}
          registrations={registrations}
          onSaveMatchResult={handleSaveMatchResult}
          onSavePlayerStats={handleSavePlayerStats}
        />
      </div>
    </div>
  );
}
