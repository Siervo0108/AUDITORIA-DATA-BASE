import React, { useState } from 'react';
import { 
  Copy, 
  ChevronRight, 
  Check, 
  FileText, 
  User, 
  AlertCircle,
  Trash2,
  AlertTriangle,
  X
} from 'lucide-react';
import { Afiliado } from '../types';

interface AfiliadosListProps {
  afiliados: Afiliado[];
  afiliadoSeleccionado: Afiliado | null;
  onSeleccionarAfiliado: (afiliado: Afiliado) => void;
  onCopiarTexto: (texto: string, label: string) => void;
  onEliminarAfiliado?: (id: string) => void;
  copiadoId: string | null;
}

export const AfiliadosList: React.FC<AfiliadosListProps> = ({
  afiliados,
  afiliadoSeleccionado,
  onSeleccionarAfiliado,
  onCopiarTexto,
  onEliminarAfiliado,
  copiadoId
}) => {
  const [afiliadoParaEliminar, setAfiliadoParaEliminar] = useState<Afiliado | null>(null);

  if (afiliados.length === 0) {
    return (
      <div id="empty-state-afiliados" className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-xs">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400 mb-3">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-semibold text-slate-800">No se encontraron afiliados</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
          No hay registros que coincidan con el criterio de búsqueda o filtro seleccionado.
        </p>
      </div>
    );
  }

  const handleConfirmarEliminar = () => {
    if (afiliadoParaEliminar && onEliminarAfiliado) {
      onEliminarAfiliado(afiliadoParaEliminar.id);
      setAfiliadoParaEliminar(null);
    }
  };

  return (
    <div id="dgv-pacientes-container" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col relative">
      
      {/* Delete confirmation modal */}
      {afiliadoParaEliminar && (
        <div className="absolute inset-0 z-20 bg-slate-950/60 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-md w-full p-4.5 animate-in fade-in zoom-in-95">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center text-red-600 flex-shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-bold text-slate-900">
                  ¿Eliminar registro no deseado?
                </h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  ¿Estás seguro de que deseas eliminar permanentemente a <strong className="text-slate-900">{afiliadoParaEliminar.nombre}</strong> (Cédula: {afiliadoParaEliminar.cedula}) del padrón local?
                </p>
                <div className="flex items-center justify-end gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => setAfiliadoParaEliminar(null)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    id={`btn-confirm-delete-${afiliadoParaEliminar.id}`}
                    onClick={handleConfirmarEliminar}
                    className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-xs transition-colors"
                  >
                    Sí, Eliminar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table header */}
      <div className="overflow-x-auto">
        <table id="dgv-pacientes" className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
              <th className="py-2.5 px-3">Afiliado / Paciente</th>
              <th className="py-2.5 px-3">Cédula</th>
              <th className="py-2.5 px-3">NSS</th>
              <th className="py-2.5 px-3 text-center">Estado</th>
              <th className="py-2.5 px-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {afiliados.map((afiliado) => {
              const isSelected = afiliadoSeleccionado?.id === afiliado.id;
              const isCedulaCopied = copiadoId === `cedula-${afiliado.id}`;
              const isNssCopied = copiadoId === `nss-${afiliado.id}`;

              return (
                <tr
                  key={afiliado.id}
                  id={`row-paciente-${afiliado.id}`}
                  onClick={() => onSeleccionarAfiliado(afiliado)}
                  className={`cursor-pointer transition-colors group ${
                    isSelected
                      ? 'bg-blue-50/80 border-l-4 border-l-blue-600'
                      : 'hover:bg-slate-50/80 border-l-4 border-l-transparent'
                  }`}
                >
                  {/* Name & Avatar */}
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0 flex items-center justify-center text-slate-500 font-bold">
                        {afiliado.rutaFoto ? (
                          <img
                            src={afiliado.rutaFoto}
                            alt={afiliado.nombre}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <User className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className={`font-semibold truncate text-xs ${isSelected ? 'text-blue-950' : 'text-slate-800'}`}>
                          {afiliado.nombre}
                        </p>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                          <span className="font-mono text-slate-400">{afiliado.id}</span>
                          {afiliado.telefono && (
                            <span className="text-slate-500 truncate">• Tel: {afiliado.telefono}</span>
                          )}
                          {afiliado.idPersonalizado && (
                            <span className="text-slate-400">• {afiliado.idPersonalizado}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Cédula with 1-click copy */}
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-medium text-slate-700 text-[11px]">
                        {afiliado.cedula}
                      </span>
                      <button
                        id={`btn-copy-table-cedula-${afiliado.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onCopiarTexto(afiliado.cedula, `cedula-${afiliado.id}`);
                        }}
                        className={`p-1 rounded transition-colors ${
                          isCedulaCopied
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/60'
                        }`}
                        title="Copiar Cédula al Portapapeles"
                      >
                        {isCedulaCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </td>

                  {/* NSS with 1-click copy */}
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-medium text-slate-700 text-[11px]">
                        {afiliado.nss || <span className="text-slate-400 font-sans italic text-[10px]">Sin NSS</span>}
                      </span>
                      {afiliado.nss && (
                        <button
                          id={`btn-copy-table-nss-${afiliado.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onCopiarTexto(afiliado.nss, `nss-${afiliado.id}`);
                          }}
                          className={`p-1 rounded transition-colors ${
                            isNssCopied
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/60'
                          }`}
                          title="Copiar NSS al Portapapeles"
                        >
                          {isNssCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        </button>
                      )}
                    </div>
                  </td>

                  {/* Status Badge */}
                  <td className="py-2.5 px-3 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        afiliado.estado === 'Activo'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : afiliado.estado === 'En Revisión'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {afiliado.estado}
                    </span>
                  </td>

                  {/* Actions / Select / Delete */}
                  <td className="py-2.5 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        id={`btn-ver-ficha-${afiliado.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSeleccionarAfiliado(afiliado);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 text-[11px] font-medium transition-colors"
                        title="Ver y Gestionar Ficha del Afiliado"
                      >
                        <FileText className="w-3 h-3" />
                        <span className="hidden sm:inline">Ficha</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>

                      {onEliminarAfiliado && (
                        <button
                          id={`btn-eliminar-afiliado-tabla-${afiliado.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setAfiliadoParaEliminar(afiliado);
                          }}
                          className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Eliminar este afiliado del padrón"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
