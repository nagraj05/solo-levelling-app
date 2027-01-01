import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { palette } from '@/constants/palette';
import { REMINDER_PREFIX, type Reminder } from '@/lib/reminders';

const CHANNEL = 'quest-reminders';
const supported = Platform.OS !== 'web';

if (supported) {
  // Also show a reminder that arrives while the app is open.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Android only shows the permission prompt once a channel exists. */
async function prepareChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Daily quest reminders',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 40, 90, 40, 90, 160],
    lightColor: palette.system,
  });
}

export async function canNotify() {
  return supported && (await Notifications.getPermissionsAsync()).granted;
}

export async function askToNotify() {
  if (!supported) return false;
  if (await canNotify()) return true;
  await prepareChannel();
  return (await Notifications.requestPermissionsAsync()).granted;
}

/**
 * Android drops an app's alarms when it is force-stopped, but Expo still lists them as scheduled.
 * So the first sync after each launch sets every alarm again. Setting one twice just replaces it.
 */
let alarmsRestored = false;

async function sync(reminders: Reminder[], completedToday: Set<string>) {
  const wanted = new Set(reminders.map((reminder) => reminder.id));
  const scheduled = new Set(
    (await Notifications.getAllScheduledNotificationsAsync())
      .map((request) => request.identifier)
      .filter((id) => id.startsWith(REMINDER_PREFIX)),
  );

  for (const id of scheduled) {
    if (!wanted.has(id)) await Notifications.cancelScheduledNotificationAsync(id);
  }

  // A reminder still in the notification list is out of date once its quest is done.
  for (const { request } of await Notifications.getPresentedNotificationsAsync()) {
    if (request.identifier.startsWith(REMINDER_PREFIX) && completedToday.has(String(request.content.data?.challengeId))) {
      await Notifications.dismissNotificationAsync(request.identifier);
    }
  }

  const missing = reminders.filter((reminder) => !alarmsRestored || !scheduled.has(reminder.id));
  if (!missing.length) return;
  await prepareChannel();
  for (const reminder of missing) {
    await Notifications.scheduleNotificationAsync({
      identifier: reminder.id,
      content: {
        title: reminder.title,
        subtitle: reminder.subtitle,
        body: reminder.body,
        color: palette.system,
        data: { challengeId: reminder.challengeId },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminder.at, channelId: CHANNEL },
    });
  }
  alarmsRestored = true;
}

let queue: Promise<void> = Promise.resolve();

/** Makes the phone's schedule match `reminders`. Runs one at a time, so quick changes cannot overlap. */
export function syncReminders(reminders: Reminder[], completedToday: Set<string>) {
  if (!supported) return queue;
  queue = queue
    .then(() => sync(reminders, completedToday))
    .catch((error) => console.warn('Could not update reminders', error));
  return queue;
}

/** Calls `open` with the quest whose reminder was tapped, including the tap that started the app. */
export function onReminderTap(open: (challengeId: string) => void) {
  if (!supported) return () => {};
  function handle(response: Notifications.NotificationResponse | null) {
    if (!response?.notification.request.identifier.startsWith(REMINDER_PREFIX)) return;
    const id = response.notification.request.content.data?.challengeId;
    Notifications.clearLastNotificationResponse();
    if (typeof id === 'string') open(id);
  }
  handle(Notifications.getLastNotificationResponse());
  const subscription = Notifications.addNotificationResponseReceivedListener(handle);
  return () => subscription.remove();
}
