const Tanque = require('../models/Tanque');

// Obtener todos los tanques de un usuario
obtenerTanquesUsuario = async (idUsuario) => {
  try {
    const tanques = await Tanque.find({ usuario: idUsuario })
      .populate('forma')
      .populate('usuario', 'nombre correo');
    return tanques;
  } catch (error) {
    return error;
  }
};

// Obtener un tanque por ID
obtenerTanque = async (id) => {
  try {
    const tanque = await Tanque.findById(id)
      .populate('forma')
      .populate('usuario', 'nombre correo');
    if (!tanque) return 'Tanque no encontrado';
    return tanque;
  } catch (error) {
    return error;
  }
};

// Crear tanque (incluye medidas y umbral embebidos)
crearTanque = async (datos) => {
  try {
    if (!datos.nombre)           return 'No asignó nombre al tanque';
    if (!datos.capacidadLitros)  return 'No asignó capacidad en litros';
    if (!datos.medidas)          return 'No asignó medidas del tanque';

    const nuevoTanque = new Tanque(datos);
    const respuesta = await nuevoTanque.save();
    return respuesta;
  } catch (error) {
    return error;
  }
};

// Actualizar tanque
actualizarTanque = async (id, datos) => {
  try {
    const actualizado = await Tanque.findByIdAndUpdate(id, datos, { new: true });
    if (!actualizado) return 'Tanque no encontrado';
    return actualizado;
  } catch (error) {
    return error;
  }
};

// Actualizar umbrales de un tanque
actualizarUmbral = async (id, umbral) => {
  try {
    const actualizado = await Tanque.findByIdAndUpdate(
      id,
      { umbral },
      { new: true }
    );
    if (!actualizado) return 'Tanque no encontrado';
    return actualizado;
  } catch (error) {
    return error;
  }
};

// Eliminar tanque
eliminarTanque = async (id) => {
  try {
    const eliminado = await Tanque.findByIdAndDelete(id);
    if (!eliminado) return 'Tanque no encontrado';
    return 'Tanque eliminado correctamente';
  } catch (error) {
    return error;
  }
};

module.exports = {
  obtenerTanquesUsuario,
  obtenerTanque,
  crearTanque,
  actualizarTanque,
  actualizarUmbral,
  eliminarTanque
};
