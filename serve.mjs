// 本机静态预览。只读白名单，不映射当前工作目录，不列出目录，不写入任何文件。
import { createServer } from 'node:http';
import { readFileSync, lstatSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const sections = {
  starter: ['index.html','layout.svg','sheet.css','route.json','takes.json','seal.svg'],
  reference: ['index.html','kiln.css','ink.mjs','inlay.mjs','directions.mjs','paint.mjs','play.mjs',
    'potter.mjs','session.mjs','sim.mjs','sound.mjs','stage.mjs','time.mjs','valley.mjs']
};
const types={
  html:'text/html', css:'text/css', mjs:'text/javascript', json:'application/json',svg:'image/svg+xml'
};
function load() {
  const store=new Map();
  for(const [section,files] of Object.entries(sections)) {
    const dir=fileURLToPath(new URL(section+'/',import.meta.url));
    if(!lstatSync(dir).isDirectory())throw new Error('缺少实体目录 '+section);
    for(const name of files){
      const part=section+'/'+name;
      const path=fileURLToPath(new URL(part,import.meta.url));
      if(!lstatSync(path).isFile())throw new Error('请检查 '+part);
      store.set('/'+part,{data:readFileSync(path), type:types[name.split('.').at(-1)]});
    }
  }
  return store;
}
export function localServer() {
  const files=load();
  const server=createServer((req,res)=>{
    const fail=n=>{res.writeHead(n);res.end();};
    const route=req.url;
    const {port}=server.address();
    if(req.headers.host!=='127.0.0.1:'+port)return fail(403);
    if(!['GET','HEAD'].includes(req.method))return fail(405);
    if(route==='/' || route==='/reference'|| route==='/starter'){
      res.writeHead(302,{Location:route==='/'?'/reference/':route+'/','Cache-Control':'no-store'});
      res.end();return;
    }
    const key=route.endsWith('/')?route+'index.html':route;
    const item=files.get(key);
    if(!item)return fail(404);
    res.writeHead(200,{
      'Content-Type':item.type+'; charset=utf-8','Content-Length':item.data.length,
      'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'",
      'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Cache-Control':'no-store',
      'Cross-Origin-Resource-Policy':'same-origin'
    });
    res.end(req.method==='HEAD'?undefined:item.data);
  });
  return server;
}
if(import.meta.main) {
  const flag=process.argv[2]||'--port=0';
  const port=Number(flag.slice(7));
  if(process.argv.length>3||!/^--port=\d{1,5}$/.test(flag)||port>65535||(port!==0&&port<1024)){
    console.error('用法：node serve.mjs 或 node serve.mjs --port=8787');
    process.exitCode=2;
  }else{
    const server=localServer();
    server.on('error',e=>{console.error('本机服务未启动',e.code);process.exitCode=1;});
    server.listen(port,'127.0.0.1',()=>{
      const host='http://127.0.0.1:'+server.address().port;
      console.log('窑口摆渡  '+host+'/reference/');
      console.log('输入图册  '+host+'/starter/');
      console.log('仅本机可用，按 Ctrl+C 停止。');
    });
  }
}
