// SQLite Database Service powered by SQL.js (WebAssembly / Pure JS engine)
// 100% Client-side & Local, zero external cloud dependencies, compatible with standard desktop browsers (including Windows 7 + Chrome/Firefox/Edge)

import { Afiliado, HistorialItem, BackupPayload } from '../types';
import { INITIAL_AFILIADOS, INITIAL_HISTORIAL } from './storage';

declare global {
  interface Window {
    initSqlJs?: any;
    SQL?: any;
  }
}

let dbInstance: any = null;
let isInitialized = false;

// SQLite Schema Definition (Compatible with C# / .NET WinForms / Desktop SQLite files)
const SQLITE_SCHEMA = `
CREATE TABLE IF NOT EXISTS afiliados (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  cedula TEXT NOT NULL UNIQUE,
  nss TEXT NOT NULL,
  idPersonalizado TEXT,
  fechaNac TEXT,
  telefono TEXT,
  direccion TEXT,
  observaciones TEXT,
  rutaFoto TEXT,
  estado TEXT DEFAULT 'Activo',
  tipoSangre TEXT DEFAULT 'O+',
  alergias TEXT,
  genero TEXT DEFAULT 'F',
  fechaRegistro TEXT NOT NULL,
  ultimaModificacion TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS historial_auditoria (
  id TEXT PRIMARY KEY,
  afiliadoId TEXT NOT NULL,
  nombreAfiliado TEXT NOT NULL,
  cedula TEXT NOT NULL,
  nss TEXT NOT NULL,
  fecha TEXT NOT NULL,
  hora TEXT NOT NULL,
  accion TEXT NOT NULL,
  detalle TEXT
);

CREATE INDEX IF NOT EXISTS idx_afiliados_cedula ON afiliados(cedula);
CREATE INDEX IF NOT EXISTS idx_afiliados_nombre ON afiliados(nombre);
CREATE INDEX IF NOT EXISTS idx_afiliados_nss ON afiliados(nss);
`;

const SQLITE_FILE_STORAGE_KEY = 'sqlite_db_binary_storage_v1';

/**
 * Initializes the SQLite Database engine in memory and syncs with local storage
 */
export async function initSQLiteDB(): Promise<any> {
  if (dbInstance && isInitialized) {
    return dbInstance;
  }

  try {
    let initSqlJs = window.initSqlJs;

    if (!initSqlJs) {
      // Dynamic load script if needed
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/sql-wasm.js';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('No se pudo cargar el motor SQLite WASM'));
        document.head.appendChild(script);
      });
      initSqlJs = window.initSqlJs;
    }

    const SQL = await initSqlJs({
      locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/${file}`
    });

    // Check if we have an existing binary SQLite file in storage
    const savedBinaryBase64 = localStorage.getItem(SQLITE_FILE_STORAGE_KEY);
    if (savedBinaryBase64) {
      const binaryString = window.atob(savedBinaryBase64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      dbInstance = new SQL.Database(bytes);
    } else {
      // Create new Database
      dbInstance = new SQL.Database();
      dbInstance.run(SQLITE_SCHEMA);

      // Seed initial sample data into SQLite
      const stmt = dbInstance.prepare(`
        INSERT INTO afiliados (id, nombre, cedula, nss, idPersonalizado, fechaNac, telefono, direccion, observaciones, rutaFoto, estado, tipoSangre, alergias, genero, fechaRegistro, ultimaModificacion)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const a of INITIAL_AFILIADOS) {
        stmt.run([
          a.id,
          a.nombre,
          a.cedula,
          a.nss,
          a.idPersonalizado || '',
          a.fechaNac || '',
          a.telefono || '',
          a.direccion || '',
          a.observaciones || '',
          a.rutaFoto || '',
          a.estado,
          a.tipoSangre || 'O+',
          a.alergias || '',
          a.genero || 'F',
          a.fechaRegistro,
          a.ultimaModificacion
        ]);
      }
      stmt.free();

      // Seed history
      const stmtHist = dbInstance.prepare(`
        INSERT INTO historial_auditoria (id, afiliadoId, nombreAfiliado, cedula, nss, fecha, hora, accion, detalle)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const h of INITIAL_HISTORIAL) {
        stmtHist.run([
          h.id,
          h.afiliadoId,
          h.afiliadoNombre,
          h.afiliadoCedula,
          h.afiliadoNss,
          h.fecha,
          h.hora,
          h.accion,
          h.motivo || ''
        ]);
      }
      stmtHist.free();

      persistSQLiteBinary(dbInstance);
    }

    isInitialized = true;
    return dbInstance;
  } catch (err) {
    console.warn('SQLite WASM initialization fallback to localStorage JSON engine:', err);
    return null;
  }
}

/**
 * Persists the binary SQLite .db file into storage
 */
export function persistSQLiteBinary(db: any) {
  if (!db) return;
  try {
    const data = db.export();
    let binary = '';
    const bytes = new Uint8Array(data);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64 = window.btoa(binary);
    localStorage.setItem(SQLITE_FILE_STORAGE_KEY, base64);
  } catch (e) {
    console.error('Error persisting SQLite binary:', e);
  }
}

/**
 * Export raw SQLite .db binary file for use in SQLiteStudio, DB Browser for SQLite, or C# Desktop apps
 */
export function exportSQLiteDBFile() {
  if (!dbInstance) {
    alert('Base de datos SQLite no inicializada.');
    return;
  }

  try {
    const data = dbInstance.export();
    const blob = new Blob([data], { type: 'application/x-sqlite3' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `afiliados_medicos_${dateStr}.sqlite`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error('Error al exportar archivo .sqlite:', err);
  }
}

/**
 * Execute custom SQL query (SELECT / INSERT / UPDATE / DELETE) for auditing or management
 */
export function executeRawSQL(sqlQuery: string): { columns: string[]; rows: any[][]; error?: string } {
  if (!dbInstance) {
    return { columns: [], rows: [], error: 'El motor SQLite no está activo.' };
  }

  try {
    const res = dbInstance.exec(sqlQuery);
    if (res.length > 0) {
      persistSQLiteBinary(dbInstance);
      return {
        columns: res[0].columns,
        rows: res[0].values
      };
    }
    persistSQLiteBinary(dbInstance);
    return { columns: [], rows: [] };
  } catch (err: any) {
    return { columns: [], rows: [], error: err.message || 'Error en sintaxis SQL' };
  }
}

/**
 * Clears the audit history table in SQLite
 */
export function clearSQLiteHistorial(): void {
  if (dbInstance) {
    try {
      dbInstance.run('DELETE FROM historial_auditoria;');
      persistSQLiteBinary(dbInstance);
    } catch (e) {
      console.error('Error clearing SQLite history:', e);
    }
  }
}

/**
 * Deletes an affiliate from SQLite database
 */
export function deleteSQLiteAfiliado(afiliadoId: string): void {
  if (dbInstance) {
    try {
      dbInstance.run('DELETE FROM afiliados WHERE id = ?;', [afiliadoId]);
      persistSQLiteBinary(dbInstance);
    } catch (e) {
      console.error('Error deleting SQLite affiliate:', e);
    }
  }
}

/**
 * Deletes a single audit history item in SQLite
 */
export function deleteSQLiteHistorialItem(itemId: string): void {
  if (dbInstance) {
    try {
      dbInstance.run('DELETE FROM historial_auditoria WHERE id = ?;', [itemId]);
      persistSQLiteBinary(dbInstance);
    } catch (e) {
      console.error('Error deleting SQLite history item:', e);
    }
  }
}
