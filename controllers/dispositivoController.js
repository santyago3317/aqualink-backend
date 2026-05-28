const Dispositivo = require('../models/Dispositivo');

// Obtener todos los dispositivos
obtenerDispositivos = async () => {
  try {
    const dispositivos = await Dispositivo.find().populate('tanque', 'nombre');
    return dispositivos;
  } catch (error) {
    return error;
  }
};

// Obtener dispositivo por código AQL (ej: AQL-001)
obtenerPorCodigo = async (codigoAql) => {
  try {
    const dispositivo = await Dispositivo.findOne({ codigoAql }).populate('tanque');
    if (!dispositivo) return 'Dispositivo no encontrado';
    return dispositivo;
  } catch (error) {
    return error;
  }
};

// Verificar que un código AQL existe (para el paso 4 del setup)
verificarCodigo = async (codigoAql) => {
  try {
    const dispositivo = await Dispositivo.findOne({ codigoAql });
    if (!dispositivo) return 'Código AQL no válido';
    return { valido: true, dispositivo };
  } catch (error) {
    return error;
  }
};

// Crear dispositivo
crearDispositivo = async (datos) => {
  try {
    if (!datos.codigoAql) return 'No asignó código AQL';
    if (!datos.tipo)      return 'No asignó tipo de dispositivo';

    const nuevoDispositivo = new Dispositivo(datos);
    const respuesta = await nuevoDispositivo.save();
    return respuesta;
  } catch (error) {
    return error;
  }
};

// Asignar dispositivo a un tanque
asignarTanque = async (idDispositivo, idTanque) => {
  try {
    const actualizado = await Dispositivo.findByIdAndUpdate(
      idDispositivo,
      { tanque: idTanque, fechaAsignacion: new Date() },
      { new: true }
    );
    if (!actualizado) return 'Dispositivo no encontrado';
    return actualizado;
  } catch (error) {
    return error;
  }
};

// Desasignar dispositivo de su tanque
desasignarTanque = async (idDispositivo) => {
  try {
    const actualizado = await Dispositivo.findByIdAndUpdate(
      idDispositivo,
      { tanque: null, fechaAsignacion: null },
      { new: true }
    );
    if (!actualizado) return 'Dispositivo no encontrado';
    return actualizado;
  } catch (error) {
    return error;
  }
};

module.exports = {
  obtenerDispositivos,
  obtenerPorCodigo,
  verificarCodigo,
  crearDispositivo,
  asignarTanque,
  desasignarTanque
};
