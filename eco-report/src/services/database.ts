import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import {
  ReporteLocal,
  CategoriaLocal,
  CATEGORIAS_INICIALES,
} from '../types/db';

const DB_NAME = 'ecoreporte.db';
let conexion: Promise<SQLite.SQLiteDatabase> | null = null;

// Crea tablas una sola vez por sesión y conserva los reportes existentes.
export function getDBConnection(): Promise<SQLite.SQLiteDatabase> {
  if (!conexion) {
    conexion = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS reportes_locales (
          id TEXT PRIMARY KEY NOT NULL,
          tipo_dano_id TEXT NOT NULL,
          tipo_dano_nombre TEXT NOT NULL,
          descripcion TEXT,
          foto_uri TEXT NOT NULL,
          latitud REAL NOT NULL,
          longitud REAL NOT NULL,
          fecha_hora TEXT NOT NULL,
          estado_sincronizacion TEXT NOT NULL DEFAULT 'pendiente'
        );
        CREATE TABLE IF NOT EXISTS catalogo_local (
          id TEXT PRIMARY KEY NOT NULL,
          nombre TEXT NOT NULL,
          descripcion TEXT
        );
      `);

      const fila = await db.getFirstAsync<{ cantidad: number }>(
        'SELECT COUNT(*) AS cantidad FROM catalogo_local;'
      );
      if (!fila?.cantidad) {
        for (const cat of CATEGORIAS_INICIALES) {
          await db.runAsync(
            'INSERT OR IGNORE INTO catalogo_local (id, nombre, descripcion) VALUES (?, ?, ?);',
            cat.id, cat.nombre, cat.descripcion
          );
        }
      }
      return db;
    })().catch((error) => {
      conexion = null;
      throw error;
    });
  }
  return conexion;
}

export async function initDatabase(): Promise<void> {
  await getDBConnection();
}

export async function guardarReporteLocal(datos: {
  tipo_dano_id: string;
  tipo_dano_nombre: string;
  descripcion: string;
  foto_uri: string;
  latitud: number;
  longitud: number;
}): Promise<ReporteLocal> {
  const db = await getDBConnection();
  const reporte: ReporteLocal = {
    ...datos,
    id: Crypto.randomUUID(),
    fecha_hora: new Date().toISOString(),
    estado_sincronizacion: 'pendiente',
  };
  await db.runAsync(
    `INSERT INTO reportes_locales
     (id, tipo_dano_id, tipo_dano_nombre, descripcion, foto_uri,
      latitud, longitud, fecha_hora, estado_sincronizacion)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    reporte.id, reporte.tipo_dano_id, reporte.tipo_dano_nombre,
    reporte.descripcion, reporte.foto_uri, reporte.latitud,
    reporte.longitud, reporte.fecha_hora, reporte.estado_sincronizacion
  );
  return reporte;
}

export async function obtenerTodosLosReportesLocales(): Promise<ReporteLocal[]> {
  const db = await getDBConnection();
  return db.getAllAsync<ReporteLocal>(
    'SELECT * FROM reportes_locales ORDER BY fecha_hora DESC;'
  );
}

export async function obtenerReportePorId(id: string): Promise<ReporteLocal | null> {
  const db = await getDBConnection();
  return db.getFirstAsync<ReporteLocal>(
    'SELECT * FROM reportes_locales WHERE id = ?;', id
  );
}

export async function obtenerReportesPendientes(): Promise<ReporteLocal[]> {
  const db = await getDBConnection();
  return db.getAllAsync<ReporteLocal>(
    `SELECT * FROM reportes_locales
     WHERE estado_sincronizacion = 'pendiente' ORDER BY fecha_hora ASC;`
  );
}

export async function marcarComoSincronizado(id: string): Promise<void> {
  const db = await getDBConnection();
  await db.runAsync(
    `UPDATE reportes_locales SET estado_sincronizacion = 'sincronizado'
     WHERE id = ?;`, id
  );
}

export async function guardarCatalogoLocal(categorias: CategoriaLocal[]): Promise<void> {
  const db = await getDBConnection();
  await db.withExclusiveTransactionAsync(async (tx) => {
    await tx.runAsync('DELETE FROM catalogo_local;');
    for (const c of categorias) {
      await tx.runAsync(
        'INSERT INTO catalogo_local (id, nombre, descripcion) VALUES (?, ?, ?);',
        c.id, c.nombre, c.descripcion ?? ''
      );
    }
  });
}

export async function obtenerCatalogoLocal(): Promise<CategoriaLocal[]> {
  const db = await getDBConnection();
  return db.getAllAsync<CategoriaLocal>(
    'SELECT * FROM catalogo_local ORDER BY nombre ASC;'
  );
}
