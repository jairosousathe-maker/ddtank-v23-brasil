// Servidor estático + relay WebSocket para futuras salas X1 multiplayer do DDTank v2.3 Brasil
// Uso: cd server && npm install && npm start
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORT = process.env.PORT || 8080;
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404); return res.end('Not found');
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
});

try {
  const { WebSocketServer } = require('ws');
  const wss = new WebSocketServer({ server });
  const rooms = new Map();
  wss.on('connection', (ws) => {
    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.type === 'join' && msg.roomId) {
          ws.roomId = String(msg.roomId);
          if (!rooms.has(ws.roomId)) rooms.set(ws.roomId, new Set());
          rooms.get(ws.roomId).add(ws);
        }
        if (ws.roomId && rooms.has(ws.roomId)) {
          for (const client of rooms.get(ws.roomId)) {
            if (client !== ws && client.readyState === 1) client.send(raw.toString());
          }
        }
      } catch (e) {}
    });
    ws.on('close', () => {
      if (ws.roomId && rooms.has(ws.roomId)) rooms.get(ws.roomId).delete(ws);
    });
  });
  console.log('WebSocket X1 relay ativo!');
} catch (e) {
  console.log('Modo servidor estático (rode "npm install" em server/ para ativar WebSockets).');
}

server.listen(PORT, () => console.log(`DDTank v2.3 Brasil rodando em http://localhost:${PORT}`));
