
"use client";

import { createAuthClient } from "better-auth/react";
import { withCapacitor } from "better-auth-capacitor/client";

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

export const {
  signIn,
  signUp,
  signOut,
  useSession,
} = authClient;
