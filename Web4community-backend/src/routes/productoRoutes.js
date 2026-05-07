const express = require('express');
const router = express.Router();
const productoController = require('../controllers/productoController');
const verificarToken = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

// configuracion de multer para guardar imagenes
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        // el usuario dijo que cualquier extension sirve, asi que mantenemos la original o le damos una unica
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// rutas publicas (cualquiera puede entrar y mirar las subastas)
router.get('/', productoController.obtenerProductos);
router.get('/:id', productoController.obtenerProductoPorId);

// rutas protegidas (tienes que mandar el token si o si)
router.post('/', verificarToken, upload.single('imagen'), productoController.crearProducto);
router.delete('/:id', verificarToken, productoController.eliminarProducto);
router.post('/finalizar/:id', verificarToken, productoController.finalizarSubasta);

module.exports = router;
