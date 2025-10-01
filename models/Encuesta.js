const mongoose = require('../db');

const encuestaSchema = new mongoose.Schema({
  titulo: String,
  descripcion: String,
  creador: String,
  opciones: [
    {
      texto: String,
      votos: { type: Number, default: 0 }
    }
  ]
});

module.exports = mongoose.model('Encuesta', encuestaSchema);