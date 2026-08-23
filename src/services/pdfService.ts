import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Afiliado, HistorialItem } from '../types';
import { calculateAge } from './storage';

export function generarPDFHistorialDiario(items: HistorialItem[], fechaTitulo?: string): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const fechaHoy = fechaTitulo || new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const horaGeneracion = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  // Header styling
  doc.setFillColor(30, 41, 59); // Slate-800
  doc.rect(0, 0, 210, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('AUDITORÍA MÉDICA LOCAL - REPORTE DE HISTORIAL DIARIO', 14, 12);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Fecha de Registro: ${fechaHoy}  |  Hora de Impresión: ${horaGeneracion}  |  Total Registros: ${items.length}`, 14, 20);

  // Metadata block
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('RESUMEN DE ATENCIONES Y CONSULTAS EN ESTACIÓN LOCAL', 14, 36);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text('Este documento certifica las consultas de padrón, copiado de cédula/NSS y auditorías realizadas durante la jornada.', 14, 42);

  // Table Data
  const tableData = items.map((item, idx) => [
    (idx + 1).toString(),
    item.hora,
    item.afiliadoNombre,
    item.afiliadoCedula,
    item.afiliadoNss,
    item.accion,
    item.motivo || 'Consulta regular'
  ]);

  autoTable(doc, {
    startY: 47,
    head: [['#', 'Hora', 'Nombre del Afiliado / Paciente', 'Cédula', 'NSS', 'Acción', 'Detalle / Motivo']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontSize: 8,
      fontStyle: 'bold',
      halign: 'left'
    },
    bodyStyles: {
      fontSize: 7.5,
      textColor: [30, 41, 59]
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { cellWidth: 8, halign: 'center' },
      1: { cellWidth: 16, halign: 'center' },
      2: { cellWidth: 46 },
      3: { cellWidth: 28 },
      4: { cellWidth: 24 },
      5: { cellWidth: 28 },
      6: { cellWidth: 38 }
    },
    styles: {
      overflow: 'linebreak',
      cellPadding: 2
    },
    margin: { left: 14, right: 14 }
  });

  // Footer & Signature
  const finalY = (doc as any).lastAutoTable?.finalY || 200;
  const signatureY = finalY > 230 ? 250 : finalY + 25;

  if (signatureY < 270) {
    doc.setDrawColor(148, 163, 184);
    doc.line(20, signatureY, 85, signatureY);
    doc.line(125, signatureY, 190, signatureY);

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('Firma y Sello del Auditor Médico', 30, signatureY + 5);
    doc.text('Supervisión de Turno / Operador', 135, signatureY + 5);
  }

  // Page Numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(`Página ${i} de ${totalPages} - Sistema de Registro de Datos de Afiliados (Offline)`, 14, 290);
  }

  doc.save(`Historial_Auditoria_${fechaHoy.replace(/\//g, '-')}.pdf`);
}

export function generarPDFFichaAfiliado(afiliado: Afiliado): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const age = calculateAge(afiliado.fechaNac);

  // Top header banner
  doc.setFillColor(15, 23, 42); // Slate-900
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('EXPEDIENTE DE AFILIADO / FICHA MÉDICA', 14, 15);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`CÓDIGO INTERNO: ${afiliado.id}  |  ESTADO: ${afiliado.estado.toUpperCase()}  |  EMISIÓN: ${new Date().toLocaleDateString('es-ES')}`, 14, 24);

  // Card box for personal data
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 40, 182, 68, 3, 3, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('1. IDENTIFICACIÓN Y DATOS GENERALES', 20, 50);

  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  
  // Left Column
  doc.setFont('helvetica', 'bold');
  doc.text('Nombre Completo:', 20, 60);
  doc.setFont('helvetica', 'normal');
  doc.text(afiliado.nombre, 58, 60);

  doc.setFont('helvetica', 'bold');
  doc.text('Cédula de Identidad:', 20, 68);
  doc.setFont('helvetica', 'normal');
  doc.text(afiliado.cedula, 58, 68);

  doc.setFont('helvetica', 'bold');
  doc.text('Número Seg. Social (NSS):', 20, 76);
  doc.setFont('helvetica', 'normal');
  doc.text(afiliado.nss || 'N/A', 66, 76);

  doc.setFont('helvetica', 'bold');
  doc.text('Teléfono / Contacto:', 20, 84);
  doc.setFont('helvetica', 'normal');
  doc.text(afiliado.telefono || 'No registrado', 58, 84);

  // Right Column
  doc.setFont('helvetica', 'bold');
  doc.text('Fecha Nacimiento:', 120, 60);
  doc.setFont('helvetica', 'normal');
  doc.text(afiliado.fechaNac ? `${afiliado.fechaNac} (${age ?? '--'} años)` : 'N/A', 152, 60);

  doc.setFont('helvetica', 'bold');
  doc.text('Género:', 120, 68);
  doc.setFont('helvetica', 'normal');
  doc.text(afiliado.genero === 'M' ? 'Masculino' : 'Femenino', 152, 68);

  doc.setFont('helvetica', 'bold');
  doc.text('Estado Padrón:', 120, 76);
  doc.setFont('helvetica', 'normal');
  doc.text(afiliado.estado, 152, 76);

  // Section 2: Medical Notes & Observations
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(14, 114, 182, 54, 3, 3, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('2. OBSERVACIONES CLÍNICAS Y AUDITORÍA DE PÓLIZA', 20, 124);

  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'bold');
  doc.text('Alergias Registradas:', 20, 134);
  doc.setFont('helvetica', 'normal');
  doc.text(afiliado.alergias || 'Ninguna registrada', 58, 134);

  doc.setFont('helvetica', 'bold');
  doc.text('Notas / Observaciones:', 20, 142);
  doc.setFont('helvetica', 'normal');
  const obsLines = doc.splitTextToSize(afiliado.observaciones || 'Sin observaciones registradas.', 170);
  doc.text(obsLines, 20, 149);

  // Section 3: Photo & Document preview banner
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 174, 182, 60, 3, 3, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('3. REGISTRO FOTOGRÁFICO DE DOCUMENTO / CÉDULA', 20, 184);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  if (afiliado.rutaFoto) {
    doc.text('Fotografía / comprobante de cédula asociado digitalmente al expediente.', 20, 192);
    try {
      // Add image if valid
      doc.addImage(afiliado.rutaFoto, 'JPEG', 20, 196, 60, 34);
    } catch (e) {
      doc.text('(Documento digitalizado cargado en el sistema)', 20, 200);
    }
  } else {
    doc.text('No se ha adjuntado fotografía de la cédula o documento de identidad en el sistema.', 20, 196);
  }

  // Barcode / verification stamp
  doc.setDrawColor(15, 23, 42);
  doc.rect(130, 195, 55, 25);
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.text('VALIDACIÓN DE AUDITORÍA', 133, 203);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(`ID: ${afiliado.id}`, 133, 210);
  doc.text(`DOC: ${afiliado.cedula}`, 133, 215);

  // Bottom Signature
  doc.setDrawColor(148, 163, 184);
  doc.line(20, 260, 85, 260);
  doc.line(125, 260, 190, 260);

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Firma de Conformidad del Afiliado', 26, 266);
  doc.text('Sello y Firma del Auditor Médico', 132, 266);

  doc.save(`Ficha_${afiliado.cedula.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
}

export function generarPDFCopiaCedula(afiliado: Afiliado): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const fechaHoy = new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });

  // Top Header Banner
  doc.setFillColor(15, 23, 42); // Slate-900
  doc.rect(0, 0, 210, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('COPIA DE CÉDULA DE IDENTIDAD / DOCUMENTO', 14, 12);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Afiliado: ${afiliado.nombre}  |  Cédula: ${afiliado.cedula}  |  NSS: ${afiliado.nss}  |  Emisión: ${fechaHoy}`, 14, 20);

  // Affiliate info summary bar
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, 32, 182, 16, 2, 2, 'FD');

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text(`ID: ${afiliado.id}`, 18, 42);
  doc.text(`Nombre: ${afiliado.nombre}`, 55, 42);
  doc.text(`Estado: ${afiliado.estado}`, 150, 42);

  // Large Photocopy Box
  doc.setDrawColor(148, 163, 184);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(14, 54, 182, 175, 2, 2, 'FD');

  if (afiliado.rutaFoto) {
    try {
      // Large crisp centered cédula image
      doc.addImage(afiliado.rutaFoto, 'JPEG', 20, 62, 170, 155, undefined, 'FAST');
    } catch (e) {
      doc.setFontSize(11);
      doc.setTextColor(100, 116, 139);
      doc.text('(Documento digital de cédula adjunto)', 65, 140);
    }
  } else {
    doc.setFontSize(12);
    doc.setTextColor(148, 163, 184);
    doc.text('ESPACIO PARA COPIA DE CÉDULA DE IDENTIDAD', 55, 135);
    doc.setFontSize(9);
    doc.text('(Sin fotografía o imagen adjunta en el registro del afiliado)', 62, 145);
  }

  // Certification note
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Certificación: Copia fiel y legible del documento de identidad original presentado para auditoría médica.', 14, 240);

  // Signatures
  doc.setDrawColor(148, 163, 184);
  doc.line(20, 268, 85, 268);
  doc.line(125, 268, 190, 268);

  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Firma de Cotejo / Auditor', 35, 274);
  doc.text('Titular del Documento', 142, 274);

  doc.save(`Copia_Cedula_${afiliado.cedula.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
}
