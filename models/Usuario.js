const mongoose = require('mongoose');
const usuarioSchema = new mongoose.Schema({
  cedula:        { type: Number, required: true, unique: true },
  nombre:        { type: String, required: true, trim: true },
  correo:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  telefono:      { type: String, trim: true },
  contrasena:    { type: String, required: true },
  fechaRegistro: { type: Date, default: Date.now },
  rol:           { type: mongoose.Schema.Types.ObjectId, ref: 'Rol', required: false },
});
module.exports = mongoose.model('Usuario', usuarioSchema);
