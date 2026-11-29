export type EstadoSincronizacion = 'pendiente' | 'sincronizado';

export interface ReporteLocal {
  id: string;
  usuario_id: string | null;
  tipo_dano_id: string;
  tipo_dano_nombre: string;
  descripcion: string;
  foto_uri: string;
  latitud: number;
  longitud: number;
  fecha_hora: string;
  estado_sincronizacion: EstadoSincronizacion;
}

export interface CategoriaLocal {
  id: string;
  nombre: string;
  descripcion: string;
}

// Permiten capturar sin conexión incluso antes de descargar el catálogo oficial.
// Se convierten a ObjectId al sincronizar. No son IDs de MongoDB.
export const CATEGORIAS_INICIALES: CategoriaLocal[] = [
  { id: 'baches', nombre: 'Baches y daños en calles o carreteras', descripcion: '' },
  { id: 'alumbrado', nombre: 'Alumbrado público dañado o fuera de servicio', descripcion: '' },
  { id: 'banquetas', nombre: 'Banquetas o guarniciones dañadas', descripcion: '' },
  { id: 'alcantarillas', nombre: 'Alcantarillas abiertas, rejillas dañadas o drenajes tapados', descripcion: '' },
  { id: 'senalizacion', nombre: 'Señalización vial pública dañada', descripcion: '' },
];
