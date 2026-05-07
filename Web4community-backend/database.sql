-- 1. Borrar base de datos antigua y crear la nueva
DROP DATABASE IF EXISTS `digitalcorp`; -- Por si acaso quedaba la vieja
DROP DATABASE IF EXISTS `ganatelo`;
CREATE DATABASE `ganatelo`;
USE `ganatelo`;

-- 2. Tabla de Usuarios
CREATE TABLE usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    saldo_ganacoins DECIMAL(10, 2) DEFAULT 0.00,
    saldo_bloqueado DECIMAL(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de Productos (Subastas)
CREATE TABLE productos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    precio_base DECIMAL(10, 2) NOT NULL,
    precio_actual DECIMAL(10, 2) NOT NULL,
    estado ENUM('activa', 'finalizada') DEFAULT 'activa',
    usuario_id INT NOT NULL,
    ganador_id INT DEFAULT NULL,
    fecha_fin DATETIME,
    imagen_url VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (ganador_id) REFERENCES usuarios(id)
);

-- 4. Tabla de Pujas
CREATE TABLE pujas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    producto_id INT NOT NULL,
    usuario_id INT NOT NULL,
    monto DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- 5. Historial de Transacciones
CREATE TABLE transacciones_billetera (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario_id INT NOT NULL,
    monto DECIMAL(10, 2) NOT NULL,
    tipo ENUM('recarga', 'pago_puja', 'ingreso_venta') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);
