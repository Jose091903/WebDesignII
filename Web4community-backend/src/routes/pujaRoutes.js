const express = require('express');
const router = express.Router();
const pujaController = require('../controllers/pujaController');
const verificarToken = require('../middleware/authMiddleware');

router.post('/', verificarToken, pujaController.realizarPuja);
router.get('/:id', pujaController.obtenerPujas);

module.exports = router;
