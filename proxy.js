const http = require('http');
const httpProxy = require('http-proxy');

// creamos el proxy con timeout mas largo para subida de imagenes
const proxy = httpProxy.createProxyServer({
  proxyTimeout: 60000, // 1 minuto
  timeout: 60000
});

// manejamos errores para que no se caiga
proxy.on('error', function (err, req, res) {
  res.writeHead(500, {
    'Content-Type': 'text/plain'
  });
  res.end('Proxy Error: ' + err.message);
});

const server = http.createServer(function(req, res) {
  console.log(`${new Date().toLocaleTimeString()} - ${req.method} ${req.url}`);
  
  // si la ruta es /api, /socket.io o /uploads, va al backend (5000)
  if (req.url.startsWith('/api') || req.url.startsWith('/socket.io') || req.url.startsWith('/uploads')) {
    console.log('  -> Routing to BACKEND (5000)');
    proxy.web(req, res, { target: 'http://localhost:5000', changeOrigin: true });
  } else {
    // todo lo demas va al frontend (3000)
    console.log('  -> Routing to FRONTEND (3000)');
    proxy.web(req, res, { target: 'http://localhost:3000', changeOrigin: true });
  }
});

// soporte para websockets (necesario para las pujas en tiempo real)
server.on('upgrade', function (req, socket, head) {
  if (req.url.startsWith('/socket.io')) {
    proxy.ws(req, socket, head, { target: 'http://localhost:5000', changeOrigin: true });
  } else {
    proxy.ws(req, socket, head, { target: 'http://localhost:3000', changeOrigin: true });
  }
});

const PORT = 8080;
server.listen(PORT, () => {
  console.log(`🚀 Gateway unificado corriendo en puerto ${PORT}`);
  console.log(`Encaminando /api y /socket.io -> puerto 5000`);
  console.log(`Encaminando el resto -> puerto 3000`);
});
