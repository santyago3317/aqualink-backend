// Este archivo ya no se usa en el nuevo index.js (el auth está inline)
// Se mantiene para compatibilidad si otros archivos lo importan
const jwt = require('jsonwebtoken');
module.exports = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) return res.status(401).json({ error: 'Sin token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded.usuario;
    next();
  } catch {
    res.status(401).json({ error: 'Token invalido' });
  }
};
