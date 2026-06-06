const http = require('http');
const fs = require('fs');
const path = require('path');

const apps = [
  { name: 'SHELL', port: 4200, dir: 'dist/shell/browser', spa: true },
  { name: 'TELEMETRY', port: 4201, dir: 'dist/telemetry/browser', spa: false },
  { name: 'BIOSPHERE', port: 4202, dir: 'dist/biosphere/browser', spa: false },
  { name: 'DEFENSE', port: 4203, dir: 'dist/defense/browser', spa: false },
  { name: 'CREW-LOGS', port: 4204, dir: 'dist/crew-logs/browser', spa: false }
];

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

apps.forEach(app => {
  const server = http.createServer((req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', '*');

    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    // Sanitize and resolve file path
    let reqPath = req.url.split('?')[0];
    let filePath = path.join(__dirname, app.dir, reqPath);

    // Check if path is a directory (e.g. root /)
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }

    // Read and serve file
    fs.readFile(filePath, (err, data) => {
      if (err) {
        if (app.spa) {
          // Fallback to index.html for SPA router on the Shell
          fs.readFile(path.join(__dirname, app.dir, 'index.html'), (spaErr, spaData) => {
            if (spaErr) {
              res.writeHead(404, { 'Content-Type': 'text/plain' });
              res.end('Not Found');
            } else {
              res.writeHead(200, { 'Content-Type': 'text/html' });
              res.end(spaData);
            }
          });
        } else {
          res.writeHead(404, { 'Content-Type': 'text/plain' });
          res.end(`404 Not Found: ${req.url}`);
        }
      } else {
        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
      }
    });
  });

  server.listen(app.port, () => {
    console.log(`\x1b[32m[${app.name}]\x1b[0m serving statically at \x1b[36mhttp://localhost:${app.port}/\x1b[0m (CORS enabled)`);
  });
});
