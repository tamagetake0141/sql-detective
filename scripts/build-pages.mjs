import { cp, mkdir, rm, access, stat, readFile } from 'node:fs/promises';
import {catalog} from '../js/chapter-engine.js';
import {CAST,portraitFile,backgroundFor,thumbnailFor,EXPRESSIONS,eventFor,finalePortrait} from '../js/visual-design.js';
import initSqlJs from 'sql.js';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url), dist=new URL('_dist/',root);
const verify=async p=>{const s=await stat(new URL(p,root));if(!s.isFile()||!s.size)throw Error('Missing/empty asset: '+p);};
for(const p of ['index.html','vendor/sql-wasm.js','vendor/sql-wasm.wasm','vendor/sql.js-LICENSE'])await verify(p);
const SQL=await initSqlJs({locateFile:f=>fileURLToPath(new URL('node_modules/sql.js/dist/'+f,root))});
let queries=0;
for(const {id} of catalog){const c=JSON.parse(await readFile(new URL('data/'+id+'.json',root),'utf8'));for(const t of c.tasks){for(const dir of ['databases','grading-fixtures']){const p='data/'+dir+'/'+id+'-stage'+t.stage+'.sqlite';const db=new SQL.Database(await readFile(new URL(p,root)));try{db.exec('PRAGMA foreign_keys=ON');db.exec(t.sql);queries++;}finally{db.close();}}}for(const scene of ['intro','interview','extra','confront','deduction','ending','closed'])for(let line=0;line<Math.max(c.intro.length,c.ending.length);line++){await access(new URL(backgroundFor(id,scene,line)));const event=eventFor(id,scene,line);if(event)await verify('assets/events/'+event+'.webp');}await access(new URL(thumbnailFor(id)));}
for(const [name,c] of Object.entries(CAST)){await verify('assets/characters/'+portraitFile(name));for(const e of EXPRESSIONS[c.id]??[])await verify('assets/characters/'+c.id+'-'+e+'.webp');}
// Independent training DBs and EX tasks: validate every reference against both fixtures.
const bonus=JSON.parse(await readFile(new URL('data/bonus/content.json',root),'utf8'));
for(const t of [...bonus.questions,...bonus.ex]){
 const id=t.dataset??'ex';
 for(const suffix of ['','-fixture']){
  const p='data/bonus/'+id+suffix+'.sqlite';await verify(p);
  const db=new SQL.Database(await readFile(new URL(p,root)));
  try{db.run('PRAGMA foreign_keys=ON');db.exec(t.sql);queries++;if(db.exec('PRAGMA foreign_key_check').length)throw Error('Foreign key violation '+t.id);}
  finally{db.close();}
 }
}
for(const id of ['hikari','kamishiro','kurosaki','mikage'])await verify('assets/cutins/'+id+'.webp');
await rm(dist,{recursive:true,force:true});await mkdir(dist,{recursive:true});for(const item of ['index.html','css','js','data','assets','vendor','.nojekyll','THIRD_PARTY_NOTICES.md'])await cp(new URL(item,root),new URL(item,dist),{recursive:true});
console.log('Pages build ready: _dist/; '+queries+' SQL reference executions (original + fixture).');
