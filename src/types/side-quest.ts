export type SideQuestStatus = 'offered' | 'accepted' | 'declined' | 'completed';

export type SideQuest = {
  id: string;
  questDate: string;
  title: string;
  exp: number;
  status: SideQuestStatus;
};
