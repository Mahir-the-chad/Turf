import { MatchFixture, PlayerStat, TeamStanding } from '../types';

/**
 * Converts cricket overs notation (e.g. 5.4 = 5 overs, 4 balls) to decimal overs (5.6667).
 * Whole numbers (e.g. 6) remain exact.
 */
export function oversToDecimal(overs: number): number {
  if (!Number.isFinite(overs) || overs <= 0) return 0;
  const whole = Math.floor(overs);
  const balls = Math.round((overs - whole) * 10);
  if (balls >= 0 && balls <= 5) {
    return whole + balls / 6;
  }
  return overs;
}

export function calculateNRR(
  runsFor: number,
  oversFaced: number,
  runsAgainst: number,
  oversBowled: number
): number {
  const rateFor = oversFaced > 0 ? runsFor / oversFaced : 0;
  const rateAgainst = oversBowled > 0 ? runsAgainst / oversBowled : 0;
  return Number((rateFor - rateAgainst).toFixed(3));
}

export function calculateSR(runs: number, ballsFaced: number): number {
  if (ballsFaced <= 0) return 0;
  return Number(((runs / ballsFaced) * 100).toFixed(1));
}

export function calculateEcon(runsConceded: number, oversBowled: number): number {
  const decOvers = oversToDecimal(oversBowled);
  if (decOvers <= 0) return 0;
  return Number((runsConceded / decOvers).toFixed(2));
}

export function calculateMVP(player: Pick<PlayerStat, 'runs' | 'wickets'>): number {
  return player.runs + player.wickets * 20;
}

export function formatNRR(nrr: number): string {
  const safe = Number.isFinite(nrr) ? nrr : 0;
  return `${safe >= 0 ? '+' : ''}${safe.toFixed(3)}`;
}

export function sortTeams(teams: TeamStanding[]): TeamStanding[] {
  return [...teams].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.nrr !== a.nrr) return b.nrr - a.nrr;
    return b.won - a.won;
  });
}

export function applyMatchResultToTeams(
  teams: TeamStanding[],
  previousFixture: MatchFixture,
  updatedFixture: MatchFixture
): TeamStanding[] {
  const nextTeams = teams.map((t) => ({ ...t }));

  const findTeam = (name: string) => nextTeams.find((t) => t.name === name);

  // Reverse previous result if this match was already counted as DONE
  if (
    previousFixture.status === 'DONE' &&
    typeof previousFixture.runsA === 'number' &&
    typeof previousFixture.oversA === 'number' &&
    typeof previousFixture.runsB === 'number' &&
    typeof previousFixture.oversB === 'number'
  ) {
    const prevA = findTeam(previousFixture.teamA);
    const prevB = findTeam(previousFixture.teamB);
    const decOversA = oversToDecimal(previousFixture.oversA);
    const decOversB = oversToDecimal(previousFixture.oversB);

    if (prevA && prevB) {
      prevA.played = Math.max(0, prevA.played - 1);
      prevB.played = Math.max(0, prevB.played - 1);

      if (previousFixture.winner === previousFixture.teamA) {
        prevA.won = Math.max(0, prevA.won - 1);
        prevA.points = Math.max(0, prevA.points - 2);
        prevB.lost = Math.max(0, prevB.lost - 1);
      } else if (previousFixture.winner === previousFixture.teamB) {
        prevB.won = Math.max(0, prevB.won - 1);
        prevB.points = Math.max(0, prevB.points - 2);
        prevA.lost = Math.max(0, prevA.lost - 1);
      } else if (previousFixture.winner === 'Tie') {
        prevA.points = Math.max(0, prevA.points - 1);
        prevB.points = Math.max(0, prevB.points - 1);
      }

      prevA.runsFor = Math.max(0, prevA.runsFor - previousFixture.runsA);
      prevA.oversFaced = Math.max(0, prevA.oversFaced - decOversA);
      prevA.runsAgainst = Math.max(0, prevA.runsAgainst - previousFixture.runsB);
      prevA.oversBowled = Math.max(0, prevA.oversBowled - decOversB);

      prevB.runsFor = Math.max(0, prevB.runsFor - previousFixture.runsB);
      prevB.oversFaced = Math.max(0, prevB.oversFaced - decOversB);
      prevB.runsAgainst = Math.max(0, prevB.runsAgainst - previousFixture.runsA);
      prevB.oversBowled = Math.max(0, prevB.oversBowled - decOversA);
    }
  }

  // Apply new result
  if (
    updatedFixture.status === 'DONE' &&
    typeof updatedFixture.runsA === 'number' &&
    typeof updatedFixture.oversA === 'number' &&
    typeof updatedFixture.runsB === 'number' &&
    typeof updatedFixture.oversB === 'number'
  ) {
    const teamA = findTeam(updatedFixture.teamA);
    const teamB = findTeam(updatedFixture.teamB);
    const decOversA = oversToDecimal(updatedFixture.oversA);
    const decOversB = oversToDecimal(updatedFixture.oversB);

    if (teamA && teamB) {
      teamA.played += 1;
      teamB.played += 1;

      if (updatedFixture.winner === updatedFixture.teamA) {
        teamA.won += 1;
        teamA.points += 2;
        teamB.lost += 1;
      } else if (updatedFixture.winner === updatedFixture.teamB) {
        teamB.won += 1;
        teamB.points += 2;
        teamA.lost += 1;
      } else if (updatedFixture.winner === 'Tie') {
        teamA.points += 1;
        teamB.points += 1;
      }

      teamA.runsFor += updatedFixture.runsA;
      teamA.oversFaced = Number((teamA.oversFaced + decOversA).toFixed(4));
      teamA.runsAgainst += updatedFixture.runsB;
      teamA.oversBowled = Number((teamA.oversBowled + decOversB).toFixed(4));

      teamB.runsFor += updatedFixture.runsB;
      teamB.oversFaced = Number((teamB.oversFaced + decOversB).toFixed(4));
      teamB.runsAgainst += updatedFixture.runsA;
      teamB.oversBowled = Number((teamB.oversBowled + decOversA).toFixed(4));

      teamA.nrr = calculateNRR(
        teamA.runsFor,
        teamA.oversFaced,
        teamA.runsAgainst,
        teamA.oversBowled
      );
      teamB.nrr = calculateNRR(
        teamB.runsFor,
        teamB.oversFaced,
        teamB.runsAgainst,
        teamB.oversBowled
      );
    }
  }

  return sortTeams(nextTeams);
}

export const DEFAULT_TEAMS: TeamStanding[] = [
  {
    id: 'andheri-avengers',
    name: 'Andheri Avengers',
    played: 1,
    won: 1,
    lost: 0,
    points: 2,
    runsFor: 82,
    oversFaced: 6,
    runsAgainst: 58,
    oversBowled: 6,
    nrr: 4.0,
  },
  {
    id: 'borivali-blasters',
    name: 'Borivali Blasters',
    played: 1,
    won: 1,
    lost: 0,
    points: 2,
    runsFor: 76,
    oversFaced: 6,
    runsAgainst: 64,
    oversBowled: 6,
    nrr: 2.0,
  },
  {
    id: 'dahisar-dynamos',
    name: 'Dahisar Dynamos',
    played: 1,
    won: 1,
    lost: 0,
    points: 2,
    runsFor: 69,
    oversFaced: 5.6667,
    runsAgainst: 68,
    oversBowled: 6,
    nrr: 0.843,
  },
  {
    id: 'malad-mavericks',
    name: 'Malad Mavericks',
    played: 1,
    won: 0,
    lost: 1,
    points: 0,
    runsFor: 68,
    oversFaced: 6,
    runsAgainst: 69,
    oversBowled: 5.6667,
    nrr: -0.843,
  },
  {
    id: 'kandivali-kings',
    name: 'Kandivali Kings',
    played: 1,
    won: 0,
    lost: 1,
    points: 0,
    runsFor: 64,
    oversFaced: 6,
    runsAgainst: 76,
    oversBowled: 6,
    nrr: -2.0,
  },
  {
    id: 'goregaon-gladiators',
    name: 'Goregaon Gladiators',
    played: 1,
    won: 0,
    lost: 1,
    points: 0,
    runsFor: 58,
    oversFaced: 6,
    runsAgainst: 82,
    oversBowled: 6,
    nrr: -4.0,
  },
];

export const DEFAULT_FIXTURES: MatchFixture[] = [
  {
    id: 'm1',
    matchNo: 1,
    teamA: 'Borivali Blasters',
    teamB: 'Kandivali Kings',
    timeSlot: 'Dec 19 • 7:00 PM',
    status: 'DONE',
    runsA: 76,
    oversA: 6.0,
    runsB: 64,
    oversB: 6.0,
    winner: 'Borivali Blasters',
    scoreSummary: 'Blasters 76 (6.0) • Kings 64 (6.0) — Borivali Blasters won',
  },
  {
    id: 'm2',
    matchNo: 2,
    teamA: 'Malad Mavericks',
    teamB: 'Dahisar Dynamos',
    timeSlot: 'Dec 19 • 7:45 PM',
    status: 'DONE',
    runsA: 68,
    oversA: 6.0,
    runsB: 69,
    oversB: 5.4,
    winner: 'Dahisar Dynamos',
    scoreSummary: 'Mavericks 68 (6.0) • Dynamos 69 (5.4) — Dahisar Dynamos won',
  },
  {
    id: 'm3',
    matchNo: 3,
    teamA: 'Andheri Avengers',
    teamB: 'Goregaon Gladiators',
    timeSlot: 'Dec 19 • 8:30 PM',
    status: 'DONE',
    runsA: 82,
    oversA: 6.0,
    runsB: 58,
    oversB: 6.0,
    winner: 'Andheri Avengers',
    scoreSummary: 'Avengers 82 (6.0) • Gladiators 58 (6.0) — Andheri Avengers won',
  },
  {
    id: 'm4',
    matchNo: 4,
    teamA: 'Borivali Blasters',
    teamB: 'Dahisar Dynamos',
    timeSlot: 'Dec 19 • 9:15 PM',
    status: 'LIVE',
    scoreSummary: 'Blasters 44/1 (3.4 ov) • 1st Innings underway',
  },
  {
    id: 'm5',
    matchNo: 5,
    teamA: 'Kandivali Kings',
    teamB: 'Malad Mavericks',
    timeSlot: 'Dec 20 • 7:00 PM',
    status: 'UPCOMING',
    scoreSummary: 'Scheduled • Toss at 6:45 PM',
  },
  {
    id: 'm6',
    matchNo: 6,
    teamA: 'Andheri Avengers',
    teamB: 'Borivali Blasters',
    timeSlot: 'Dec 20 • 7:45 PM',
    status: 'UPCOMING',
    scoreSummary: 'Scheduled • Toss at 7:30 PM',
  },
];

export const DEFAULT_PLAYERS: PlayerStat[] = [
  {
    id: 'p1',
    name: 'Rohan Sawant',
    team: 'Borivali Blasters',
    matches: 2,
    runs: 64,
    ballsFaced: 31,
    wickets: 1,
    runsConceded: 18,
    oversBowled: 2.0,
    strikeRate: 206.5,
    economy: 9.0,
  },
  {
    id: 'p2',
    name: 'Pratik Deshmukh',
    team: 'Dahisar Dynamos',
    matches: 2,
    runs: 42,
    ballsFaced: 22,
    wickets: 3,
    runsConceded: 24,
    oversBowled: 3.0,
    strikeRate: 190.9,
    economy: 8.0,
  },
  {
    id: 'p3',
    name: 'Omkar Jadhav',
    team: 'Borivali Blasters',
    matches: 2,
    runs: 18,
    ballsFaced: 11,
    wickets: 4,
    runsConceded: 28,
    oversBowled: 4.0,
    strikeRate: 163.6,
    economy: 7.0,
  },
  {
    id: 'p4',
    name: 'Siddhesh Patil',
    team: 'Andheri Avengers',
    matches: 2,
    runs: 58,
    ballsFaced: 26,
    wickets: 0,
    runsConceded: 0,
    oversBowled: 0,
    strikeRate: 223.1,
    economy: 0,
  },
  {
    id: 'p5',
    name: 'Atharva Kulkarni',
    team: 'Kandivali Kings',
    matches: 2,
    runs: 51,
    ballsFaced: 29,
    wickets: 1,
    runsConceded: 22,
    oversBowled: 2.0,
    strikeRate: 175.9,
    economy: 11.0,
  },
  {
    id: 'p6',
    name: 'Nikhil Chavan',
    team: 'Malad Mavericks',
    matches: 2,
    runs: 47,
    ballsFaced: 25,
    wickets: 2,
    runsConceded: 31,
    oversBowled: 3.0,
    strikeRate: 188.0,
    economy: 10.33,
  },
  {
    id: 'p7',
    name: 'Yash Shetty',
    team: 'Goregaon Gladiators',
    matches: 2,
    runs: 36,
    ballsFaced: 23,
    wickets: 2,
    runsConceded: 27,
    oversBowled: 3.0,
    strikeRate: 156.5,
    economy: 9.0,
  },
  {
    id: 'p8',
    name: 'Tejas More',
    team: 'Andheri Avengers',
    matches: 2,
    runs: 24,
    ballsFaced: 14,
    wickets: 3,
    runsConceded: 21,
    oversBowled: 3.0,
    strikeRate: 171.4,
    economy: 7.0,
  },
];
