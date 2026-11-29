import { API_BASE_URL } from '../config/api';
import { guardarCatalogoLocal, obtenerCatalogoLocal } from './database';
import { CategoriaLocal, ReporteLocal } from '../types/db';

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function tipoCategoria(texto: string): string {
  const n = normalizar(texto);
  if (/bache|pavimento|calle|carretera/.test(n)) return 'baches';
  if (/alumbrado|lampara|luminaria/.test(n)) return 'alumbrado';
  if (/banqueta|guarnicion/.test(n)) return 'banquetas';
  if (/alcantarilla|rejilla|drenaje/.test(n)) return 'alcantarillas';
  if (/senalizacion|senal|transito/.test(n)) return 'senalizacion';
  return n;
}

export async function actualizarCatalogoDesdeServidor(): Promise<CategoriaLocal[]> {
  const base = API_BASE_URL.replace(/\/+$/, '').replace(/\/api$/i, '');
  const respuesta = await fetch(`${base}/api/categories`);
  const data = await respuesta.json();
  if (!respuesta.ok || !Array.isArray(data.categorias)) {
    throw new Error('No se pudo actualizar el catálogo oficial.');
  }
  const categorias: CategoriaLocal[] = data.categorias
    .filter((item: any) => item?.activa !== false && typeof item._id === 'string')
    .map((item: any) => ({ id: item._id, nombre: String(item.nombre ?? ''), descripcion: String(item.descripcion ?? '') }));
  await guardarCatalogoLocal(categorias);
  return categorias;
}

export async function obtenerCatalogoConRespaldo(): Promise<CategoriaLocal[]> {
  try {
    return await actualizarCatalogoDesdeServidor();
  } catch {
    return obtenerCatalogoLocal();
  }
}

export function resolverCategoriaRemota(
  reporte: ReporteLocal,
  catalogo: CategoriaLocal[]
): CategoriaLocal | undefined {
  return catalogo.find((c) => c.id === reporte.tipo_dano_id) ||
    catalogo.find((c) => normalizar(c.nombre) === normalizar(reporte.tipo_dano_nombre)) ||
    catalogo.find((c) => tipoCategoria(c.nombre) === tipoCategoria(reporte.tipo_dano_nombre));
}
