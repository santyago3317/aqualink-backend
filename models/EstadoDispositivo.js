const mongoose = require('mongoose');

const estadoDispositivoSchema = new mongoose.Schema({
  bateria: {
    type: Number,
    required: [true, 'El nivel de batería es obligatorio'],
    min: 0,
    max: 100,
    comment: 'Porcentaje 0-100'
  },
  bombaActiva: {
    type: Boolean,
    default: false
  },
  // Se llena cuando bombaActiva pasa a true, null cuando se apaga
  fechaInicioBomba: {
    type: Date,
    default: null
  },
  senyalWifi: {
    type: Number,
    comment: 'RSSI en dBm'
  },
  fechaHora: {
    type: Date,
    default: Date.now
  },
  dispositivo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dispositivo',
    required: [true, 'El dispositivo es obligatorio']
  }
});

const EstadoDispositivo = mongoose.model('EstadoDispositivo', estadoDispositivoSchema);
module.exports = EstadoDispositivo;
