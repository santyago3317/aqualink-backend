const mongoose = require('mongoose');

const tipoEventoSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre del tipo de evento es obligatorio'],
    trim: true
  },
  severidad: {
    type: String,
    required: [true, 'La severidad es obligatoria'],
    enum: ['info', 'advertencia', 'critico']
  },
  icono: {
    type: String,
    trim: true,
    comment: 'Nombre del ícono en la UI'
  }
});

const TipoEvento = mongoose.model('TipoEvento', tipoEventoSchema);
module.exports = TipoEvento;
