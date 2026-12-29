export type TargetType = 'binary' | 'numeric';

export type Challenge = {
  id: string;
  userId: string | null;
  name: string;
  description: string;
  icon: string;
  color: string;
  startDate: string;
  reason: string;
  targetType: TargetType;
  targetValue: number;
  targetUnit: string;
  reminderTime: string;
  status: 'active' | 'completed' | 'restarted';
  createdAt: string;
  updatedAt: string;
  completedDays: number;
  todayCompleted: boolean;
};

export type CreateChallengeInput = Omit<
  Challenge,
  'id' | 'userId' | 'status' | 'createdAt' | 'updatedAt' | 'completedDays' | 'todayCompleted'
>;

export type DailyEntry = {
  id: string;
  challengeId: string;
  entryDate: string;
  value: number;
  completedAt: string;
};
