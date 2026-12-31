// Local preview only: node serve.js, then open http://localhost:48173
const h=require("http"),f=require("fs"),p=require("path");const T={".html":"text/html",".js":"text/javascript"};
h.createServer((q,r)=>{const n=p.basename(q.url.split("?")[0])||"index.html";f.readFile(p.join(__dirname,n),(e,d)=>{r.writeHead(e?404:200,{"Content-Type":(T[p.extname(n)]||"text/plain")+";charset=utf-8"});r.end(e?"":d)})}).listen(48173,"127.0.0.1");
