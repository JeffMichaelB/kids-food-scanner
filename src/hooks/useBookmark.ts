import { Platform } from "react-native";
import * as Haptics from "expo-haptics";
import * as Notifications from "expo-notifications";
import { isPast, subMinutes } from "date-fns";

// Conference bookmarking removed; keep a no-op hook to satisfy imports if any remain
import { registerForPushNotificationsAsync } from "@/utils/registerForPushNotificationsAsync";
import { formatSession } from "@/utils/sessions";
import { Session } from "@/types";

export function useBookmark() {
  const toggleBookmarked = async () => {};
  const bookmarks: Array<{ sessionId: string; notificationId?: string }> = [];
  const allSessions: any = { sessions: [] };

  const scheduleNotification = async (session: Session) => {
    const fiveMinutesTillSession = subMinutes(new Date(session.startsAt), 5);

    if (isPast(fiveMinutesTillSession)) {
      return undefined;
    }

    const status = await registerForPushNotificationsAsync();

    if (status === "granted") {
      return Notifications.scheduleNotificationAsync({
        content: {
          title: `"${session.title}" starts in 5 minutes`,
          data: {
            url: `/talk/${session.id}`,
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: fiveMinutesTillSession,
        },
      });
    }
  };

  const toggleBookmark = async (session: Session, withHaptics = true) => {
    if (Platform.OS !== "web" && withHaptics) {
      Haptics.selectionAsync();
    }

    const currentBookmark = bookmarks.find((b) => b.sessionId === session.id);

    if (currentBookmark) {
      // Remove bookmark and cancel notification
      if (currentBookmark.notificationId) {
        await Notifications.cancelScheduledNotificationAsync(
          currentBookmark.notificationId,
        );
      }
      await toggleBookmarked();
    } else {
      // Add bookmark and schedule notification
      const notificationId = await scheduleNotification(session);
      await toggleBookmarked();
    }
  };

  const isBookmarked = (_sessionId: string) => false;

  const getBookmark = (_sessionId: string) => undefined;

  const getSessionById = (_sessionId: string): Session | undefined => undefined;

  const toggleBookmarkById = async (sessionId: string, withHaptics = true) => {
    const session = getSessionById(sessionId);
    if (session) {
      await toggleBookmark(session, withHaptics);
    }
  };

  return {
    toggleBookmark,
    toggleBookmarkById,
    isBookmarked,
    getBookmark,
    getSessionById,
    bookmarks,
  };
}
