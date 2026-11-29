import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Film,
  Mail,
  KeyRound,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Reset your ChitroBari account password.",
};

export default function ForgotPasswordPage() {
  return (
    <div className="container flex min-h-[80vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#14141f] p-7 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-600/15">
            <KeyRound size={32} className="text-violet-400" />
          </div>

          <h1 className="text-3xl font-extrabold text-white">
            Forgot Password?
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-400">
            Enter your registered email address. If password
            recovery is enabled, you will receive instructions
            to reset your password.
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
                placeholder="Enter your registered email"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
              />
            </div>
          </div>

          <button
            type="button"
            disabled
            className="w-full cursor-not-allowed rounded-lg bg-violet-600/50 px-5 py-3 font-bold text-white/70"
          >
            Send Reset Link
          </button>
        </form>

        <Link
          href="/login"
          className="mt-7 flex items-center justify-center gap-2 text-sm font-semibold text-violet-400 transition hover:text-violet-300"
        >
          <ArrowLeft size={17} />
          Back to Login
        </Link>
      </div>
    </div>
  );
}
