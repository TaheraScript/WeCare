export const env = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "WeCare",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "",
} as const;

export type Env = typeof env;

