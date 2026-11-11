import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import { ReporteLocal, CategoriaLocal } from '../types/db';

const DB_NAME = 'ecoreporte.db';

export const getDBConnection = async () => {
  return await SQLite.openDatabaseAsync(DB_NAME);
};

export const initDatabase = async (): Promise<void> => {
  const db = await getDBConnection();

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
      estado_sincronizacion TEXT DEFAULT 'pendiente'
    );

    CREATE TABLE IF NOT EXISTS catalogo_local (
      id TEXT PRIMARY KEY NOT NULL,
      nombre TEXT NOT NULL,
      descripcion TEXT
    );
  `);
};

export const guardarReporteLocal = async (reporte: {
  tipo_dano_id: string;
  tipo_dano_nombre: string;
  descripcion: string;
  foto_uri: string;
  latitud: number;
  longitud: number;
  }): Promise<ReporteLocal> => {
  const db = await getDBConnection();
  const id = Crypto.randomUUID();
  const fecha_hora = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO reportes_locales 
      (id, tipo_dano_id, tipo_dano_nombre, descripcion, foto_uri, latitud, longitud, fecha_hora, estado_sincronizacion) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pendiente');`,
    [
      id,
      reporte.tipo_dano_id,
      reporte.tipo_dano_nombre,
      reporte.descripcion,
      reporte.foto_uri,
      reporte.latitud,
      reporte.longitud,
      fecha_hora,
    ]
  );

  return {
    id,
    ...reporte,
    fecha_hora,
    estado_sincronizacion: 'pendiente',
  };
};

export const obtenerReportesPendientes = async (): Promise<ReporteLocal[]> => {
  const db = await getDBConnection();
  const result = await db.getAllAsync<ReporteLocal>(
    `SELECT * FROM reportes_locales WHERE estado_sincronizacion = 'pendiente' ORDER BY fecha_hora DESC;`
  );
  return result;
};

export const obtenerTodosLosReportesLocales = async (): Promise<ReporteLocal[]> => {
  const db = await getDBConnection();
  const result = await db.getAllAsync<ReporteLocal>(
    `SELECT * FROM reportes_locales ORDER BY fecha_hora DESC;`
  );
  return result;
};

export const marcarComoSincronizado = async (id: string): Promise<void> => {
  const db = await getDBConnection();
  await db.runAsync(
    `UPDATE reportes_locales SET estado_sincronizacion = 'sincronizado' WHERE id = ?;`,
    [id]
  );
};

//catalogo local

export const guardarCatalogoLocal = async (categorias: CategoriaLocal[]): Promise<void> => {
  const db = await getDBConnection();
  await db.withTransactionAsync(async () => {
    await db.runAsync(`DELETE FROM catalogo_local;`);
    for (const cat of categorias) {
      await db.runAsync(
        `INSERT INTO catalogo_local (id, nombre, descripcion) VALUES (?, ?, ?);`,
        [cat.id, cat.nombre, cat.descripcion || '']
      );
    }
  });
};

export const obtenerCatalogoLocal = async (): Promise<CategoriaLocal[]> => {
  const db = await getDBConnection();
  return await db.getAllAsync<CategoriaLocal>(`SELECT * FROM catalogo_local ORDER BY nombre ASC;`);
};