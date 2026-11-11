export interface ReporteLocal {
  id: string;
  tipo_dano_id: string;
  tipo_dano_nombre: string;
  descripcion: string;
  foto_uri: string;
  latitud: number;
  longitud: number;
  fecha_hora: string;
  estado_sincronizacion: 'pendiente' | 'sincronizado';
}

export interface CategoriaLocal {
  id: string;
  nombre: string;
  descripcion?: string;
}