export type SideQuestIdea = { key: string; title: string; exp: 10 | 15 };

/** Easy to medium: no equipment, a few minutes, and possible late in the day. Never reuse a key. */
export const sideQuestIdeas: SideQuestIdea[] = [
  { key: 'pushups', title: 'Do 15 push-ups', exp: 15 },
  { key: 'squats', title: 'Do 20 squats', exp: 15 },
  { key: 'situps', title: 'Do 15 sit-ups', exp: 15 },
  { key: 'plank', title: 'Hold a plank for 30 seconds', exp: 15 },
  { key: 'walk', title: 'Walk for 10 minutes', exp: 15 },
  { key: 'stairs', title: 'Climb 3 flights of stairs', exp: 15 },
  { key: 'jumping-jacks', title: 'Do 30 jumping jacks', exp: 15 },
  { key: 'stretch-5', title: 'Stretch for 5 minutes', exp: 10 },
  { key: 'balance', title: 'Balance on each leg for 30 seconds', exp: 10 },
  { key: 'water-glass', title: 'Drink a glass of water', exp: 10 },
  { key: 'fruit', title: 'Eat a piece of fruit', exp: 10 },
  { key: 'breathing', title: 'Breathe slowly for 3 minutes', exp: 10 },
  { key: 'sit-still', title: 'Sit in silence for 5 minutes', exp: 10 },
  { key: 'fresh-air', title: 'Spend 5 minutes outside', exp: 10 },
  { key: 'phone-away', title: 'Put your phone away for 20 minutes', exp: 15 },
  { key: 'neck', title: 'Loosen your neck and shoulders for 3 minutes', exp: 10 },
  { key: 'desk', title: 'Tidy your desk for 5 minutes', exp: 10 },
  { key: 'bed', title: 'Make your bed neatly', exp: 10 },
  { key: 'dishes', title: 'Wash the dishes in the sink', exp: 10 },
  { key: 'drawer', title: 'Clear out one drawer', exp: 15 },
  { key: 'throw-away', title: 'Throw away 5 things you don’t need', exp: 10 },
  { key: 'clothes', title: 'Lay out your clothes for tomorrow', exp: 10 },
  { key: 'photos', title: 'Delete 10 old photos', exp: 10 },
  { key: 'inbox', title: 'Clear 5 emails', exp: 10 },
  { key: 'unsubscribe', title: 'Unsubscribe from one mailing list', exp: 10 },
  { key: 'read', title: 'Read 5 pages of a book', exp: 15 },
  { key: 'new-word', title: 'Learn 3 new words', exp: 10 },
  { key: 'learn-topic', title: 'Read about something you know nothing about', exp: 10 },
  { key: 'poem', title: 'Memorize a short quote', exp: 10 },
  { key: 'journal', title: 'Write 5 lines about today', exp: 15 },
  { key: 'gratitude', title: 'Write down 3 good things from today', exp: 10 },
  { key: 'plan-tomorrow', title: 'Plan your top 3 tasks for tomorrow', exp: 10 },
  { key: 'goal', title: 'Write down one goal for this month', exp: 10 },
  { key: 'spending', title: 'Write down what you spent today', exp: 10 },
  { key: 'postponed', title: 'Do one small task you keep postponing', exp: 15 },
  { key: 'message-friend', title: 'Message a friend you haven’t talked to lately', exp: 10 },
  { key: 'call-family', title: 'Call someone in your family', exp: 15 },
  { key: 'thank', title: 'Thank someone and say why', exp: 10 },
  { key: 'help', title: 'Help someone without being asked', exp: 15 },
  { key: 'sketch', title: 'Draw something for 5 minutes', exp: 10 },
];

/** How many past offers must go by before a quest can come back. */
export const NO_REPEAT = 20;

export function pickSideQuest(recentKeys: string[], random = Math.random) {
  const recent = new Set(recentKeys.slice(0, NO_REPEAT));
  const fresh = sideQuestIdeas.filter((idea) => !recent.has(idea.key));
  return fresh[Math.floor(random() * fresh.length)];
}
