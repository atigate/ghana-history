// node tools/serve.mjs  ->  preview at http://localhost:4173
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const T={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain'};
const root=path.resolve(import.meta.dirname,'../dist');
http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!p.startsWith(root)){r.writeHead(403).end();return}if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');const ok=fs.existsSync(p);if(!ok)p=path.join(root,'404.html');r.writeHead(ok?200:404,{'Content-Type':T[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r)}).listen(4173,'127.0.0.1',()=>console.log('http://localhost:4173'));
