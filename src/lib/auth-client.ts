
"use client";

import { createAuthClient } from "better-auth/react";
import {
  withCapacitor,
  isNativePlatform,
} from "better-auth-capacitor/client";

export const authClient = createAuthClient(
  withCapacitor(
    {
      baseURL: "https://app-zeta-ebon.vercel.app",
    },
    {
      scheme: "chitrobari",
      storagePrefix: "better-auth",
    }
  )
);

// Check whether ChitroBari is running as a native app.
if (typeof window !== "undefined") {
  console.log(
    "CHITROBARI NATIVE CHECK:",
    isNativePlatform()
  );
}

export const {
  signIn,
  signUp,
  signOut,
  useSession,
} = authClient;
