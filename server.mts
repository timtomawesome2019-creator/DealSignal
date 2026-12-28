// Local development only. No dependencies or build step.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {exportTrace} from './trace.mts';
const {review}=createRequire(import.meta.url)('./public/engine.js');
const config=fileURLToPath(new URL('./.env',import.meta.url));
if(existsSync(config)) process.loadEnvFile(config);
const ready=Boolean(process.env.FI_API_KEY && process.env.FI_SECRET_KEY);
const port=Number(process.env.DEALSIGNAL_PORT || 4173);
const address="127.0.0.1:"+port;
const files=new Map([
  ["/","index.html"],["/index.html","index.html"],["/public/desk.css","public/desk.css"],
  ["/public/engine.js","public/engine.js"],["/public/desk.js","public/desk.js"]
]);
const server=createServer(async(req,res)=>{
  function respond(status:number,body:string,type="application/json") {
    res.writeHead(status,{"Content-Type":type+"; charset=utf-8","Cache-Control":"no-store",
      "X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer",
      "Content-Security-Policy":"default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"});
    res.end(body);
  }
  if(req.headers.host!==address && req.headers.host!=="localhost:"+port) return respond(403,"{}");
  const path=req.url || "/";
  try {
    if(req.method==="GET" && files.has(path)){
      const file=files.get(path)!;
      const type=file.endsWith('js')?'text/javascript':file.endsWith('css')?'text/css':'text/html';
      return respond(200,await readFile(new URL('./'+file, import.meta.url),'utf8'),type);
    }
    if(req.method==="GET" && path==="/status") return respond(200,JSON.stringify({ready}));
    if(req.method!=="POST" || path!=="/review") return respond(404,"{}");
    if(req.headers.origin!=="http://"+req.headers.host || req.headers['content-type']!=="application/json") return respond(403,"{}");
    let body="";
    req.setEncoding('utf8');
    for await (const chunk of req) {
      body+=chunk;
      if(body.length>50000) return respond(413,"{}");
    }
    const {messages,role,trace}=JSON.parse(body);
    const result=review(messages,role);
    const status=trace===true?await exportTrace(result,process.env):"disabled";
    return respond(200,JSON.stringify({...result,trace:status}));
  }catch{return respond(400,"{}")}
});
server.on("error",()=>{console.error("Port unavailable. Open index.html, or use a different DEALSIGNAL_PORT.");process.exitCode=1});
server.listen(port,"127.0.0.1",()=>console.log("Open http://"+address+"  |  Ctrl+C to stop. Future AGI export "+(ready?"available on request.":"off.")));
