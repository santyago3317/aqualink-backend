const Lectura = require('../models/Lectura');

// Guardar una nueva lectura
crearLectura = async (datos) => {
  try {
    if (!datos.nivelPorcentaje && datos.nivelPorcentaje !== 0)
      return 'No asignó nivel en porcentaje';
    if (!datos.dispositivo) return 'No asignó dispositivo';
    if (!datos.tanque)      return 'No asignó tanque';

    const nuevaLectura = new Lectura(datos);
    const respuesta = await nuevaLectura.save();
    return respuesta;
  } catch (error) {
    return error;
  }
};

// Última lectura de un tanque (para el dashboard)
ultimaLectura = async (idTanque) => {
  try {
    const lectura = await Lectura.findOne({ tanque: idTanque })
      .sort({ fechaHora: -1 })
      .populate('dispositivo', 'codigoAql');
    if (!lectura) return 'Sin lecturas registradas';
    return lectura;
  } catch (error) {
    return error;
  }
};

// Histórico DIARIO — promedio por día (últimos 7 días)
historicoDiario = async (idTanque) => {
  try {
    const hace7Dias = new Date();
    hace7Dias.setDate(hace7Dias.getDate() - 7);

    const resultado = await Lectura.aggregate([
      { $match: { tanque: idTanque, fechaHora: { $gte: hace7Dias } } },
      {
        $group: {
          _id: {
            anio: { $year: '$fechaHora' },
            mes:  { $month: '$fechaHora' },
            dia:  { $dayOfMonth: '$fechaHora' }
          },
          nivelPromedio:   { $avg: '$nivelPorcentaje' },
          volumenPromedio: { $avg: '$volumenLitros' }
        }
      },
      { $sort: { '_id.anio': 1, '_id.mes': 1, '_id.dia': 1 } }
    ]);
    return resultado;
  } catch (error) {
    return error;
  }
};

// Histórico SEMANAL — promedio por semana (últimas 4 semanas)
historicoSemanal = async (idTanque) => {
  try {
    const hace4Semanas = new Date();
    hace4Semanas.setDate(hace4Semanas.getDate() - 28);

    const resultado = await Lectura.aggregate([
      { $match: { tanque: idTanque, fechaHora: { $gte: hace4Semanas } } },
      {
        $group: {
          _id: {
            anio:   { $isoWeekYear: '$fechaHora' },
            semana: { $isoWeek: '$fechaHora' }
          },
          nivelPromedio:   { $avg: '$nivelPorcentaje' },
          volumenPromedio: { $avg: '$volumenLitros' }
        }
      },
      { $sort: { '_id.anio': 1, '_id.semana': 1 } }
    ]);
    return resultado;
  } catch (error) {
    return error;
  }
};

// Histórico MENSUAL — promedio por mes (últimos 6 meses)
historicoMensual = async (idTanque) => {
  try {
    const hace6Meses = new Date();
    hace6Meses.setMonth(hace6Meses.getMonth() - 6);

    const resultado = await Lectura.aggregate([
      { $match: { tanque: idTanque, fechaHora: { $gte: hace6Meses } } },
      {
        $group: {
          _id: {
            anio: { $year: '$fechaHora' },
            mes:  { $month: '$fechaHora' }
          },
          nivelPromedio:   { $avg: '$nivelPorcentaje' },
          volumenPromedio: { $avg: '$volumenLitros' }
        }
      },
      { $sort: { '_id.anio': 1, '_id.mes': 1 } }
    ]);
    return resultado;
  } catch (error) {
    return error;
  }
};

// Consumo del día (diferencia entre primera y última lectura)
consumoDiario = async (idTanque) => {
  try {
    const inicioDia = new Date();
    inicioDia.setHours(0, 0, 0, 0);

    const resultado = await Lectura.aggregate([
      { $match: { tanque: idTanque, fechaHora: { $gte: inicioDia } } },
      {
        $group: {
          _id: null,
          primera: { $first: '$volumenLitros' },
          ultima:  { $last: '$volumenLitros' }
        }
      },
      {
        $project: {
          _id: 0,
          consumoLitros: { $subtract: ['$primera', '$ultima'] }
        }
      }
    ]);
    return resultado[0] || { consumoLitros: 0 };
  } catch (error) {
    return error;
  }
};

module.exports = {
  crearLectura,
  ultimaLectura,
  historicoDiario,
  historicoSemanal,
  historicoMensual,
  consumoDiario
};
