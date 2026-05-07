const db = require('../config/db');

const transaccionService = {
    // sumar o restar saldo a un usuario usando una transaccion sql atomica
    actualizarSaldo: async (usuarioId, monto, tipoTransaccion) => {
        const connection = await db.getConnection();
        
        try {
            // iniciamos la transaccion para asegurar integridad
            await connection.beginTransaction();

            // verificamos el saldo actual
            const [rows] = await connection.query('select saldo_ganacoins from usuarios where id = ? for update', [usuarioId]);
            if (rows.length === 0) throw new Error('usuario no encontrado');
            
            let saldoActual = Number(rows[0].saldo_ganacoins);
            const montoNum = Number(monto);

            // si es pago (descuento), validamos que tenga suficiente plata
            if (montoNum < 0 && saldoActual < Math.abs(montoNum)) {
                throw new Error('no tienes suficientes ganacoins bro');
            }

            // actualizamos el saldo del usuario
            const nuevoSaldo = saldoActual + montoNum;
            await connection.query('update usuarios set saldo_ganacoins = ? where id = ?', [nuevoSaldo, usuarioId]);

            // registramos la transaccion en el historial
            await connection.query('insert into transacciones_billetera (usuario_id, monto, tipo) values (?, ?, ?)', [usuarioId, Math.abs(montoNum), tipoTransaccion]);

            // confirmamos la transaccion atomica
            await connection.commit();
            return { exito: true, nuevoSaldo };

        } catch (error) {
            // si algo falla, deshacemos todo para evitar cobrar de mas
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
};

module.exports = transaccionService;
