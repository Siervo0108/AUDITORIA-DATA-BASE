import React from 'react';
import { 
  UserPlus, 
  History, 
  HardDriveDownload, 
  FileSpreadsheet, 
  ShieldCheck, 
  Users,
  Database
} from 'lucide-react';

interface HeaderProps {
  totalAfiliados: number;
  totalHistorialHoy: number;
  onOpenNuevoAfiliado: () => void;
  onOpenHistorial: () => void;
  onOpenBackup: () => void;
  onExportCSV: () => void;
  onGoHome?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  totalAfiliados,
  totalHistorialHoy,
  onOpenNuevoAfiliado,
  onOpenHistorial,
  onOpenBackup,
  onExportCSV,
  onGoHome
}) => {
  return (
    <header id="main-header" className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3.5 gap-4">
          
          {/* Logo and System Identification (Clickable to return Home) */}
          <div 
            id="btn-logo-home"
            onClick={onGoHome}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onGoHome?.();
              }
            }}
            className="flex items-center space-x-3.5 cursor-pointer group select-none text-left rounded-xl p-1 -m-1 hover:bg-slate-800/60 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            title="Ir al inicio / Restablecer vista principal"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-600 group-hover:bg-blue-500 group-hover:scale-105 flex items-center justify-center text-white shadow-md shadow-blue-500/20 flex-shrink-0 transition-all">
              <Database className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white group-hover:text-blue-300 transition-colors">
                  Registro de Datos de Afiliados
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <ShieldCheck className="w-3 h-3" />
                  Base de Datos Local
                </span>
              </div>
              <p className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors">
                Auditoría Médica Local • Padrón de Pacientes • Consulta y Copiado Rápido
              </p>
            </div>
          </div>

          {/* Quick Metrics & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            
            {/* Quick Metrics Badges */}
            <div className="hidden lg:flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/60 text-xs">
              <div className="flex items-center gap-1.5 text-slate-300">
                <Users className="w-3.5 h-3.5 text-blue-400" />
                <span>Afiliados:</span>
                <span className="font-bold text-white">{totalAfiliados}</span>
              </div>
              <span className="text-slate-600">•</span>
              <div className="flex items-center gap-1.5 text-slate-300">
                <History className="w-3.5 h-3.5 text-amber-400" />
                <span>Consultas hoy:</span>
                <span className="font-bold text-amber-300">{totalHistorialHoy}</span>
              </div>
            </div>

            {/* Daily History Log Button */}
            <button
              id="btn-abrir-historial"
              onClick={onOpenHistorial}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors shadow-sm"
              title="Ver el historial de consultas de hoy y generar reporte PDF"
            >
              <History className="w-4 h-4 text-amber-400" />
              <span>Historial del Día</span>
              {totalHistorialHoy > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 bg-amber-500 text-slate-950 rounded-full text-[10px] font-bold">
                  {totalHistorialHoy}
                </span>
              )}
            </button>

            {/* CSV Export */}
            <button
              id="btn-exportar-csv"
              onClick={onExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors shadow-sm"
              title="Exportar padrón de afiliados a Excel (CSV)"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Exportar Excel</span>
            </button>

            {/* Backup & Restore (USB) */}
            <button
              id="btn-abrir-backup"
              onClick={onOpenBackup}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors shadow-sm"
              title="Crear o restaurar copia de seguridad de la base de datos (USB / Local)"
            >
              <HardDriveDownload className="w-4 h-4 text-indigo-400" />
              <span>Respaldo / USB</span>
            </button>

            {/* Register New Affiliate Primary Button */}
            <button
              id="btn-nuevo-afiliado"
              onClick={onOpenNuevoAfiliado}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm shadow-blue-500/30 transition-all active:scale-[0.98]"
            >
              <UserPlus className="w-4 h-4" />
              <span>Nuevo Afiliado</span>
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};
