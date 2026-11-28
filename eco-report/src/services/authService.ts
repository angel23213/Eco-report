// src/services/authService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/api';

export type RolUsuario = 'Administrador' | 'Gestor' | 'Ciudadano';

export interface RegisterPayload {
  nombre: string;
  correo: string;
  password: string;
}

export async function registerUser(payload: RegisterPayload): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      nombre: payload.nombre.trim(),
      correo: payload.correo.trim().toLowerCase(),
      password: payload.password,
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || 'No se pudo completar el registro');
  }

  // Si tu backend devuelve { token, usuario } al registrarse, persistimos la sesión
  if (data?.token && data?.usuario) {
    memoryToken = data.token;
    memoryUser = data.usuario;
    await setStorageItem(TOKEN_KEY, data.token);
    await setStorageItem(USER_KEY, JSON.stringify(data.usuario));
  }

  return data as LoginResponse;
};

export interface UsuarioAuth {
  id: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
}

export interface LoginResponse {
  token: string;
  usuario: UsuarioAuth;
}

const TOKEN_KEY = '@eco_reporte_token';
const USER_KEY = '@eco_reporte_user';

let memoryToken: string | null = null;
let memoryUser: UsuarioAuth | null = null;

async function setStorageItem(key: string, value: string): Promise<void> {
  try {
    await AsyncStorage.setItem(key, value);
  } catch {
    // Fallback si AsyncStorage aún no está enlazado en el entorno actual
  }
}

async function getStorageItem(key: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}

async function removeStorageItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // Ignorar error de almacenamiento
  }
}

export async function loginStaff(correo: string, password: string): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      correo: correo.trim().toLowerCase(),
      password,
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || 'No se pudo iniciar sesión');
  }

  if (!data?.token || !data?.usuario) {
    throw new Error('Respuesta de autenticación incompleta');
  }

  memoryToken = data.token;
  memoryUser = data.usuario;

  await setStorageItem(TOKEN_KEY, data.token);
  await setStorageItem(USER_KEY, JSON.stringify(data.usuario));

  return data as LoginResponse;
}

export async function getStoredToken(): Promise<string | null> {
  if (memoryToken) return memoryToken;
  const stored = await getStorageItem(TOKEN_KEY);
  memoryToken = stored;
  return stored;
}

export async function getStoredUser(): Promise<UsuarioAuth | null> {
  if (memoryUser) return memoryUser;
  const raw = await getStorageItem(USER_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as UsuarioAuth;
    memoryUser = parsed;
    return parsed;
  } catch {
    return null;
  }
}

export async function fetchCurrentUser(): Promise<UsuarioAuth> {
  const token = await getStoredToken();
  if (!token) {
    throw new Error('No hay sesión activa');
  }

  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data?.usuario) {
    await logoutStaff();
    throw new Error(data?.message || 'Sesión no válida o expirada');
  }

  memoryUser = data.usuario;
  await setStorageItem(USER_KEY, JSON.stringify(data.usuario));
  return data.usuario as UsuarioAuth;
}

export async function logoutStaff(): Promise<void> {
  memoryToken = null;
  memoryUser = null;
  await removeStorageItem(TOKEN_KEY);
  await removeStorageItem(USER_KEY);
}

export async function authFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await getStoredToken();
  const headers = new Headers(init.headers);

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const response = await fetch(`${API_BASE_URL}${cleanPath}`, {
    ...init,
    headers,
  });

  if (response.status === 401 && token) {
    await logoutStaff();
  }

  return response;
}

export async function authJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await authFetch(path, init);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || `Error en la petición (${response.status})`);
  }

  return data as T;
}