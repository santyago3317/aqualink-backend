const mongoose = require('mongoose');
const medidaSchema = new mongoose.Schema({
  altura:   { type: Number, required: true },
  ancho:    { type: Number },
  largo:    { type: Number },
  diametro: { type: Number },
}, { _id: false });
const umbralSchema = new mongoose.Schema({
  nivelCritico: { type: Number, default: 15 },
  nivelBajo:    { type: Number, default: 25 },
  nivelNormal:  { type: Number, default: 50 },
}, { _id: false });
const tanqueSchema = new mongoose.Schema({
  nombre:            { type: String, required: true, trim: true },
  capacidadLitros:   { type: Number, required: true },
  forma:             { type: String, enum: ['cubico','cubico_rectangular','cilindrico'], default: 'cubico' },
  medidas:           { type: medidaSchema, required: true },
  umbral:            { type: umbralSchema, default: () => ({ nivelCritico:15, nivelBajo:25, nivelNormal:50 }) },
  codigoDispositivo: { type: String, default: null },
  fechaCreacion:     { type: Date, default: Date.now },
  usuario:           { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
});
module.exports = mongoose.model('Tanque', tanqueSchema);
