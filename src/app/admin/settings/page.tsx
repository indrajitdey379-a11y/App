import type { Metadata } from "next";
import Link from "next/link";
import {
  Settings,
  ArrowLeft,
  Globe,
  Image,
  Wrench,
  Database,
  Info,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Website Settings",
  description: "Configure ChitroBari website settings.",
};

const settingsItems = [
  {
    title: "Website Information",
    description: "Website name, description and contact details.",
    icon: Globe,
  },
  {
    title: "Logo and Branding",
    description: "Manage website logo, favicon and branding.",
    icon: Image,
  },
  {
    title: "Maintenance Mode",
    description: "Temporarily disable public website access.",
    icon: Wrench,
  },
  {
    title: "Database Configuration",
    description: "View database connection status and configuration.",
    icon: Database,
  },
];

export default function AdminSettingsPage() {
  return (
    <div className="container min-h-screen py-10">
      <Link
        href="/admin"
        className="mb-7 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-violet-400"
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </Link>

      <div className="mb-8">
        <div className="mb-3 flex items-center gap-3">
          <Settings size={27} className="text-violet-400" />
          <h1 className="text-3xl font-extrabold text-white">
            Website Settings
          </h1>
        </div>

        <p className="text-sm text-gray-400">
          Configure and manage your ChitroBari website.
        </p>
      </div>

      <div className="space-y-4">
        {settingsItems.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="flex items-start gap-4 rounded-xl border border-white/10 bg-[#14141f] p-5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-600/15 text-violet-400">
                <Icon size={23} />
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="font-bold text-white">
                  {item.title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-400">
                  {item.description}
                </p>
              </div>

              <span className="shrink-0 rounded-md border border-white/10 px-3 py-1.5 text-xs text-gray-500">
                Coming Soon
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-lg border border-violet-500/20 bg-violet-500/5 p-4 text-xs leading-5 text-gray-300">
        <Info size={18} className="mt-0.5 shrink-0 text-violet-400" />
        <p>
          These settings are currently display-only. Actual changes
          will require secure admin APIs and server-side validation.
          Database credentials must remain in environment variables,
          never in public website code.
        </p>
      </div>
    </div>
  );
}
