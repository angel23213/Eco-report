import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import { File } from 'expo-file-system';
import { ReporteLocal, CategoriaLocal, CATEGORIAS_INICIALES } from '../types/db';

const DB_NAME = 'ecoreporte.db';
let conexion: Promise<SQLite.SQLiteDatabase> | null = null;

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
          estado_sincronizacion TEXT NOT NULL DEFAULT 'pendiente',
          usuario_id TEXT
        );
        CREATE TABLE IF NOT EXISTS catalogo_local (
          id TEXT PRIMARY KEY NOT NULL,
          nombre TEXT NOT NULL,
          descripcion TEXT
        );
      `);
      const columnas = await db.getAllAsync<{ name: string }>('PRAGMA table_info(reportes_locales);');
      if (!columnas.some((col) => col.name === 'usuario_id')) {
        // Los registros antiguos no tenían dueño. Se conservan aislados y NO se asignan
        // automáticamente a la primera persona que inicie sesión.
        await db.execAsync('ALTER TABLE reportes_locales ADD COLUMN usuario_id TEXT;');
      }
      await db.execAsync(`
        CREATE INDEX IF NOT EXISTS idx_reporte_usuario_estado
        ON reportes_locales(usuario_id, estado_sincronizacion);
      `);
      const fila = await db.getFirstAsync<{ cantidad: number }>('SELECT COUNT(*) AS cantidad FROM catalogo_local;');
      if (!fila?.cantidad) {
        for (const cat of CATEGORIAS_INICIALES) {
          await db.runAsync(
            'INSERT OR IGNORE INTO catalogo_local(id, nombre, descripcion) VALUES (?, ?, ?);',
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

export async function initDatabase(): Promise<void> { await getDBConnection(); }

export async function guardarReporteLocal(datos: {
  usuario_id: string;
  tipo_dano_id: string;
  tipo_dano_nombre: string;
  descripcion: string;
  foto_uri: string;
  latitud: number;
  longitud: number;
}): Promise<ReporteLocal> {
  if (!datos.usuario_id) throw new Error('Inicia sesión para registrar un reporte.');
  const db = await getDBConnection();
  const reporte: ReporteLocal = {
    ...datos,
    id: Crypto.randomUUID(),
    fecha_hora: new Date().toISOString(),
    estado_sincronizacion: 'pendiente',
  };
  await db.runAsync(
    `INSERT INTO reportes_locales
     (id, usuario_id, tipo_dano_id, tipo_dano_nombre, descripcion, foto_uri,
      latitud, longitud, fecha_hora, estado_sincronizacion)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    reporte.id, reporte.usuario_id, reporte.tipo_dano_id, reporte.tipo_dano_nombre,
    reporte.descripcion, reporte.foto_uri, reporte.latitud, reporte.longitud,
    reporte.fecha_hora, reporte.estado_sincronizacion
  );
  return reporte;
}

export async function obtenerTodosLosReportesLocales(usuarioId: string): Promise<ReporteLocal[]> {
  const db = await getDBConnection();
  return db.getAllAsync<ReporteLocal>(
    'SELECT * FROM reportes_locales WHERE usuario_id = ? ORDER BY fecha_hora DESC;', usuarioId
  );
}

export async function obtenerReportePorId(id: string, usuarioId: string): Promise<ReporteLocal | null> {
  const db = await getDBConnection();
  return db.getFirstAsync<ReporteLocal>(
    'SELECT * FROM reportes_locales WHERE id = ? AND usuario_id = ?;', id, usuarioId
  );
}

export async function obtenerReportesPendientes(usuarioId: string): Promise<ReporteLocal[]> {
  const db = await getDBConnection();
  return db.getAllAsync<ReporteLocal>(
    `SELECT * FROM reportes_locales WHERE usuario_id = ? AND estado_sincronizacion = 'pendiente'
     ORDER BY fecha_hora ASC;`, usuarioId
  );
}

// Solo se usa DESPUÉS de recibir confirmación del servidor.
export async function eliminarReporteLocalSincronizado(id: string, usuarioId: string): Promise<void> {
  const db = await getDBConnection();
  const reporte = await obtenerReportePorId(id, usuarioId);
  if (!reporte) return;
  await db.runAsync('DELETE FROM reportes_locales WHERE id = ? AND usuario_id = ?;', id, usuarioId);
  // La foto local ya está en el servidor; si borrar falla, el registro SQLite
  // ya desapareció y el envío no se repetirá.
  try {
    const archivo = new File(reporte.foto_uri);
    if (archivo.exists) archivo.delete();
  } catch (error) {
    console.warn('[SQLite] No se pudo borrar la copia local de la fotografía:', error);
  }
}

// Limpieza explícita SOLO de reportes heredados sin propietario y de las
// filas antiguas sincronizadas. No toca pendientes pertenecientes a cuentas.
export async function limpiarReportesAntiguos(): Promise<number> {
  const db = await getDBConnection();
  const viejos = await db.getAllAsync<ReporteLocal>(
    "SELECT * FROM reportes_locales WHERE usuario_id IS NULL OR estado_sincronizacion = 'sincronizado';"
  );
  await db.runAsync("DELETE FROM reportes_locales WHERE usuario_id IS NULL OR estado_sincronizacion = 'sincronizado';");
  for (const reporte of viejos) {
    try {
      const archivo = new File(reporte.foto_uri);
      if (archivo.exists) archivo.delete();
    } catch { /* El archivo pudo haber sido borrado anteriormente. */ }
  }
  return viejos.length;
}

export async function guardarCatalogoLocal(categorias: CategoriaLocal[]): Promise<void> {
  if (!categorias.length) return;
  const db = await getDBConnection();
  await db.withExclusiveTransactionAsync(async (tx) => {
    await tx.runAsync('DELETE FROM catalogo_local;');
    for (const cat of categorias) {
      await tx.runAsync(
        'INSERT INTO catalogo_local(id, nombre, descripcion) VALUES (?, ?, ?);',
        cat.id, cat.nombre, cat.descripcion ?? ''
      );
    }
  });
}

export async function obtenerCatalogoLocal(): Promise<CategoriaLocal[]> {
  const db = await getDBConnection();
  return db.getAllAsync<CategoriaLocal>('SELECT * FROM catalogo_local ORDER BY nombre ASC;');
}
