const db = require('../config/db');

exports.crearProducto = async (req, res) => {
    console.log('--- Intentando crear producto ---');
    console.log('Body:', req.body);
    console.log('File:', req.file);
    
    // nota: el frontend puede mandar precio como precio_base
    const { nombre, descripcion, precio_base, duracion_minutos } = req.body;
    const usuario_id = req.usuarioId; 
    const imagen_url = req.file ? `/uploads/${req.file.filename}` : null;

    if (!nombre || !precio_base || !duracion_minutos) {
        console.log('Error: Campos obligatorios faltantes');
        return res.status(400).json({ mensaje: 'el nombre, precio base y duracion son obligatorios' });
    }

    try {
        const [resultado] = await db.query(
            'insert into productos (nombre, descripcion, precio_base, precio_actual, usuario_id, fecha_fin, imagen_url) values (?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE), ?)',
            [nombre, descripcion, precio_base, precio_base, usuario_id, duracion_minutos, imagen_url]
        );

        res.status(201).json({
            mensaje: 'subasta creada',
            id: resultado.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'error al crear la subasta' });
    }
};

exports.obtenerProductos = async (req, res) => {
    try {
        // traemos los productos y el nombre del dueño y del ganador
        const query = `
            select p.*, u.nombre as vendedor, g.nombre as ganador
            from productos p
            join usuarios u on p.usuario_id = u.id
            left join usuarios g on p.ganador_id = g.id
            order by p.created_at desc
        `;
        const [productos] = await db.query(query);
        res.json(productos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'error al obtener subastas' });
    }
};

exports.obtenerProductoPorId = async (req, res) => {
    const { id } = req.params;

    try {
        const query = `
            select p.*, u.nombre as vendedor, g.nombre as ganador
            from productos p
            join usuarios u on p.usuario_id = u.id
            left join usuarios g on p.ganador_id = g.id
            where p.id = ?
        `;
        const [productos] = await db.query(query, [id]);

        if (productos.length === 0) {
            return res.status(404).json({ mensaje: 'subasta no encontrada' });
        }

        res.json(productos[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'error al obtener la subasta' });
    }
};

exports.eliminarProducto = async (req, res) => {
    const { id } = req.params;
    const usuario_id = req.usuarioId;

    try {
        const [productos] = await db.query('select * from productos where id = ?', [id]);
        if (productos.length === 0) {
            return res.status(404).json({ mensaje: 'subasta no encontrada' });
        }

        if (productos[0].usuario_id !== usuario_id) {
            return res.status(403).json({ mensaje: 'no puedes borrar algo que no es tuyo' });
        }

        // TODO: logica senior para devolver el dinero al ganador si el vendedor cancela la subasta
        if (productos[0].ganador_id !== null) {
            const transaccionService = require('../services/transaccionService');
            await transaccionService.actualizarSaldo(productos[0].ganador_id, Number(productos[0].precio_actual), 'pago_puja');
        }

        await db.query('delete from productos where id = ?', [id]);
        res.json({ mensaje: 'subasta eliminada y dinero devuelto si habia ganador' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'error al eliminar' });
    }
};

exports.finalizarSubasta = async (req, res) => {
    const { id } = req.params;

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // obtener producto y verificar que este activa
        const [productos] = await connection.query('select * from productos where id = ? for update', [id]);
        if (productos.length === 0) throw new Error('subasta no encontrada');
        const producto = productos[0];

        if (producto.estado === 'finalizada') {
            await connection.rollback();
            return res.json({ mensaje: 'la subasta ya estaba finalizada' });
        }

        // actualizar estado a finalizada
        await connection.query('update productos set estado = "finalizada" where id = ?', [id]);

        // procesar el pago si hay un ganador
        if (producto.ganador_id !== null) {
            const monto = Number(producto.precio_actual);
            
            // acreditamos al vendedor (el dinero ya fue descontado del ganador al pujar)
            await connection.query('update usuarios set saldo_ganacoins = saldo_ganacoins + ? where id = ?', [monto, producto.usuario_id]);
            
            // registrar transacciones formales
            await connection.query('insert into transacciones_billetera (usuario_id, monto, tipo) values (?, ?, "pago_puja")', [producto.ganador_id, monto]);
            await connection.query('insert into transacciones_billetera (usuario_id, monto, tipo) values (?, ?, "ingreso_venta")', [producto.usuario_id, monto]);
        }

        await connection.commit();
        
        // notificar por socket que termino
        req.io.to(`subasta_${id}`).emit('subasta_finalizada', { producto_id: id });
        
        res.json({ mensaje: 'subasta finalizada con exito' });
    } catch (error) {
        await connection.rollback();
        const msg = error.message.replace('Error: ', '');
        res.status(500).json({ mensaje: msg });
    } finally {
        connection.release();
    }
};
