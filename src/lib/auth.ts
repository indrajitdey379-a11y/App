
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { capacitor } from "better-auth-capacitor";
import { mongoClient } from "@/lib/mongodb";

const databaseName =
  process.env.MONGODB_DB_NAME || "ChitroBariDB";

export const auth = betterAuth({
  database: mongodbAdapter(
    mongoClient.db(databaseName),
    {
      client: mongoClient,
    }
  ),

  baseURL: "https://app-zeta-ebon.vercel.app",

  trustedOrigins: [
    "https://app-zeta-ebon.vercel.app",
    "chitrobari://",
  ],

  secret: process.env.BETTER_AUTH_SECRET,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },

  plugins: [
    capacitor(),
  ],
});
