import { API_BASE_URL } from '../config/api';
import { authJson } from './authService';

export interface ReporteServidor {
  _id: string;
  tipo_dano: string | { _id: string; nombre: string } | null;
  descripcion?: string;
  imagen_url: string;
  ubicacion: { type: string; coordinates: [number, number] };
  fecha_creacion: string;
  estado_validacion: 'pendiente' | 'validado' | 'rechazado';
}

export function nombreCategoria(reporte: Pick<ReporteServidor, 'tipo_dano'>): string {
  const cat = reporte.tipo_dano;
  return cat && typeof cat === 'object' && cat.nombre ? cat.nombre : 'Categoría no disponible';
}

export function urlFotoServidor(ruta: string | undefined | null): string | null {
  if (!ruta) return null;
  if (/^https?:\/\//i.test(ruta)) return ruta;
  const base = API_BASE_URL.replace(/\/+$/, '').replace(/\/api$/i, '');
  return `${base}/${ruta.replace(/^\/+/, '')}`;
}

export async function obtenerMisReportesServidor(): Promise<ReporteServidor[]> {
  const data = await authJson<{ success: boolean; data: ReporteServidor[] }>('/reports/mis');
  return Array.isArray(data.data) ? data.data : [];
}

export async function obtenerDetalleServidor(id: string): Promise<ReporteServidor> {
  const data = await authJson<{ success: boolean; data: ReporteServidor }>(`/reports/${encodeURIComponent(id)}`);
  return data.data;
}
