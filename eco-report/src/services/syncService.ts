import NetInfo from '@react-native-community/netinfo';
import { obtenerReportesPendientes, marcarComoSincronizado } from './database';

// Debe configurarse en Eco-report/.env (no en el .env del backend).
// Ejemplo: EXPO_PUBLIC_API_URL=http://192.168.1.15:3000/api
const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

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

  for (const reporte of pendientes) {
    try {
      const datos = new FormData();
      datos.append('tipo_dano', reporte.tipo_dano_id);
      datos.append('descripcion', reporte.descripcion);
      datos.append('fecha_creacion', reporte.fecha_hora);
      datos.append('latitud', String(reporte.latitud));
      datos.append('longitud', String(reporte.longitud));
      datos.append('id_local', reporte.id);

      const extension = reporte.foto_uri.match(/\.(jpg|jpeg|png|heic|webp)(?:\?|$)/i)?.[1]?.toLowerCase() ?? 'jpg';
      const tipo = extension === 'png' ? 'image/png'
        : extension === 'heic' ? 'image/heic'
        : extension === 'webp' ? 'image/webp'
        : 'image/jpeg';
      datos.append('imagen', {
        uri: reporte.foto_uri,
        name: `reporte_${reporte.id}.${extension}`,
        type: tipo,
      } as any);

      // No fijar Content-Type: fetch define el boundary de multipart/form-data.
      const respuesta = await fetch(`${API_BASE_URL}/reports`, {
        method: 'POST',
        body: datos,
      });
      if (!respuesta.ok) {
        const detalle = (await respuesta.text()).slice(0, 180);
        if (!primerError) primerError = `HTTP ${respuesta.status}: ${detalle}`;
        continue;
      }

      await marcarComoSincronizado(reporte.id);
      cantidad++;
    } catch (e) {
      if (!primerError) primerError = e instanceof Error ? e.message : 'No se pudo enviar el reporte.';
    }
  }

  return {
    exito: cantidad === pendientes.length,
    cantidad,
    ...(primerError ? { error: primerError } : {}),
  };
}
