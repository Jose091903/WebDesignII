const express = require('express');
const router = express.Router();
const billeteraController = require('../controllers/billeteraController');
const verificarToken = require('../middleware/authMiddleware');

router.post('/recargar', verificarToken, billeteraController.recargarSaldo);
router.get('/saldo', verificarToken, billeteraController.verSaldo);

module.exports = router;
