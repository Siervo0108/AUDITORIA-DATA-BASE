import React, { useState } from 'react';
import { 
  Copy, 
  Check, 
  Printer, 
  FileDown, 
  Edit3, 
  Trash2, 
  Camera, 
  Maximize2, 
  User, 
  Calendar, 
  FileText, 
  Phone,
  AlertTriangle,
  X
} from 'lucide-react';
import { Afiliado } from '../types';
import { calculateAge } from '../services/storage';

interface FichaAfiliadoProps {
  afiliado: Afiliado | null;
  onCopiarTexto: (texto: string, label: string) => void;
  onCopiarFichaCompleta: (afiliado: Afiliado) => void;
  onEditarAfiliado: (afiliado: Afiliado) => void;
  onEliminarAfiliado: (id: string) => void;
  onImprimirFicha: (afiliado: Afiliado) => void;
  onGenerarPDF: (afiliado: Afiliado) => void;
  onActualizarFoto: (afiliadoId: string, fotoDataUrl: string) => void;
  copiadoId: string | null;
}

export const FichaAfiliado: React.FC<FichaAfiliadoProps> = ({
  afiliado,
  onCopiarTexto,
  onCopiarFichaCompleta,
  onEditarAfiliado,
  onEliminarAfiliado,
  onImprimirFicha,
  onGenerarPDF,
  onActualizarFoto,
  copiadoId
}) => {
  const [modalFotoZoom, setModalFotoZoom] = useState(false);
  const [mostrarConfirmacionEliminar, setMostrarConfirmacionEliminar] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  if (!afiliado) {
    return (
      <div id="panel-ficha-vacia" className="bg-white rounded-xl border border-slate-200 p-10 text-center shadow-xs flex flex-col items-center justify-center min-h-[460px]">
        <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3.5">
          <User className="w-7 h-7" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">Ningún afiliado seleccionado</h3>
        <p className="text-xs text-slate-500 max-w-xs mt-1 leading-relaxed">
          Seleccione un paciente de la lista izquierda para cargar su expediente, foto de cédula y botones de copiado rápido.
        </p>
      </div>
    );
  }

  const edad = calculateAge(afiliado.fechaNac);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onActualizarFoto(afiliado.id, event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleConfirmarEliminacion = () => {
    onEliminarAfiliado(afiliado.id);
    setMostrarConfirmacionEliminar(false);
  };

  return (
    <div id="panel-ficha-paciente" className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      
      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
                {afiliado.id}
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                afiliado.estado === 'Activo'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
              }`}>
                {afiliado.estado}
              </span>
            </div>
            <h2 id="lblFichaNombre" className="text-lg font-bold text-white mt-1 leading-snug">
              {afiliado.nombre}
            </h2>
          </div>

          {/* Top Quick Actions */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              id="btnCopiarFicha"
              onClick={() => onCopiarFichaCompleta(afiliado)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-xs transition-colors"
              title="Copiar toda la información formateada"
            >
              {copiadoId === 'ficha-completa' ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiadoId === 'ficha-completa' ? '¡Ficha Copiada!' : 'Copiar Ficha'}</span>
            </button>

            <button
              id="btnImprimirFicha"
              onClick={() => onImprimirFicha(afiliado)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors shadow-xs"
              title="Imprimir Copia de Cédula / Imagen Adjunta"
            >
              <Printer className="w-3.5 h-3.5 text-blue-400" />
              <span>Imprimir Cédula</span>
            </button>

            <button
              id="btnGenerarPDF"
              onClick={() => onGenerarPDF(afiliado)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
              title="Descargar PDF Oficial"
            >
              <FileDown className="w-3.5 h-3.5 text-red-400" />
              <span className="hidden sm:inline">PDF</span>
            </button>

            <button
              id="btnEditarAfiliado"
              onClick={() => onEditarAfiliado(afiliado)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
              title="Editar Datos del Afiliado"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>

            <button
              id="btnEliminarAfiliado"
              onClick={() => setMostrarConfirmacionEliminar(true)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-900/60 text-slate-400 hover:text-red-300 border border-slate-700 transition-colors"
              title="Eliminar este afiliado"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Inline Delete Confirmation Notice */}
      {mostrarConfirmacionEliminar && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-red-900 animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>
              ¿Eliminar a <strong>{afiliado.nombre}</strong> (Cédula: {afiliado.cedula}) permanentemente del padrón?
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMostrarConfirmacionEliminar(false)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold"
            >
              Cancelar
            </button>
            <button
              type="button"
              id="btnConfirmarEliminarFicha"
              onClick={handleConfirmarEliminacion}
              className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold shadow-xs transition-colors"
            >
              Sí, Eliminar Afiliado
            </button>
          </div>
        </div>
      )}

      <div className="p-4 sm:p-5 space-y-5">
        
        {/* Grid: Key Documents & Fast Copy Panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          
          {/* Cédula Box with Large Copy Button */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-2xs">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Cédula de Identidad
              </span>
              <span id="lblFichaCedula" className="text-base font-bold font-mono text-slate-900">
                {afiliado.cedula}
              </span>
            </div>
            <button
              id="btnCopyCedula"
              onClick={() => onCopiarTexto(afiliado.cedula, 'cedula')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                copiadoId === 'cedula'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white border border-slate-300 hover:bg-blue-50 hover:border-blue-300 text-slate-800'
              }`}
            >
              {copiadoId === 'cedula' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5 text-blue-600" />}
              <span>{copiadoId === 'cedula' ? 'Copiada' : 'Copiar'}</span>
            </button>
          </div>

          {/* NSS Box with Large Copy Button */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-2xs">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                NSS (Seguridad Social)
              </span>
              <span id="lblFichaNSS" className="text-base font-bold font-mono text-slate-900">
                {afiliado.nss}
              </span>
            </div>
            <button
              id="btnCopyNSS"
              onClick={() => onCopiarTexto(afiliado.nss, 'nss')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                copiadoId === 'nss'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white border border-slate-300 hover:bg-blue-50 hover:border-blue-300 text-slate-800'
              }`}
            >
              {copiadoId === 'nss' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5 text-blue-600" />}
              <span>{copiadoId === 'nss' ? 'Copiado' : 'Copiar'}</span>
            </button>
          </div>

        </div>

        {/* Secondary Info & Picture Box Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          
          {/* Left 2 Cols: Detailed Field Cards */}
          <div className="lg:col-span-2 space-y-3">
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="bg-slate-50/70 p-2.5 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-400" /> Teléfono
                </span>
                <div className="flex items-center justify-between mt-0.5">
                  <span className="font-semibold text-slate-800 truncate" title={afiliado.telefono || 'No registrado'}>
                    {afiliado.telefono || 'No registrado'}
                  </span>
                  {afiliado.telefono && (
                    <button
                      onClick={() => onCopiarTexto(afiliado.telefono, 'telefono')}
                      className={`p-0.5 rounded text-[10px] ${
                        copiadoId === 'telefono' ? 'text-emerald-600 font-bold' : 'text-slate-400 hover:text-slate-700'
                      }`}
                      title="Copiar teléfono"
                    >
                      {copiadoId === 'telefono' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-slate-50/70 p-2.5 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-400" /> Nacimiento
                </span>
                <span className="font-semibold text-slate-800 block mt-0.5">
                  {afiliado.fechaNac || 'No registrada'} {edad !== null ? `(${edad} a)` : ''}
                </span>
              </div>

              <div className="bg-slate-50/70 p-2.5 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                  <User className="w-3 h-3 text-slate-400" /> Género
                </span>
                <span className="font-semibold text-slate-800 block mt-0.5">
                  {afiliado.genero === 'M' ? 'Masculino' : 'Femenino'}
                </span>
              </div>

              <div className="bg-slate-50/70 p-2.5 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                  <FileText className="w-3 h-3 text-slate-400" /> Estado
                </span>
                <span className="font-semibold text-slate-800 block mt-0.5">
                  {afiliado.estado}
                </span>
              </div>
            </div>

            {/* Observations / Medical Audit Notes */}
            <div className="bg-amber-50/40 p-3 rounded-lg border border-amber-200/80 text-xs">
              <span className="text-[10px] text-amber-800 font-bold uppercase tracking-wider flex items-center gap-1">
                <FileText className="w-3 h-3 text-amber-600" /> Observaciones y Notas
              </span>
              <p className="text-slate-800 mt-1 leading-relaxed whitespace-pre-wrap">
                {afiliado.observaciones || 'Sin notas especiales registradas para este afiliado.'}
              </p>
            </div>

          </div>

          {/* Right Col: PictureBox (Foto de la Cédula / Documento) */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-col items-center text-center">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
              Foto de Cédula / Carnet
            </span>

            {/* Picture container */}
            <div 
              id="pbCedula" 
              onClick={() => afiliado.rutaFoto && setModalFotoZoom(true)}
              className={`w-full h-36 bg-white rounded-lg border-2 border-dashed border-slate-300 overflow-hidden relative group flex items-center justify-center ${
                afiliado.rutaFoto ? 'cursor-pointer hover:border-blue-400' : ''
              }`}
            >
              {afiliado.rutaFoto ? (
                <>
                  <img
                    src={afiliado.rutaFoto}
                    alt={`Documento de ${afiliado.nombre}`}
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-medium">
                    <Maximize2 className="w-4 h-4 mr-1" />
                    <span>Ampliar</span>
                  </div>
                </>
              ) : (
                <div className="text-slate-400 flex flex-col items-center p-2">
                  <Camera className="w-8 h-8 mb-1 opacity-50" />
                  <span className="text-[11px]">Sin imagen adjunta</span>
                </div>
              )}
            </div>

            {/* Upload image button */}
            {/* Upload image and Print buttons */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
            
            <div className="mt-2.5 w-full flex items-center gap-1.5">
              <button
                id="btnAgregarFoto"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold transition-colors"
                title="Cargar o cambiar fotografía de la cédula"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{afiliado.rutaFoto ? 'Cambiar Foto' : 'Agregar Foto'}</span>
              </button>

              <button
                id="btnImprimirFotoDirecto"
                onClick={() => onImprimirFicha(afiliado)}
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors shadow-xs"
                title="Imprimir Copia de Cédula / Documento"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Imprimir</span>
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Lightbox / Zoom Modal for Photo */}
      {modalFotoZoom && afiliado.rutaFoto && (
        <div 
          id="modal-zoom-foto" 
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalFotoZoom(false)}
        >
          <div className="relative max-w-2xl w-full bg-slate-900 rounded-xl overflow-hidden shadow-2xl p-2 border border-slate-700" onClick={(e) => e.stopPropagation()}>
            <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
              <button
                onClick={() => {
                  setModalFotoZoom(false);
                  onImprimirFicha(afiliado);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-colors shadow"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Imprimir Copia</span>
              </button>
              <button
                onClick={() => setModalFotoZoom(false)}
                className="p-1.5 bg-slate-800/80 hover:bg-slate-700 text-white rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 flex flex-col items-center">
              <img
                src={afiliado.rutaFoto}
                alt="Foto Cédula Ampliada"
                className="max-h-[72vh] w-auto object-contain rounded-lg border border-slate-700 bg-white"
              />
              <p className="text-xs text-slate-300 mt-2 font-mono">
                {afiliado.nombre} • Cédula: {afiliado.cedula} • NSS: {afiliado.nss}
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
