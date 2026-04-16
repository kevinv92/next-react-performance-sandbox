"use client";

import { createContext, useContext, useState } from "react";
import { ScenarioLayout } from "@/components/scenario/ScenarioLayout";
import { RenderTracker } from "@/components/scenario/RenderTracker";

// ── One monolithic context ────────────────────────────────────────────────────
type AppState = {
  user: { name: string; email: string };
  notifications: string[];
  addNotification: (msg: string) => void;
};

const AppContext = createContext<AppState | null>(null);
function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("Missing AppContext");
  return ctx;
}

// Reads ONLY user — but re-renders every time notifications change
function UserProfile() {
  const { user } = useApp();
  // eslint-disable-next-line react-hooks/purity -- intentional: simulates render work to make wasted renders visible
  const start = performance.now();
  // eslint-disable-next-line react-hooks/purity
  while (performance.now() - start < 5) {} // visible busy-work
  return (
    <div className="rounded-lg border border-gray-700 bg-gray-800 p-4 flex items-center justify-between">
      <div>
        <p className="text-xs text-gray-500 mb-0.5">Logged in as</p>
        <p className="font-semibold text-white">{user.name}</p>
        <p className="text-sm text-gray-400">{user.email}</p>
      </div>
      {/* wasted: this should NOT re-render when notifications change */}
      <RenderTracker label="UserProfile" wasted />
    </div>
  );
}

function NotificationList() {
  const { notifications } = useApp();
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
  const { addNotification } = useApp();
  return (
    <button
      onClick={() => addNotification(`Alert at ${new Date().toLocaleTimeString()}`)}
      className="self-start rounded-md bg-red-700 hover:bg-red-600 text-white px-4 py-1.5 text-sm font-medium transition-colors"
    >
      Add notification
    </button>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function ContextThrashBad() {
  const [user] = useState({ name: "Kevin Arnold", email: "kevin@example.com" });
  const [notifications, setNotifications] = useState<string[]>([]);

  const addNotification = (msg: string) =>
    setNotifications((prev) => [...prev, msg]);

  return (
    <AppContext.Provider value={{ user, notifications, addNotification }}>
      <ScenarioLayout
        title="Context Thrashing"
        variant="bad"
        slug="context-thrash"
        why={{
          headline:
            "One context holds user + notifications. Any update re-renders ALL consumers — even UserProfile which only reads user.",
          points: [
            "React context consumers subscribe to the entire context object",
            "When addNotification updates state, AppContext value is a new object reference",
            "A new object reference triggers re-renders in every useContext(AppContext) call",
            "UserProfile's user data never changes — its 5ms of work is 100% wasted on notification updates",
          ],
          note: "Watch UserProfile's render badge flash red on every notification. It should never re-render here.",
        }}
        guides={[
          {
            tool: "react-profiler",
            steps: [
              "⚛ Profiler → ● Record",
              "Click 'Add notification' 5 times → ■ Stop",
              "In the flamegraph: UserProfile is highlighted on every single commit",
              "Click UserProfile bar → right panel shows: 'Context changed' as the reason",
              "The 5ms self-time on UserProfile is wasted work",
            ],
            lookFor: {
              bad: "UserProfile re-renders on every notification add. Reason: 'Context changed'.",
              good: "UserProfile is gray (skipped) on notification commits. It only renders once (initial).",
            },
          },
          {
            tool: "chrome-performance",
            steps: [
              "Performance → 4× CPU → ● Record → add 10 notifications → ■ Stop",
              "Each click creates a scripting block including UserProfile's 5ms",
              "Multiply across a real app with 50 consumers — cost scales linearly",
            ],
            lookFor: {
              bad: "Each notification adds ~5ms of wasted scripting (UserProfile re-rendering).",
              good: "Each notification is ~1ms — only NotificationList updates.",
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
              <p className="text-2xl font-mono font-bold text-red-400">{notifications.length}</p>
            </div>
            <div className="flex flex-col gap-0.5">
              <p className="text-xs text-gray-500">Wasted ms (est.)</p>
              <p className="text-2xl font-mono font-bold text-red-400">{notifications.length * 5}</p>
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
    </AppContext.Provider>
  );
}
