require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const mongoose = require('mongoose');
const jwt      = require('jsonwebtoken');
const bcrypt   = require('bcryptjs');

const app  = express();
const port = process.env.PORT || 3000;

// ── CORS ──────────────────────────────────────────────────────
app.use(cors({
  origin: '*',
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type', 'x-auth-token'],
}));
app.use(express.json());

// ── MongoDB ───────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI, { dbName: 'Aqualink' })
  .then(() => console.log('✅ MongoDB conectado'))
  .catch(err => console.error('❌ MongoDB error:', err.message));

// ── Modelos ───────────────────────────────────────────────────
const Usuario = require('./models/Usuario');
const Tanque  = require('./models/Tanque');
const Lectura = require('./models/Lectura');

// ── Middleware auth ───────────────────────────────────────────
function auth(req, res, next) {
  const token = req.header('x-auth-token');
  if (!token) return res.status(401).json({ error: 'Sin token, acceso denegado' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded.usuario;
    next();
  } catch {
    res.status(401).json({ error: 'Token invalido o expirado' });
  }
}

// ════════════════════════════════════════════════════════════════
// RUTAS PUBLICAS
// ════════════════════════════════════════════════════════════════

app.get('/', (_, res) => res.json({ msg: 'AquaLink API OK ✅' }));

// POST /api/auth/registro
app.post('/api/auth/registro', async (req, res) => {
  try {
    const { cedula, nombre, correo, telefono, contrasena } = req.body;
    if (!cedula)     return res.status(400).json({ error: 'La cedula es obligatoria' });
    if (!nombre)     return res.status(400).json({ error: 'El nombre es obligatorio' });
    if (!correo)     return res.status(400).json({ error: 'El correo es obligatorio' });
    if (!contrasena) return res.status(400).json({ error: 'La contrasena es obligatoria' });

    const existe = await Usuario.findOne({ $or: [{ correo }, { cedula }] });
    if (existe) return res.status(400).json({ error: 'Ya existe una cuenta con ese correo o cedula' });

    const hash = await bcrypt.hash(contrasena, 10);
    const u = new Usuario({ cedula, nombre, correo, telefono, contrasena: hash });
    await u.save();
    res.status(201).json({ msg: 'Usuario creado exitosamente' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { correo, contrasena } = req.body;
    if (!correo || !contrasena)
      return res.status(400).json({ error: 'Correo y contrasena son obligatorios' });

    const usuario = await Usuario.findOne({ correo });
    if (!usuario) return res.status(401).json({ error: 'Correo o contrasena incorrectos' });

    const ok = await bcrypt.compare(contrasena, usuario.contrasena);
    if (!ok) return res.status(401).json({ error: 'Correo o contrasena incorrectos' });

    const token = jwt.sign(
      { usuario: { id: usuario.id } },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );
    res.json({ token });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ════════════════════════════════════════════════════════════════
// RUTAS PROTEGIDAS
// ════════════════════════════════════════════════════════════════

// ── Tanques ───────────────────────────────────────────────────

app.get('/api/tanques', auth, async (req, res) => {
  try {
    const lista = await Tanque.find({ usuario: req.usuario.id });
    res.json(lista);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/tanques', auth, async (req, res) => {
  try {
    const { nombre, capacidadLitros, forma, medidas, codigoDispositivo } = req.body;
    if (!nombre)          return res.status(400).json({ error: 'El nombre es obligatorio' });
    if (!capacidadLitros) return res.status(400).json({ error: 'La capacidad es obligatoria' });
    if (!medidas)         return res.status(400).json({ error: 'Las medidas son obligatorias' });

    const t = new Tanque({
      nombre,
      capacidadLitros,
      forma: forma || 'cubico',
      medidas,
      codigoDispositivo: codigoDispositivo || null,
      usuario: req.usuario.id,
    });
    await t.save();
    res.status(201).json(t);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/tanques/:id', auth, async (req, res) => {
  try {
    const t = await Tanque.findById(req.params.id);
    if (!t) return res.status(404).json({ error: 'Tanque no encontrado' });
    res.json(t);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/tanques/:id', auth, async (req, res) => {
  try {
    const t = await Tanque.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!t) return res.status(404).json({ error: 'Tanque no encontrado' });
    res.json(t);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/tanques/:id', auth, async (req, res) => {
  try {
    await Tanque.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Tanque eliminado' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Lecturas ──────────────────────────────────────────────────

app.get('/api/lecturas/:idTanque/ultima', auth, async (req, res) => {
  try {
    const l = await Lectura.findOne({ tanque: req.params.idTanque }).sort({ fechaHora: -1 });
    if (!l) return res.status(404).json({ error: 'Sin lecturas registradas' });
    res.json(l);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/lecturas/:idTanque/historico', auth, async (req, res) => {
  try {
    const dias = req.query.periodo === 'mensual' ? 180 : req.query.periodo === 'semanal' ? 28 : 7;
    const desde = new Date(); desde.setDate(desde.getDate() - dias);
    const data = await Lectura.aggregate([
      { $match: { tanque: new mongoose.Types.ObjectId(req.params.idTanque), fechaHora: { $gte: desde } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$fechaHora' } },
          nivelPromedio: { $avg: '$nivelPorcentaje' } } },
      { $sort: { _id: 1 } },
    ]);
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/lecturas/:idTanque/consumo', auth, async (req, res) => {
  try {
    const hoy = new Date(); hoy.setHours(0,0,0,0);
    const data = await Lectura.aggregate([
      { $match: { tanque: new mongoose.Types.ObjectId(req.params.idTanque), fechaHora: { $gte: hoy } } },
      { $group: { _id: null, primera: { $first: '$volumenLitros' }, ultima: { $last: '$volumenLitros' } } },
      { $project: { _id:0, consumoLitros: { $subtract: ['$primera', '$ultima'] } } },
    ]);
    res.json(data[0] || { consumoLitros: 0 });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Legacy (rutas del index.js original, para no romper nada) ─
app.get('/bateria', (_, res) => res.json({ voltaje: Math.floor(Math.random() * 101) }));
app.post('/login', async (req, res) => {
  const { correo, contrasena } = req.body;
  const u = await Usuario.findOne({ correo });
  if (!u) return res.json({ token: null, error: 'No encontrado' });
  const ok = await bcrypt.compare(contrasena, u.contrasena);
  if (!ok) return res.json({ token: null, error: 'Incorrecta' });
  const token = jwt.sign({ usuario: { id: u.id } }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.json({ token });
});

app.listen(port, () => console.log(`🚀 AquaLink en http://localhost:${port}`));
