import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  fetchCurrentUser,
  getStoredToken,
  getStoredUser,
  loginStaff,
  logoutStaff,
  RolUsuario,
  UsuarioAuth,
} from '../services/authService';

interface AuthContextValue {
  usuario: UsuarioAuth | null;
  token: string | null;
  rol: RolUsuario | null;
  estaAutenticado: boolean;
  esAdmin: boolean;
  esGestor: boolean;
  cargando: boolean;
  iniciarSesion: (correo: string, password: string) => Promise<UsuarioAuth>;
  cerrarSesion: () => Promise<void>;
  refrescarUsuario: () => Promise<UsuarioAuth | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioAuth | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cargando, setCargando] = useState<boolean>(true);

  const cargarSesionInicial = useCallback(async () => {
    setCargando(true);
    try {
      const [storedToken, storedUser] = await Promise.all([
        getStoredToken(), getStoredUser(),
      ]);
      if (!storedToken || !storedUser) {
        setToken(null);
        setUsuario(null);
        return;
      }
      // Conservar sesión verificada previamente para trabajar SIN red.
      setToken(storedToken);
      setUsuario(storedUser);
      try {
        const actual = await fetchCurrentUser();
        setUsuario(actual);
      } catch {
        // Un 401 borra el token dentro de fetchCurrentUser. Una falla de
        // conexión no lo borra y permite capturar reportes offline.
        const tokenVigente = await getStoredToken();
        if (!tokenVigente) {
          setToken(null);
          setUsuario(null);
        }
      }
    } catch {
      setToken(null);
      setUsuario(null);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarSesionInicial();
  }, [cargarSesionInicial]);

  const iniciarSesion = useCallback(async (correo: string, password: string) => {
    const respuesta = await loginStaff(correo, password);
    setToken(respuesta.token);
    setUsuario(respuesta.usuario);
    return respuesta.usuario;
  }, []);

  const cerrarSesion = useCallback(async () => {
    await logoutStaff();
    setToken(null);
    setUsuario(null);
  }, []);

  const refrescarUsuario = useCallback(async () => {
    try {
      const actual = await fetchCurrentUser();
      setToken(await getStoredToken());
      setUsuario(actual);
      return actual;
    } catch {
      setToken(null);
      setUsuario(null);
      return null;
    }
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const rol = usuario?.rol ?? null;
    return {
      usuario,
      token,
      rol,
      estaAutenticado: Boolean(token && usuario),
      esAdmin: rol === 'Administrador',
      esGestor: rol === 'Gestor',
      cargando,
      iniciarSesion,
      cerrarSesion,
      refrescarUsuario,
    };
  }, [usuario, token, cargando, iniciarSesion, cerrarSesion, refrescarUsuario]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return ctx;
}