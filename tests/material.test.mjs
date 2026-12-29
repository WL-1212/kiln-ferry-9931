import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const text=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('T08 逐文件列明来源，输入独立，验收覆盖全部需求',()=>{
  const sources=text('SOURCES.md');
  const usage=text('RIGHTS.md');
  for(const word of ['训练','评测','改写','付款后'])assert.ok(usage.includes(word));
  for(const path of ['README.md','RIGHTS.md','REQUEST.md','RUBRIC.md','ACCEPTANCE.json','serve.mjs','SOURCES.md']){
    assert.ok(sources.includes(path),path);
    assert.ok(text(path).length>150,path);
  }
  for(const dir of ['starter','reference','tests','evidence']) {
    const names=readdirSync(new URL('../'+dir+'/',import.meta.url),{withFileTypes:true});
    assert.ok(names.length>=2);
    for(const file of names){
      const f=dir+'/'+file.name;
      assert.ok(file.isFile(),f);
      assert.ok(sources.includes(f),f);
      if(dir==='starter')assert.doesNotMatch(text(f),/\.\.\/|https:\/\/|<script\b/);
    }
  }
  const {requirements,cases}=JSON.parse(text('ACCEPTANCE.json'));
  const ids=new Set(), checked=new Set();
  for(const item of cases) {
    assert.ok(!ids.has(item.id));
    ids.add(item.id);
    assert.match(item.file,/^tests\/[a-z]+\.test\.mjs$/);
    assert.ok(text(item.file).includes("test('"+item.id+" "));
    assert.ok(text('RUBRIC.md').includes('['+item.id+']'));
    for(const key of item.covers)checked.add(key);
  }
  assert.deepEqual([...checked].sort(),Object.keys(requirements).sort());
  assert.equal(ids.size,19);
  console.log('material index:',ids.size,'checks for',checked.size,'requirements');
});
