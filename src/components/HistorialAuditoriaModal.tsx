import React, { useState } from 'react';
import { 
  X, 
  History, 
  Printer,
  FileDown, 
  FileSpreadsheet, 
  Trash2, 
  Calendar, 
  Search, 
  Clock, 
  CheckCircle2,
  AlertTriangle,
  Check,
  UserX,
  FileText,
  Copy
} from 'lucide-react';
import { HistorialItem } from '../types';
import { generarPDFHistorialDiario } from '../services/pdfService';
import { exportHistorialToExcel } from '../services/excelService';

interface HistorialAuditoriaModalProps {
  isOpen: boolean;
  onClose: () => void;
  historial: HistorialItem[];
  onLimpiarHistorial: () => void;
  onEliminarItem?: (itemId: string) => void;
  onEliminarPorPersona?: (afiliadoCedula: string, nombre: string) => void;
}

export const HistorialAuditoriaModal: React.FC<HistorialAuditoriaModalProps> = ({
  isOpen,
  onClose,
  historial,
  onLimpiarHistorial,
  onEliminarItem,
  onEliminarPorPersona
}) => {
  const [filtroFecha, setFiltroFecha] = useState<'hoy' | 'todos'>('hoy');
  const [busqueda, setBusqueda] = useState('');
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [itemParaEliminar, setItemParaEliminar] = useState<HistorialItem | null>(null);

  if (!isOpen) return null;

  const fechaHoyStr = new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const horaImpresionStr = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  const itemsFiltrados = historial.filter(item => {
    if (filtroFecha === 'hoy' && item.fecha !== fechaHoyStr) {
      return false;
    }
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      return (
        item.afiliadoNombre.toLowerCase().includes(q) ||
        item.afiliadoCedula.toLowerCase().includes(q) ||
        item.afiliadoNss.toLowerCase().includes(q) ||
        item.accion.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = () => {
    generarPDFHistorialDiario(itemsFiltrados, filtroFecha === 'hoy' ? fechaHoyStr : 'Historial Completo');
  };

  const handleExportExcel = () => {
    const sufijo = filtroFecha === 'hoy' ? `_hoy_${fechaHoyStr.replace(/\//g, '-')}` : '_completo';
    exportHistorialToExcel(itemsFiltrados, `historial_auditoria${sufijo}.xlsx`);
  };

  const handleConfirmarLimpieza = () => {
    onLimpiarHistorial();
    setMostrarConfirmacion(false);
    setItemParaEliminar(null);
    setMensajeExito('Historial de auditoría vaciado correctamente.');
    setTimeout(() => {
      setMensajeExito(null);
    }, 3000);
  };

  const handleEliminarFila = (item: HistorialItem) => {
    if (onEliminarItem) {
      onEliminarItem(item.id);
      setMensajeExito(`Registro de ${item.afiliadoNombre} eliminado del historial.`);
      setTimeout(() => {
        setMensajeExito(null);
      }, 3000);
    }
  };

  const handleEliminarPersonaCompleta = (item: HistorialItem) => {
    if (onEliminarPorPersona) {
      onEliminarPorPersona(item.afiliadoCedula, item.afiliadoNombre);
      setItemParaEliminar(null);
      setMensajeExito(`Todos los registros de ${item.afiliadoNombre} fueron eliminados del historial.`);
      setTimeout(() => {
        setMensajeExito(null);
      }, 3000);
    } else if (onEliminarItem) {
      handleEliminarFila(item);
    }
  };

  // Metrics for print summary
  const totalConsultas = itemsFiltrados.filter(i => i.accion.toLowerCase().includes('consulta')).length;
  const totalCopiasCedula = itemsFiltrados.filter(i => i.accion.toLowerCase().includes('cédula') || i.accion.toLowerCase().includes('cedula')).length;
  const totalCopiasNSS = itemsFiltrados.filter(i => i.accion.toLowerCase().includes('nss')).length;

  return (
    <>
      {/* Modal Dialog Container (Screen view) */}
      <div id="modal-historial-auditoria" className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          
          {/* Header */}
          <div className="no-print bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800 flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-slate-950">
                <History className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold">
                  Historial Diario de Consultas y Auditoría
                </h2>
                <p className="text-xs text-slate-400">
                  Registro cronológico de consultas, copiado de cédulas y atenciones médicas
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Direct Print Button in Top Header */}
              <button
                id="btnImprimirHistorialTop"
                type="button"
                onClick={handlePrint}
                disabled={itemsFiltrados.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow-sm transition-colors disabled:opacity-40"
                title="Imprimir el historial directamente en la impresora"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Historial</span>
              </button>

              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
                title="Cerrar ventana"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Success Feedback Banner */}
          {mensajeExito && (
            <div className="no-print bg-emerald-50 border-b border-emerald-200 px-5 py-2.5 flex items-center gap-2 text-emerald-800 text-xs font-semibold animate-in fade-in">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>{mensajeExito}</span>
            </div>
          )}

          {/* Toolbar & Filters */}
          <div className="no-print p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setFiltroFecha('hoy');
                  setMostrarConfirmacion(false);
                }}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  filtroFecha === 'hoy'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 inline mr-1" />
                Solo Hoy ({fechaHoyStr})
              </button>

              <button
                onClick={() => {
                  setFiltroFecha('todos');
                  setMostrarConfirmacion(false);
                }}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  filtroFecha === 'todos'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Todos los Días ({historial.length})
              </button>
            </div>

            {/* Search within log */}
            <div className="relative flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre, cédula o acción..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Table Content */}
          <div className="no-print flex-1 overflow-y-auto p-4">
            {itemsFiltrados.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="font-semibold text-slate-600 text-sm">No hay registros en este período</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Al seleccionar un afiliado o copiar su cédula, se registrará automáticamente aquí.
                </p>
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-semibold uppercase text-[10px]">
                      <th className="py-2.5 px-3 text-center">Hora</th>
                      <th className="py-2.5 px-3">Fecha</th>
                      <th className="py-2.5 px-3">Afiliado / Paciente</th>
                      <th className="py-2.5 px-3">Cédula</th>
                      <th className="py-2.5 px-3">NSS</th>
                      <th className="py-2.5 px-3">Acción Registrada</th>
                      <th className="py-2.5 px-3 text-center w-16">Eliminar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {itemsFiltrados.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="py-2 px-3 text-center font-mono font-semibold text-slate-800">
                          {item.hora}
                        </td>
                        <td className="py-2 px-3 text-slate-500 text-[11px]">
                          {item.fecha}
                        </td>
                        <td className="py-2 px-3 font-semibold text-slate-900">
                          {item.afiliadoNombre}
                        </td>
                        <td className="py-2 px-3 font-mono text-slate-700">
                          {item.afiliadoCedula}
                        </td>
                        <td className="py-2 px-3 font-mono text-slate-700">
                          {item.afiliadoNss}
                        </td>
                        <td className="py-2 px-3">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
                            <CheckCircle2 className="w-3 h-3 text-blue-600" />
                            {item.accion}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleEliminarFila(item)}
                              className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                              title={`Eliminar este registro de ${item.afiliadoNombre}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setItemParaEliminar(item)}
                              className="p-1 rounded-md text-slate-400 hover:text-amber-700 hover:bg-amber-50 transition-colors"
                              title={`Eliminar todos los registros de ${item.afiliadoNombre} del historial`}
                            >
                              <UserX className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Confirmation Modal/Bar for Deleting All Records for One Person */}
          {itemParaEliminar && (
            <div className="no-print bg-amber-50 border-t border-amber-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 animate-in fade-in">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>
                  ¿Eliminar <strong>todos los registros del historial</strong> correspondientes a <strong>{itemParaEliminar.afiliadoNombre}</strong> (Cédula: {itemParaEliminar.afiliadoCedula})?
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setItemParaEliminar(null)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => handleEliminarPersonaCompleta(itemParaEliminar)}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold shadow-xs transition-colors"
                >
                  Eliminar Persona del Historial
                </button>
              </div>
            </div>
          )}

          {/* Confirmation Bar for Clearing Full History */}
          {mostrarConfirmacion && (
            <div className="no-print bg-amber-50 border-t border-amber-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 animate-in fade-in">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>
                  <strong>¿Confirmar limpieza total?</strong> Se eliminarán todos los registros del historial de auditoría permanentemente.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMostrarConfirmacion(false)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  id="btnConfirmarLimpiarHistorial"
                  onClick={handleConfirmarLimpieza}
                  className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold shadow-xs transition-colors"
                >
                  Sí, Vaciar Todo
                </button>
              </div>
            </div>
          )}

          {/* Footer with Actions */}
          <div className="no-print bg-slate-50 border-t border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="text-slate-500 font-medium">
              Mostrando <span className="font-bold text-slate-800">{itemsFiltrados.length}</span> registros de auditoría
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Clear Button */}
              {!mostrarConfirmacion && !itemParaEliminar && (
                <button
                  id="btnLimpiarHistorial"
                  type="button"
                  onClick={() => setMostrarConfirmacion(true)}
                  disabled={historial.length === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-red-700 hover:bg-red-50 hover:text-red-800 text-xs font-semibold transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
                  title="Vaciar todos los registros del historial"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Limpiar Historial</span>
                </button>
              )}

              {/* Export to Excel Spreadsheet (.xlsx) */}
              <button
                id="btnExportarExcelHistorial"
                type="button"
                onClick={handleExportExcel}
                disabled={itemsFiltrados.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-colors disabled:opacity-40"
                title="Descargar hoja de cálculo en formato Excel (.xlsx)"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Exportar Excel (.xlsx)</span>
              </button>

              {/* Export PDF Report */}
              <button
                id="btnGenerarPDFHistorial"
                type="button"
                onClick={handleExportPDF}
                disabled={itemsFiltrados.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shadow-xs transition-colors disabled:opacity-40"
                title="Descargar reporte en archivo PDF"
              >
                <FileDown className="w-4 h-4 text-red-400" />
                <span>Descargar PDF</span>
              </button>

              {/* Print Direct Button (Primary Highlight) */}
              <button
                id="btnImprimirHistorialFooter"
                type="button"
                onClick={handlePrint}
                disabled={itemsFiltrados.length === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-40"
                title="Enviar el reporte del historial a la impresora"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Historial</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Printable Sheet for Historial (Visible ONLY when printing) */}
      <div id="printable-historial-area" className="hidden print:block text-slate-900 bg-white p-4">
        
        {/* Header Institucional */}
        <div className="border-b-2 border-slate-900 pb-3 mb-4 flex items-start justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              SISTEMA DE REGISTRO Y AUDITORÍA MÉDICA LOCAL • PADRÓN DE PACIENTES
            </span>
            <h1 className="text-xl font-extrabold text-slate-950 uppercase tracking-tight">
              REPORTE DE HISTORIAL DE CONSULTAS Y ATENCIONES
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Certificación de consultas de padrón, copiado de credenciales y atenciones en estación local.
            </p>
          </div>
          <div className="text-right text-xs font-mono">
            <span className="px-2 py-0.5 bg-slate-100 border border-slate-300 rounded font-bold inline-block">
              {filtroFecha === 'hoy' ? `Fecha: ${fechaHoyStr}` : 'Período: Completo'}
            </span>
            <div className="text-[10px] text-slate-500 mt-1">
              Impreso: {fechaHoyStr} - {horaImpresionStr}
            </div>
          </div>
        </div>

        {/* Resumen de Métricas */}
        <div className="grid grid-cols-4 gap-3 py-2 px-3 bg-slate-50 border border-slate-200 rounded text-xs mb-4">
          <div>
            <span className="text-[9px] font-bold text-slate-500 uppercase block">Total Registros:</span>
            <span className="font-bold text-slate-900 text-sm">{itemsFiltrados.length}</span>
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-500 uppercase block">Consultas Ficha:</span>
            <span className="font-bold text-slate-900 text-sm">{totalConsultas}</span>
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-500 uppercase block">Copias de Cédula:</span>
            <span className="font-bold text-slate-900 text-sm">{totalCopiasCedula}</span>
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-500 uppercase block">Copias de NSS:</span>
            <span className="font-bold text-slate-900 text-sm">{totalCopiasNSS}</span>
          </div>
        </div>

        {/* Tabla Detallada de Auditoría */}
        <table className="w-full text-left border-collapse text-xs mb-6">
          <thead>
            <tr className="bg-slate-100 border border-slate-300 text-slate-800 font-bold uppercase text-[10px]">
              <th className="py-2 px-2 text-center w-8">#</th>
              <th className="py-2 px-2 text-center w-16">Hora</th>
              <th className="py-2 px-2 text-center w-20">Fecha</th>
              <th className="py-2 px-2">Nombre del Afiliado / Paciente</th>
              <th className="py-2 px-2 font-mono w-28">Cédula</th>
              <th className="py-2 px-2 font-mono w-24">NSS</th>
              <th className="py-2 px-2">Acción Registrada</th>
              <th className="py-2 px-2">Detalle / Motivo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {itemsFiltrados.map((item, idx) => (
              <tr key={item.id} className="border-b border-slate-200">
                <td className="py-1.5 px-2 text-center font-mono text-slate-500">{idx + 1}</td>
                <td className="py-1.5 px-2 text-center font-mono font-semibold text-slate-900">{item.hora}</td>
                <td className="py-1.5 px-2 text-center text-slate-600 text-[11px]">{item.fecha}</td>
                <td className="py-1.5 px-2 font-bold text-slate-950">{item.afiliadoNombre}</td>
                <td className="py-1.5 px-2 font-mono text-slate-800">{item.afiliadoCedula}</td>
                <td className="py-1.5 px-2 font-mono text-slate-800">{item.afiliadoNss || '--'}</td>
                <td className="py-1.5 px-2 font-medium text-slate-800">{item.accion}</td>
                <td className="py-1.5 px-2 text-slate-600 text-[11px]">{item.motivo || 'Consulta regular'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Firmas de Auditoría */}
        <div className="pt-6 mt-4 grid grid-cols-2 gap-12 text-center text-xs">
          <div>
            <div className="border-b border-slate-400 w-3/4 mx-auto mb-1"></div>
            <span className="font-bold text-slate-900 block text-[11px]">Firma y Sello del Auditor Médico</span>
            <span className="text-[10px] text-slate-500">Auditoría y Certificación de Turno</span>
          </div>
          <div>
            <div className="border-b border-slate-400 w-3/4 mx-auto mb-1"></div>
            <span className="font-bold text-slate-900 block text-[11px]">Supervisión de Estación / Operador</span>
            <span className="text-[10px] text-slate-500">Padrón de Afiliados Local</span>
          </div>
        </div>

        {/* Pie de página legal */}
        <div className="mt-8 pt-3 border-t border-slate-300 text-[9px] text-slate-500 flex justify-between items-center">
          <span>Documento emitido por el Sistema de Registro de Datos de Afiliados (100% Offline / Local).</span>
          <span>Página 1 de 1</span>
        </div>

      </div>
    </>
  );
};

