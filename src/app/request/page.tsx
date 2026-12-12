
import type { Metadata } from "next";
import RequestForm from "./RequestForm";

export const metadata: Metadata = {
  title: "My Requests",
  description: "Request movies and series and track their status on ChitroBari.",
};

export default function RequestPage() {
  return (
    <main className="container min-h-screen py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <p className="text-xs font-black tracking-[0.25em] text-orange-400">
            CHITROBARI • REQUEST CENTRE
          </p>

          <h1 className="mt-3 text-3xl font-black text-white sm:text-4xl">
            Movie & Series Requests
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-400">
            Request the content you want and track its progress from your account.
          </p>
        </div>

        <RequestForm />
      </div>
    </main>
  );
}
