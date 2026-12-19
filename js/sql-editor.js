// Accessible native textarea, with a synchronized visual layer and optional token insertion.
const words=new Set('SELECT FROM WHERE AND OR NOT AS DISTINCT LIKE BETWEEN IN EXISTS ORDER BY ASC DESC GROUP HAVING SUM AVG COUNT MAX MIN INSERT INTO VALUES UPDATE SET DELETE JOIN INNER LEFT ON IS NULL WITH CASE WHEN THEN ELSE END LIMIT OFFSET'.split(' '));
const clauses=new Set(['FROM','WHERE','GROUP','HAVING','ORDER','JOIN','SET','VALUES']);
export function tokens(v){return String(v).match(/--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:''|[^'])*(?:'|$)|"(?:""|[^"])*(?:"|$)|`(?:``|[^`])*(?:`|$)|\[[^\]]*\]?|[\p{L}_][\p{L}\p{N}_$]*|\d+(?:\.\d+)?|\s+|./gu)??[];}
export function formatSQL(v){
 let depth=0,out='';
 for(const t of tokens(v)){const up=t.toUpperCase();
  if(t==='(')depth++;
  if(t===')')depth=Math.max(0,depth-1);
  if(words.has(up)){if(depth===0&&clauses.has(up)&&out.trim()&&!out.endsWith('\n')&&!out.endsWith(';'))out=out.replace(/[ \t]+$/,'')+'\n';out+=up;}
  else out+=t;
 }
 return out.trim();
}
export function enhanceEditor(editor,container,{names=[],onChange=()=>{}}={}){
 const shell=document.createElement('div');shell.className='sql-enhanced';
 const pre=document.createElement('pre');pre.className='sql-color';pre.setAttribute('aria-hidden','true');
 const box=document.createElement('div');box.className='sql-tools';
 const create=(name,action)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.disabled=editor.disabled;b.onclick=action;return b;};
 const update=()=>{pre.replaceChildren(...tokens(editor.value).map(t=>{const x=document.createElement('span');x.textContent=t;x.className=words.has(t.toUpperCase())?'sql-kw':t.startsWith("'")?'sql-string':t.startsWith('--')||t.startsWith('/*')?'sql-comment':/^\d/.test(t)?'sql-num':'';return x;}),document.createTextNode('\n'));pre.scrollTop=editor.scrollTop;pre.scrollLeft=editor.scrollLeft;};
 const changed=()=>{editor.dispatchEvent(new Event('input',{bubbles:true}));onChange(editor.value);update();};
 const insert=t=>{const a=editor.selectionStart,b=editor.selectionEnd;editor.setRangeText(t+' ',a,b,'end');editor.focus();changed();};
 const select=document.createElement('select');select.setAttribute('aria-label','SQL入力候補');select.disabled=editor.disabled;for(const v of ['入力候補を選択',...words,...new Set(names)]){const o=document.createElement('option');o.value=v;o.textContent=v;select.append(o);}select.onchange=()=>{if(select.selectedIndex>0)insert(select.value);select.selectedIndex=0;};
 box.append(select,create('SQL整形',()=>{editor.value=formatSQL(editor.value);editor.focus();changed();}));
 editor.wrap='off';editor.classList.add('sql-native');editor.before(box,shell);shell.append(pre,editor);
 editor.addEventListener('input',update);editor.addEventListener('scroll',()=>{pre.scrollTop=editor.scrollTop;pre.scrollLeft=editor.scrollLeft;});update();return update;
}
