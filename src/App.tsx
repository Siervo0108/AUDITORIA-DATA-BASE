import React, { useState, useEffect, useMemo } from 'react';
import { 
  Afiliado, 
  HistorialItem, 
  FiltroAfiliados, 
  ToastMessage, 
  BackupPayload 
} from './types';
import { 
  loadAfiliados, 
  saveAfiliados, 
  loadHistorial, 
  saveHistorial, 
  registrarAuditoria, 
  deleteHistorialItem,
  deleteHistorialByAfiliado,
  exportBackupJSON, 
  exportToCSV, 
  INITIAL_AFILIADOS,
  calculateAge
} from './services/storage';
import { exportPadronToExcel } from './services/excelService';
import { generarPDFFichaAfiliado } from './services/pdfService';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { AfiliadosList } from './components/AfiliadosList';
import { FichaAfiliado } from './components/FichaAfiliado';
import { ModalFormAfiliado } from './components/ModalFormAfiliado';
import { HistorialAuditoriaModal } from './components/HistorialAuditoriaModal';
import { ModalImpresion } from './components/ModalImpresion';
import { ModalBackup } from './components/ModalBackup';
import { ModalSQLConsole } from './components/ModalSQLConsole';
import { ToastContainer } from './components/Toast';
import { initSQLiteDB, clearSQLiteHistorial, deleteSQLiteHistorialItem, deleteSQLiteAfiliado } from './services/sqliteService';

export default function App() {
  // Database States
  const [afiliados, setAfiliados] = useState<Afiliado[]>(() => loadAfiliados());
  const [historial, setHistorial] = useState<HistorialItem[]>(() => loadHistorial());
  const [afiliadoSeleccionado, setAfiliadoSeleccionado] = useState<Afiliado | null>(null);

  // Search & Filter State
  const [filtro, setFiltro] = useState<FiltroAfiliados>({
    texto: '',
    estado: 'Todos',
    ordenPor: 'nombre',
    direccionOrden: 'asc'
  });

  // Modal States
  const [modalFormAbierto, setModalFormAbierto] = useState(false);
  const [afiliadoParaEditar, setAfiliadoParaEditar] = useState<Afiliado | null>(null);
  const [modalHistorialAbierto, setModalHistorialAbierto] = useState(false);
  const [modalBackupAbierto, setModalBackupAbierto] = useState(false);
  const [modalImpresionAbierto, setModalImpresionAbierto] = useState(false);
  const [modalSQLConsoleAbierto, setModalSQLConsoleAbierto] = useState(false);

  // Interaction feedback states
  const [copiadoId, setCopiadoId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Initialize SQLite Engine on background (Offline)
  useEffect(() => {
    initSQLiteDB().catch((err) => console.log('SQLite Ready in memory', err));
  }, []);

  // Default selection on startup
  useEffect(() => {
    if (!afiliadoSeleccionado && afiliados.length > 0) {
      setAfiliadoSeleccionado(afiliados[0]);
    }
  }, [afiliados]);

  // Add Toast helper
  const addToast = (tipo: ToastMessage['tipo'], titulo: string, descripcion?: string) => {
    const id = Date.now().toString();
    const newToast: ToastMessage = { id, tipo, titulo, descripcion };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Filter and Sort Afiliados
  const afiliadosFiltrados = useMemo(() => {
    let result = [...afiliados];

    // Filter by search text
    if (filtro.texto.trim()) {
      const q = filtro.texto.toLowerCase().trim();
      result = result.filter((a) => {
        return (
          a.nombre.toLowerCase().includes(q) ||
          a.cedula.toLowerCase().includes(q) ||
          a.nss.toLowerCase().includes(q) ||
          (a.idPersonalizado && a.idPersonalizado.toLowerCase().includes(q)) ||
          (a.telefono && a.telefono.toLowerCase().includes(q)) ||
          a.id.toLowerCase().includes(q)
        );
      });
    }

    // Filter by status
    if (filtro.estado !== 'Todos') {
      result = result.filter((a) => a.estado === filtro.estado);
    }

    // Sort
    result.sort((a, b) => {
      if (filtro.ordenPor === 'nombre') {
        return a.nombre.localeCompare(b.nombre);
      }
      if (filtro.ordenPor === 'cedula') {
        return a.cedula.localeCompare(b.cedula);
      }
      if (filtro.ordenPor === 'fechaRegistro') {
        return b.fechaRegistro.localeCompare(a.fechaRegistro);
      }
      if (filtro.ordenPor === 'ultimaModificacion') {
        return b.ultimaModificacion.localeCompare(a.ultimaModificacion);
      }
      return 0;
    });

    return result;
  }, [afiliados, filtro]);

  // Select an affiliate and log to audit history
  const handleSeleccionarAfiliado = (afiliado: Afiliado) => {
    setAfiliadoSeleccionado(afiliado);
    const updatedHistorial = registrarAuditoria(afiliado, 'Consulta Ficha', 'Consulta de expediente en pantalla');
    setHistorial(updatedHistorial);
  };

  // Copy text to clipboard with feedback
  const handleCopiarTexto = async (texto: string, label: string) => {
    if (!texto) return;
    try {
      await navigator.clipboard.writeText(texto);
      setCopiadoId(label);
      setTimeout(() => setCopiadoId(null), 2000);

      const fieldName = label.includes('cedula') ? 'Cédula' : label.includes('nss') ? 'NSS' : 'Dato';
      addToast('success', `${fieldName} copiada al portapapeles`, texto);

      if (afiliadoSeleccionado) {
        const accion = label.includes('cedula') ? 'Copia de Cédula' : label.includes('nss') ? 'Copia de NSS' : 'Consulta Ficha';
        const updated = registrarAuditoria(afiliadoSeleccionado, accion, `Copiado de ${fieldName}`);
        setHistorial(updated);
      }
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = texto;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      
      setCopiadoId(label);
      setTimeout(() => setCopiadoId(null), 2000);
      addToast('success', 'Texto copiado al portapapeles', texto);
    }
  };

  // Copy full structured clinical sheet to clipboard
  const handleCopiarFichaCompleta = async (afiliado: Afiliado) => {
    const edad = calculateAge(afiliado.fechaNac);
    const fichaText = `====================================================
REGISTRO DE AFILIADO
====================================================
ID Interno:       ${afiliado.id}
Nombre Completo:  ${afiliado.nombre}
Cédula:           ${afiliado.cedula}
NSS:              ${afiliado.nss || 'N/A'}
Teléfono:         ${afiliado.telefono || 'No registrado'}
Fecha Nacimiento: ${afiliado.fechaNac || 'N/A'} (${edad !== null ? `${edad} años` : '--'})
Género:           ${afiliado.genero === 'M' ? 'Masculino' : 'Femenino'}
Estado:           ${afiliado.estado}
Observaciones:    ${afiliado.observaciones || 'Sin notas'}
====================================================`;

    try {
      await navigator.clipboard.writeText(fichaText);
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = fichaText;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }

    setCopiadoId('ficha-completa');
    setTimeout(() => setCopiadoId(null), 2000);
    addToast('success', 'Ficha completa copiada al portapapeles', `Datos de ${afiliado.nombre}`);

    const updated = registrarAuditoria(afiliado, 'Copia Ficha Completa', 'Copiado integral de datos de expediente');
    setHistorial(updated);
  };

  // Save (Create or Update) Affiliate
  const handleGuardarAfiliado = (
    datos: Omit<Afiliado, 'id' | 'fechaRegistro' | 'ultimaModificacion'>,
    idExistente?: string
  ): { success: boolean; error?: string } => {
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19);

    // Check duplicate Cédula
    const existeCedula = afiliados.find(
      (a) => a.cedula.toLowerCase().trim() === datos.cedula.toLowerCase().trim() && a.id !== idExistente
    );

    if (existeCedula) {
      return {
        success: false,
        error: `Error: La cédula ${datos.cedula} ya pertenece al afiliado "${existeCedula.nombre}". Las cédulas deben ser únicas.`
      };
    }

    if (idExistente) {
      // Update existing
      const actualizados = afiliados.map((a) => {
        if (a.id === idExistente) {
          return {
            ...a,
            ...datos,
            ultimaModificacion: nowStr
          };
        }
        return a;
      });

      setAfiliados(actualizados);
      saveAfiliados(actualizados);

      const target = actualizados.find((a) => a.id === idExistente);
      if (target) {
        setAfiliadoSeleccionado(target);
        const updatedHis = registrarAuditoria(target, 'Actualización', 'Actualización de datos de expediente');
        setHistorial(updatedHis);
      }

      addToast('success', 'Afiliado actualizado con éxito', datos.nombre);
      return { success: true };
    } else {
      // Create New
      const nuevoId = `AF-${(1000 + afiliados.length + 1)}`;
      const nuevoAfiliado: Afiliado = {
        ...datos,
        id: nuevoId,
        fechaRegistro: nowStr,
        ultimaModificacion: nowStr
      };

      const actualizados = [nuevoAfiliado, ...afiliados];
      setAfiliados(actualizados);
      saveAfiliados(actualizados);
      setAfiliadoSeleccionado(nuevoAfiliado);

      const updatedHis = registrarAuditoria(nuevoAfiliado, 'Registro Inicial', 'Nuevo afiliado incorporado al padrón');
      setHistorial(updatedHis);

      addToast('success', 'Afiliado registrado exitosamente', `${nuevoAfiliado.nombre} (${nuevoId})`);
      return { success: true };
    }
  };

  // Delete Affiliate (Remove unwanted records)
  const handleEliminarAfiliado = (id: string) => {
    const target = afiliados.find((a) => a.id === id);
    const actualizados = afiliados.filter((a) => a.id !== id);
    setAfiliados(actualizados);
    saveAfiliados(actualizados);
    deleteSQLiteAfiliado(id);

    if (afiliadoSeleccionado?.id === id) {
      setAfiliadoSeleccionado(actualizados.length > 0 ? actualizados[0] : null);
    }

    addToast('info', 'Registro eliminado del padrón', target ? `${target.nombre} (${target.cedula})` : undefined);
  };

  // Return to Home / Reset View
  const handleVolverHome = () => {
    setFiltro({
      texto: '',
      estado: 'Todos',
      ordenPor: 'nombre',
      direccionOrden: 'asc'
    });
    setModalFormAbierto(false);
    setModalHistorialAbierto(false);
    setModalBackupAbierto(false);
    setModalImpresionAbierto(false);
    setModalSQLConsoleAbierto(false);
    setAfiliadoParaEditar(null);
    if (afiliados.length > 0) {
      setAfiliadoSeleccionado(afiliados[0]);
    }
    addToast('info', 'Vista principal restablecida', 'Búsqueda y filtros reiniciados');
  };

  // Update Photo
  const handleActualizarFoto = (afiliadoId: string, fotoDataUrl: string) => {
    const actualizados = afiliados.map((a) => {
      if (a.id === afiliadoId) {
        return {
          ...a,
          rutaFoto: fotoDataUrl,
          ultimaModificacion: new Date().toISOString().replace('T', ' ').slice(0, 19)
        };
      }
      return a;
    });

    setAfiliados(actualizados);
    saveAfiliados(actualizados);

    const target = actualizados.find((a) => a.id === afiliadoId);
    if (target) {
      setAfiliadoSeleccionado(target);
    }

    addToast('success', 'Foto de cédula guardada localmente');
  };

  // Generate individual PDF
  const handleGenerarPDF = (afiliado: Afiliado) => {
    generarPDFFichaAfiliado(afiliado);
    const updated = registrarAuditoria(afiliado, 'Consulta Ficha', 'Generación de archivo PDF oficial');
    setHistorial(updated);
    addToast('success', 'PDF generado correctamente', `Ficha_${afiliado.cedula}.pdf`);
  };

  // Print Dialog
  const handleImprimirFicha = (afiliado: Afiliado) => {
    setModalImpresionAbierto(true);
    const updated = registrarAuditoria(afiliado, 'Impresión', 'Impresión física de ficha de afiliado');
    setHistorial(updated);
  };

  // Backup Import
  const handleImportBackup = (payload: BackupPayload) => {
    if (payload.afiliados && Array.isArray(payload.afiliados)) {
      setAfiliados(payload.afiliados);
      saveAfiliados(payload.afiliados);
      if (payload.historial && Array.isArray(payload.historial)) {
        setHistorial(payload.historial);
        saveHistorial(payload.historial);
      }
      if (payload.afiliados.length > 0) {
        setAfiliadoSeleccionado(payload.afiliados[0]);
      }
      addToast('success', 'Copia de seguridad restaurada con éxito', `${payload.afiliados.length} afiliados cargados`);
    }
  };

  // Factory Sample Reset
  const handleRestaurarFabrica = () => {
    setAfiliados(INITIAL_AFILIADOS);
    saveAfiliados(INITIAL_AFILIADOS);
    setAfiliadoSeleccionado(INITIAL_AFILIADOS[0]);
    addToast('info', 'Padrón restaurado con datos de muestra iniciales');
  };

  // Delete All Data
  const handleBorrarTodo = () => {
    setAfiliados([]);
    saveAfiliados([]);
    setHistorial([]);
    saveHistorial([]);
    setAfiliadoSeleccionado(null);
    addToast('error', 'Base de datos local formateada');
  };

  // Clear Daily History
  const handleLimpiarHistorial = () => {
    setHistorial([]);
    saveHistorial([]);
    clearSQLiteHistorial();
    addToast('info', 'Historial de auditoría vaciado correctamente');
  };

  // Delete single item from history
  const handleEliminarItemHistorial = (itemId: string) => {
    const updated = deleteHistorialItem(itemId);
    setHistorial(updated);
    deleteSQLiteHistorialItem(itemId);
    addToast('info', 'Registro eliminado del historial');
  };

  // Delete all records of a specific person from history
  const handleEliminarHistorialPorPersona = (afiliadoCedula: string, nombre: string) => {
    const totalPrevio = historial.length;
    const updated = deleteHistorialByAfiliado(afiliadoCedula);
    setHistorial(updated);
    const eliminados = totalPrevio - updated.length;
    addToast('info', `Historial de ${nombre} eliminado`, `${eliminados} registro(s) borrado(s)`);
  };

  // Export full Padron to Excel (.xlsx)
  const handleExportExcelPadron = () => {
    exportPadronToExcel(afiliados);
    addToast('success', 'Padrón exportado a Excel (.xlsx)', `${afiliados.length} registros`);
  };

  // Calculate stats for today
  const fechaHoyStr = new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const totalHistorialHoy = historial.filter((h) => h.fecha === fechaHoyStr).length;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col selection:bg-blue-600 selection:text-white">
      
      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* Main App Navigation Header */}
      <Header
        totalAfiliados={afiliados.length}
        totalHistorialHoy={totalHistorialHoy}
        onOpenNuevoAfiliado={() => {
          setAfiliadoParaEditar(null);
          setModalFormAbierto(true);
        }}
        onOpenHistorial={() => setModalHistorialAbierto(true)}
        onOpenBackup={() => setModalBackupAbierto(true)}
        onExportCSV={handleExportExcelPadron}
        onGoHome={handleVolverHome}
      />

      {/* Main Workspace */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-5">
        
        {/* Search & Filter Bar */}
        <SearchBar
          filtro={filtro}
          onChangeFiltro={setFiltro}
          totalResultados={afiliadosFiltrados.length}
          totalAfiliados={afiliados.length}
        />

        {/* 2-Column Desktop Grid: Left DataGridView + Right Ficha del Paciente */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          
          {/* Left Column: DataGridView / Table (5 Cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between px-1 text-xs">
              <span className="font-bold uppercase tracking-wider text-slate-600 text-[11px]">
                Padrón de Afiliados (Lista Rápida)
              </span>
              <span className="text-slate-400 text-[11px]">
                Clic en fila para consultar
              </span>
            </div>

            <AfiliadosList
              afiliados={afiliadosFiltrados}
              afiliadoSeleccionado={afiliadoSeleccionado}
              onSeleccionarAfiliado={handleSeleccionarAfiliado}
              onCopiarTexto={handleCopiarTexto}
              onEliminarAfiliado={handleEliminarAfiliado}
              copiadoId={copiadoId}
            />
          </div>

          {/* Right Column: Detailed Patient Sheet (7 Cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between px-1 text-xs">
              <span className="font-bold uppercase tracking-wider text-slate-600 text-[11px]">
                Ficha del Afiliado / Panel de Copiado
              </span>
              <span className="text-slate-400 text-[11px]">
                Botones con copiado a 1-clic
              </span>
            </div>

            <FichaAfiliado
              afiliado={afiliadoSeleccionado}
              onCopiarTexto={handleCopiarTexto}
              onCopiarFichaCompleta={handleCopiarFichaCompleta}
              onEditarAfiliado={(afiliado) => {
                setAfiliadoParaEditar(afiliado);
                setModalFormAbierto(true);
              }}
              onEliminarAfiliado={handleEliminarAfiliado}
              onImprimirFicha={handleImprimirFicha}
              onGenerarPDF={handleGenerarPDF}
              onActualizarFoto={handleActualizarFoto}
              copiadoId={copiadoId}
            />
          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-3 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            Sistema de Registro de Datos de Afiliados y Auditoría Médica Local
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            Base de Datos Local • SQLite / Local Storage • Portátil
          </span>
        </div>
      </footer>

      {/* Modals */}
      <ModalFormAfiliado
        isOpen={modalFormAbierto}
        afiliadoEditar={afiliadoParaEditar}
        onClose={() => {
          setModalFormAbierto(false);
          setAfiliadoParaEditar(null);
        }}
        onGuardar={handleGuardarAfiliado}
      />

      <HistorialAuditoriaModal
        isOpen={modalHistorialAbierto}
        onClose={() => setModalHistorialAbierto(false)}
        historial={historial}
        onLimpiarHistorial={handleLimpiarHistorial}
        onEliminarItem={handleEliminarItemHistorial}
        onEliminarPorPersona={handleEliminarHistorialPorPersona}
      />

      <ModalImpresion
        isOpen={modalImpresionAbierto}
        onClose={() => setModalImpresionAbierto(false)}
        afiliado={afiliadoSeleccionado}
        onActualizarFoto={handleActualizarFoto}
      />

      <ModalBackup
        isOpen={modalBackupAbierto}
        onClose={() => setModalBackupAbierto(false)}
        onExportJSON={exportBackupJSON}
        onExportCSV={exportToCSV}
        onImportBackup={handleImportBackup}
        onRestaurarFabrica={handleRestaurarFabrica}
        onBorrarTodo={handleBorrarTodo}
        totalAfiliados={afiliados.length}
        totalHistorial={historial.length}
      />

      <ModalSQLConsole
        isOpen={modalSQLConsoleAbierto}
        onClose={() => setModalSQLConsoleAbierto(false)}
        onDataModified={() => {
          // Sync state if records modified through direct SQL
          setAfiliados(loadAfiliados());
          setHistorial(loadHistorial());
        }}
      />

    </div>
  );
}
