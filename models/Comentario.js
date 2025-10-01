const mongoose = require('../db');
const comentarioSchema = new mongoose.Schema({
  usuario: String,
  contenido: String,
  encuestaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Encuesta' }
});

module.exports = mongoose.model('Comentario', comentarioSchema);