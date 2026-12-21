"use client";

import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // Sengaja dikosongkan agar otomatis mengikuti domain aktif (localhost maupun URL preview/live Vercel)
});

export const { signIn, signUp, signOut, useSession } = authClient;
