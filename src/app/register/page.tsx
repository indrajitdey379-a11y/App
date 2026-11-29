import type { Metadata } from "next";
import Link from "next/link";
import {
  Film,
  User,
  Mail,
  LockKeyhole,
  UserPlus,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your ChitroBari account.",
};

export default function RegisterPage() {
  return (
    <div className="container flex min-h-[80vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#14141f] p-7 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-600/15">
            <Film size={32} className="text-violet-400" />
          </div>

          <h1 className="text-3xl font-extrabold text-white">
            Create Account
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Join ChitroBari and enjoy your entertainment.
          </p>
        </div>

        <form className="space-y-5">
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-semibold text-gray-200"
            >
              Full Name
            </label>

            <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#09090f] px-4 focus-within:border-violet-500">
              <User size={18} className="shrink-0 text-gray-500" />

              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                maxLength={80}
                placeholder="Enter your name"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-gray-200"
            >
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#09090f] px-4 focus-within:border-violet-500">
              <Mail size={18} className="shrink-0 text-gray-500" />

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="Enter your email"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-gray-200"
            >
              Password
            </label>

            <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#09090f] px-4 focus-within:border-violet-500">
              <LockKeyhole size={18} className="shrink-0 text-gray-500" />

              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="At least 8 characters"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-semibold text-gray-200"
            >
              Confirm Password
            </label>

            <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#09090f] px-4 focus-within:border-violet-500">
              <LockKeyhole size={18} className="shrink-0 text-gray-500" />

              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="Enter password again"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
              />
            </div>
          </div>

          <button
            type="button"
            disabled
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-violet-600/50 px-5 py-3 font-bold text-white/70"
          >
            <UserPlus size={18} />
            Create Account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-violet-400 hover:text-violet-300"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
