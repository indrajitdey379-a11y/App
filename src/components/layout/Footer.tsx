
import Link from "next/link";
import { Film, Send, Github } from "lucide-react";

const footerLinks = [
  { label: "Home", href: "/" },
  { label: "Movies", href: "/movies" },
  { label: "Series", href: "/series" },
  { label: "Search", href: "/search" },
  { label: "Requests", href: "/requests" },
];

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#0d0d16]">
      <div className="container grid gap-10 py-12 md:grid-cols-3">
        <div>
          <Link href="/" className="mb-4 flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600">
              <Film size={22} className="text-white" />
            </span>

            <span className="text-xl font-extrabold">
              Chitro<span className="text-violet-400">Bari</span>
            </span>
          </Link>

          <p className="max-w-sm text-sm leading-7 text-gray-400">
            Your entertainment destination. Discover movies and
            series in one place with ChitroBari.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-bold text-white">Quick Links</h3>

          <div className="grid grid-cols-2 gap-3">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-gray-400 transition hover:text-violet-400"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-bold text-white">Connect With Us</h3>

          <div className="flex gap-3">
            <a
              href="https://t.me/ChitroBari_Official"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Telegram"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 text-gray-300 transition hover:border-violet-500 hover:text-violet-400"
            >
              <Send size={19} />
            </a>

            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 text-gray-300 transition hover:border-violet-500 hover:text-violet-400"
            >
              <Github size={19} />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} ChitroBari. All rights reserved.
      </div>
    </footer>
  );
}
