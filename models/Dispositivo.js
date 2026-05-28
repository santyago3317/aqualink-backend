const mongoose = require('mongoose');

const dispositivoSchema = new mongoose.Schema({
  codigoAql: {
    type: String,
    required: [true, 'El código AQL es obligatorio'],
    unique: true,
    uppercase: true,
    trim: true,
    match: [/^AQL-[A-Z0-9]{3,}$/, 'El formato debe ser AQL-XXXX']
  },
  tipo: {
    type: String,
    required: [true, 'El tipo de dispositivo es obligatorio'],
    trim: true
  },
  activo: {
    type: Boolean,
    default: true
  },
  fechaAsignacion: {
    type: Date
  },
  // NULL si aún no está asignado a un tanque
  tanque: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tanque',
    default: null
  }
});

const Dispositivo = mongoose.model('Dispositivo', dispositivoSchema);
module.exports = Dispositivo;
