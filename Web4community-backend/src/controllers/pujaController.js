const db = require('../config/db');
const transaccionService = require('../services/transaccionService');

exports.realizarPuja = async (req, res) => {
    const { producto_id, monto } = req.body;
    const usuarioId = req.usuarioId;
    const montoNum = Number(monto);

    if (!producto_id || isNaN(montoNum) || montoNum <= 0) {
        return res.status(400).json({ mensaje: 'datos invalidos para la puja' });
    }

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // 1. verificamos la subasta
        const [productos] = await connection.query('select * from productos where id = ? for update', [producto_id]);
        if (productos.length === 0) throw new Error('subasta no encontrada');
        const producto = productos[0];

        if (producto.estado !== 'activa') {
            throw new Error('esta subasta ya finalizo');
        }

        // verificar que no haya expirado por tiempo
        if (producto.fecha_fin && new Date(producto.fecha_fin) <= new Date()) {
            throw new Error('el tiempo de esta subasta ya termino');
        }

        if (producto.usuario_id === usuarioId) {
            throw new Error('no puedes pujar en tu propia subasta bro');
        }

        if (montoNum <= Number(producto.precio_actual)) {
            throw new Error(`la puja debe ser mayor a ${producto.precio_actual} ganacoins`);
        }

        // 2. verificamos si el usuario tiene saldo disponible (saldo_ganacoins - saldo_bloqueado)
        const [userRows] = await connection.query('select saldo_ganacoins, saldo_bloqueado from usuarios where id = ? for update', [usuarioId]);
        const usuarioActual = userRows[0];
        
        let aumentoBloqueo = montoNum;
        
        // si el usuario actual ya era el ganador, solo le bloqueamos la diferencia
        if (producto.ganador_id === usuarioId) {
            aumentoBloqueo = montoNum - Number(producto.precio_actual);
        }
        
        if ((Number(usuarioActual.saldo_ganacoins) - Number(usuarioActual.saldo_bloqueado)) < aumentoBloqueo) {
            throw new Error('no tienes suficientes ganacoins disponibles bro');
        }

        // 3. ACTUALIZACIÓN INMEDIATA (Solicitado por el usuario)
        // Descontamos el saldo real del nuevo pujador
        let montoADescontar = montoNum;
        
        // si el usuario actual ya era el ganador, solo le descontamos la diferencia
        if (producto.ganador_id === usuarioId) {
            montoADescontar = montoNum - Number(producto.precio_actual);
        }
        
        if (Number(usuarioActual.saldo_ganacoins) < montoADescontar) {
            throw new Error('no tienes suficientes ganacoins disponibles bro');
        }

        // Descontamos del saldo real
        await connection.query('update usuarios set saldo_ganacoins = saldo_ganacoins - ? where id = ?', [montoADescontar, usuarioId]);

        // 4. Si había un ganador distinto anterior, le REEMBOLSAMOS su plata inmediatamente
        if (producto.ganador_id !== null && producto.ganador_id !== usuarioId) {
            await connection.query('update usuarios set saldo_ganacoins = saldo_ganacoins + ? where id = ?', [Number(producto.precio_actual), producto.ganador_id]);
        }

        // 5. guardamos el registro de la nueva puja
        await connection.query('insert into pujas (producto_id, usuario_id, monto) values (?, ?, ?)', [producto_id, usuarioId, montoNum]);

        // 6. actualizamos el precio y el ganador de la subasta
        await connection.query('update productos set precio_actual = ?, ganador_id = ? where id = ?', [montoNum, usuarioId, producto_id]);

        await connection.commit();

        // 7. notificamos en tiempo real con sockets si todo salio bien
        req.io.to(`subasta_${producto_id}`).emit('nueva_puja', {
            producto_id,
            monto: montoNum,
            ganador_id: usuarioId
        });

        res.json({ mensaje: 'puja realizada con exito', nuevoPrecio: montoNum });

    } catch (error) {
        await connection.rollback();
        // le quitamos el prefijo de Error: para que sea mas limpio en el front
        const msg = error.message.replace('Error: ', '');
        res.status(400).json({ mensaje: msg });
    } finally {
        connection.release();
    }
};

exports.obtenerPujas = async (req, res) => {
    const { id } = req.params;
    try {
        const [pujas] = await db.query(`
            select p.*, u.nombre as usuario_nombre 
            from pujas p 
            join usuarios u on p.usuario_id = u.id 
            where p.producto_id = ? 
            order by p.monto desc`, 
            [id]
        );
        res.json(pujas);
    } catch (error) {
        res.status(500).json({ mensaje: 'error al cargar historial de pujas' });
    }
};
