"use client";

/**
 * GOOD: Split Contexts
 *
 * Fix: Separate UserContext and NotificationsContext.
 *   - UserProfile subscribes only to UserContext — notification updates
 *     never touch it.
 *   - Each context re-renders only its own consumers.
 *
 * How to verify:
 *   1. React DevTools → Profiler → Start profiling
 *   2. Click "Add notification" several times
 *   3. Stop — UserProfile is grayed out (skipped) in every commit.
 *      Only NotificationList and AddNotificationButton re-render.
 *
 * Alternative patterns for more granular subscriptions:
 *   - Zustand / Jotai / Redux Toolkit with selectors
 *   - useSyncExternalStore with equality checks
 *   - Context + useContextSelector (use-context-selector library)
 */

import { createContext, useContext, useState } from "react";
import Link from "next/link";

// ----- Split contexts -----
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

// Only subscribes to UserContext — completely isolated from notifications
function UserProfile() {
  const user = useUser();

  const start = performance.now();
  while (performance.now() - start < 3) {}

  return (
    <div className="rounded-lg border border-gray-700 bg-gray-800 p-4">
      <p className="text-sm text-gray-400 mb-1">Logged in as</p>
      <p className="font-semibold text-white">{user.name}</p>
      <p className="text-sm text-gray-400">{user.email}</p>
    </div>
  );
}

function NotificationList() {
  const { notifications } = useNotifications();
  return (
    <div className="rounded-lg border border-gray-700 bg-gray-800 p-4 flex flex-col gap-2">
      <p className="text-sm text-gray-400">Notifications ({notifications.length})</p>
      {notifications.map((n, i) => (
        <p key={i} className="text-sm text-white font-mono">
          {n}
        </p>
      ))}
    </div>
  );
}

function AddNotificationButton() {
  const { addNotification } = useNotifications();
  return (
    <button
      onClick={() => addNotification(`Alert at ${new Date().toLocaleTimeString()}`)}
      className="self-start rounded-lg bg-green-700 hover:bg-green-600 text-white px-4 py-2 text-sm font-medium transition-colors"
    >
      Add notification
    </button>
  );
}

export default function ContextThrashGood() {
  const [user] = useState({ name: "Kevin Arnold", email: "kevin@example.com" });
  const [notifications, setNotifications] = useState<string[]>([]);

  const addNotification = (msg: string) =>
    setNotifications((prev) => [...prev, msg]);

  return (
    // Wrap in separate providers — each manages its own update cycle
    <UserContext.Provider value={user}>
      <NotificationsContext.Provider value={{ notifications, addNotification }}>
        <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8">
          <header className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono px-2 py-1 rounded bg-green-950 text-green-400 border border-green-800">
                GOOD
              </span>
              <h1 className="text-2xl font-bold text-white">Context Thrashing — Fixed</h1>
            </div>
            <p className="text-sm text-gray-400">
              Split into <code className="text-green-400">UserContext</code> and{" "}
              <code className="text-green-400">NotificationsContext</code>.
              Profile to confirm UserProfile is never re-rendered.
            </p>
          </header>

          <UserProfile />
          <AddNotificationButton />
          <NotificationList />

          <Link href="/scenarios/context-thrash/bad" className="text-sm text-red-400 hover:underline">
            ← See the monolithic context version
          </Link>
        </main>
      </NotificationsContext.Provider>
    </UserContext.Provider>
  );
}
