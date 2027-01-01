import type { FamilyMember } from '../types/app';

export type TurnPlayer = Pick<FamilyMember, 'id' | 'name' | 'avatarColor'>;

export interface TurnOutcome {
  playerId: string;
  isCorrect: boolean;
  surahNumber: number;
}

export interface PlayerTurnSummary {
  playerId: string;
  playerName: string;
  avatarColor: string;
  score: number;
  total: number;
  accuracyPercent: number;
  missedSurahNumbers: number[];
}

export interface FamilyTurnSummary {
  totalCorrect: number;
  totalQuestions: number;
  accuracyPercent: number;
  perPlayer: PlayerTurnSummary[];
}

export function buildTurnSchedule(
  players: TurnPlayer[],
  questionsPerPlayer: number
): TurnPlayer[] {
  const rounds = Math.max(0, Math.round(questionsPerPlayer) || 0);
  if (players.length === 0 || rounds === 0) {
    return [];
  }
  const schedule: TurnPlayer[] = [];
  for (let round = 0; round < rounds; round++) {
    for (const player of players) {
      schedule.push(player);
    }
  }
  return schedule;
}

export function summarizeFamilyResults(
  players: TurnPlayer[],
  outcomes: TurnOutcome[]
): FamilyTurnSummary {
  const perPlayer: PlayerTurnSummary[] = players.map((player) => {
    const mine = outcomes.filter((o) => o.playerId === player.id);
    const score = mine.filter((o) => o.isCorrect).length;
    const total = mine.length;
    const missedSurahNumbers = Array.from(
      new Set(mine.filter((o) => !o.isCorrect).map((o) => o.surahNumber))
    );
    return {
      playerId: player.id,
      playerName: player.name,
      avatarColor: player.avatarColor,
      score,
      total,
      accuracyPercent: total > 0 ? Math.round((score / total) * 100) : 0,
      missedSurahNumbers,
    };
  });

  const totalCorrect = outcomes.filter((o) => o.isCorrect).length;
  const totalQuestions = outcomes.length;
  const accuracyPercent =
    totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  return {
    totalCorrect,
    totalQuestions,
    accuracyPercent,
    perPlayer,
  };
}
