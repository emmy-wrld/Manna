import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Controls how a notification behaves if it fires while the app is
// already open in the foreground.
export function configureNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function requestNotificationPermissions() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('manna-alarms', {
      name: 'Manna Altar Alarms',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
    });
  }

  return finalStatus === 'granted';
}

const ALARM_IDENTIFIERS = {
  familyAltar: 'manna-family-altar-alarm',
  quietTime: 'manna-quiet-time-alarm',
};

const ALARM_CONTENT = {
  familyAltar: {
    title: '🕊️ Family Morning Altar',
    body: "It's time to gather your household at the altar.",
  },
  quietTime: {
    title: '🔥 Personal Quiet Time',
    body: 'Your secret place is waiting for you.',
  },
};

// Schedules a daily repeating local alarm at the given hour/minute (24h,
// device-local time). Cancels any existing schedule for that alarm first —
// otherwise both the old and new time would keep firing side by side.
export async function scheduleDailyAlarm(type, hour, minute) {
  const identifier = ALARM_IDENTIFIERS[type];
  if (!identifier) throw new Error(`Unknown alarm type "${type}"`);

  await Notifications.cancelScheduledNotificationAsync(identifier).catch(() => {});

  await Notifications.scheduleNotificationAsync({
    identifier,
    content: {
      ...ALARM_CONTENT[type],
      data: { screen: type === 'familyAltar' ? 'FamilyAltar' : 'QuietTime' },
      sound: 'default',
    },
    trigger: {
      hour,
      minute,
      repeats: true,
    },
  });
}

export async function cancelAlarm(type) {
  const identifier = ALARM_IDENTIFIERS[type];
  if (!identifier) throw new Error(`Unknown alarm type "${type}"`);
  await Notifications.cancelScheduledNotificationAsync(identifier).catch(() => {});
}

// Reads back what's currently scheduled on the device, keyed by alarm type,
// so a settings screen can reflect real state instead of guessing.
export async function getScheduledAlarms() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();

  return scheduled.reduce((acc, item) => {
    const match = Object.entries(ALARM_IDENTIFIERS).find(
      ([, identifier]) => identifier === item.identifier
    );
    if (match) {
      acc[match[0]] = item.trigger;
    }
    return acc;
  }, {});
}