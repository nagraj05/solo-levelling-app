export type PenaltyStatus = 'issued' | 'seen' | 'completed';

/** One quest that was missed yesterday. Quests missed on the same day share one task. */
export type Penalty = {
  challengeId: string;
  challengeName: string;
  missedDate: string;
  title: string;
  /** Length of the streak that clearing it saves. */
  streak: number;
  status: PenaltyStatus;
};

/** A missed day that no longer breaks its quest's streak. */
export type SavedDay = { challengeId: string; missedDate: string };
