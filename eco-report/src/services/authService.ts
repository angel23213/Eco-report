import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../config/api";

export type RolUsuario = "Administrador" | "Gestor" | "Ciudadano";

export interface RegisterPayload {
  nombre: string;
  correo: string;
  password: string;
}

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

const TOKEN_KEY = "@eco_reporte_token";
const USER_KEY = "@eco_reporte_user";

// Evita duplicar /api en las direcciones.
// Funciona con http://IP:3000 y con http://IP:3000/api.
const BASE_URL = (process.env.EXPO_PUBLIC_API_URL || API_BASE_URL)
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "");

const API_ROOT = `${BASE_URL}/api`;
const AUTH_API_URL = `${API_ROOT}/auth`;

let memoryToken: string | null = null;
let memoryUser: UsuarioAuth | null = null;

async function setStorageItem(key: string, value: string): Promise<void> {
  try {
    await AsyncStorage.setItem(key, value);
  } catch (error) {
    console.warn("Error al guardar sesión:", error);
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
    console.warn("No se pudo limpiar el almacenamiento.");
  }
}

async function leerJson(response: Response): Promise<any> {
  const texto = await response.text();

  if (!texto) return {};

  try {
    return JSON.parse(texto);
  } catch {
    return {};
  }
}

// REGISTRO DE CIUDADANOS
export async function registerUser(
  payload: RegisterPayload,
): Promise<LoginResponse> {
  const response = await fetch(`${AUTH_API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      nombre: payload.nombre.trim(),
      correo: payload.correo.trim().toLowerCase(),
      password: payload.password,
    }),
  });

  const data = await leerJson(response);

  if (!response.ok) {
    throw new Error(
      data?.message || `Error HTTP ${response.status} al registrar usuario`,
    );
  }

  if (!data?.token || !data?.usuario) {
    throw new Error("Respuesta de registro incompleta");
  }

  memoryToken = data.token;
  memoryUser = data.usuario;

  await setStorageItem(TOKEN_KEY, data.token);
  await setStorageItem(USER_KEY, JSON.stringify(data.usuario));

  return data as LoginResponse;
}

// INICIO DE SESIÓN
export async function loginStaff(
  correo: string,
  password: string,
): Promise<LoginResponse> {
  const response = await fetch(`${AUTH_API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      correo: correo.trim().toLowerCase(),
      password,
    }),
  });

  const data = await leerJson(response);

  if (!response.ok) {
    throw new Error(
      data?.message || `Error HTTP ${response.status} al iniciar sesión`,
    );
  }

  if (!data?.token || !data?.usuario) {
    throw new Error("Respuesta de autenticación incompleta");
  }

  memoryToken = data.token;
  memoryUser = data.usuario;

  await setStorageItem(TOKEN_KEY, data.token);
  await setStorageItem(USER_KEY, JSON.stringify(data.usuario));

  console.log("Inicio de sesión correcto. Rol:", data.usuario.rol);

  return data as LoginResponse;
}

// OBTENER TOKEN
export async function getStoredToken(): Promise<string | null> {
  if (memoryToken) return memoryToken;

  const token = await getStorageItem(TOKEN_KEY);
  memoryToken = token;

  return token;
}

// OBTENER USUARIO
export async function getStoredUser(): Promise<UsuarioAuth | null> {
  if (memoryUser) return memoryUser;

  const raw = await getStorageItem(USER_KEY);

  if (!raw) return null;

  try {
    const usuario = JSON.parse(raw) as UsuarioAuth;
    memoryUser = usuario;
    return usuario;
  } catch {
    return null;
  }
}

// CONSULTAR PERFIL ACTUAL
export async function fetchCurrentUser(): Promise<UsuarioAuth> {
  const token = await getStoredToken();

  if (!token) {
    throw new Error("No hay sesión activa");
  }

  const response = await fetch(`${AUTH_API_URL}/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await leerJson(response);

  if (!response.ok || !data?.usuario) {
    await logoutStaff();

    throw new Error(data?.message || "Sesión no válida o expirada");
  }

  memoryUser = data.usuario;

  await setStorageItem(USER_KEY, JSON.stringify(data.usuario));

  return data.usuario as UsuarioAuth;
}

// CERRAR SESIÓN
export async function logoutStaff(): Promise<void> {
  memoryToken = null;
  memoryUser = null;

  await removeStorageItem(TOKEN_KEY);
  await removeStorageItem(USER_KEY);
}

// PETICIONES AUTENTICADAS
export async function authFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const token = await getStoredToken();
  const headers = new Headers(init.headers);

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  // Admite rutas /reports y /api/reports.
  const relativePath = cleanPath.replace(/^\/api(?=\/|$)/i, "");

  const response = await fetch(`${API_ROOT}${relativePath}`, {
    ...init,
    headers,
  });

  if (response.status === 401 && token) {
    await logoutStaff();
  }

  return response;
}

// RESPUESTAS JSON AUTENTICADAS
export async function authJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await authFetch(path, init);
  const data = await leerJson(response);

  if (!response.ok) {
    throw new Error(
      data?.message || `Error en la petición (${response.status})`,
    );
  }

  return data as T;
}
