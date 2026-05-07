Este documento está diseñado para la defensa del proyecto de **Diseño Web 2**. Explica la estructura, las tecnologías y las decisiones técnicas tomadas para construir esta plataforma de subastas en tiempo real.

---

## 🏛️ Arquitectura del Sistema

La aplicación sigue una arquitectura de **3 Capas** con un **Gateway Unificado**:

1.  **Frontend (React):** Aplicación de página única (SPA) que maneja la interfaz de usuario y la lógica de presentación.
2.  **Backend (Node.js/Express):** API RESTful que gestiona la lógica de negocio, autenticación y comunicación con la base de datos.
3.  **Base de Datos (MySQL):** Almacenamiento relacional para usuarios, productos, pujas y transacciones.
4.  **Gateway Unificado (Reverse Proxy):** Un componente crítico que unifica el tráfico en un solo puerto (8080) para facilitar el despliegue y evitar problemas de CORS en entornos remotos.

---

## 🚀 Tecnologías Clave y su Implementación

### 1. Comunicación en Tiempo Real (WebSockets)
Para las subastas, la rapidez es vital. Utilizamos **Socket.io** para:
-   **Eventos de Puja:** Cuando un usuario puja, el servidor emite un evento `nueva_puja` a todos los clientes conectados a esa subasta específica.
-   **Sincronización:** Evita que el usuario tenga que recargar la página para ver si ha sido superado.
-   **Salas (Rooms):** Implementamos `socket.join(id_subasta)` para que solo los usuarios interesados en un producto reciban sus actualizaciones, optimizando el ancho de banda.

### 2. Billetera Virtual y Transacciones Atómicas
El sistema de **GanaCoins** utiliza un modelo de integridad financiera:
-   **Deducción Inmediata:** Al realizar una puja, se valida el saldo y se descuenta mediante una transacción SQL.
-   **Reembolso Automático:** Si el usuario es superado, el servidor ejecuta una operación atómica para devolver los fondos de la puja anterior antes de aceptar la nueva.
-   **Integridad:** Se utilizan transacciones de base de datos (`START TRANSACTION`, `COMMIT`, `ROLLBACK`) para asegurar que el dinero nunca se "pierda" si hay un fallo en el servidor.

### 3. Gateway Unificado (Proxy Inverso)
Implementamos `proxy.js` usando `http-proxy`. Este componente:
-   Redirige `/api` y `/socket.io` al backend (5000).
-   Redirige el resto al frontend (3000).
-   **Razón Técnica:** Permite usar un solo túnel de **ngrok** y soluciona problemas de seguridad de red al centralizar las cabeceras `Access-Control-Allow-Origin`.

### 4. Gestión de Archivos y Cámara
Utilizamos **Multer** en el backend para:
-   Procesar formularios `multipart/form-data`.
-   Almacenar imágenes con nombres únicos para evitar colisiones.
-   En el frontend, se utiliza el atributo `capture="environment"` para permitir el uso directo de la cámara en dispositivos móviles.

### 5. Sistema de Diseño (UI/UX)
-   **Glassmorphism:** Uso de `backdrop-filter: blur()` y transparencias para un look moderno.
-   **Responsive Design:** Implementación de *Media Queries* personalizadas que reestructuran la página de detalles de horizontal (desktop) a vertical (móvil) de forma fluida.
-   **SEO & Accesibilidad:** Uso de HTML semántico y meta-tags dinámicos.

---

## 📂 Estructura de Código

### Backend
-   `/src/controllers`: Lógica de cada entidad (Usuarios, Productos, Pujas).
-   `/src/routes`: Definición de endpoints y aplicación de middlewares.
-   `/src/middleware`: Validación de tokens JWT y seguridad.
-   `/uploads`: Almacenamiento físico de imágenes de productos.

### Frontend
-   `/src/components`: Componentes reutilizables (Navbar, Cards, Forms).
-   `/src/pages`: Vistas principales de la aplicación.
-   `/src/services`: Capa de comunicación con la API usando Axios.
-   `/src/contexts`: Gestión del estado global (Autenticación y Saldo).

---

## 🛠️ Comandos de Defensa
Para demostrar el sistema completo:
1.  **Levantar Gateway:** `node proxy.js`
2.  **Levantar Backend:** `npm run dev`
3.  **Levantar Frontend:** `npm start`

---
© 2026 **GANATELO.COM** - Proyecto de Defensa Diseño Web 2
