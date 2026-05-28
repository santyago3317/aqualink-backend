const mongoose = require('mongoose');

const rolSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre del rol es obligatorio'],
    unique: true,
    trim: true,
    enum: ['admin', 'usuario']
  },
  descripcion: {
    type: String,
    trim: true
  }
});

const Rol = mongoose.model('Rol', rolSchema);
module.exports = Rol;
