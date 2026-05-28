const mongoose = require('mongoose');
const lecturaSchema = new mongoose.Schema({
  nivelPorcentaje: { type: Number, required: true, min: 0, max: 100 },
  alturaAguaM:     { type: Number, required: true },
  volumenLitros:   { type: Number, required: true },
  fechaHora:       { type: Date, default: Date.now, index: true },
  dispositivo:     { type: mongoose.Schema.Types.ObjectId, ref: 'Dispositivo', required: true },
  tanque:          { type: mongoose.Schema.Types.ObjectId, ref: 'Tanque', required: true, index: true },
});
lecturaSchema.index({ tanque: 1, fechaHora: -1 });
module.exports = mongoose.model('Lectura', lecturaSchema);
