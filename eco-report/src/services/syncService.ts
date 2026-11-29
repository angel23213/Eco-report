import NetInfo from '@react-native-community/netinfo';
import { File } from 'expo-file-system';
import { fetch } from 'expo/fetch';
import { API_BASE_URL } from '../config/api';
import { getStoredToken, getStoredUser } from './authService';
import { obtenerReportesPendientes, eliminarReporteLocalSincronizado } from './database';
import { actualizarCatalogoDesdeServidor, resolverCategoriaRemota } from './catalogoService';

type Resultado = { exito: boolean; cantidad: number; error?: string };
const enCurso = new Map<string, Promise<Resultado>>();

async function ejecutarSincronizacion(usuarioId: string): Promise<Resultado> {
  if (!usuarioId) return { exito: false, cantidad: 0, error: 'Inicia sesión.' };
  const pendientes = await obtenerReportesPendientes(usuarioId);
  if (!pendientes.length) return { exito: true, cantidad: 0 };

  const red = await NetInfo.fetch();
  if (!red.isConnected || red.isInternetReachable === false) {
    return { exito: false, cantidad: 0, error: 'Sin conexión; los reportes quedan pendientes en el teléfono.' };
  }
  const [token, usuario] = await Promise.all([getStoredToken(), getStoredUser()]);
  if (!token || usuario?.id !== usuarioId) {
    return { exito: false, cantidad: 0, error: 'La sesión cambió. Inicia sesión nuevamente.' };
  }

  let catalogo;
  try {
    catalogo = await actualizarCatalogoDesdeServidor();
  } catch (e) {
    return {
      exito: false, cantidad: 0,
      error: e instanceof Error ? e.message : 'No se pudo consultar el catálogo oficial.',
    };
  }

  const base = API_BASE_URL.replace(/\/+$/, '').replace(/\/api$/i, '');
  let cantidad = 0;
  let primerError = '';
  for (const reporte of pendientes) {
    const cat = resolverCategoriaRemota(reporte, catalogo);
    if (!cat) {
      primerError ||= `No se encontró la categoría oficial: ${reporte.tipo_dano_nombre}`;
      continue;
    }
    const controlador = new AbortController();
    const timeout = setTimeout(() => controlador.abort(), 35000);
    try {
      const foto = new File(reporte.foto_uri);
      if (!foto.exists) throw new Error('No se encontró la fotografía de un reporte pendiente.');

      const body = new FormData();
      body.append('id_local', reporte.id);
      body.append('tipo_dano', cat.id);
      body.append('descripcion', reporte.descripcion ?? '');
      body.append('fecha_creacion', reporte.fecha_hora);
      body.append('latitud', String(reporte.latitud));
      body.append('longitud', String(reporte.longitud));
      body.append('imagen', foto);

      // expo/fetch soporta File de expo-file-system como parte multipart.
      const respuesta = await fetch(`${base}/api/reports`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body,
        signal: controlador.signal,
      });
      const data: any = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok || data?.success !== true || !data?.data?._id) {
        throw new Error(data?.message || `HTTP ${respuesta.status} al guardar reporte`);
      }

      // Se borra SQLite y su foto SOLO tras recibir confirmación remota.
      await eliminarReporteLocalSincronizado(reporte.id, usuarioId);
      cantidad++;
    } catch (e) {
      primerError ||= e instanceof Error ? e.message : 'Error desconocido al sincronizar.';
      console.warn('[Sincronización]', reporte.id, e);
    } finally {
      clearTimeout(timeout);
    }
  }

  return { exito: cantidad === pendientes.length, cantidad, ...(primerError ? { error: primerError } : {}) };
}

export function sincronizarReportesPendientes(usuarioId: string): Promise<Resultado> {
  if (!enCurso.has(usuarioId)) {
    const tarea = ejecutarSincronizacion(usuarioId).finally(() => { enCurso.delete(usuarioId); });
    enCurso.set(usuarioId, tarea);
  }
  return enCurso.get(usuarioId)!;
}
