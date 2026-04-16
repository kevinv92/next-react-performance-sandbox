"use client";

import { createContext, useContext, useState } from "react";
import { ScenarioLayout } from "@/components/scenario/ScenarioLayout";
import { RenderTracker } from "@/components/scenario/RenderTracker";

// ── Split contexts — each owns its own slice ──────────────────────────────────
type User = { name: string; email: string };
const UserContext = createContext<User | null>(null);
function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("Missing UserContext");
  return ctx;
}

type NotificationsState = {
  notifications: string[];
  addNotification: (msg: string) => void;
};
const NotificationsContext = createContext<NotificationsState | null>(null);
function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("Missing NotificationsContext");
  return ctx;
}

// Only subscribed to UserContext — isolated from notification updates
function UserProfile() {
  const user = useUser();
  // eslint-disable-next-line react-hooks/purity -- intentional: simulates render work; with split contexts this only fires when user changes
  const start = performance.now();
  // eslint-disable-next-line react-hooks/purity
  while (performance.now() - start < 5) {}
  return (
    <div className="rounded-lg border border-gray-700 bg-gray-800 p-4 flex items-center justify-between">
      <div>
        <p className="text-xs text-gray-500 mb-0.5">Logged in as</p>
        <p className="font-semibold text-white">{user.name}</p>
        <p className="text-sm text-gray-400">{user.email}</p>
      </div>
      {/* Should stay at 1 — user never changes */}
      <RenderTracker label="UserProfile" />
    </div>
  );
}

function NotificationList() {
  const { notifications } = useNotifications();
  return (
    <div className="rounded-lg border border-gray-700 bg-gray-800 p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">Notifications ({notifications.length})</p>
        <RenderTracker label="NotificationList" />
      </div>
      {notifications.slice(-5).map((n, i) => (
        <p key={i} className="text-sm text-gray-300 font-mono">{n}</p>
      ))}
      {notifications.length === 0 && (
        <p className="text-xs text-gray-600 italic">No notifications yet</p>
      )}
    </div>
  );
}

function AddButton() {
  const { addNotification } = useNotifications();
  return (
    <button
      onClick={() => addNotification(`Alert at ${new Date().toLocaleTimeString()}`)}
      className="self-start rounded-md bg-green-700 hover:bg-green-600 text-white px-4 py-1.5 text-sm font-medium transition-colors"
    >
      Add notification
    </button>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function ContextThrashGood() {
  const [user] = useState({ name: "Kevin Arnold", email: "kevin@example.com" });
  const [notifications, setNotifications] = useState<string[]>([]);

  const addNotification = (msg: string) =>
    setNotifications((prev) => [...prev, msg]);

  return (
    // Two providers — each only notifies its own consumers
    <UserContext.Provider value={user}>
      <NotificationsContext.Provider value={{ notifications, addNotification }}>
        <ScenarioLayout
          title="Context Thrashing"
          variant="good"
          slug="context-thrash"
          why={{
            headline:
              "Split into UserContext and NotificationsContext. Updating notifications only re-renders NotificationList.",
            points: [
              "UserContext holds only user data — it never changes after mount",
              "NotificationsContext holds notifications + addNotification — updates are isolated",
              "useContext(UserContext) consumers never see NotificationsContext updates",
              "UserProfile's render count stays at 1 no matter how many notifications are added",
            ],
            note: "Further options: Zustand/Jotai atoms, Redux selectors, or use-context-selector for fine-grained subscriptions.",
          }}
          guides={[
            {
              tool: "react-profiler",
              steps: [
                "⚛ Profiler → ● Record → add 5 notifications → ■ Stop",
                "In the flamegraph: UserProfile is gray on every notification commit",
                "Only NotificationList and AddButton are highlighted",
                "Compare the commit bar heights: much smaller without UserProfile's 5ms",
              ],
              lookFor: {
                bad: "UserProfile highlighted on every commit. 5ms wasted each time.",
                good: "UserProfile gray on all commits after the first. Zero wasted work.",
              },
            },
            {
              tool: "react-profiler",
              steps: [
                "In Components tab, click UserProfile",
                "Hooks section shows: only UserContext is listed",
                "No mention of NotificationsContext — it's not subscribed at all",
              ],
              lookFor: {
                bad: "UserProfile shows AppContext as its hook — subscribed to everything.",
                good: "UserProfile shows only UserContext — scoped subscription.",
              },
            },
          ]}
          metrics={
            <div className="flex flex-wrap gap-6 text-sm">
              <div className="flex flex-col gap-0.5">
                <p className="text-xs text-gray-500">Notifications added</p>
                <p className="text-2xl font-mono font-bold text-white">{notifications.length}</p>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-xs text-gray-500">UserProfile wasted renders</p>
                <p className="text-2xl font-mono font-bold text-green-400">0</p>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-xs text-gray-500">ms saved (est.)</p>
                <p className="text-2xl font-mono font-bold text-green-400">{notifications.length * 5}</p>
              </div>
            </div>
          }
        >
          <div className="flex flex-col gap-4">
            <UserProfile />
            <AddButton />
            <NotificationList />
          </div>
        </ScenarioLayout>
      </NotificationsContext.Provider>
    </UserContext.Provider>
  );
}
