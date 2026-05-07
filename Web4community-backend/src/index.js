const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
require('dotenv').config();

// importamos rutas
const usuarioRoutes = require('./routes/usuarioRoutes');
const productoRoutes = require('./routes/productoRoutes');
const billeteraRoutes = require('./routes/billeteraRoutes');
const pujaRoutes = require('./routes/pujaRoutes');

const app = express();
// creamos el servidor http puro para darselo a socket.io
const server = http.createServer(app);

// configuramos socket.io para que acepte a nuestro frontend de react
const io = new Server(server, {
    cors: {
        origin: '*', // Permitimos cualquier origen para facilitar el hosting con ngrok
        methods: ['GET', 'POST']
    }
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// inyectamos io en la peticion para usarlo desde los controllers
app.use((req, res, next) => {
    req.io = io;
    next();
});

// enganchamos rutas basicas
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/billetera', billeteraRoutes);
app.use('/api/pujas', pujaRoutes);

// evento cuando alguien entra a ver una subasta en vivo
io.on('connection', (socket) => {
    console.log('un usuario conectado al socket:', socket.id);

    // cuando un usuario entra a ver un producto especifico
    socket.on('unirse_subasta', (productoId) => {
        socket.join(`subasta_${productoId}`);
        console.log(`usuario ${socket.id} viendo subasta ${productoId}`);
    });

    socket.on('disconnect', () => {
        console.log('usuario desconectado:', socket.id);
    });
});

const PORT = process.env.PORT || 5000;

// IMPORTANTE: usamos server.listen en vez de app.listen para el websocket
server.listen(PORT, () => {
    console.log(`servidor de subastas en http://localhost:${PORT}`);
});