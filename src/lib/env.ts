export const env = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "WeCare",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api",
} as const;
