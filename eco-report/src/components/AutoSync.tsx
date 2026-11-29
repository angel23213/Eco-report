import { useEffect } from 'react';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { useAuth } from '../context/AuthContext';
import { sincronizarReportesPendientes } from '../services/syncService';

// Se monta una sola vez. Envía pendientes al iniciar sesión, al recuperar
// conexión y al volver a abrir la app, sin necesidad de pulsar un botón.
export default function AutoSync() {
  const { usuario, estaAutenticado } = useAuth();
  const usuarioId = estaAutenticado ? usuario?.id : undefined;

  useEffect(() => {
    if (!usuarioId) return;
    const sincronizar = () => {
      void sincronizarReportesPendientes(usuarioId).catch((error) => {
        console.warn('[Sincronización automática]', error);
      });
    };
    sincronizar();
    const desconectar = NetInfo.addEventListener((red) => {
      if (red.isConnected && red.isInternetReachable !== false) sincronizar();
    });
    const app = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') sincronizar();
    });
    return () => {
      desconectar();
      app.remove();
    };
  }, [usuarioId]);
  return null;
}
