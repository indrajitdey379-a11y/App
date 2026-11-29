import type { Metadata } from "next";
import Link from "next/link";
import { Film, LockKeyhole, Mail, LogIn } from "lucide-react";

export const metadata: Metadata = {
  title: "Login",
  description: "Login to your ChitroBari account.",
};

export default function LoginPage() {
  return (
    <div className="container flex min-h-[80vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#14141f] p-7 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-600/15">
            <Film size={32} className="text-violet-400" />
          </div>

          <h1 className="text-3xl font-extrabold text-white">
            Welcome Back
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Login to continue with ChitroBari.
          </p>
        </div>

        <form className="space-y-5">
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
                autoComplete="current-password"
                required
                placeholder="Enter your password"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
              />
            </div>
          </div>

          <button
            type="button"
            disabled
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-violet-600/50 px-5 py-3 font-bold text-white/70"
          >
            <LogIn size={18} />
            Login
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-400">
          Don't have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-violet-400 hover:text-violet-300"
          >
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}
