import test from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { readFileSync } from 'node:fs';
import { localServer } from '../serve.mjs';

function read(port,path,options={}) {
  return new Promise((resolve,reject)=>{
    const req=request({host:'127.0.0.1',port,method:'GET',path,...options},res=>{
      const chunks=[];
      res.on('data',v=>chunks.push(v));
      res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks)}));
    });
    req.on('error',reject);
    req.end();
  });
}
test('T07 本机静态预览，源文件与浏览器实取字节一致', async t => {
  const s=localServer();
  await new Promise((ok,bad)=>s.on('error',bad).listen(0,'127.0.0.1',ok));
  t.after(()=>new Promise(resolve=>s.close(resolve)));
  assert.equal(s.address().address,'127.0.0.1');
  const port=s.address().port;
  const root=await read(port,'/');
  assert.equal(root.status,302);
  assert.equal(root.headers.location,'/reference/');
  let total=0;
  for (const list of [
    'reference/index.html kiln.css inlay.mjs paint.mjs valley.mjs sim.mjs ink.mjs stage.mjs potter.mjs directions.mjs play.mjs sound.mjs session.mjs time.mjs',
    'starter/index.html layout.svg sheet.css route.json takes.json seal.svg'
  ]) {
    const folder=list.split('/')[0];
    for(const name of list.split('/')[1].split(' ')){
      const file=folder+'/'+name;
      const path='/'+file;
      const got=await read(port,path);
      assert.equal(got.status,200);
      assert.deepEqual(got.body,readFileSync(new URL('../'+file,import.meta.url)));
      if(name.endsWith('.mjs'))assert.match(got.headers['content-type'],/^text\/javascript/);
      if(name.endsWith('.json'))assert.match(got.headers['content-type'],/^application\/json/);
      assert.match(got.headers['content-security-policy'],/connect-src 'self'/);
      total++;
    }
  }
  console.log('preview resources checked:',total);
  assert.equal(total,20);
  assert.equal((await read(port,'/reference/')).status,200);
  assert.equal((await read(port,'/starter/')).status,200);
  assert.equal((await read(port,'/serve.mjs')).status,404);
  assert.equal((await read(port,'/reference/',{method:'POST'})).status,405);
  assert.equal((await read(port,'/reference/',{method:'HEAD'})).body.length,0);
  assert.equal((await read(port,'/reference/',{headers:{host:'example.invalid'}})).status,403);
});
