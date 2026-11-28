import NetInfo from '@react-native-community/netinfo';
import * as FileSystem from 'expo-file-system/legacy';
import { obtenerReportesPendientes, marcarComoSincronizado } from './database';

// Ejemplo: EXPO_PUBLIC_API_URL=http://192.168.1.15:3000
const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api$/i, '');

function obtenerInfoImagen(fotoUri: string | null | undefined, idReporte: string): {
  uri: string;
  nombreArchivo: string;
  mimeType: string;
} | null {
  if (!fotoUri || typeof fotoUri !== 'string') return null;

  const uri = fotoUri.trim();
  if (!uri) return null;

  const esLocal = uri.startsWith('file://') || uri.startsWith('content://');
  if (!esLocal) return null;

  const extMatch = uri.match(/\.(jpg|jpeg|png|heic|webp)(?:\?|$)/i);
  const extRaw = (extMatch?.[1] ?? 'jpg').toLowerCase();
  const ext = extRaw === 'jpeg' ? 'jpg' : extRaw;

  const mimeType =
    ext === 'png'
      ? 'image/png'
      : ext === 'heic'
      ? 'image/heic'
      : ext === 'webp'
      ? 'image/webp'
      : 'image/jpeg';

  return {
    uri,
    nombreArchivo: `reporte_${idReporte}.${ext}`,
    mimeType,
  };
}

export async function sincronizarReportesPendientes(): Promise<{
  exito: boolean;
  cantidad: number;
  error?: string;
}> {
  if (!API_BASE_URL) {
    return { exito: false, cantidad: 0, error: 'Falta configurar EXPO_PUBLIC_API_URL.' };
  }

  const net = await NetInfo.fetch();
  if (!net.isConnected || net.isInternetReachable === false) {
    return { exito: false, cantidad: 0, error: 'No hay conexión a Internet.' };
  }

  const pendientes = await obtenerReportesPendientes();
  if (!pendientes.length) return { exito: true, cantidad: 0 };

  let cantidad = 0;
  let primerError = '';
  const urlDestino = `${API_BASE_URL}/api/reports`;

  const tipoMultipart =
    FileSystem.FileSystemUploadType?.MULTIPART ??
    (('multipart' as unknown) as FileSystem.FileSystemUploadType);

  for (const reporte of pendientes) {
    try {
      const parametros: Record<string, string> = {
        tipo_dano: String(reporte.tipo_dano_id ?? ''),
        descripcion: String(reporte.descripcion ?? ''),
        fecha_creacion: String(reporte.fecha_hora ?? ''),
        latitud: String(reporte.latitud ?? ''),
        longitud: String(reporte.longitud ?? ''),
        id_local: String(reporte.id ?? ''),
      };

      const imagen = obtenerInfoImagen(reporte.foto_uri, reporte.id);

      if (imagen) {
        const respuesta = await FileSystem.uploadAsync(urlDestino, imagen.uri, {
          httpMethod: 'POST',
          uploadType: tipoMultipart,
          fieldName: 'imagen',
          mimeType: imagen.mimeType,
          parameters: parametros,
        });

        if (respuesta.status < 200 || respuesta.status >= 300) {
          const detalle = (respuesta.body ?? '').slice(0, 180);
          if (!primerError) primerError = `HTTP ${respuesta.status}: ${detalle}`;
          continue;
        }
      } else {
        const respuesta = await fetch(urlDestino, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(parametros),
        });

        if (!respuesta.ok) {
          const detalle = (await respuesta.text()).slice(0, 180);
          if (!primerError) primerError = `HTTP ${respuesta.status}: ${detalle}`;
          continue;
        }
      }

      await marcarComoSincronizado(reporte.id);
      cantidad++;
    } catch (e) {
      if (!primerError) {
        primerError = e instanceof Error ? e.message : 'No se pudo enviar el reporte.';
      }
    }
  }

  return {
    exito: cantidad === pendientes.length,
    cantidad,
    ...(primerError ? { error: primerError } : {}),
  };
}