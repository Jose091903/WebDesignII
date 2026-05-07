const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.registrarUsuario = async (req, res) => {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
        return res.status(400).json({ mensaje: 'llena todos los campos bro' });
    }

    try {
        const [existente] = await db.query('select * from usuarios where email = ?', [email]);
        if (existente.length > 0) {
            return res.status(400).json({ mensaje: 'ese correo ya esta registrado' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashPassword = await bcrypt.hash(password, salt);

        // el usuario empieza con 0 ganacoins de saldo por defecto en la BD
        const [resultado] = await db.query(
            'insert into usuarios (nombre, email, password) values (?, ?, ?)',
            [nombre, email, hashPassword]
        );

        const token = jwt.sign(
            { id: resultado.insertId },
            process.env.JWT_SECRET || 'mi_clave_secreta',
            { expiresIn: '7d' }
        );

        res.status(201).json({
            mensaje: 'usuario creado con exito',
            token,
            usuario: { id: resultado.insertId, nombre, email, saldo_ganacoins: 0, saldo_bloqueado: 0 }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'error en el servidor al registrar' });
    }
};

exports.loginUsuario = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ mensaje: 'ingresa correo y contraseña' });
    }

    try {
        const [usuarios] = await db.query('select * from usuarios where email = ?', [email]);
        if (usuarios.length === 0) {
            return res.status(400).json({ mensaje: 'correo o contraseña incorrectos' });
        }

        const usuario = usuarios[0];
        const esCorrecta = await bcrypt.compare(password, usuario.password);

        if (!esCorrecta) {
            return res.status(400).json({ mensaje: 'correo o contraseña incorrectos' });
        }

        const token = jwt.sign(
            { id: usuario.id },
            process.env.JWT_SECRET || 'mi_clave_secreta',
            { expiresIn: '7d' }
        );

        res.json({
            mensaje: 'bienvenido',
            token,
            usuario: { 
                id: usuario.id, 
                nombre: usuario.nombre, 
                email: usuario.email,
                saldo_ganacoins: usuario.saldo_ganacoins,
                saldo_bloqueado: usuario.saldo_bloqueado 
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'error al iniciar sesion' });
    }
};

// actualizar correo del usuario logueado
exports.actualizarCorreo = async (req, res) => {
    const { nuevoEmail, password } = req.body;
    const usuarioId = req.usuarioId;

    if (!nuevoEmail || !password) {
        return res.status(400).json({ mensaje: 'ingresa el nuevo correo y tu contraseña actual' });
    }

    try {
        // verificar que la contraseña actual sea correcta
        const [usuarios] = await db.query('select * from usuarios where id = ?', [usuarioId]);
        if (usuarios.length === 0) return res.status(404).json({ mensaje: 'usuario no encontrado' });

        const esCorrecta = await bcrypt.compare(password, usuarios[0].password);
        if (!esCorrecta) return res.status(400).json({ mensaje: 'contraseña incorrecta' });

        // verificar que el nuevo correo no este en uso
        const [existe] = await db.query('select id from usuarios where email = ? and id != ?', [nuevoEmail, usuarioId]);
        if (existe.length > 0) return res.status(400).json({ mensaje: 'ese correo ya esta en uso' });

        await db.query('update usuarios set email = ? where id = ?', [nuevoEmail, usuarioId]);
        res.json({ mensaje: 'correo actualizado con exito' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'error al actualizar el correo' });
    }
};

// actualizar contraseña del usuario logueado
exports.actualizarPassword = async (req, res) => {
    const { passwordActual, passwordNueva } = req.body;
    const usuarioId = req.usuarioId;

    if (!passwordActual || !passwordNueva) {
        return res.status(400).json({ mensaje: 'ingresa tu contraseña actual y la nueva' });
    }

    if (passwordNueva.length < 4) {
        return res.status(400).json({ mensaje: 'la nueva contraseña debe tener al menos 4 caracteres' });
    }

    try {
        const [usuarios] = await db.query('select * from usuarios where id = ?', [usuarioId]);
        if (usuarios.length === 0) return res.status(404).json({ mensaje: 'usuario no encontrado' });

        const esCorrecta = await bcrypt.compare(passwordActual, usuarios[0].password);
        if (!esCorrecta) return res.status(400).json({ mensaje: 'contraseña actual incorrecta' });

        const salt = await bcrypt.genSalt(10);
        const hashNueva = await bcrypt.hash(passwordNueva, salt);

        await db.query('update usuarios set password = ? where id = ?', [hashNueva, usuarioId]);
        res.json({ mensaje: 'contraseña actualizada con exito' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'error al actualizar la contraseña' });
    }
};
