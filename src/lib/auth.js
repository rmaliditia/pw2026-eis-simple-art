import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "./prisma";

function toOrigin(value) {
  if (!value) return null;
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) return null;
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
}

const trustedOrigins = [
  ...new Set(
    [
      toOrigin(process.env.BETTER_AUTH_URL),
      toOrigin(process.env.NEXT_PUBLIC_APP_URL),
      toOrigin(process.env.VERCEL_URL),
      toOrigin(process.env.VERCEL_BRANCH_URL),
      toOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL),
      "http://localhost:3000",
    ].filter(Boolean),
  ),
];

const hasGoogleOAuth = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
);

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  baseURL:
    toOrigin(process.env.BETTER_AUTH_URL) ||
    toOrigin(process.env.NEXT_PUBLIC_APP_URL) ||
    toOrigin(process.env.VERCEL_URL) ||
    "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  ...(hasGoogleOAuth && {
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      },
    },
  }),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "USER",
        input: false, // Wajib false agar user tidak bisa mengirim role ADMIN saat daftar/update
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  plugins: [nextCookies()], // Wajib tetap di urutan paling akhir jika menambah plugin lain
});