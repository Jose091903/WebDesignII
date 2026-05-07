const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const verificarToken = require('../middleware/authMiddleware');

// rutas para manejar los usuarios
router.post('/registro', usuarioController.registrarUsuario);
router.post('/login', usuarioController.loginUsuario);

// rutas protegidas de perfil
router.put('/actualizar-correo', verificarToken, usuarioController.actualizarCorreo);
router.put('/actualizar-password', verificarToken, usuarioController.actualizarPassword);

module.exports = router;
