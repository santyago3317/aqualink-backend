const EstadoDispositivo = require('../models/EstadoDispositivo');

// Último estado de un dispositivo (para el dashboard)
ultimoEstado = async (idDispositivo) => {
  try {
    const estado = await EstadoDispositivo.findOne({ dispositivo: idDispositivo })
      .sort({ fechaHora: -1 });
    if (!estado) return 'Sin estados registrados';
    return estado;
  } catch (error) {
    return error;
  }
};

// Registrar nuevo estado
crearEstado = async (datos) => {
  try {
    if (!datos.dispositivo) return 'No asignó dispositivo';
    if (datos.bateria === undefined) return 'No asignó nivel de batería';

    // Si la bomba se acaba de encender, registrar fecha de inicio
    if (datos.bombaActiva) {
      const ultimo = await EstadoDispositivo.findOne({ dispositivo: datos.dispositivo })
        .sort({ fechaHora: -1 });
      if (!ultimo || !ultimo.bombaActiva) {
        datos.fechaInicioBomba = new Date();
      }
    } else {
      datos.fechaInicioBomba = null;
    }

    const nuevoEstado = new EstadoDispositivo(datos);
    const respuesta = await nuevoEstado.save();
    return respuesta;
  } catch (error) {
    return error;
  }
};

module.exports = {
  ultimoEstado,
  crearEstado
};
