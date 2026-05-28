// controllers/usuarioController.js
const Usuario = require('../models/Usuario');
const jwt     = require('jsonwebtoken');
const bcrypt  = require('bcryptjs');

const obtenerUsuarios = async () => {
  try { return await Usuario.find().select('-contrasena'); }
  catch (e) { return e; }
};

const obtenerPorCorreo = async (correo) => {
  try {
    const u = await Usuario.findOne({ correo }).select('-contrasena');
    return u || 'Usuario no encontrado';
  } catch (e) { return e; }
};

const crearUsuario = async (datos) => {
  try {
    if (!datos.correo)     return 'No asigno correo';
    if (!datos.contrasena) return 'No asigno contrasena';

    const existe = await Usuario.findOne({
      $or: [{ correo: datos.correo }, { cedula: datos.cedula }]
    });
    if (existe) return 'Ya existe una cuenta con ese correo o cedula';

    const salt = await bcrypt.genSalt(10);
    datos.contrasena = await bcrypt.hash(datos.contrasena, salt);

    const nuevo = new Usuario(datos);
    return await nuevo.save();
  } catch (e) { return e; }
};

const login = async (datos) => {
  const { correo, contrasena } = datos;
  try {
    const usuario = await Usuario.findOne({ correo });
    if (!usuario) return 'Correo o contrasena incorrectos';

    const ok = await bcrypt.compare(contrasena, usuario.contrasena);
    if (!ok) return 'Correo o contrasena incorrectos';

    const payload = { usuario: { id: usuario.id } };
    // Token válido 8 horas
    return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });
  } catch (e) { return 'Error en el servidor'; }
};

const actualizarUsuario = async (id, datos) => {
  try {
    if (datos.contrasena) {
      const salt = await bcrypt.genSalt(10);
      datos.contrasena = await bcrypt.hash(datos.contrasena, salt);
    }
    const act = await Usuario.findByIdAndUpdate(id, datos, { new: true }).select('-contrasena');
    return act || 'Usuario no encontrado';
  } catch (e) { return e; }
};

const eliminarUsuario = async (id) => {
  try {
    const el = await Usuario.findByIdAndDelete(id);
    return el ? 'Usuario eliminado correctamente' : 'Usuario no encontrado';
  } catch (e) { return e; }
};

// Alias para compatibilidad con index.js original
const getcorreoUsuarios = obtenerPorCorreo;

module.exports = {
  obtenerUsuarios,
  obtenerPorCorreo,
  getcorreoUsuarios,
  crearUsuario,
  login,
  actualizarUsuario,
  eliminarUsuario,
};
