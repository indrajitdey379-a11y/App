
"use client";

import { createAuthClient } from "better-auth/react";

// Auth API একই ওয়েবসাইটে চলছে।
export const authClient = createAuthClient();

export const {
  signIn,
  signUp,
  signOut,
  useSession,
} = authClient;
