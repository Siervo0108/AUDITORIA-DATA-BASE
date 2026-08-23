export type EstadoAfiliado = 'Activo' | 'Inactivo' | 'En Revisión' | 'Suspendido';

export interface Afiliado {
  id: string;
  nombre: string;
  cedula: string;
  nss: string;
  idPersonalizado: string;
  fechaNac: string; // YYYY-MM-DD
  telefono: string;
  direccion: string;
  observaciones: string;
  rutaFoto?: string | null; // Data URL o imagen base64
  estado: EstadoAfiliado;
  tipoSangre?: string;
  alergias?: string;
  genero?: 'M' | 'F';
  fechaRegistro: string;
  ultimaModificacion: string;
}

export interface HistorialItem {
  id: string;
  afiliadoId: string;
  afiliadoNombre: string;
  afiliadoCedula: string;
  afiliadoNss: string;
  fecha: string; // DD/MM/YYYY
  hora: string;  // HH:MM:SS
  accion: 'Consulta Ficha' | 'Copia de Cédula' | 'Copia de NSS' | 'Copia Ficha Completa' | 'Impresión' | 'Actualización' | 'Registro Inicial';
  motivo?: string;
}

export interface FiltroAfiliados {
  texto: string;
  estado: string; // 'Todos' | EstadoAfiliado
  ordenPor: 'nombre' | 'cedula' | 'fechaRegistro' | 'ultimaModificacion';
  direccionOrden: 'asc' | 'desc';
}

export interface ToastMessage {
  id: string;
  tipo: 'success' | 'info' | 'warning' | 'error';
  titulo: string;
  descripcion?: string;
}

export interface BackupPayload {
  version: string;
  fechaExportacion: string;
  afiliados: Afiliado[];
  historial: HistorialItem[];
  totalRegistros: number;
}
