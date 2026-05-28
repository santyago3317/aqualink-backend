const mongoose = require('mongoose');

const eventoSchema = new mongoose.Schema({
  descripcion: {
    type: String,
    trim: true
  },
  fechaHora: {
    type: Date,
    default: Date.now
  },
  leido: {
    type: Boolean,
    default: false
  },
  // null si no se ha leído aún
  fechaLectura: {
    type: Date,
    default: null
  },
  dispositivo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dispositivo',
    required: [true, 'El dispositivo es obligatorio']
  },
  tanque: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tanque',
    required: [true, 'El tanque es obligatorio']
  },
  tipo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TipoEvento',
    required: [true, 'El tipo de evento es obligatorio']
  }
});

// Índice para consultar alertas no leídas de un tanque rápidamente
eventoSchema.index({ tanque: 1, leido: 1 });

const Evento = mongoose.model('Evento', eventoSchema);
module.exports = Evento;
