export type TabId = 'info' | 'table' | 'players' | 'matches' | 'register';

export type MatchStatus = 'LIVE' | 'UPCOMING' | 'DONE';

export interface Sponsor {
  name: string;
  role: string;
}

export interface TournamentConfig {
  tournamentId: string;
  name: string;
  dates: string;
  venueName: string;
  googleMapsUrl: string;
  entryFee: string;
  firstPrize: string;
  secondPrize: string;
  organizerPhone: string;
  upiId: string;
  rules: string[];
  sponsors: Sponsor[];
}

export interface TeamStanding {
  id: string;
  name: string;
  played: number;
  won: number;
  lost: number;
  points: number;
  runsFor: number;
  oversFaced: number;
  runsAgainst: number;
  oversBowled: number;
  nrr: number;
}

export interface MatchFixture {
  id: string;
  matchNo: number;
  teamA: string;
  teamB: string;
  timeSlot: string;
  status: MatchStatus;
  scoreSummary: string;
  runsA?: number;
  oversA?: number;
  runsB?: number;
  oversB?: number;
  winner?: string;
}

export interface PlayerStat {
  id: string;
  name: string;
  team: string;
  matches: number;
  runs: number;
  ballsFaced: number;
  wickets: number;
  runsConceded: number;
  oversBowled: number;
  strikeRate: number;
  economy: number;
}

export interface TeamRegistration {
  id: string;
  teamName: string;
  captainName: string;
  whatsappNumber: string;
  squadSize: 7 | 8;
  createdAt: string;
}

export interface TournamentDocument {
  teams: TeamStanding[];
  fixtures: MatchFixture[];
  players: PlayerStat[];
  registrations: TeamRegistration[];
}
