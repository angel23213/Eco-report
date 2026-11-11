import NetInfo from '@react-native-community/netinfo';
import { obtenerReportesPendientes, marcarComoSincronizado } from './database';

const API_BASE_URL = 'http://192.168.1.15:3000/api';

export const sincronizarReportesPendientes = async (): Promise<{ exito: boolean; cantidad: number; error?: string }> => {
  const netState = await NetInfo.fetch();
  
  if (!netState.isConnected) {
    return { exito: false, cantidad: 0, error: 'Sin conexión a internet' };
  }

  const pendientes = await obtenerReportesPendientes();
  if (pendientes.length === 0) {
    return { exito: true, cantidad: 0 };
  }

  let sincronizadosContador = 0;

  for (const reporte of pendientes) {
    try {
      const formData = new FormData();
      formData.append('tipo_dano', reporte.tipo_dano_id);
      formData.append('descripcion', reporte.descripcion);
      formData.append('fecha_creacion', reporte.fecha_hora);
      
      // Coordenadas GeoJSON [longitud, latitud]
      formData.append('longitud', reporte.longitud.toString());
      formData.append('latitud', reporte.latitud.toString());

      // Adjuntar archivo de imagen desde el URI local
      const fileType = reporte.foto_uri.split('.').pop() || 'jpg';
      formData.append('imagen', {
        uri: reporte.foto_uri,
        name: `reporte_${reporte.id}.${fileType}`,
        type: `image/${fileType}`,
      } as any);

      const response = await fetch(`${API_BASE_URL}/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      if (response.ok) {
        await marcarComoSincronizado(reporte.id);
        sincronizadosContador++;
      }
    } catch (error) {
      console.error(`Error al sincronizar reporte ${reporte.id}:`, error);
    }
  }

  return { exito: true, cantidad: sincronizadosContador };
};