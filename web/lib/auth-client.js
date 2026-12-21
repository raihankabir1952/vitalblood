// import { createAuthClient } from "better-auth/react";

// export const authClient = createAuthClient({
//   baseURL: `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/auth`,
// });

// export const { useSession } = authClient;

//for phone diploy
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/auth`,
});

export const { useSession } = authClient;