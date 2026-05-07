const transaccionService = require('../services/transaccionService');
const db = require('../config/db');

// recargar saldo (simulacion de pago con tarjeta)
exports.recargarSaldo = async (req, res) => {
    const { monto } = req.body;
    const usuarioId = req.usuarioId; // sacado del middleware del token

    if (!monto || isNaN(monto) || monto <= 0) {
        return res.status(400).json({ mensaje: 'el monto de recarga debe ser valido' });
    }

    try {
        const resultado = await transaccionService.actualizarSaldo(usuarioId, monto, 'recarga');
        res.json({ mensaje: 'recarga exitosa', nuevoSaldo: resultado.nuevoSaldo });
    } catch (error) {
        res.status(500).json({ mensaje: 'error al recargar', error: error.message });
    }
};

// obtener saldo actual del usuario
exports.verSaldo = async (req, res) => {
    const usuarioId = req.usuarioId;
    try {
        const [rows] = await db.query('select saldo_ganacoins from usuarios where id = ?', [usuarioId]);
        if (rows.length === 0) return res.status(404).json({ mensaje: 'usuario no encontrado' });
        
        res.json({ saldo: rows[0].saldo_ganacoins });
    } catch (error) {
        res.status(500).json({ mensaje: 'error al obtener saldo' });
    }
};
