"use client";

/**
 * BAD: Context Thrashing
 *
 * Problem: A single AppContext holds both `user` and `notifications`.
 * Any update to notifications (even unrelated to user data) re-renders
 * EVERY consumer — including UserProfile which only reads `user`.
 *
 * How to observe:
 *   1. React DevTools → Profiler → Start profiling
 *   2. Click "Add notification" several times
 *   3. Stop — the flame graph shows UserProfile re-rendering on every click
 *      even though user data never changed.
 *
 * The problem scales: in a real app with 50+ context consumers, adding
 * a single notification re-renders half the tree.
 */

import { createContext, useContext, useState } from "react";
import Link from "next/link";

// ----- One big context for everything -----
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

// Only reads `user` — but still re-renders when notifications change
function UserProfile() {
  const { user } = useApp();

  // Visible busy-work so the profiler shows the wasted render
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
  const { notifications } = useApp();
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
  const { addNotification } = useApp();
  return (
    <button
      onClick={() => addNotification(`Alert at ${new Date().toLocaleTimeString()}`)}
      className="self-start rounded-lg bg-red-700 hover:bg-red-600 text-white px-4 py-2 text-sm font-medium transition-colors"
    >
      Add notification
    </button>
  );
}

export default function ContextThrashBad() {
  const [user] = useState({ name: "Kevin Arnold", email: "kevin@example.com" });
  const [notifications, setNotifications] = useState<string[]>([]);

  const addNotification = (msg: string) =>
    setNotifications((prev) => [...prev, msg]);

  return (
    <AppContext.Provider value={{ user, notifications, addNotification }}>
      <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8">
        <header className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono px-2 py-1 rounded bg-red-950 text-red-400 border border-red-800">
              BAD
            </span>
            <h1 className="text-2xl font-bold text-white">Context Thrashing</h1>
          </div>
          <p className="text-sm text-gray-400">
            One monolithic context. Every consumer re-renders on any update —
            even consumers that don't use the changed slice.
          </p>
        </header>

        <UserProfile />
        <AddNotificationButton />
        <NotificationList />

        <Link href="/scenarios/context-thrash/good" className="text-sm text-green-400 hover:underline">
          → See the split-context version
        </Link>
      </main>
    </AppContext.Provider>
  );
}
