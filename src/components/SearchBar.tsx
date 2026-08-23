import React, { useRef, useEffect } from 'react';
import { Search, X, Filter, ArrowUpDown } from 'lucide-react';
import { FiltroAfiliados } from '../types';

interface SearchBarProps {
  filtro: FiltroAfiliados;
  onChangeFiltro: (nuevoFiltro: FiltroAfiliados) => void;
  totalResultados: number;
  totalAfiliados: number;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  filtro,
  onChangeFiltro,
  totalResultados,
  totalAfiliados
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut '/' to quickly focus search bar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current && !(document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div id="search-container" className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-3">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        
        {/* Main Search Input */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            ref={inputRef}
            id="txt-busqueda-pacientes"
            type="text"
            value={filtro.texto}
            onChange={(e) => onChangeFiltro({ ...filtro, texto: e.target.value })}
            placeholder="Buscar por Nombre, Cédula (001-...), NSS, ID Personalizado o Teléfono..."
            className="w-full pl-9 pr-14 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
          <div className="absolute inset-y-0 right-0 pr-2 flex items-center gap-1">
            {filtro.texto ? (
              <button
                id="btn-limpiar-busqueda"
                onClick={() => {
                  onChangeFiltro({ ...filtro, texto: '' });
                  inputRef.current?.focus();
                }}
                className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors"
                title="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-200/70 rounded border border-slate-300">
                /
              </span>
            )}
          </div>
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2">
          <div className="relative flex items-center">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
            <select
              id="select-ordenar-afiliados"
              value={filtro.ordenPor}
              onChange={(e) => onChangeFiltro({ ...filtro, ordenPor: e.target.value as any })}
              className="pl-8 pr-7 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
            >
              <option value="nombre">Por Nombre (A-Z)</option>
              <option value="cedula">Por Cédula</option>
              <option value="fechaRegistro">Por Fecha Registro</option>
              <option value="ultimaModificacion">Última Modificación</option>
            </select>
          </div>
        </div>

      </div>

      {/* Filter Chips by State & Result Counts */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-slate-500 text-[11px] font-medium flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3 text-slate-400" />
            Filtrar:
          </span>
          
          {(['Todos', 'Activo', 'En Revisión', 'Inactivo'] as const).map((estado) => {
            const isSelected = filtro.estado === estado;
            return (
              <button
                key={estado}
                id={`filter-chip-${estado.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => onChangeFiltro({ ...filtro, estado })}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {estado}
              </button>
            );
          })}
        </div>

        <div className="text-slate-500 text-xs font-mono">
          Mostrando <span className="font-semibold text-slate-800">{totalResultados}</span> de <span className="font-semibold text-slate-800">{totalAfiliados}</span> afiliados
        </div>
      </div>
    </div>
  );
};
