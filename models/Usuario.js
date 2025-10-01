const mongoose = require('../db');
const bcrypt = require('bcrypt');

const usuarioSchema = new mongoose.Schema({
  nombre: String,
  correo: { type: String, unique: true },
  Password: String
});

usuarioSchema.pre('save', async function (next) {
  if (!this.isModified('Password')) return next();
  this.Password = await bcrypt.hash(this.Password, 10);
  next();
});

usuarioSchema.methods.validarPassword = function (input) {
  return bcrypt.compare(input, this.Password);
};

module.exports = mongoose.model('Usuario', usuarioSchema);