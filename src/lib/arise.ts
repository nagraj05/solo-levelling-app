import { clearGradeFor, getDungeon, getHunter, type ClearGrade } from '@/lib/system';
import type { SystemMessage } from '@/store/system-store';
import type { Challenge } from '@/types/challenge';

export type Clear = { id: string; name: string; completedDays: number; endDate: string; grade: ClearGrade; exp: number; shadow: string };

/** Every dungeon that has ended with a shadow, oldest first. */
export function getClears(challenges: Challenge[], today: string): Clear[] {
  return challenges
    .flatMap((challenge) => {
      const { phase, endDate } = getDungeon(challenge, today);
      const grade = phase === 'ended' ? clearGradeFor(challenge.completedDays) : null;
      if (!grade) return [];
      const { id, name, completedDays } = challenge;
      return [{ id, name, completedDays, endDate, grade: grade.grade, exp: grade.exp, shadow: grade.shadow }];
    })
    .sort((a, b) => a.endDate.localeCompare(b.endDate));
}

/**
 * One Arise scene for each new clear, followed by a level-up page when its bonus raised the level.
 * The bonuses already count by the time this runs, so they are taken away again and given back one by one.
 */
export function ariseMessages(
  clears: Clear[],
  { challenges, today, sideQuestExp, onArise }: { challenges: Challenge[]; today: string; sideQuestExp: number; onArise: (id: string) => void },
): SystemMessage | null {
  let held = clears.reduce((sum, clear) => sum + clear.exp, 0);
  const queue = clears.flatMap((clear) => {
    const before = getHunter(challenges, today, sideQuestExp - held);
    held -= clear.exp;
    const after = getHunter(challenges, today, sideQuestExp - held);
    const reward = `+${clear.exp} EXP`;

    const messages: SystemMessage[] = [
      {
        title: 'Dungeon cleared',
        body: clear.name,
        feedback: 'arise',
        arise: { clear, onArise: () => onArise(clear.id) },
      },
    ];
    if (after.level > before.level) {
      messages.push({
        title: 'Level up',
        body: `You have reached level ${after.level}.`,
        reward,
        feedback: 'level',
        levelUp: { before, after, reward },
      });
    }
    return messages;
  });
  return queue.reduceRight<SystemMessage | null>((next, message) => ({ ...message, next: next ?? undefined }), null);
}
