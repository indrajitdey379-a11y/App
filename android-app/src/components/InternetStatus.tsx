
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Wifi,
  WifiOff,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  playInternetOnlineSound,
  playInternetOfflineSound,
} from "../lib/sound-manager";

type Notice = {
  online: boolean;
  id: number;
};

export default function InternetStatus() {
  const [notice, setNotice] = useState<Notice | null>(null);
  const previousStatus = useRef<boolean | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateStatus = useCallback((online: boolean) => {
    const previous = previousStatus.current;
    previousStatus.current = online;

    if (previous === null || previous === online) return;

    if (noticeTimer.current) {
      clearTimeout(noticeTimer.current);
    }

    setNotice({
      online,
      id: Date.now(),
    });

    if (online) {
      playInternetOnlineSound();
    } else {
      playInternetOfflineSound();
    }

    noticeTimer.current = setTimeout(() => {
      setNotice(null);
    }, 3500);
  }, []);

  const checkInternet = useCallback(async () => {
    if (!navigator.onLine) {
      updateStatus(false);
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      await fetch(
        `https://www.google.com/generate_204?check=${Date.now()}`,
        {
          method: "GET",
          mode: "no-cors",
          cache: "no-store",
          signal: controller.signal,
        }
      );

      updateStatus(true);
    } catch {
      updateStatus(false);
    } finally {
      clearTimeout(timeout);
    }
  }, [updateStatus]);

  useEffect(() => {
    void checkInternet();

    const handleOnline = () => {
      void checkInternet();
    };

    const handleOffline = () => {
      updateStatus(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const interval = setInterval(() => {
      void checkInternet();
    }, 30000);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(interval);

      if (noticeTimer.current) {
        clearTimeout(noticeTimer.current);
      }
    };
  }, [checkInternet, updateStatus]);

  if (!notice) return null;

  return (
    <>
      <style>{`
        .cb-internet-toast {
          position: fixed;
          top: max(18px, env(safe-area-inset-top));
          left: 50%;
          transform: translateX(-50%);
          z-index: 99999;
          width: calc(100% - 32px);
          max-width: 380px;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 15px 17px;
          border: 1px solid rgba(120, 225, 245, .22);
          border-radius: 17px;
          color: #f5fbff;
          background: linear-gradient(
            135deg,
            rgba(7, 75, 98, .98),
            rgba(3, 35, 53, .98)
          );
          box-shadow:
            0 12px 30px rgba(0,0,0,.40),
            inset 0 1px 0 rgba(255,255,255,.10);
          backdrop-filter: blur(16px);
          animation: cbInternetEnter .35s cubic-bezier(.2,.8,.2,1);
        }

        .cb-internet-toast.online {
          border-left: 4px solid #22d3a6;
        }

        .cb-internet-toast.offline {
          border-left: 4px solid #f59e0b;
        }

        .cb-internet-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .cb-internet-toast.online .cb-internet-icon {
          color: #4adeb5;
        }

        .cb-internet-toast.offline .cb-internet-icon {
          color: #fbbf24;
        }

        .cb-internet-text {
          min-width: 0;
        }

        .cb-internet-text strong {
          display: block;
          font-size: 13px;
          font-weight: 800;
          letter-spacing: .4px;
        }

        .cb-internet-text span {
          display: block;
          margin-top: 4px;
          color: rgba(225, 246, 255, .72);
          font-size: 11px;
          line-height: 1.5;
        }

        @keyframes cbInternetEnter {
          from {
            opacity: 0;
            transform: translate(-50%, -18px) scale(.96);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0) scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-internet-toast {
            animation: none;
          }
        }
      `}</style>

      <div
        key={notice.id}
        className={`cb-internet-toast ${
          notice.online ? "online" : "offline"
        }`}
        role="status"
        aria-live="polite"
      >
        <div className="cb-internet-icon">
          {notice.online ? (
            <CheckCircle2 size={27} />
          ) : (
            <AlertCircle size={27} />
          )}
        </div>

        <div className="cb-internet-text">
          <strong>
            {notice.online
              ? "INTERNET CONNECTED"
              : "INTERNET DISCONNECTED"}
          </strong>

          <span>
            {notice.online
              ? "You are back online. Enjoy ChitroBari."
              : "Connection lost. Switching to offline mode."}
          </span>
        </div>

        <div style={{ marginLeft: "auto", flexShrink: 0 }}>
          {notice.online ? (
            <Wifi size={21} />
          ) : (
            <WifiOff size={21} />
          )}
        </div>
      </div>
    </>
  );
}
