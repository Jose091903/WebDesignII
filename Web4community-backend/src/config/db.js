const mysql = require('mysql2/promise');

// configuracion de la conexion a mysql en xampp
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ganatelo', // actualizado a ganatelo
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// probamos la conexion para asegurarnos que levante bien
pool.getConnection()
    .then(connection => {
        console.log('conectado a mysql (ganatelo) como un pro');
        connection.release();
    })
    .catch(err => {
        console.error('error fatal conectando a mysql:', err);
    });

module.exports = pool;
