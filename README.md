Bienvenido a **GANATELO.COM**, una plataforma moderna y profesional de subastas en vivo, diseñada para ofrecer una experiencia de usuario premium, rápida y segura.

---

## ✨ Características Principales

- **Subastas en Vivo:** Actualizaciones en tiempo real mediante WebSockets (Socket.io).
- **Billetera Virtual (GanaCoins):** Sistema de créditos con deducción inmediata y reembolsos automáticos si alguien supera tu oferta.
- **Diseño Premium:** Interfaz basada en *Glassmorphism*, totalmente responsiva y optimizada para dispositivos móviles.
- **Gestión de Perfil:** Los usuarios pueden cambiar su correo, contraseña y gestionar sus propias subastas.
- **Pasarela de Carga:** Simulación de recarga de créditos para participar en subastas.
- **Gateway Unificado:** Proxy inverso para facilitar el hosting remoto mediante un único túnel (ngrok).

---

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React.js:** Interfaz de usuario dinámica.
- **React Router:** Navegación SPA.
- **Socket.io-client:** Comunicación bidireccional en tiempo real.
- **CSS3:** Estilos personalizados con variables y media queries avanzadas.

### Backend
- **Node.js & Express:** Servidor API robusto.
- **MySQL:** Base de datos relacional para persistencia.
- **Multer:** Gestión de subida de imágenes y archivos.
- **JWT:** Autenticación segura basada en tokens.
- **Socket.io:** Motor de eventos en tiempo real.

---

## 🚀 Instalación y Configuración

### 1. Base de Datos
Importa el archivo `database.sql` (ubicado en la carpeta del backend) en tu servidor MySQL (XAMPP/WAMP). La base de datos se llama `ganatelo`.

### 2. Variables de Entorno
Crea archivos `.env` en las carpetas respectivas:

**Backend (`Web4community-backend/.env`):**
```env
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=ganatelo
PORT=5000
JWT_SECRET=tu_secreto_senior
```

**Frontend (`web4community-frontend/.env`):**
```env
REACT_APP_API_URL=/api
```

### 3. Instalación de Dependencias
Ejecuta el siguiente comando en ambas carpetas:
```bash
npm install
```

---

## 🏃 Cómo Ejecutar el Proyecto

Para un funcionamiento correcto (especialmente si usas **ngrok**), debes levantar los 3 servicios:

1. **Proxy (Raíz):**
   ```bash
   node proxy.js
   ```
   *Corre en el puerto 8080 y une el front y el back.*

2. **Backend:**
   ```bash
   cd Web4community-backend
   npm run dev
   ```

3. **Frontend:**
   ```bash
   cd web4community-frontend
   npm start
   ```

---

## 📱 Acceso Remoto (Ngrok)
Si deseas probar la aplicación desde tu celular o con amigos, apunta ngrok al puerto del proxy:
`ngrok http 8080 --domain tu-dominio.ngrok-free.dev`

---

## 👤 Autor
Proyecto modernizado para **GANATELO.COM**.
© 2026 - Todos los derechos reservados.
