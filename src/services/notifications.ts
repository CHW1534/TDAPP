import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import type { Task } from "@/src/types/task";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const CHANNEL_ID = "reminders_v2";
const CUSTOM_SOUND = "tdapp_noti.mp3";

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Recordatorios",
      importance: 4, // AndroidImportance.HIGH
      sound: CUSTOM_SOUND,
    });
  }
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function cancelTaskReminders(taskId: string): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const prefix = `task-${taskId}-`;
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith(prefix))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  );
}

export async function scheduleTaskReminders(task: Task): Promise<void> {
  await cancelTaskReminders(task.id);
  if (task.completed || !task.dueAt) return;

  const granted = await requestNotificationPermissions();
  if (!granted) return;

  const now = Date.now();
  const oneHourBefore = task.dueAt - 60 * 60 * 1000;

  // 1. Notificación 1 hora antes
  if (oneHourBefore > now) {
    await Notifications.scheduleNotificationAsync({
      identifier: `task-${task.id}-1h`,
      content: {
        title: "Recordatorio en 1 hora",
        body: task.title,
        sound: CUSTOM_SOUND,
        data: { taskId: task.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(oneHourBefore),
        channelId: CHANNEL_ID,
      },
    });
  }

  // 2. Notificación al llegar el día / hora de la tarea
  if (task.dueAt > now) {
    await Notifications.scheduleNotificationAsync({
      identifier: `task-${task.id}-due`,
      content: {
        title: "Tarea programada para hoy",
        body: task.title,
        sound: CUSTOM_SOUND,
        data: { taskId: task.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(task.dueAt),
        channelId: CHANNEL_ID,
      },
    });
  }
}

export async function sendTestNotification(): Promise<void> {
  const granted = await requestNotificationPermissions();
  if (!granted) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "TDAPP • Recordatorio de prueba",
      body: "Así llegan tus avisos 1 hora antes y el día de tu tarea.",
      subtitle: "TDAPP",
      sound: CUSTOM_SOUND,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 2,
      channelId: CHANNEL_ID,
    },
  });
}
