const mongoose = require('mongoose');

const formaTanqueSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre de la forma es obligatorio'],
    unique: true,
    trim: true,
    enum: ['cubico_rectangular', 'cilindrico']
  },
  descripcion: {
    type: String,
    trim: true
  }
});

const FormaTanque = mongoose.model('FormaTanque', formaTanqueSchema);
module.exports = FormaTanque;
