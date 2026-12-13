import { File, Paths } from "expo-file-system";
import * as Notifications from "expo-notifications";
import { useVideoPlayer } from "expo-video";
import type { State } from "./engine";
const file = () => new File(Paths.document, "detour-v1.json");
export function read() {
  const f = file();
  return f.exists ? f.textSync() : null;
}
export function write(raw: string) {
  const f = file();
  if (!f.exists) f.create();
  f.write(raw);
}
export function useSound() {
  const player = useVideoPlayer(require("../assets/chime.wav"));
  return () => {
    player.replay();
    player.play();
  };
}
export const reminders = true;
export async function schedule(s: State) {
  if (
    (s.daily || s.weekly) &&
    !(await Notifications.requestPermissionsAsync()).granted
  )
    throw Error("Enable notifications in device settings.");
  await Notifications.cancelAllScheduledNotificationsAsync();
  const hour = s.quiet ? 12 : 19;
  if (s.daily)
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Your daily Detour",
        body: "A fresh adventure is waiting.",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute: 0,
      },
    });
  if (s.weekly)
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Passport challenge",
        body: "Try three different decks this week.",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: 2,
        hour,
        minute: 15,
      },
    });
}
