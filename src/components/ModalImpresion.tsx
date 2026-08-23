import React, { useState, useRef } from 'react';
import { 
  X, 
  Printer, 
  Camera, 
  Upload, 
  FileDown, 
  Check, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw,
  AlertCircle,
  FileCheck2
} from 'lucide-react';
import { Afiliado } from '../types';
import { generarPDFCopiaCedula } from '../services/pdfService';

interface ModalImpresionProps {
  isOpen: boolean;
  onClose: () => void;
  afiliado: Afiliado | null;
  onActualizarFoto?: (afiliadoId: string, fotoDataUrl: string) => void;
}

export const ModalImpresion: React.FC<ModalImpresionProps> = ({
  isOpen,
  onClose,
  afiliado,
  onActualizarFoto
}) => {
  const [escala, setEscala] = useState<'normal' | 'ampliado' | 'completa'>('ampliado');
  const [orientacion, setOrientacion] = useState<'vertical' | 'horizontal'>('vertical');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen || !afiliado) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onActualizarFoto) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onActualizarFoto(afiliado.id, event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const fechaHoy = new Date().toLocaleDateString('es-ES', { 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric' 
  });

  return (
    <div id="modal-impresion-cedula" className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl max-w-4xl w-full max-h-[95vh] flex flex-col overflow-hidden text-slate-100">
        
        {/* Top Control Bar (Excluded from printing) */}
        <div className="no-print bg-slate-950 px-5 py-3 flex items-center justify-between border-b border-slate-800 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <Printer className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                Impresión de Copia de Cédula / Documento
              </h2>
              <p className="text-[11px] text-slate-400">
                {afiliado.nombre} • Cédula: <span className="font-mono font-bold text-slate-200">{afiliado.cedula}</span>
              </p>
            </div>
          </div>

          {/* Quick Toolbar */}
          <div className="flex items-center gap-2">
            
            {/* Scale Presets */}
            <div className="hidden sm:flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700 text-[11px]">
              <button
                type="button"
                onClick={() => setEscala('normal')}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${
                  escala === 'normal' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                100% Original
              </button>
              <button
                type="button"
                onClick={() => setEscala('ampliado')}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${
                  escala === 'ampliado' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                Ampliado (Recomendado)
              </button>
              <button
                type="button"
                onClick={() => setEscala('completa')}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${
                  escala === 'completa' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                Ajustar a Hoja
              </button>
            </div>

            {/* Download PDF button */}
            <button
              type="button"
              onClick={() => generarPDFCopiaCedula(afiliado)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
              title="Descargar archivo PDF de la copia de cédula"
            >
              <FileDown className="w-3.5 h-3.5 text-red-400" />
              <span className="hidden md:inline">PDF</span>
            </button>

            {/* Print Primary Button */}
            <button
              id="btnEjecutarImpresionCedula"
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Copia</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Workspace Body (Preview on screen) */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-950/60 flex flex-col items-center">
          
          {/* If No Image is uploaded yet */}
          {!afiliado.rutaFoto && (
            <div className="no-print mb-4 w-full max-w-2xl bg-amber-950/40 border border-amber-800/80 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-amber-200">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                <div className="text-xs">
                  <span className="font-bold block">No se ha subido fotografía de cédula para este afiliado.</span>
                  <span className="text-amber-300/80 text-[11px]">
                    Puede subir una imagen ahora mismo para visualizarla e imprimir la copia.
                  </span>
                </div>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs rounded-lg transition-colors flex-shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Subir Imagen Ahora</span>
              </button>
            </div>
          )}

          {/* Hidden File input if user wants to change the photo from here */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />

          {/* Printable Document Paper Sheet Container */}
          <div 
            id="printable-cedula-area" 
            className="bg-white text-slate-900 rounded-lg shadow-xl w-full max-w-2xl p-6 sm:p-8 flex flex-col justify-between border border-slate-200 min-h-[580px]"
          >
            
            {/* 1. Header of the Photocopy Document */}
            <div>
              <div className="border-b-2 border-slate-900 pb-3 flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-sans">
                    SISTEMA DE REGISTRO Y AUDITORÍA MÉDICA LOCAL
                  </span>
                  <h1 className="text-lg sm:text-xl font-extrabold text-slate-950 uppercase tracking-tight font-sans">
                    COPIA DE CÉDULA DE IDENTIDAD / DOCUMENTO
                  </h1>
                </div>
                <div className="text-right text-xs font-mono">
                  <span className="px-2 py-0.5 bg-slate-100 border border-slate-300 rounded font-bold inline-block">
                    {afiliado.id}
                  </span>
                  <div className="text-[10px] text-slate-500 mt-1">
                    Fecha: {fechaHoy}
                  </div>
                </div>
              </div>

              {/* 2. Compact Affiliate Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 py-2 px-3 bg-slate-50 border-b border-slate-200 text-xs my-3 rounded">
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">Nombre:</span>
                  <span className="font-bold text-slate-900 truncate block">{afiliado.nombre}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">Cédula:</span>
                  <span className="font-bold font-mono text-slate-900">{afiliado.cedula}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">NSS:</span>
                  <span className="font-mono text-slate-800">{afiliado.nss}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">Estado:</span>
                  <span className="font-semibold text-slate-800">{afiliado.estado}</span>
                </div>
              </div>
            </div>

            {/* 3. Main Center Photocopy Box with Cédula Image */}
            <div className="my-4 flex-1 flex flex-col items-center justify-center">
              <div className={`w-full bg-white border-2 border-dashed border-slate-400 rounded-xl p-3 flex flex-col items-center justify-center relative overflow-hidden transition-all ${
                escala === 'normal' 
                  ? 'max-h-[260px]' 
                  : escala === 'ampliado' 
                  ? 'max-h-[380px]' 
                  : 'max-h-[460px]'
              }`}>
                
                {afiliado.rutaFoto ? (
                  <img
                    src={afiliado.rutaFoto}
                    alt={`Cédula de ${afiliado.nombre}`}
                    className={`w-auto object-contain rounded-md shadow-xs ${
                      escala === 'normal' 
                        ? 'max-h-[230px]' 
                        : escala === 'ampliado' 
                        ? 'max-h-[340px]' 
                        : 'max-h-[420px]'
                    }`}
                  />
                ) : (
                  <div className="text-center py-12 px-4 text-slate-400">
                    <Camera className="w-12 h-12 mx-auto mb-2 opacity-40 text-slate-500" />
                    <span className="text-xs font-bold uppercase tracking-wider block text-slate-600">
                      Espacio reservado para Copia de Cédula
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-1">
                      (No se ha adjuntado imagen digital del documento para este afiliado)
                    </span>
                  </div>
                )}

              </div>
              
              <span className="text-[10px] text-slate-500 italic mt-2 text-center block">
                Copia fiel y legible del documento de identidad original presentado para auditoría médica.
              </span>
            </div>

            {/* 4. Bottom Signature and Stamp Lines */}
            <div className="border-t border-slate-300 pt-4 mt-2 grid grid-cols-2 gap-8 text-center text-xs">
              <div>
                <div className="border-b border-slate-400 w-3/4 mx-auto mb-1"></div>
                <span className="font-bold text-slate-800 block text-[11px]">Firma de Cotejo / Auditor</span>
                <span className="text-[10px] text-slate-500">Estación Local de Registro</span>
              </div>
              <div>
                <div className="border-b border-slate-400 w-3/4 mx-auto mb-1"></div>
                <span className="font-bold text-slate-800 block text-[11px]">Titular del Documento</span>
                <span className="text-[10px] text-slate-500 font-mono">C.I. {afiliado.cedula}</span>
              </div>
            </div>

          </div>

          {/* Quick upload / change photo button under preview */}
          <div className="no-print mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-medium border border-slate-700 transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{afiliado.rutaFoto ? 'Cambiar Imagen de Cédula' : 'Adjuntar Imagen de Cédula'}</span>
            </button>
          </div>

        </div>

        {/* Footer info */}
        <div className="no-print bg-slate-950 px-5 py-2.5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>
            Al pulsar <strong className="text-white">Imprimir Copia</strong> se enviará únicamente la hoja con la copia de la cédula a la impresora.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition-colors"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
};
