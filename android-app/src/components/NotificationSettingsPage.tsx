
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Bell,
  Download,
  RefreshCw,
  MessageSquare,
  Volume2,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";

const STORAGE_KEY = "chitrobari_notification_settings";

interface NotificationSettings {
  enabled: boolean;
  downloads: boolean;
  updates: boolean;
  general: boolean;
  sound: boolean;
}

const DEFAULT_SETTINGS: NotificationSettings = {
  enabled: true,
  downloads: true,
  updates: true,
  general: true,
  sound: true,
};

interface Props {
  onBack: () => void;
}

function readSettings(): NotificationSettings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return { ...DEFAULT_SETTINGS };

    const parsed = JSON.parse(saved) as Partial<NotificationSettings>;

    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function SettingRow({
  icon,
  title,
  description,
  checked,
  disabled,
  onChange,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 ${
        disabled ? "opacity-50" : ""
      }`}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-orange-50 text-orange-600">
        {icon}
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-black text-gray-900">
          {title}
        </p>

        <p className="mt-1 text-[10px] leading-4 text-gray-500">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-orange-500" : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export default function NotificationSettingsPage({
  onBack,
}: Props) {
  const [settings, setSettings] =
    useState<NotificationSettings>(readSettings);

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(settings)
      );

      setSaved(true);

      const timeout = window.setTimeout(() => {
        setSaved(false);
      }, 1800);

      return () => window.clearTimeout(timeout);
    } catch {
      setSaved(false);
    }
  }, [settings]);

  function updateSetting(
    key: keyof NotificationSettings,
    value: boolean
  ) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function resetSettings() {
    setSettings({ ...DEFAULT_SETTINGS });
  }

  return (
    <main className="cb-app-theme min-h-[70svh] px-4 pb-10 pt-4">
      <div className="relative z-10 mx-auto max-w-lg space-y-5">

        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-800"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-black tracking-[0.22em] text-orange-600">
              CHITROBARI
            </p>

            <h1 className="text-xl font-black text-gray-900">
              Notification Settings
            </h1>
          </div>

          {saved && (
            <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-600">
              <CheckCircle2 size={13} />
              Saved
            </span>
          )}
        </header>

        {/* MAIN NOTIFICATION CONTROL */}

        <section className="rounded-2xl border border-orange-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <Bell size={23} />
            </span>

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-black text-gray-900">
                App Notifications
              </h2>

              <p className="mt-1 text-[10px] text-gray-500">
                Main notification preference
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={settings.enabled}
              onClick={() =>
                updateSetting("enabled", !settings.enabled)
              }
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                settings.enabled
                  ? "bg-orange-500"
                  : "bg-gray-300"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                  settings.enabled
                    ? "translate-x-5"
                    : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          <p className="mt-3 rounded-lg bg-gray-50 p-3 text-[10px] leading-5 text-gray-500">
            {settings.enabled
              ? "Your notification preferences are enabled."
              : "All notification preferences are currently switched off."}
          </p>
        </section>

        {/* INDIVIDUAL SETTINGS */}

        <section className="space-y-3">
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-orange-600">
              NOTIFICATION TYPES
            </p>

            <h2 className="mt-1 text-base font-black text-gray-900">
              Choose What You Want
            </h2>
          </div>

          <SettingRow
            icon={<Download size={19} />}
            title="Download Notifications"
            description="Preferences for download-related alerts."
            checked={settings.downloads}
            disabled={!settings.enabled}
            onChange={(value) =>
              updateSetting("downloads", value)
            }
          />

          <SettingRow
            icon={<RefreshCw size={19} />}
            title="App Update Notifications"
            description="Preferences for new app update alerts."
            checked={settings.updates}
            disabled={!settings.enabled}
            onChange={(value) =>
              updateSetting("updates", value)
            }
          />

          <SettingRow
            icon={<MessageSquare size={19} />}
            title="General Notifications"
            description="Preferences for general app messages."
            checked={settings.general}
            disabled={!settings.enabled}
            onChange={(value) =>
              updateSetting("general", value)
            }
          />

          <SettingRow
            icon={<Volume2 size={19} />}
            title="Notification Sound"
            description="Sound preference for supported notifications."
            checked={settings.sound}
            disabled={!settings.enabled}
            onChange={(value) =>
              updateSetting("sound", value)
            }
          />
        </section>

        {/* INFORMATION */}

        <section className="rounded-xl border border-blue-100 bg-blue-50 p-4">
          <h3 className="text-xs font-black text-blue-900">
            Important Information
          </h3>

          <p className="mt-2 text-[10px] leading-5 text-blue-800">
            These controls currently save your preferences locally.
            They do not independently enable Android system
            notifications, create push notifications, or change
            notification permissions. Actual notification delivery
            requires separate app implementation.
          </p>
        </section>

        {/* RESET */}

        <button
          type="button"
          onClick={resetSettings}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-black text-red-600"
        >
          <RotateCcw size={16} />
          Reset Notification Settings
        </button>

        <p className="text-center text-[9px] text-gray-400">
          CHITROBARI • YOUR NOTIFICATION PREFERENCES
        </p>
      </div>
    </main>
  );
}
