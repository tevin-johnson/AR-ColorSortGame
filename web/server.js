const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8081;
const MIME_TYPES = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.wav': 'audio/wav',
    '.mp4': 'video/mp4',
    '.woff': 'application/font-woff',
    '.ttf': 'application/font-ttf',
    '.eot': 'application/vnd.ms-fontobject',
    '.otf': 'application/font-otf',
    '.wasm': 'application/wasm'
};

const server = http.createServer((req, res) => {
    let filePath = '.' + req.url;
    if (filePath === './') {
        filePath = './index.html';
    }

    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = MIME_TYPES[extname] || 'application/octet-stream';

    fs.readFile(path.join(__dirname, filePath), (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404);
                res.end('File not found');
            } else {
                res.writeHead(500);
                res.end('Server error: ' + error.code);
            }
        } else {
            // Enable Cross-Origin-Opener-Policy and Cross-Origin-Embedder-Policy
            // This is sometimes needed for high-performance features in browsers
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.on('error', (e) => {
    if (e.code === 'EADDRINUSE') {
        console.error(`\n❌ Error: Port ${PORT} is already in use.`);
        console.error(`💡 Tip: It looks like another instance of the server is already running.`);
        console.error(`   You can stop it or change the PORT constant in server.js.`);
        process.exit(1);
    }
});

server.listen(PORT, () => {
    console.log(`\n🚀 Web AR Color Sort Server Running!`);
    console.log(`🔗 Local Address: http://localhost:${PORT}`);
    console.log(`📱 For Mobile: http://<your-ip-address>:${PORT}`);
    console.log(`\nNote: WebXR usually requires HTTPS. To test on mobile, use a tool like ngrok`);
    console.log(`to create a secure tunnel or enable "Insecure origins treated as secure" in Chrome flags.`);
    console.log(`Press Ctrl+C to stop.`);
});
