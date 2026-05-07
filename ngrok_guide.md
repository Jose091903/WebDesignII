# Guía de Hosting con ngrok para Web4Community

Para que tu proyecto sea accesible desde internet, sigue estos pasos:

### 1. Iniciar los servicios locales
Asegúrate de que tanto el backend como el frontend estén corriendo:
- Backend: `npm run dev` (Puerto 5000)
- Frontend: `npm start` (Puerto 3000)

### 2. Crear los túneles con ngrok
Necesitas dos túneles (uno para cada servicio):

**Terminal 1 (Backend):**
```bash
ngrok http 5000
```
Copia la URL que genera (ej: `https://abcd-123.ngrok-free.dev`). Esta será tu **URL_BACKEND**.

**Terminal 2 (Frontend):**
```bash
ngrok http 3000
```
Copia esta URL (ej: `https://wxyz-789.ngrok-free.dev`). Esta es la URL que compartirás con los demás.

### 3. Vincular el Frontend con el Backend
Para que el frontend sepa dónde está el backend en internet, debes iniciar el frontend con una variable de entorno.

**En Windows (PowerShell):**
```powershell
$env:REACT_APP_API_URL="https://TU_URL_BACKEND.ngrok-free.dev/api"; npm start
```

**En Windows (CMD):**
```cmd
set REACT_APP_API_URL=https://TU_URL_BACKEND.ngrok-free.dev/api && npm start
```

### Notas importantes:
- **CORS:** El backend ya está configurado para aceptar conexiones desde cualquier URL de ngrok.
- **Imágenes:** Las imágenes se cargarán automáticamente usando la URL de ngrok que definas.
- **Socket.io:** La conexión en tiempo real (pujas) funcionará correctamente a través del túnel.
