const Evento = require('../models/Evento');

// Obtener alertas recientes de un tanque
obtenerEventosTanque = async (idTanque) => {
  try {
    const eventos = await Evento.find({ tanque: idTanque })
      .sort({ fechaHora: -1 })
      .limit(20)
      .populate('tipo');
    return eventos;
  } catch (error) {
    return error;
  }
};

// Obtener alertas NO leídas (badge del dashboard)
obtenerNoLeidos = async (idTanque) => {
  try {
    const eventos = await Evento.find({ tanque: idTanque, leido: false })
      .sort({ fechaHora: -1 })
      .populate('tipo');
    return eventos;
  } catch (error) {
    return error;
  }
};

// Crear evento / alerta
crearEvento = async (datos) => {
  try {
    if (!datos.dispositivo) return 'No asignó dispositivo';
    if (!datos.tanque)      return 'No asignó tanque';
    if (!datos.tipo)        return 'No asignó tipo de evento';

    const nuevoEvento = new Evento(datos);
    const respuesta = await nuevoEvento.save();
    return respuesta;
  } catch (error) {
    return error;
  }
};

// Marcar evento como leído
marcarLeido = async (id) => {
  try {
    const actualizado = await Evento.findByIdAndUpdate(
      id,
      { leido: true, fechaLectura: new Date() },
      { new: true }
    );
    if (!actualizado) return 'Evento no encontrado';
    return actualizado;
  } catch (error) {
    return error;
  }
};

// Marcar todos los eventos de un tanque como leídos
marcarTodosLeidos = async (idTanque) => {
  try {
    const resultado = await Evento.updateMany(
      { tanque: idTanque, leido: false },
      { leido: true, fechaLectura: new Date() }
    );
    return `${resultado.modifiedCount} evento(s) marcados como leídos`;
  } catch (error) {
    return error;
  }
};

module.exports = {
  obtenerEventosTanque,
  obtenerNoLeidos,
  crearEvento,
  marcarLeido,
  marcarTodosLeidos
};
