const readline = require('readline-sync');
const { autenticar } = require('./auth/login');
const mongoose = require('./db');
const Encuesta = require('./models/Encuesta');
const Comentario = require('./models/Comentario');
async function mostrarMenu(usuario) {
  let salir = false;
  while (!salir) {
    console.clear();
    console.log(`Usuario: ${usuario.nombre} `);
    console.log('1. Crear encuesta');
    console.log('2. Votar encuesta');
    console.log('3. Comentar');
    console.log('4. Ver reporte');
    console.log('5. Editar encuesta');
    console.log('6. Eliminar encuesta');
    console.log('7. Cerrar sesion');

    const opcion = readline.questionInt('Selecciona una opcion: ');

    switch (opcion) {
      case 1: {
        const titulo = readline.question('Titulo: ');
        const descripcion = readline.question('Descripcion: ');
        const numOpciones = readline.questionInt('Que opciones tendra la encuesta? ');

        const opciones = [];
        for (let i = 0; i < numOpciones; i++) {
          const texto = readline.question(`Opcion ${i + 1}: `);
          opciones.push({ texto });
        }

        await Encuesta.create({ titulo, descripcion, creador: usuario.nombre, opciones });
        console.log('Encuesta creada.');
        break;
      }

      case 2: {
        const encuestas = await Encuesta.find();
        if (encuestas.length === 0) {
          console.log('No hay encuestas disponibles.');
          break;
        }

        encuestas.forEach((e, i) => console.log(`${i}. ${e.titulo}`));
        const seleccion = readline.questionInt('Cual deseas votar? ');
        const encuesta = encuestas[seleccion];
        if (!encuesta) {
          console.log('No se encontro la encuesta.');
          break;
        }

        console.log(`\n${encuesta.titulo}`);
        encuesta.opciones.forEach((op, i) => {
          console.log(`${i}. ${op.texto} (${op.votos} votos)`);
        });

        const voto = readline.questionInt('Selecciona una opcion: ');
        if (voto < 0 || voto >= encuesta.opciones.length) {
          console.log('Opcion invalida.');
          break;
        }

        encuesta.opciones[voto].votos++;
        await encuesta.save();
        console.log(`Votaste por "${encuesta.opciones[voto].texto}".`);
        break;
      }

      case 3: {
        const encuestas = await Encuesta.find();
        encuestas.forEach((e, i) => console.log(`${i}. ${e.titulo}`));
        const seleccion = readline.questionInt('Que encuesta deseas comentar? ');
        const encuesta = encuestas[seleccion];
        if (!encuesta) {
          console.log('No se encontro la encuesta.');
          break;
        }

        const contenido = readline.question('Comentario: ');
        await Comentario.create({
          usuario: usuario.nombre,
          contenido,
          encuestaId: encuesta._id
        });
        console.log('Comentario guardado.');
        break;
      }

      case 4: {
        const encuestas = await Encuesta.find();

        for (const encuesta of encuestas) {
          console.log('\n==============================');
          console.log(`Titulo: ${encuesta.titulo}`);
          console.log(`Descripcion: ${encuesta.descripcion}`);
          console.log('Resultados:');
          encuesta.opciones.forEach((op, i) => {
            console.log(`  ${i + 1}. ${op.texto}: ${op.votos} votos`);
          });

          const comentarios = await Comentario.find({ encuestaId: encuesta._id });
          if (comentarios.length > 0) {
            console.log('Comentarios:');
            comentarios.forEach((c, i) => {
              console.log(`  ${i + 1}. ${c.usuario}: ${c.contenido}`);
            });
          } else {
            console.log('Sin comentarios.');
          }
        }
        break;
      }

      case 5: {
        const encuestasDisponibles = usuario.rol === 'admin'
          ? await Encuesta.find()
          : await Encuesta.find({ creador: usuario.nombre });

        if (encuestasDisponibles.length === 0) {
          console.log('No tienes encuestas para editar.');
          break;
        }

        encuestasDisponibles.forEach((e, i) => console.log(`${i}. ${e.titulo}`));
        const seleccion = readline.questionInt('Cual deseas editar? ');
        const encuesta = encuestasDisponibles[seleccion];
        if (!encuesta) {
          console.log('Encuesta no encontrada.');
          break;
        }

        const nuevoTitulo = readline.question('Nuevo titulo: ');
        const nuevaDescripcion = readline.question('Nueva descripcion: ');
        encuesta.titulo = nuevoTitulo;
        encuesta.descripcion = nuevaDescripcion;
        await encuesta.save();
        console.log('Encuesta actualizada.');
        break;
      }

      case 6: {
        const encuestasDisponibles = usuario.rol === 'admin'
          ? await Encuesta.find()
          : await Encuesta.find({ creador: usuario.nombre });

        if (encuestasDisponibles.length === 0) {
          console.log('No tienes encuestas para eliminar.');
          break;
        }

        encuestasDisponibles.forEach((e, i) => console.log(`${i}. ${e.titulo}`));
        const seleccion = readline.questionInt('Cual deseas eliminar? ');
        const encuesta = encuestasDisponibles[seleccion];
        if (!encuesta) {
          console.log('Encuesta no encontrada.');
          break;
        }

        await Encuesta.deleteOne({ _id: encuesta._id });
        await Comentario.deleteMany({ encuestaId: encuesta._id });
        console.log('Encuesta y comentarios eliminados.');
        break;
      }

      case 7:
        salir = true;
        console.log('Sesion cerrada.');
        break;

      default:
        console.log('Opcion invalida.');
    }

    readline.question('');
  }
}

mongoose.connection.once('open', async () => {
  console.log('');

  while (true) {
    const usuario = await autenticar();
    if (usuario) {
      await mostrarMenu(usuario);
    }
  }
});
