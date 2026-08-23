import { Afiliado, HistorialItem, BackupPayload } from '../types';

const STORAGE_KEY_AFILIADOS = 'afiliados_medicos_db_v1';
const STORAGE_KEY_HISTORIAL = 'afiliados_historial_auditoria_v1';

export const INITIAL_AFILIADOS: Afiliado[] = [
  {
    id: 'AF-1001',
    nombre: 'Elena María Rostagno Morales',
    cedula: '402-2194851-3',
    nss: '119284756',
    idPersonalizado: 'CLI-8821',
    fechaNac: '1984-06-15',
    telefono: '+1 (809) 555-0142',
    direccion: 'Av. Winston Churchill #104, Ensanche Piantini',
    observaciones: 'Paciente con cobertura Premium. Régimen Contributivo. Requiere visado previo de medicamentos de alto costo.',
    rutaFoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
    estado: 'Activo',
    tipoSangre: 'O+',
    alergias: 'Penicilina, Sulfas',
    genero: 'F',
    fechaRegistro: '2025-01-10 09:30:00',
    ultimaModificacion: '2026-08-20 14:15:00',
  },
  {
    id: 'AF-1002',
    nombre: 'Carlos Manuel Gómez Santana',
    cedula: '001-0894523-7',
    nss: '334981204',
    idPersonalizado: 'CLI-9402',
    fechaNac: '1976-11-22',
    telefono: '+1 (809) 555-0891',
    direccion: 'Calle El Conde #45, Zona Colonial',
    observaciones: 'Hipertensión grado 1 bajo control con Enalapril 10mg. Última auditoría de expediente aprobada.',
    rutaFoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    estado: 'Activo',
    tipoSangre: 'A+',
    alergias: 'Ninguna conocida',
    genero: 'M',
    fechaRegistro: '2025-02-14 11:20:00',
    ultimaModificacion: '2026-08-21 16:40:00',
  },
  {
    id: 'AF-1003',
    nombre: 'Sofía Isabel Peña Batista',
    cedula: '031-1589420-1',
    nss: '887201943',
    idPersonalizado: 'CLI-3319',
    fechaNac: '1995-03-08',
    telefono: '+1 (829) 555-7312',
    direccion: 'Urb. Real, Manzana D, Casa 12',
    observaciones: 'Dependiente en póliza familiar. Control ginecológico y de nutrición anual al día.',
    rutaFoto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    estado: 'Activo',
    tipoSangre: 'B+',
    alergias: 'Mariscos',
    genero: 'F',
    fechaRegistro: '2025-05-02 08:15:00',
    ultimaModificacion: '2026-08-18 10:05:00',
  },
  {
    id: 'AF-1004',
    nombre: 'Ramón Antonio Castillo Méndez',
    cedula: '054-0012847-9',
    nss: '445102938',
    idPersonalizado: 'CLI-5582',
    fechaNac: '1962-09-30',
    telefono: '+1 (809) 555-9034',
    direccion: 'Residencial Las Praderas, Apto 3B',
    observaciones: 'Jubilado. Monitoreo cardiológico regular. Ficha médica física archivada en Gaveta A-14.',
    rutaFoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    estado: 'En Revisión',
    tipoSangre: 'O-',
    alergias: 'Ibuprofeno, Aspirina',
    genero: 'M',
    fechaRegistro: '2025-06-19 14:00:00',
    ultimaModificacion: '2026-08-19 09:12:00',
  },
  {
    id: 'AF-1005',
    nombre: 'Ana Patricia Vargas Guerrero',
    cedula: '223-0948172-5',
    nss: '992014857',
    idPersonalizado: 'CLI-7120',
    fechaNac: '2001-12-04',
    telefono: '+1 (849) 555-2468',
    direccion: 'Calle Costa Rica #78, Alma Rosa I',
    observaciones: 'Estudiante universitaria. Carnet digital renovado en plataforma provincial.',
    rutaFoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    estado: 'Activo',
    tipoSangre: 'AB+',
    alergias: 'Ninguna conocida',
    genero: 'F',
    fechaRegistro: '2025-09-01 16:30:00',
    ultimaModificacion: '2026-08-22 08:00:00',
  }
];

export const INITIAL_HISTORIAL: HistorialItem[] = [
  {
    id: 'HIS-01',
    afiliadoId: 'AF-1001',
    afiliadoNombre: 'Elena María Rostagno Morales',
    afiliadoCedula: '402-2194851-3',
    afiliadoNss: '119284756',
    fecha: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    hora: '08:15:20',
    accion: 'Consulta Ficha',
    motivo: 'Verificación de vigencia y cobertura en sistema central'
  },
  {
    id: 'HIS-02',
    afiliadoId: 'AF-1002',
    afiliadoNombre: 'Carlos Manuel Gómez Santana',
    afiliadoCedula: '001-0894523-7',
    afiliadoNss: '334981204',
    fecha: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    hora: '08:42:11',
    accion: 'Copia de Cédula',
    motivo: 'Copiado para autorización de laboratorio'
  }
];

// Helper functions for Local Storage
export function loadAfiliados(): Afiliado[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_AFILIADOS);
    if (!data) {
      saveAfiliados(INITIAL_AFILIADOS);
      return INITIAL_AFILIADOS;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading afiliados from localStorage:', error);
    return INITIAL_AFILIADOS;
  }
}

export function saveAfiliados(afiliados: Afiliado[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_AFILIADOS, JSON.stringify(afiliados));
  } catch (error) {
    console.error('Error saving afiliados to localStorage:', error);
  }
}

export function loadHistorial(): HistorialItem[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_HISTORIAL);
    if (!data) {
      saveHistorial(INITIAL_HISTORIAL);
      return INITIAL_HISTORIAL;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading historial:', error);
    return INITIAL_HISTORIAL;
  }
}

export function saveHistorial(historial: HistorialItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_HISTORIAL, JSON.stringify(historial));
  } catch (error) {
    console.error('Error saving historial:', error);
  }
}

export function registrarAuditoria(
  afiliado: Afiliado, 
  accion: HistorialItem['accion'], 
  motivo?: string
): HistorialItem[] {
  const current = loadHistorial();
  const now = new Date();
  const fecha = now.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const hora = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  
  const newItem: HistorialItem = {
    id: `HIS-${Date.now().toString().slice(-6)}`,
    afiliadoId: afiliado.id,
    afiliadoNombre: afiliado.nombre,
    afiliadoCedula: afiliado.cedula,
    afiliadoNss: afiliado.nss,
    fecha,
    hora,
    accion,
    motivo: motivo || 'Auditoría y consulta de datos en puesto local'
  };

  const updated = [newItem, ...current];
  // Keep last 1,000 entries max to prevent uncontrolled local storage growth
  const trimmed = updated.slice(0, 1000);
  saveHistorial(trimmed);
  return trimmed;
}

export function deleteHistorialItem(itemId: string): HistorialItem[] {
  const current = loadHistorial();
  const updated = current.filter(item => item.id !== itemId);
  saveHistorial(updated);
  return updated;
}

export function deleteHistorialByAfiliado(afiliadoIdOrCedula: string): HistorialItem[] {
  const current = loadHistorial();
  const updated = current.filter(item => item.afiliadoId !== afiliadoIdOrCedula && item.afiliadoCedula !== afiliadoIdOrCedula);
  saveHistorial(updated);
  return updated;
}

export function calculateAge(birthDateString: string): number | null {
  if (!birthDateString) return null;
  const birth = new Date(birthDateString);
  if (isNaN(birth.getTime())) return null;
  
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age >= 0 ? age : null;
}

export function exportBackupJSON(): void {
  const payload: BackupPayload = {
    version: '1.0.0',
    fechaExportacion: new Date().toISOString(),
    afiliados: loadAfiliados(),
    historial: loadHistorial(),
    totalRegistros: loadAfiliados().length
  };

  const jsonStr = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];
  a.href = url;
  a.download = `backup_afiliados_${dateStr}.db.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportToCSV(): void {
  const afiliados = loadAfiliados();
  const headers = [
    'ID_Interno',
    'Nombre',
    'Cedula',
    'NSS',
    'ID_Personalizado',
    'Fecha_Nacimiento',
    'Edad',
    'Telefono',
    'Direccion',
    'Estado',
    'Tipo_Sangre',
    'Alergias',
    'Observaciones',
    'Fecha_Registro'
  ];

  const escapeCSV = (text: string | null | undefined) => {
    if (!text) return '""';
    const clean = String(text).replace(/"/g, '""');
    return `"${clean}"`;
  };

  const rows = afiliados.map(a => [
    escapeCSV(a.id),
    escapeCSV(a.nombre),
    escapeCSV(a.cedula),
    escapeCSV(a.nss),
    escapeCSV(a.idPersonalizado),
    escapeCSV(a.fechaNac),
    escapeCSV(calculateAge(a.fechaNac)?.toString() || ''),
    escapeCSV(a.telefono),
    escapeCSV(a.direccion),
    escapeCSV(a.estado),
    escapeCSV(a.tipoSangre || 'N/A'),
    escapeCSV(a.alergias || 'Ninguna'),
    escapeCSV(a.observaciones),
    escapeCSV(a.fechaRegistro)
  ].join(';'));

  // Include UTF-8 BOM for flawless Excel compatibility
  const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];
  a.href = url;
  a.download = `padron_afiliados_${dateStr}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
