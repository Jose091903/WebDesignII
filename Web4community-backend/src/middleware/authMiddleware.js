const jwt = require('jsonwebtoken');
require('dotenv').config();

// middleware para ver si el usuario esta logueado
const verificarToken = (req, res, next) => {
    // el token viene en el header asi: "bearer token_aqui"
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    // si no nos mandan nada, le negamos el acceso
    if (!token) {
        return res.status(401).json({ 
            mensaje: 'acceso denegado. no pasaste el token' 
        });
    }

    try {
        // comprobamos que el token sea valido y no este vencido
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // guardamos el id del usuario para que los controllers sepan quien es
        req.usuarioId = decoded.id; 
        
        // todo joya, que pase nomas
        next(); 
    } catch (error) {
        return res.status(403).json({ 
            mensaje: 'ese token es invalido o ya expiro' 
        });
    }
};

module.exports = verificarToken;
