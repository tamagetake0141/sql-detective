import {copyFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url);const dest=new URL('vendor/',root);await mkdir(dest,{recursive:true});
for(const f of ['sql-wasm.js','sql-wasm.wasm']) await copyFile(new URL('node_modules/sql.js/dist/'+f,root),new URL(f,dest));
await copyFile(new URL('node_modules/sql.js/LICENSE',root),new URL('sql.js-LICENSE',dest));
console.log('sql.js 1.13.0 を配置しました: '+fileURLToPath(dest));
