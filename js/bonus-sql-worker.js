/* Independent practice/EX worker. Never reads or writes main incident databases. */
let engine, core, data;
const bytes=new Map(), sessions=new Map();
async function init(){
 if(!engine){importScripts('../vendor/sql-wasm.js');engine=initSqlJs({locateFile:f=>new URL('../vendor/'+f,self.location.href).href});core=import('./sql-core.js');data=fetch(new URL('../data/bonus/content.json',self.location.href)).then(r=>{if(!r.ok)throw Error('練習データを読み込めません');return r.json();});}
 return Promise.all([engine,core,data]);
}
async function open(SQL,ds,fixture=false){
 const key=ds+(fixture?'-fixture':'');
 if(!bytes.has(key)){const r=await fetch(new URL('../data/bonus/'+key+'.sqlite',self.location.href));if(!r.ok)throw Error('練習DBを読み込めません');bytes.set(key,new Uint8Array(await r.arrayBuffer()));}
 const db=new SQL.Database(bytes.get(key).slice());db.run('PRAGMA foreign_keys=ON');return db;
}
function execute(db,sql){
 const stmt=db.prepare(sql);
 try{const columns=stmt.getColumnNames(),rows=[];let truncated=false;while(stmt.step()){if(rows.length>=1000){truncated=true;break;}const row=stmt.get();if(row.some(v=>typeof v==='string'&&v.length>8000||v instanceof Uint8Array&&v.length>8000))throw Error('結果が大きすぎます');rows.push(row);}return {columns,rows,truncated};}finally{stmt.free();}
}
function snapshot(db,tables){return Object.fromEntries(tables.map(t=>[t.name,execute(db,'SELECT * FROM '+t.name)]));}
async function evaluate(SQL,ds,sql,fixture,write,tables){const db=await open(SQL,ds,fixture);try{if(!write)db.run('PRAGMA query_only=ON');const actual=execute(db,sql);return {actual,state:write?snapshot(db,tables):null};}finally{db.close();}}
self.onmessage=async({data:m})=>{
 try{
  const [SQL,{validateSql,compareResults,compareSnapshots},content]=await init();
  let result;
  if(m.type==='grade'){
   const task=content.questions.find(q=>q.id===m.task&&!q.options)||content.ex.find(q=>q.id===m.task);
   if(!task)throw Error('不正な課題です');const ds=task.dataset??'ex',write=task.mode==='write',tables=content.datasets[ds].tables;
   validateSql(m.sql,{write});const a=await evaluate(SQL,ds,m.sql,false,write,tables), b=await evaluate(SQL,ds,task.sql,false,write,tables);
   const equal=(x,y)=>write?!x.actual.columns.length&&compareSnapshots(x.state,y.state):compareResults(x.actual,y.actual,{ordered:task.ordered,checkNames:task.checkNames});
   let passed=equal(a,b),reason='result';if(passed){passed=equal(await evaluate(SQL,ds,m.sql,true,write,tables),await evaluate(SQL,ds,task.sql,true,write,tables));reason=passed?'ok':'fixture';}
   result={actual:a.actual,state:a.state,passed,reason};
  }else if(m.type==='lab'||m.type==='reset'){
   const ds=m.dataset;if(!['sales','products','clients','stock','vendors'].includes(ds))throw Error('不正な練習DBです');
   if(m.type==='reset'){sessions.get(ds)?.close();sessions.delete(ds);result={reset:true};}
   else{
    validateSql(m.sql,{write:true});
    if(!sessions.has(ds))sessions.set(ds,await open(SQL,ds));
    const db=sessions.get(ds);
    // Each operation is isolated and atomic. Cap rows so a lab cannot grow without bound.
    db.run('SAVEPOINT player_lab');try{const actual=execute(db,m.sql);let state=null;if(!actual.columns.length){state=snapshot(db,content.datasets[ds].tables);if(Object.values(state).some(t=>t.truncated))throw Error('練習DBは各表1000行までです。');}db.run('RELEASE player_lab');result={actual,state};}
    catch(e){db.run('ROLLBACK TO player_lab');db.run('RELEASE player_lab');throw e;}
   }
  }else throw Error('不正な操作です');
  self.postMessage({id:m.id,ok:true,...result});
 }catch(e){self.postMessage({id:m.id,ok:false,error:String(e.message??e)});}
};
