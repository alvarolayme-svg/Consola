const readline = require('readline-sync');
const Usuario = require('../models/Usuario');
async function autenticar() {
  while (true) {
    console.log('\nAutenticacion');
    console.log('1. Crear usuario');
    console.log('2. Iniciar sesion');
    const opcion = readline.questionInt('Selecciona una opcion: ');
    if (opcion === 1) {
      const nombre = readline.question('Nombre: ');
      const correo = readline.question('Correo: ');
      const Password = readline.question('Password: ', { hideEchoBack: true });
      const existente = await Usuario.findOne({ correo });
      if (existente) {
        console.log(' El correo ya esta registrado.');
        continue;
      }
      const nuevo = new Usuario({ nombre, correo, Password });
      await nuevo.save();
      console.log(' Usuario creado.');
      return nuevo;
    }
    if (opcion === 2) {
      const correo = readline.question('Correo: ');
      const Password = readline.question('Password: ', { hideEchoBack: true });
      const usuario = await Usuario.findOne({ correo });
      if (!usuario || !usuario.Password) {
        console.log(' Usuario no encontrado o sin Password.');
        continue;
      }
      try {
        const valido = await usuario.validarPassword(Password);
        if (!valido) {
          console.log(' Password incorrecta.');
          continue;
        }

        console.log(` Bienvenido, ${usuario.nombre}`);
        return usuario;
      } catch (err) {
        console.log(' Error al ingresar el password.');
        continue;
      }
    }
    console.log(' Opcion invalida.');
  }
}
module.exports = { autenticar };