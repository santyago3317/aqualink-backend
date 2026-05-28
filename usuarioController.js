const Usuario = require('../models/Usuario');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Obtener todos los usuarios
obtenerUsuarios = async () => {
  try {
    const usuarios = await Usuario.find().populate('rol');
    return usuarios;
  } catch (error) {
    return error;
  }
};

// Obtener usuario por correo
obtenerPorCorreo = async (correo) => {
  try {
    const usuario = await Usuario.findOne({ correo }).populate('rol');
    if (!usuario) return 'Usuario no encontrado';
    return usuario;
  } catch (error) {
    return error;
  }
};

// Crear usuario
crearUsuario = async (datos) => {
  try {
    if (!datos.correo)    return 'No asignó correo';
    if (!datos.contrasena) return 'No asignó contraseña';

    const salt = await bcrypt.genSalt(10);
    datos.contrasena = await bcrypt.hash(datos.contrasena, salt);

    const nuevoUsuario = new Usuario(datos);
    const respuesta = await nuevoUsuario.save();
    return respuesta;
  } catch (error) {
    return error;
  }
};

// Login
login = async (datos) => {
  const { correo, contrasena } = datos;
  try {
    const usuario = await Usuario.findOne({ correo });
    if (!usuario) return 'Usuario no encontrado';

    const claveValida = await bcrypt.compare(contrasena, usuario.contrasena);
    if (!claveValida) return 'Contraseña incorrecta';

    const payload = { usuario: { id: usuario.id } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '30m' });
    return token;
  } catch (error) {
    return 'Error en el servidor';
  }
};

// Actualizar usuario
actualizarUsuario = async (id, datos) => {
  try {
    if (datos.contrasena) {
      const salt = await bcrypt.genSalt(10);
      datos.contrasena = await bcrypt.hash(datos.contrasena, salt);
    }
    const actualizado = await Usuario.findByIdAndUpdate(id, datos, { new: true });
    if (!actualizado) return 'Usuario no encontrado';
    return actualizado;
  } catch (error) {
    return error;
  }
};

// Eliminar usuario
eliminarUsuario = async (id) => {
  try {
    const eliminado = await Usuario.findByIdAndDelete(id);
    if (!eliminado) return 'Usuario no encontrado';
    return 'Usuario eliminado correctamente';
  } catch (error) {
    return error;
  }
};

module.exports = {
  obtenerUsuarios,
  obtenerPorCorreo,
  crearUsuario,
  login,
  actualizarUsuario,
  eliminarUsuario
};
