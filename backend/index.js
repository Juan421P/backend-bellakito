import app from './app.js';
import './database.js';
async function main() {
    app.listen(6767);
    console.log('servidor ejecutándose en el puerto 6767 jejeje');
}
main();