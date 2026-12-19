// Conservative lexer for one SELECT statement. Quoted strings/comments are not keywords.
export function validateSql(sql,{write=false}={}){
 if(typeof sql!=='string'||!sql.trim())throw Error('SQLを入力してください。');
 if(sql.length>12000)throw Error('SQLが長すぎます（12,000文字まで）。');
 let i=0,ended=false,first=null;
 const banned=new Set(['PRAGMA','ATTACH','DETACH','INSERT','UPDATE','DELETE','DROP','ALTER','CREATE','REPLACE','VACUUM','REINDEX','ANALYZE','BEGIN','COMMIT','ROLLBACK','SAVEPOINT','RELEASE','LOAD_EXTENSION','WRITEFILE','READFILE','RANDOMBLOB','ZEROBLOB','RETURNING']);
 while(i<sql.length){let c=sql[i];if(/\s/u.test(c)){i++;continue;}if(sql.startsWith('--',i)){i=sql.indexOf('\n',i);if(i<0)break;continue;}if(sql.startsWith('/*',i)){const j=sql.indexOf('*/',i+2);if(j<0)throw Error('コメントを閉じてください。');i=j+2;continue;}if(ended)throw Error('一度に実行できるSQLは1文です。');if(c===';'){ended=true;i++;continue;}
 if(c==="'"||c==='"'||c==='`'||c==='['){let end=c==='['?']':c;let value='',closed=false;i++;while(i<sql.length){let x=sql[i++];if(x===end){if(c!=='['&&sql[i]===end){value+=end;i++;continue;}closed=true;break;}value+=x;}if(!closed)throw Error('引用符が閉じられていません。');if(first===null)first='OTHER';if(c!=="'"&&banned.has(value.toUpperCase()))throw Error('捜査端末では利用できない識別子です。');continue;}
 if(/[\p{L}_]/u.test(c)){let j=i+1;while(j<sql.length&&/[\p{L}\p{N}_$]/u.test(sql[j]))j++;let word=sql.slice(i,j).toUpperCase();if(first===null)first=word;if(banned.has(word)&&!(write&&['INSERT','UPDATE','DELETE','REPLACE'].includes(word)))throw Error('捜査端末ではSELECTによる読取りのみ可能です。');i=j;continue;}
 if(first===null)first='OTHER';i++;
 }
 if(write?!['SELECT','WITH','INSERT','UPDATE','DELETE'].includes(first):!['SELECT','WITH'].includes(first))throw Error(write?'SELECT・INSERT・UPDATE・DELETEのいずれかを入力してください。':'SELECTで始まる検索文を入力してください。');
 return sql;
}
function cell(v){if(v===null)return ['null'];if(v instanceof Uint8Array)return ['blob',Array.from(v)];return [typeof v,v];}
export function compareResults(actual,expected,{ordered=false,checkNames=false}={}){
 if(actual.truncated||expected.truncated||actual.columns.length!==expected.columns.length||actual.rows.length!==expected.rows.length)return false;
 if(checkNames&&JSON.stringify(actual.columns)!==JSON.stringify(expected.columns))return false;
 const canon=r=>JSON.stringify(r.map(cell));let a=actual.rows.map(canon),b=expected.rows.map(canon);if(!ordered){a.sort();b.sort();}return a.every((v,i)=>v===b[i]);
}
export function grade(query,reference,run,options={}){validateSql(query);const actual=run(query,false),expected=run(reference,false);if(!compareResults(actual,expected,options))return {actual,passed:false,reason:'result'};const fixture=run(query,true),fixtureExpected=run(reference,true);return {actual,passed:compareResults(fixture,fixtureExpected,options),reason:compareResults(fixture,fixtureExpected,options)?'ok':'fixture'};}

// Entire state comparison, including non-target tables.
export function compareSnapshots(a,b){const keys=Object.keys(a).sort();return JSON.stringify(keys)===JSON.stringify(Object.keys(b).sort())&&keys.every(k=>compareResults(a[k],b[k],{checkNames:true}));}
