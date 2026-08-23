import React, { useState } from 'react';
import { 
  X, 
  Terminal, 
  Play, 
  Database, 
  CheckCircle2, 
  AlertCircle, 
  Download,
  Copy,
  Table
} from 'lucide-react';
import { executeRawSQL, exportSQLiteDBFile } from '../services/sqliteService';

interface ModalSQLConsoleProps {
  isOpen: boolean;
  onClose: () => void;
  onDataModified?: () => void;
}

export const ModalSQLConsole: React.FC<ModalSQLConsoleProps> = ({
  isOpen,
  onClose,
  onDataModified
}) => {
  const [query, setQuery] = useState('SELECT id, nombre, cedula, nss, estado, tipoSangre FROM afiliados ORDER BY nombre ASC LIMIT 20;');
  const [result, setResult] = useState<{ columns: string[]; rows: any[][]; error?: string } | null>(null);
  const [copiado, setCopiado] = useState(false);

  if (!isOpen) return null;

  const handleRunSQL = () => {
    if (!query.trim()) return;
    const res = executeRawSQL(query.trim());
    setResult(res);

    // If query is an INSERT, UPDATE, or DELETE, notify parent to refresh
    const upper = query.trim().toUpperCase();
    if (upper.startsWith('INSERT') || upper.startsWith('UPDATE') || upper.startsWith('DELETE') || upper.startsWith('DROP')) {
      if (onDataModified && !res.error) {
        onDataModified();
      }
    }
  };

  const setPresetQuery = (preset: string) => {
    setQuery(preset);
  };

  const handleCopiarQuery = () => {
    navigator.clipboard.writeText(query);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <div id="modal-sql-console-backdrop" className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-slate-900 text-slate-100 rounded-2xl border border-slate-700 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden text-xs">
        
        {/* Header */}
        <div className="bg-slate-950 px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white">
                  Motor SQLite Local (Compatible con Windows 7 & C#)
                </h2>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono border border-emerald-500/30">
                  SQLite 3.x
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Ejecuta consultas SQL directas en la base de datos sin necesidad de servidores externos.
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
        <div className="p-4 space-y-3 overflow-y-auto flex-1">
          
          {/* Quick Preset Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Consultas Rápidas:</span>
            <button
              onClick={() => setPresetQuery('SELECT id, nombre, cedula, nss, estado, tipoSangre FROM afiliados ORDER BY nombre ASC;')}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-mono border border-slate-700"
            >
              Todos los afiliados
            </button>
            <button
              onClick={() => setPresetQuery("SELECT * FROM afiliados WHERE estado = 'Activo';")}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-mono border border-slate-700"
            >
              Solo Activos
            </button>
            <button
              onClick={() => setPresetQuery('SELECT * FROM historial_auditoria ORDER BY fecha DESC, hora DESC LIMIT 30;')}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-mono border border-slate-700"
            >
              Historial Auditoría
            </button>
            <button
              onClick={() => setPresetQuery("SELECT tipoSangre, count(*) as total FROM afiliados GROUP BY tipoSangre;")}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-mono border border-slate-700"
            >
              Conteo por Sangre
            </button>
          </div>

          {/* SQL Input Area */}
          <div className="relative">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              rows={3}
              placeholder="Escribe tu consulta SQL aquí (ej. SELECT * FROM afiliados)..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 font-mono text-xs text-blue-300 focus:outline-none focus:border-blue-500 leading-relaxed resize-none"
            />
            <div className="absolute right-2 bottom-3 flex items-center gap-1.5">
              <button
                onClick={handleCopiarQuery}
                title="Copiar consulta SQL"
                className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleRunSQL}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold text-xs transition-colors shadow"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Ejecutar SQL</span>
              </button>
            </div>
          </div>

          {/* Results Area */}
          {result && (
            <div className="space-y-1.5">
              {result.error ? (
                <div className="p-3 bg-red-950/60 border border-red-800 text-red-300 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Error al ejecutar SQL:</span>
                    <span className="font-mono text-[11px]">{result.error}</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                    <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Consulta ejecutada con éxito ({result.rows.length} filas devueltas)
                    </span>
                  </div>

                  {result.columns.length > 0 ? (
                    <div className="border border-slate-800 rounded-lg overflow-x-auto max-h-48">
                      <table className="w-full text-left font-mono text-[11px] divide-y divide-slate-800">
                        <thead className="bg-slate-950 text-slate-400 sticky top-0">
                          <tr>
                            {result.columns.map((col, idx) => (
                              <th key={idx} className="px-3 py-1.5 font-bold uppercase tracking-wider text-[10px]">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
                          {result.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-slate-800/40">
                              {row.map((val, cIdx) => (
                                <td key={cIdx} className="px-3 py-1 text-slate-300 whitespace-nowrap">
                                  {val !== null && val !== undefined ? String(val) : <span className="text-slate-600 italic">NULL</span>}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-2.5 bg-slate-950/40 border border-slate-800 rounded text-slate-400 italic">
                      Comando ejecutado sin retorno de filas (ej. INSERT, UPDATE o DELETE).
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Database File Download */}
          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 flex items-center justify-between mt-2">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-400" />
              <div>
                <span className="font-bold text-slate-200 block text-xs">Descargar Archivo SQLite Nativo (.sqlite / .db)</span>
                <span className="text-[10px] text-slate-400">Compatible con DB Browser for SQLite, SQLiteStudio y programas en C# / .NET de Windows 7</span>
              </div>
            </div>
            <button
              onClick={exportSQLiteDBFile}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-semibold text-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Guardar .sqlite</span>
            </button>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-950 px-5 py-2.5 border-t border-slate-800 flex items-center justify-between">
          <span className="text-slate-500 text-[10px]">
            Compatible con arquitecturas x86/x64 Windows 7 SP1 y superiores
          </span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded font-medium text-xs transition-colors"
          >
            Cerrar Consola
          </button>
        </div>

      </div>
    </div>
  );
};
