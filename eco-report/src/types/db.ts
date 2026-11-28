export type EstadoSincronizacion = 'pendiente' | 'sincronizado';

export interface ReporteLocal {
  id: string;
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

// Catálogo inicial para poder registrar reportes sin Internet.
// Antes de sincronizar hay que validar que sus IDs correspondan al backend.
export const CATEGORIAS_INICIALES: CategoriaLocal[] = [
  { id: 'baches', nombre: 'Baches y daños en calles', descripcion: '' },
  { id: 'alumbrado', nombre: 'Alumbrado público', descripcion: '' },
  { id: 'banquetas', nombre: 'Banquetas y guarniciones', descripcion: '' },
  { id: 'alcantarillas', nombre: 'Alcantarillas y drenaje', descripcion: '' },
  { id: 'senalizacion', nombre: 'Señalización vial', descripcion: '' },
];
