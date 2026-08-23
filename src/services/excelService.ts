import * as XLSX from 'xlsx';
import { Afiliado, HistorialItem } from '../types';
import { calculateAge } from './storage';

/**
 * Exports audit history to a native Microsoft Excel (.xlsx) spreadsheet
 */
export function exportHistorialToExcel(items: HistorialItem[], nombreArchivo?: string): void {
  const data = items.map((item, index) => ({
    'N°': index + 1,
    'ID Historial': item.id,
    'Fecha': item.fecha,
    'Hora': item.hora,
    'Nombre del Afiliado / Paciente': item.afiliadoNombre,
    'Cédula de Identidad': item.afiliadoCedula,
    'NSS': item.afiliadoNss,
    'Acción Realizada': item.accion,
    'Detalle / Motivo': item.motivo || ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);

  // Set column widths for optimal reading in Microsoft Excel
  worksheet['!cols'] = [
    { wch: 6 },   // N°
    { wch: 14 },  // ID Historial
    { wch: 14 },  // Fecha
    { wch: 12 },  // Hora
    { wch: 34 },  // Nombre
    { wch: 18 },  // Cédula
    { wch: 16 },  // NSS
    { wch: 22 },  // Acción
    { wch: 40 }   // Detalle
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Historial de Auditoría');

  const dateStr = new Date().toISOString().split('T')[0];
  const filename = nombreArchivo || `historial_auditoria_${dateStr}.xlsx`;

  XLSX.writeFile(workbook, filename);
}

/**
 * Exports the complete affiliates padrón to a native Microsoft Excel (.xlsx) spreadsheet
 */
export function exportPadronToExcel(afiliados: Afiliado[], nombreArchivo?: string): void {
  const data = afiliados.map((a, index) => {
    const edad = calculateAge(a.fechaNac);
    return {
      'N°': index + 1,
      'ID Interno': a.id,
      'Nombre Completo': a.nombre,
      'Cédula': a.cedula,
      'NSS (Seguridad Social)': a.nss || 'N/A',
      'Teléfono': a.telefono || '',
      'Fecha Nacimiento': a.fechaNac || 'No registrada',
      'Edad (Años)': edad !== null ? edad : '',
      'Género': a.genero === 'M' ? 'Masculino' : 'Femenino',
      'Estado Padrón': a.estado,
      'Observaciones': a.observaciones || '',
      'Tiene Fotografía': a.rutaFoto ? 'SÍ' : 'NO',
      'Fecha Registro': a.fechaRegistro || '',
      'Última Modificación': a.ultimaModificacion || ''
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(data);

  // Auto column widths
  worksheet['!cols'] = [
    { wch: 6 },   // N°
    { wch: 14 },  // ID Interno
    { wch: 36 },  // Nombre
    { wch: 18 },  // Cédula
    { wch: 16 },  // NSS
    { wch: 18 },  // Teléfono
    { wch: 16 },  // Fecha Nac
    { wch: 12 },  // Edad
    { wch: 12 },  // Género
    { wch: 14 },  // Estado
    { wch: 45 },  // Observaciones
    { wch: 16 },  // Foto
    { wch: 20 },  // Fecha Reg
    { wch: 20 }   // Última Mod
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Padrón de Afiliados');

  const dateStr = new Date().toISOString().split('T')[0];
  const filename = nombreArchivo || `padron_afiliados_${dateStr}.xlsx`;

  XLSX.writeFile(workbook, filename);
}
