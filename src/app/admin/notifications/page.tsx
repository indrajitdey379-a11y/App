
"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  Clock,
  Film,
  MessageSquare,
  ShieldAlert,
  UserPlus,
  AlertTriangle,
  Settings,
  Trash2,
  Filter,
  Inbox,
  Sparkles,
  ChevronRight,
} from "lucide-react";

type Notification = {
  id: number;
  title: string;
  description: string;
  category: string;
  time: string;
  icon: typeof Bell;
  color: string;
  bg: string;
  read: boolean;
};

const initialNotifications: Notification[] = [
  {
    id: 1,
    title: "Notification Center Ready",
    description:
      "This is a sample notification. Real website notifications will appear after backend integration.",
    category: "System",
    time: "Sample",
    icon: Bell,
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    read: false,
  },
  {
    id: 2,
    title: "Movie Request Alerts",
    description:
      "New movie requests from visitors will be shown here.",
    category: "Requests",
    time: "Not connected",
    icon: Film,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    read: false,
  },
  {
    id: 3,
    title: "Broken File Reports",
    description:
      "Broken streaming and download reports will appear here.",
    category: "Reports",
    time: "Not connected",
    icon: ShieldAlert,
    color: "text-orange-400",
    bg: "bg-orange-500/10",
    read: false,
  },
  {
    id: 4,
    title: "New User Registrations",
    description:
      "New account registration notifications will appear here.",
    category: "Users",
    time: "Not connected",
    icon: UserPlus,
    color: "text-green-400",
    bg: "bg-green-500/10",
    read: false,
  },
];

const categories = [
  "All",
  "System",
  "Requests",
  "Reports",
  "Users",
];

export default function NotificationsPage() {
  const [notifications, setNotifications] =
    useState(initialNotifications);

  const [activeCategory, setActiveCategory] = useState("All");

  const [showUnread, setShowUnread] = useState(false);

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const filteredNotifications = notifications.filter((item) => {
    const categoryMatch =
      activeCategory === "All" ||
      item.category === activeCategory;

    const unreadMatch = !showUnread || !item.read;

    return categoryMatch && unreadMatch;
  });

  function markAsRead(id: number) {
    setNotifications((current) =>
      current.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  }

  function markAllAsRead() {
    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true }))
    );
  }

  function clearReadNotifications() {
    setNotifications((current) =>
      current.filter((item) => !item.read)
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#09090f] text-white">
      {/* Background Animation */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 animate-pulse rounded-full bg-violet-600/10 blur-[120px]" />
        <div className="absolute -right-40 bottom-10 h-96 w-96 animate-pulse rounded-full bg-blue-600/10 blur-[120px]" />
      </div>

      <div className="container relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-9">
          <Link
            href="/admin"
            className="mb-6 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300 transition hover:border-violet-500/50 hover:bg-violet-500/10 hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Admin
          </Link>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-3 flex items-center gap-2 text-violet-400">
                <BellRing size={19} className="animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-[0.25em]">
                  Admin Communication
                </span>
              </div>

              <h1 className="text-3xl font-black sm:text-4xl">
                Notifications
              </h1>

              <p className="mt-3 text-sm text-gray-400">
                Manage website alerts and administrative notifications.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-violet-500/20 bg-violet-500/5 px-4 py-3">
              <Bell size={20} className="text-violet-400" />
              <div>
                <p className="text-sm font-bold">
                  {unreadCount} Unread
                </p>
                <p className="text-xs text-gray-500">
                  Local preview notifications
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <section className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#14141f] p-5 transition hover:-translate-y-1 hover:border-violet-500/40">
            <Bell className="mb-4 text-violet-400" size={22} />
            <p className="text-xs text-gray-400">Total Notifications</p>
            <h2 className="mt-2 text-3xl font-black">
              {notifications.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#14141f] p-5 transition hover:-translate-y-1 hover:border-blue-500/40">
            <Inbox className="mb-4 text-blue-400" size={22} />
            <p className="text-xs text-gray-400">Unread Notifications</p>
            <h2 className="mt-2 text-3xl font-black">
              {unreadCount}
            </h2>
          </div>

          <div className="col-span-2 rounded-2xl border border-white/10 bg-[#14141f] p-5 transition hover:-translate-y-1 hover:border-green-500/40 lg:col-span-1">
            <CheckCheck className="mb-4 text-green-400" size={22} />
            <p className="text-xs text-gray-400">Read Notifications</p>
            <h2 className="mt-2 text-3xl font-black">
              {notifications.length - unreadCount}
            </h2>
          </div>
        </section>

        {/* Notification Actions */}
        <section className="mb-6 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#14141f] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold">Notification Inbox</h2>
            <p className="mt-1 text-xs text-gray-500">
              Manage your notification list.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-bold text-gray-300 transition hover:border-green-500/40 hover:bg-green-500/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCheck size={15} />
              Mark All Read
            </button>

            <button
              type="button"
              onClick={clearReadNotifications}
              disabled={notifications.every((item) => !item.read)}
              className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-2.5 text-xs font-bold text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={15} />
              Clear Read
            </button>
          </div>
        </section>

        {/* Filters */}
        <section className="mb-5">
          <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500">
            <Filter size={15} />
            Filter Notifications
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`rounded-full border px-4 py-2 text-xs font-bold transition duration-300 ${
                  activeCategory === category
                    ? "border-violet-500 bg-violet-600 text-white shadow-lg shadow-violet-900/20"
                    : "border-white/10 bg-[#14141f] text-gray-400 hover:border-violet-500/40 hover:text-white"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowUnread(!showUnread)}
            aria-pressed={showUnread}
            className={`mt-4 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
              showUnread
                ? "border-violet-500/40 bg-violet-500/10 text-violet-300"
                : "border-white/10 bg-white/5 text-gray-400"
            }`}
          >
            <Filter size={14} />
            {showUnread ? "Showing Unread Only" : "Show Unread Only"}
          </button>
        </section>

        {/* Notification List */}
        <section className="mb-9 space-y-3">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((item, index) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.id}
                  style={{ animationDelay: `${index * 80}ms` }}
                  className={`animate-[fadeInUp_0.5s_ease_both] group rounded-2xl border p-5 transition duration-300 hover:-translate-y-0.5 ${
                    item.read
                      ? "border-white/5 bg-[#11111a]"
                      : "border-violet-500/20 bg-[#171524] hover:border-violet-500/40"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.bg}`}>
                      <Icon size={22} className={item.color} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold">
                          {item.title}
                        </h3>

                        {!item.read && (
                          <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400" />
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-6 text-gray-400">
                        {item.description}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-gray-500">
                        <span className="flex items-center gap-1.5">
                          <Clock size={13} />
                          {item.time}
                        </span>

                        <span className="rounded-full border border-white/10 px-2.5 py-1">
                          {item.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-3">
                      {item.read ? (
                        <span className="flex items-center gap-1 text-[10px] text-green-400">
                          <Check size={13} />
                          Read
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => markAsRead(item.id)}
                          aria-label={`Mark ${item.title} as read`}
                          className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-green-500/40 hover:bg-green-500/10 hover:text-green-400"
                        >
                          <Check size={16} />
                        </button>
                      )}

                      <ChevronRight
                        size={17}
                        className="text-gray-600 transition group-hover:translate-x-1 group-hover:text-violet-400"
                      />
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#14141f] px-5 py-16 text-center">
              <Inbox
                size={38}
                className="mx-auto mb-4 text-gray-600"
              />
              <h3 className="text-lg font-bold">
                No Notifications Found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                There are no notifications matching this filter.
              </p>
            </div>
          )}
        </section>

        {/* Notification Categories */}
        <section className="mb-8 rounded-2xl border border-white/10 bg-[#14141f] p-6">
          <div className="mb-5 flex items-center gap-3">
            <Sparkles size={21} className="text-violet-400" />
            <h2 className="text-lg font-bold">
              Future Notification Features
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-white/5 bg-black/20 p-4">
              <MessageSquare className="mb-3 text-blue-400" size={20} />
              <h3 className="text-sm font-bold">Request Notifications</h3>
              <p className="mt-2 text-xs leading-6 text-gray-500">
                Alerts when visitors submit movie or series requests.
              </p>
            </div>

            <div className="rounded-xl border border-white/5 bg-black/20 p-4">
              <ShieldAlert className="mb-3 text-orange-400" size={20} />
              <h3 className="text-sm font-bold">Report Notifications</h3>
              <p className="mt-2 text-xs leading-6 text-gray-500">
                Alerts for broken links and playback problems.
              </p>
            </div>

            <div className="rounded-xl border border-white/5 bg-black/20 p-4">
              <UserPlus className="mb-3 text-green-400" size={20} />
              <h3 className="text-sm font-bold">User Notifications</h3>
              <p className="mt-2 text-xs leading-6 text-gray-500">
                New registrations and account-related events.
              </p>
            </div>

            <div className="rounded-xl border border-white/5 bg-black/20 p-4">
              <Settings className="mb-3 text-violet-400" size={20} />
              <h3 className="text-sm font-bold">System Notifications</h3>
              <p className="mt-2 text-xs leading-6 text-gray-500">
                Database, synchronization and system status alerts.
              </p>
            </div>
          </div>
        </section>

        {/* Important Notice */}
        <section className="rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={21}
              className="mt-0.5 shrink-0 text-yellow-400"
            />

            <div>
              <h3 className="font-bold text-yellow-300">
                Local Preview Only
              </h3>

              <p className="mt-2 text-sm leading-7 text-gray-400">
                Read/unread filters and clearing read notifications
                work in this browser session. The sample notifications
                are not real events and will reset when the page reloads.
                Persistent notifications require a protected API
                and a separate MongoDB collection.
              </p>
            </div>
          </div>
        </section>

        <footer className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-gray-600 sm:flex-row">
          <p>ChitroBari Admin • Notifications Center</p>
          <span className="flex items-center gap-2">
            <Bell size={13} />
            Local notification preview
          </span>
        </footer>
      </div>
    </main>
  );
}
