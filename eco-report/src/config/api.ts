const rawUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

if (!rawUrl) {
  console.warn(
    '[API] Falta EXPO_PUBLIC_API_URL en tu archivo .env (ej. http://192.168.1.50:3000)'
  );
}

export const API_BASE_URL = (rawUrl || 'http://localhost:3000').replace(/\/+$/, '');