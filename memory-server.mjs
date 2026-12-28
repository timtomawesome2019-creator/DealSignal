import {createServer} from "node:http";
import {readFileSync} from "node:fs";
import {createDesk} from "./memory.mjs";

const page=readFileSync(new URL("./memory.html",import.meta.url));
const desk=createDesk();
const host="127.0.0.1:4387";
createServer(async(req,res)=>{
  res.setHeader("Cache-Control","no-store");
  res.setHeader("Content-Security-Policy","default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'none'");
  if(req.headers.host===host){
    if(req.method==="GET" && req.url==="/"){
      res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});
      return res.end(page);
    }
    if(req.method==="POST" && req.url==="/chat" && req.headers.origin==="http://"+host &&
       req.headers["content-type"]==="application/json" && Number(req.headers["content-length"])<=256){
      try{
        let body="";
        for await(const chunk of req) body+=chunk;
        const state=await desk(JSON.parse(body));
        res.writeHead(200,{"Content-Type":"application/json"});
        return res.end(JSON.stringify(state));
      }catch{
        res.writeHead(409);
        return res.end();
      }
    }
  }
  res.writeHead(404);
  res.end();
}).listen(4387,"127.0.0.1",()=>console.log("DealSignal memory demo at http://"+host));
