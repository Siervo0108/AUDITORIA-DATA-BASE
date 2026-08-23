import React, { useRef } from 'react';
import { 
  X, 
  HardDriveDownload, 
  Upload, 
  FileSpreadsheet, 
  RotateCcw, 
  Trash2, 
  ShieldAlert, 
  CheckCircle2, 
  Database,
  Usb
} from 'lucide-react';
import { BackupPayload } from '../types';

interface ModalBackupProps {
  isOpen: boolean;
  onClose: () => void;
  onExportJSON: () => void;
  onExportCSV: () => void;
  onImportBackup: (payload: BackupPayload) => void;
  onRestaurarFabrica: () => void;
  onBorrarTodo: () => void;
  totalAfiliados: number;
  totalHistorial: number;
}

export const ModalBackup: React.FC<ModalBackupProps> = ({
  isOpen,
  onClose,
  onExportJSON,
  onExportCSV,
  onImportBackup,
  onRestaurarFabrica,
  onBorrarTodo,
  totalAfiliados,
  totalHistorial
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (parsed.afiliados && Array.isArray(parsed.afiliados)) {
          onImportBackup(parsed);
          onClose();
        } else {
          alert('El archivo no tiene el formato válido de copia de seguridad.');
        }
      } catch (err) {
        alert('Error al leer el archivo de respaldo. Asegúrese de que sea un JSON válido.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div id="modal-backup-backdrop" className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-xs">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <HardDriveDownload className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                Copia de Seguridad y Base de Datos Local
              </h2>
              <p className="text-xs text-slate-400">
                Gestión de respaldos para llevar en memoria USB o transferir entre computadoras
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          
          {/* Current State Indicator */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-blue-600" />
              <div>
                <span className="font-bold text-slate-800 block text-xs">Base de Datos Local (SQLite / Browser)</span>
                <span className="text-slate-500 text-[11px]">
                  {totalAfiliados} afiliados registrados • {totalHistorial} consultas en historial
                </span>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
              <CheckCircle2 className="w-3 h-3" /> Operativo
            </span>
          </div>

          {/* Backup Options */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
              Exportar Información (USB / Archivo)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              
              {/* Export Full DB Backup */}
              <button
                id="btn-descargar-backup-db"
                onClick={onExportJSON}
                className="p-3 bg-white border border-slate-300 hover:border-indigo-500 hover:bg-indigo-50/40 rounded-xl text-left transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-indigo-600 font-bold mb-1">
                    <Usb className="w-4 h-4" />
                    <span>Copia Completa (.JSON)</span>
                  </div>
                  <p className="text-slate-500 text-[11px] leading-snug">
                    Descarga toda la base de datos (afiliados, fotos e historial) para guardar en USB.
                  </p>
                </div>
                <span className="text-[10px] font-semibold text-indigo-600 group-hover:underline mt-2 inline-block">
                  Descargar Archivo →
                </span>
              </button>

              {/* Export Excel CSV */}
              <button
                id="btn-descargar-csv"
                onClick={onExportCSV}
                className="p-3 bg-white border border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/40 rounded-xl text-left transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-emerald-600 font-bold mb-1">
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Padrón Excel (.CSV)</span>
                  </div>
                  <p className="text-slate-500 text-[11px] leading-snug">
                    Exporta la tabla completa de afiliados formateada para abrir en Microsoft Excel.
                  </p>
                </div>
                <span className="text-[10px] font-semibold text-emerald-600 group-hover:underline mt-2 inline-block">
                  Generar Excel →
                </span>
              </button>

            </div>
          </div>

          {/* Restore / Import */}
          <div className="space-y-2.5 pt-2 border-t border-slate-200">
            <h3 className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
              Restaurar Respaldo
            </h3>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />

            <button
              id="btn-cargar-archivo-backup"
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-3 bg-slate-50 hover:bg-slate-100 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center gap-2 text-slate-700 font-semibold transition-colors"
            >
              <Upload className="w-4 h-4 text-slate-500" />
              <span>Cargar Archivo de Copia de Seguridad (.json)</span>
            </button>
          </div>

          {/* Reset & Maintenance */}
          <div className="space-y-2.5 pt-2 border-t border-slate-200">
            <h3 className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
              Mantenimiento
            </h3>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  if (window.confirm('¿Desea restaurar los datos de ejemplo iniciales? Se combinarán con los actuales.')) {
                    onRestaurarFabrica();
                    onClose();
                  }
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-300 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Cargar Ejemplos de Fábrica</span>
              </button>

              <button
                onClick={() => {
                  if (window.confirm('¡ATENCIÓN! ¿Está seguro de borrar todos los registros? Asegúrese de tener una copia de respaldo antes.')) {
                    onBorrarTodo();
                    onClose();
                  }
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-red-700 hover:bg-red-50 text-xs font-semibold transition-colors ml-auto"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Borrar Base de Datos</span>
              </button>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between text-slate-500">
          <span className="text-[11px] flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
            Los respaldos no se envían a ningún servidor externo.
          </span>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold text-xs transition-colors"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
};
