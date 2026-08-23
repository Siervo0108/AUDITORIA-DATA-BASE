import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Save, 
  Camera, 
  Upload, 
  AlertTriangle, 
  User, 
  Calendar, 
  FileText,
  Phone,
  Trash
} from 'lucide-react';
import { Afiliado, EstadoAfiliado } from '../types';
import { calculateAge } from '../services/storage';

interface ModalFormAfiliadoProps {
  isOpen: boolean;
  afiliadoEditar: Afiliado | null;
  onClose: () => void;
  onGuardar: (datos: Omit<Afiliado, 'id' | 'fechaRegistro' | 'ultimaModificacion'>, idExistente?: string) => { success: boolean; error?: string };
}

export const ModalFormAfiliado: React.FC<ModalFormAfiliadoProps> = ({
  isOpen,
  afiliadoEditar,
  onClose,
  onGuardar
}) => {
  const [nombre, setNombre] = useState('');
  const [cedula, setCedula] = useState('');
  const [nss, setNss] = useState('');
  const [telefono, setTelefono] = useState('');
  const [fechaNac, setFechaNac] = useState('');
  const [genero, setGenero] = useState<'M' | 'F'>('F');
  const [estado, setEstado] = useState<EstadoAfiliado>('Activo');
  const [observaciones, setObservaciones] = useState('');
  const [rutaFoto, setRutaFoto] = useState<string | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (afiliadoEditar) {
      setNombre(afiliadoEditar.nombre || '');
      setCedula(afiliadoEditar.cedula || '');
      setNss(afiliadoEditar.nss || '');
      setTelefono(afiliadoEditar.telefono || '');
      setFechaNac(afiliadoEditar.fechaNac || '');
      setGenero(afiliadoEditar.genero === 'M' ? 'M' : 'F');
      setEstado(afiliadoEditar.estado || 'Activo');
      setObservaciones(afiliadoEditar.observaciones || '');
      setRutaFoto(afiliadoEditar.rutaFoto || null);
    } else {
      // Clean form for new affiliate
      setNombre('');
      setCedula('');
      setNss('');
      setTelefono('');
      setFechaNac('');
      setGenero('F');
      setEstado('Activo');
      setObservaciones('');
      setRutaFoto(null);
    }
    setErrorMsg(null);
  }, [afiliadoEditar, isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg('La imagen seleccionada no debe superar los 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setRutaFoto(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Validation: ONLY Nombre and Cédula are mandatory
    if (!nombre.trim()) {
      setErrorMsg('El Nombre Completo es obligatorio.');
      return;
    }
    if (!cedula.trim()) {
      setErrorMsg('La Cédula de Identidad es obligatoria.');
      return;
    }

    const payload = {
      nombre: nombre.trim(),
      cedula: cedula.trim(),
      nss: nss.trim(),
      telefono: telefono.trim(),
      fechaNac,
      genero,
      estado,
      observaciones: observaciones.trim(),
      rutaFoto,
      // Retain optional default values for compatibility with type definitions
      idPersonalizado: afiliadoEditar?.idPersonalizado || '',
      direccion: afiliadoEditar?.direccion || '',
      tipoSangre: afiliadoEditar?.tipoSangre || 'O+',
      alergias: afiliadoEditar?.alergias || ''
    };

    const res = onGuardar(payload, afiliadoEditar?.id);
    if (!res.success) {
      setErrorMsg(res.error || 'Ocurrió un error al guardar el registro.');
    } else {
      onClose();
    }
  };

  const edad = calculateAge(fechaNac);

  return (
    <div id="modal-form-afiliado-backdrop" className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                {afiliadoEditar ? 'Editar Ficha de Afiliado' : 'Registrar Nuevo Afiliado'}
              </h2>
              <p className="text-xs text-slate-400">
                {afiliadoEditar ? `Modificando registro ID: ${afiliadoEditar.id}` : 'Ingrese los datos del afiliado (Solo Nombre y Cédula obligatorios)'}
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

        {/* Error Banner if any */}
        {errorMsg && (
          <div className="bg-red-50 border-b border-red-200 p-3 px-5 flex items-center gap-2 text-red-800 text-xs font-medium">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
          
          {/* Main Info */}
          <div className="space-y-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Nombre Completo y Apellidos <span className="text-red-500 font-bold">* (Obligatorio)</span>
              </label>
              <input
                id="txtNombre"
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Juan Manuel Pérez Rodríguez"
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Cédula de Identidad <span className="text-red-500 font-bold">* (Obligatorio)</span>
                </label>
                <input
                  id="txtCedula"
                  type="text"
                  value={cedula}
                  onChange={(e) => setCedula(e.target.value)}
                  placeholder="Ej. 001-1234567-8"
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  NSS (Seguridad Social) <span className="text-slate-400 font-normal">(Opcional)</span>
                </label>
                <input
                  id="txtNSS"
                  type="text"
                  value={nss}
                  onChange={(e) => setNss(e.target.value)}
                  placeholder="Ej. 129384756"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-mono text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  <span>Teléfono / Contacto</span>
                  <span className="text-slate-400 font-normal">(Opcional)</span>
                </label>
                <input
                  id="txtTelefono"
                  type="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="Ej. (809) 555-0123 / 829-555-7890"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Fecha de Nacimiento</span>
                  </span>
                  {edad !== null && (
                    <span className="text-[10px] text-blue-600 font-bold">{edad} años</span>
                  )}
                </label>
                <input
                  id="dtpFechaNac"
                  type="date"
                  value={fechaNac}
                  onChange={(e) => setFechaNac(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Género
                </label>
                <select
                  value={genero}
                  onChange={(e) => setGenero(e.target.value as 'M' | 'F')}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="F">Femenino</option>
                  <option value="M">Masculino</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Estado del Afiliado
                </label>
                <select
                  value={estado}
                  onChange={(e) => setEstado(e.target.value as EstadoAfiliado)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="Activo">Activo</option>
                  <option value="En Revisión">En Revisión</option>
                  <option value="Inactivo">Inactivo</option>
                  <option value="Suspendido">Suspendido</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Observaciones / Notas
              </label>
              <textarea
                id="txtObs"
                rows={2}
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                placeholder="Observaciones clínicas, notas o comentarios del afiliado..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Photo upload section */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="block font-semibold text-slate-700 text-xs">
              Fotografía de Cédula / Imagen <span className="text-slate-400 font-normal">(Opcional)</span>
            </label>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden"
              />

              <div className="w-28 h-20 bg-slate-100 rounded-lg border border-slate-300 overflow-hidden flex items-center justify-center flex-shrink-0">
                {rutaFoto ? (
                  <img src={rutaFoto} alt="Previsualización" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-6 h-6 text-slate-400" />
                )}
              </div>

              <div className="flex-1 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-300"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{rutaFoto ? 'Cambiar Foto' : 'Seleccionar Imagen'}</span>
                </button>

                {rutaFoto && (
                  <button
                    type="button"
                    onClick={() => setRutaFoto(null)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 text-xs font-medium"
                  >
                    <Trash className="w-3.5 h-3.5" />
                    <span>Quitar</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Footer / Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
            >
              Cancelar
            </button>
            <button
              id="btnGuardar"
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-xs transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{afiliadoEditar ? 'Guardar Cambios' : 'Registrar Afiliado'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
