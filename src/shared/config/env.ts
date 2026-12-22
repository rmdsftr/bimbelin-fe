export const env = {
  API_URL: (import.meta.env.VITE_API_URL as string | undefined) ?? '',
  GOOGLE_CLIENT_ID: (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) ?? '',
}
