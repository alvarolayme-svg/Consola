const mongoose = require('mongoose');
mongoose.connect('mongodb+srv://alvarolayme24_db_user:alvaro123@cluster0.bpe0ghf.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});
const db = mongoose.connection;
db.on('error', console.error.bind(console, '\n ====================Sin conexion, conectese a una red de internet==============\n'));
db.once('open', () => console.log('aa'));
module.exports = mongoose;
