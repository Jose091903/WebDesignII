Este documento contiene las respuestas a posibles preguntas técnicas del tribunal sobre el funcionamiento interno de **GANATELO.COM**.

---

### 1. ¿Cómo funciona el "Tiempo Real" y en qué archivos está?
**Respuesta:** El tiempo real se logra mediante **WebSockets** utilizando la librería **Socket.io**. A diferencia de una API normal (donde el cliente pregunta y el servidor responde), el WebSocket mantiene una conexión abierta donde el servidor puede "empujar" datos al cliente.

**Archivos clave:**
- **Servidor:** `Web4community-backend/src/index.js` (Aquí se inicializa el servidor Socket.io y se configuran los eventos globales).
- **Controlador:** `Web4community-backend/src/controllers/pujaController.js` (Aquí el servidor emite el evento `nueva_puja` cuando alguien apuesta).
- **Cliente (Frontend):** `web4community-frontend/src/pages/SubastaDetallePage.js` (Aquí el cliente se une a una "Sala" específica y escucha el evento `nueva_puja` para actualizar la pantalla sin recargar).

---

### 2. ¿Cómo funciona el Login y la Seguridad?
**Respuesta:** Utilizamos **JWT (JSON Web Tokens)** para una autenticación sin estado. 
1. El usuario envía sus credenciales.
2. El servidor las valida (usando `bcrypt` para comparar contraseñas encriptadas).
3. El servidor genera un Token firmado y lo envía al cliente.
4. El cliente guarda ese Token en `localStorage` y lo envía en el "Header" de cada petición protegida.

**Archivos clave:**
- **Backend:** `Web4community-backend/src/controllers/usuarioController.js` (Lógica de registro y login).
- **Middleware:** `Web4community-backend/src/middleware/authMiddleware.js` (El guardián que verifica que el token sea válido antes de permitir crear una subasta).
- **Frontend:** `web4community-frontend/src/contexts/AuthContext.js` (Maneja el estado global del usuario logueado en toda la app).

---

### 3. ¿Qué tecnologías hacen que la subasta sea "Senior" y robusta?
**Respuesta:** No es solo una web visual, tiene lógica de backend compleja:
- **Transacciones SQL:** Usamos `db.beginTransaction()` en `pujaController.js` para asegurar que el descuento de dinero y el registro de la puja ocurran al mismo tiempo o no ocurra ninguno (atomicidad).
- **Multer:** Para la gestión de imágenes reales. Archivo: `Web4community-backend/src/routes/productoRoutes.js`.
- **http-proxy:** Para unificar el proyecto. Archivo: `proxy.js` en la raíz.
- **Hooks de React:** `useEffect` y `useCallback` para manejar cronómetros y sincronización de datos de forma eficiente.

---

### 4. ¿Cómo se manejan las imágenes y la cámara?
**Respuesta:** Usamos un input de tipo `file` con el atributo `capture="environment"`. Esto activa la cámara en móviles. La imagen se envía como un `FormData` al backend, donde **Multer** la guarda en la carpeta `/uploads` y guarda la ruta en la base de datos MySQL.

---

### 5. ¿Por qué usaste un Proxy inverso (`proxy.js`)?
**Respuesta:** Para evitar el bloqueo de **CORS** y simplificar la conectividad. Al correr el Frontend y el Backend bajo un mismo puerto virtual (8080), el navegador los ve como el mismo origen, lo que permite que las cookies y los sockets funcionen perfectamente a través de un túnel como **ngrok**.

---
© 2026 **GANATELO.COM** - Preparación para la Defensa
